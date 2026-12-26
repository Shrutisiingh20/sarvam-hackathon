'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BONDS, bondLevel, CAST, type TalkId } from '@/data/cast';
import { demoTurn, matches, offer, scenes, type Scene } from '@/data/demo';
import { EVENTS } from '@/data/events';
import { FIRST_ORDER } from '@/data/firstOrder';
import { greeting } from '@/data/greetings';
import { LANGUAGES } from '@/data/languages';
import { CallError, post } from '@/lib/api';
import { playVoice, reward as rewardSound, stopVoice, tick } from '@/lib/audio/sounds';
import { forgetVoice, myVoice, rememberVoice, smaller } from '@/lib/audio/recording';
import type { Turn } from '@/lib/game/interactions';
import { browserSay, voiceFor } from '@/lib/audio/hear';
import { openMissions } from '@/lib/game/missions';
import { attempted, completed, solved } from '@/lib/game/progression';
import { remembered, wordFrom } from '@/lib/game/recall';
import { useGame, useProgress, type Recap, type Word } from '@/store/gameStore';
import { AskWord, type Asked } from './AskWord';
import { Replies, type Reply } from './Replies';

type State = 'idle' | 'listening' | 'processing' | 'responding' | 'speaking';
const LABEL: Record<State, string> = { idle: 'Tap to speak', listening: 'Listening… tap when done', processing: 'Processing…', responding: 'is responding…', speaking: 'Speaking…' };
type Said = { said: string; turn: Turn };
const recapOf = (who: TalkId, log: Said[]): Recap | null => (log.length ? { who, words: log.flatMap((x) => x.turn.vocabulary).filter((w, i, a) => w.word && a.findIndex((y) => y.word === w.word) === i).map((w) => ({ ...w, lang: useProgress.getState().learning })), lines: log.map(({ said, turn: t }) => ({ said, better: t.pronunciation_help.phrase, romanised: t.pronunciation_help.romanised, tip: t.correction, slip: t.slip })) } : null);

export function ConversationPanel({ id }: { id: TalkId }) {
  const who = CAST[id], p = useProgress(), { learning, comfortable } = p, set = useGame((g) => g.set);
  const hello = greeting(learning, id);
  const [state, setState] = useState<State>('idle'), [line, setLine] = useState({ text: hello[0], roman: hello[1], meaning: greeting(comfortable, id)[0] });
  const [said, setSaid] = useState(''), [turn, setTurn] = useState<Turn | null>(null), [error, setError] = useState(''), [typed, setTyped] = useState(''), demo = useGame((g) => g.demo), setDemo = useCallback((on: boolean) => set({ demo: on }), [set]), [ideas, setIdeas] = useState<Reply[]>([]), [over, setOver] = useState(false), [live, setLive] = useState(''), [list, setList] = useState(false), [mine, setMine] = useState(false), [asking, setAsking] = useState(false), [copying, setCopying] = useState(false), [explained, setExplained] = useState<{ word: string; text: string } | null>(null);
  const history = useRef<{ who: 'user' | 'keeper'; text: string }[]>([{ who: 'keeper', text: hello[0] }]), haggled = useRef(false), rec = useRef<MediaRecorder | null>(null), stream = useRef<MediaStream | null>(null), alive = useRef(true), waiting = useRef(false), photo = useRef<HTMLInputElement>(null), counted = useRef(false), cache = useRef(new Map<string, string>()), job = useRef(0), log = useRef<Said[]>([]), begun = useRef(false), acts = useRef<Scene[] | null>(null);
  const open = openMissions(p.done).filter((m) => m.shop === id), mission = open[0], event = useGame((g) => EVENTS.find((e) => e.id === g.event && e.who === id)), bond = bondLevel(p.bonds[id]);
  const first = mission?.id === 'order_chai' && !event ? { say: FIRST_ORDER[learning][0], romanised: FIRST_ORDER[learning][1], meaning: FIRST_ORDER[comfortable][0] } : null;

  // Coming back to someone, they first ask for a word you learned before. Their own opening line waits until that's done.
  const [quiz, setQuiz] = useState<{ w: Word; state: Asked; missed: boolean } | null>(() => { const w = !event && !useGame.getState().demo && learning !== comfortable && p.bonds[id] ? wordFrom(p.words, learning, id) : null; return w && { w, state: 'ask', missed: false }; });
  const [gate] = useState(() => { let open!: () => void; const passed = new Promise<void>((r) => { open = r; }); return { open, passed }; }), closeQuiz = () => { setQuiz(null); setSaid(''); setError(''); gate.open(); };

  const say = useCallback(async (text: string, slow = false) => {
    if (!useProgress.getState().voices) { setState('idle'); return; }
    const n = ++job.current; stopVoice();
    const speaking = () => { setState('speaking'); set({ keeperSpeaking: true }); };
    try {
      if (useGame.getState().demo) { speaking(); if (!(await browserSay(text, learning, slow))) await new Promise((r) => setTimeout(r, 900)); return; }
      const a = await voiceFor(text, learning, id, slow); if (!alive.current || n !== job.current) return; speaking(); await playVoice(a);
    } catch (e) { if (alive.current && n === job.current && e instanceof CallError) { if (e.code === 'no_key') setDemo(true); else setError('No sound this time. The words are above.'); } }
    finally { if (alive.current && n === job.current) { set({ keeperSpeaking: false }); setState((v) => (v === 'speaking' || v === 'responding' ? 'idle' : v)); } }
  }, [id, learning, set, setDemo]);

  const show = (t: Turn) => { setLine({ text: t.spoken_response, roman: t.romanised, meaning: t.translation }); setIdeas(t.suggestions); setOver(t.conversation_status === 'finished'); };
  const context = () => ({ shop: id, comfortable, learning, level: p.level, mission: mission?.id ?? null, open: open.map((m) => m.id), event: event?.id ?? null, item: log.current.findLast((x) => x.turn.mission_progress.item)?.turn.mission_progress.item ?? '', bond, memory: p.memories[id] ?? [], history: history.current.slice(-24) });
  /** The scripted version of this chat. */
  const act = async () => { acts.current ??= await scenes(id, [event?.id, mission?.id], learning, comfortable); return acts.current; };
  const openScripted = async () => { const [a] = await act(); if (!a || !alive.current) return; setIdeas([offer(a)]); if (a.open[0]) { setLine({ text: a.open[0], roman: a.open[1], meaning: a.meaning.open }); void say(a.open[0]); } };

  useEffect(() => {
    alive.current = true; begun.current = false; forgetVoice();
    void (async () => { // a quick hello straight away, then their own opening line as soon as it's ready
      const line = first || useGame.getState().demo ? null : post<Turn>('converse', { ...context(), text: '-', arriving: true }).catch((e) => { if (e instanceof CallError && e.code === 'no_key') setDemo(true); return null; });
      await say(hello[0]); if (quiz) await gate.passed; const t = await line; if (!alive.current || begun.current) return;
      if (t) { history.current.push({ who: 'keeper', text: t.spoken_response }); show(t); void say(t.spoken_response); } else if (useGame.getState().demo) void openScripted();
    })();
    return () => { alive.current = false; forgetVoice(); job.current++; stopVoice(); if (rec.current?.state === 'recording') rec.current.stop(); stream.current?.getTracks().forEach((t) => t.stop()); set({ keeperSpeaking: false, recap: recapOf(id, log.current) }); log.current = []; };
  }, []); // eslint-disable-line
  useEffect(() => { set({ voice: LABEL[state === 'responding' ? 'processing' : state] }); return () => set({ voice: 'Walk up to a shop' }); }, [state, set]);

  const showWord = (missed: boolean) => { if (!quiz) return; if (quiz.state === 'ask') p.recalled(quiz.w, false); setQuiz({ ...quiz, state: 'shown', missed }); void say(quiz.w.word, true); };
  const check = (t: string) => {
    if (!quiz) return; setSaid(t); setError(''); setState('idle');
    if (!remembered(t, quiz.w)) { showWord(true); return; }
    if (quiz.state === 'ask') { p.recalled(quiz.w, true); rewardSound(); } setQuiz({ ...quiz, state: 'right', missed: quiz.state !== 'ask' });
  };
  const answer = async (text: string, fromList = false) => {
    const t = text.trim().slice(0, 400); if (!t || waiting.current) return; if (quiz) { check(t); return; } waiting.current = true; begun.current = true;
    stopVoice(); job.current++; set({ keeperSpeaking: false }); setSaid(t); setList(fromList); setAsking(false); setError(''); setExplained(null); setOver(false); setState('responding');
    try {
      let r: Turn | null = null, won: string[] = [], helped = false;
      if (!useGame.getState().demo) try { r = await post<Turn>('converse', { ...context(), text: t, list: fromList }); } catch (e) { if (e instanceof CallError && e.code === 'no_key') setDemo(true); else throw e; }
      if (!alive.current) return;
      if (r) {
        if (attempted(r, 'bargain', r.mission_progress.intents.includes('bargain'))) haggled.current = true;
        won = completed(id, t, r, haggled.current, useProgress.getState().done); helped = !!event && solved(event.id, t, r);
      } else {
        const [now, next] = await act(); if (!alive.current) return;
        if (!now) { setError('Demo mode has run out of lines. Talk to someone else.'); setState('idle'); return; }
        if (!matches(t, now)) { setError('Demo mode only knows the suggested reply.'); setIdeas([offer(now)]); setState('idle'); return; }
        acts.current!.shift(); r = demoTurn(now, next); if (now.key === mission?.id) won = [now.key]; helped = now.key === event?.id;
      }
      history.current.push({ who: 'user', text: t }, { who: 'keeper', text: r.spoken_response }); log.current.push({ said: t, turn: r });
      if (!counted.current) { counted.current = true; p.conversation(learning); }
      p.reward({ missions: won, event: helped ? event!.id : undefined, who: id, spokeIt: r.mission_progress.used_learning_language, words: r.vocabulary, remember: r.remember }, learning); if (won.length || helped) rewardSound(); if (helped) set({ event: null });
      setTurn(r); show(r); void say(r.spoken_response);
    } catch (e) { if (alive.current) { setError(e instanceof Error ? e.message : 'Try again.'); setState('idle'); } }
    finally { waiting.current = false; }
  };
  const listen = async () => {
    if (state === 'listening') { rec.current?.stop(); return; } if (state === 'processing' || state === 'responding') return;
    stopVoice(); job.current++; if (!quiz) begun.current = true; set({ keeperSpeaking: false }); setError('');
    if (demo) { setError('Demo mode can’t listen. Tap a suggested reply.'); return; }
    try {
      const m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); if (!alive.current) { m.getTracks().forEach((t) => t.stop()); return; } stream.current = m;
      const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((t) => MediaRecorder.isTypeSupported(t)), r = new MediaRecorder(m, type ? { mimeType: type } : undefined), parts: Blob[] = [], began = Date.now(); rec.current = r;
      const limit = setTimeout(() => r.state === 'recording' && r.stop(), 25000); let looks = 0, looking = false; setLive('');
      r.ondataavailable = async (e) => { // Dictate reads what's been said so far, so the words appear while you speak
        parts.push(e.data); if (r.state !== 'recording' || looking || looks > 11) return; looking = true; looks++;
        try { const { text } = await post<{ text: string }>('live', new Blob(parts, { type: r.mimeType.split(';')[0] })); if (alive.current && r.state === 'recording' && text) setLive(text); } catch { looks = 99; } finally { looking = false; }
      };
      r.onstop = async () => {
        clearTimeout(limit); m.getTracks().forEach((t) => t.stop()); if (!alive.current) return;
        if (Date.now() - began < 400) { setState('idle'); setError('That was too short. Tap, speak, then tap again.'); return; }
        setState('processing');
        const whole = new Blob(parts, { type: r.mimeType.split(';')[0] }); void rememberVoice(whole).then((enough) => alive.current && setMine(enough));
        try { const { text } = await post<{ text: string }>('transcribe', whole); if (alive.current) await answer(text); }
        catch (e) { if (alive.current) { if (e instanceof CallError && e.code === 'no_key') setDemo(true); setError(e instanceof Error ? e.message : 'Try again.'); setState('idle'); } }
      };
      r.start(1100); setState('listening'); tick();
    } catch (e) { setState('idle'); setError((e as Error).name === 'NotAllowedError' ? 'The microphone is blocked. Allow it in your browser, or type.' : 'No microphone found. Type instead.'); }
  };
  /** The coach's version of your line, spoken in your own voice. Only ever after you've said yes. */
  const asMe = async (text: string) => {
    if (!useProgress.getState().ownVoice) { setAsking(true); return; }
    const key = 'me' + text; stopVoice(); const n = ++job.current; set({ keeperSpeaking: false }); setState('idle'); setError(''); setCopying(true);
    try {
      let a = cache.current.get(key); if (!a) { const f = new FormData(); f.append('clip', myVoice(), 'voice.wav'); f.append('text', text); f.append('language', learning); a = (await post<{ audio: string }>('own-voice', f)).audio; cache.current.set(key, a); }
      if (alive.current && n === job.current) { setCopying(false); await playVoice(a); }
    } catch { if (alive.current && n === job.current) setError('Couldn’t copy your voice this time. Try again.'); } finally { if (alive.current) setCopying(false); }
  };
  const showList = async (f: File) => {
    stopVoice(); job.current++; set({ keeperSpeaking: false }); setError(''); setState('processing');
    try { const jpeg = await smaller(f).catch(() => { throw new Error('That photo won’t open. Try another one.'); }), { text } = await post<{ text: string }>('list', jpeg); if (alive.current) await answer(text, true); }
    catch (e) { if (alive.current) { if (e instanceof CallError && e.code === 'no_key') setDemo(true); setError(e instanceof Error ? e.message : 'Try again.'); setState('idle'); } }
  };
  const explain = async (word: string, meaning: string) => { setExplained({ word, text: meaning }); void say(word); if (demo) return; try { const { text } = await post<{ text: string }>('translate', { text: word, from: learning, to: comfortable }); if (alive.current) setExplained((x) => (x?.word === word && text.toLowerCase() !== meaning.toLowerCase() ? { word, text: `${meaning} (${text})` } : x)); } catch { /* the meaning is already showing */ } };
  const busy = state === 'processing' || state === 'responding', help = turn?.pronunciation_help, leave = () => set({ talking: null }), offers = first ? [first] : ideas, quiet = state === 'idle' || state === 'speaking';

  return (
    <section aria-label={`Talking to ${who.name}`} className="rise pointer-events-none fixed inset-x-0 bottom-0 flex flex-col items-center gap-3 p-3 sm:p-6">
      {(said || turn?.correction || state === 'listening') && <div className="pointer-events-auto max-h-[30vh] w-full max-w-2xl overflow-auto rounded-2xl bg-ink/85 px-5 py-3.5 text-cream xl:fixed xl:left-5 xl:top-24 xl:max-h-[60vh] xl:w-[calc(50vw-356px)] xl:max-w-[340px]">
        {state === 'listening' ? <p className="text-lg">{live || <span className="text-cream/70">Your words will appear here</span>}</p> : said && <p className="text-[15px]"><span className="text-cream/70">{list ? 'Your list ' : 'You said '}</span>{said}</p>}
        {turn && !busy && state !== 'listening' && !list && <><p className="mt-1 text-[15px] text-[#ffd98a]">{turn.slip && turn.correction ? turn.correction : turn.mission_progress.used_learning_language ? 'Well said.' : `In ${LANGUAGES[learning].name}, you could say:`}</p>
          {help?.phrase && <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-3"><button onClick={() => void say(help.phrase, true)} className="btn btn-small text-left"><span aria-hidden>▶ </span>{help.phrase}{help.romanised && <span className="font-body font-normal text-ink/75"> {help.romanised}</span>}<span className="sr-only">Hear it slowly</span></button>{mine && !demo && <button onClick={() => void asMe(help.phrase)} disabled={copying} className="btn btn-main btn-small">{copying ? 'Copying your voice…' : 'In my voice'}</button>}</div>}
          {asking && help?.phrase && <div className="mt-3 rounded-xl bg-cream/15 p-3 text-[15px]"><p>Your recordings from this chat go to Sarvam to copy your voice. This game doesn’t save them.</p><div className="mt-2.5 flex gap-2.5"><button onClick={() => { p.save({ ownVoice: true }); setAsking(false); void asMe(help.phrase); }} className="btn btn-main btn-tiny">Allow</button><button onClick={() => setAsking(false)} className="btn btn-tiny">Not now</button></div></div>}
          {!asking && !!turn.vocabulary.length && <div className="mb-1 mt-3 flex flex-wrap gap-2">{turn.vocabulary.map((v) => <button key={v.word} onClick={() => void explain(v.word, v.meaning)} className={`btn btn-tiny ${explained?.word === v.word ? 'btn-main' : ''}`}>{v.word}</button>)}{explained && <span className="self-center text-sm text-cream/85">{explained.text}</span>}</div>}</>}
      </div>}
      <div className="pointer-events-auto w-full max-w-2xl rounded-[28px] bg-cream p-4 shadow-[0_6px_0_#dcbd86,0_18px_50px_rgba(50,20,8,.45)] sm:p-5">
        <div className="flex items-start gap-4">
          <div aria-hidden className={`grid size-12 shrink-0 place-items-center rounded-full font-title text-xl font-extrabold `} style={{ background: who.colour[0], color: who.colour[1] }}>{who.name[0]}</div>
          <div className="min-w-0 flex-1" aria-live="polite">
            <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink/70"><b className="font-semibold text-ink">{who.name}</b>{LANGUAGES[learning].name}<span className="rounded-lg bg-white px-2 font-semibold text-ink">{BONDS[bond].name}</span>{demo && <span className="rounded-lg bg-mustard px-2 font-semibold text-ink">Demo mode</span>}</p>
            <p className={`mt-0.5 text-lg font-semibold leading-snug sm:text-2xl ${state === 'responding' ? 'opacity-40' : ''}`}>{line.text}</p>
            {line.roman && learning !== 'en-IN' && <p className="text-[15px] leading-snug text-ink/75">{line.roman}</p>}{learning !== comfortable && <p className="mt-1 text-[15px] leading-snug text-teal">{line.meaning}</p>}
          </div>
          <button onClick={() => void say(line.text)} disabled={busy || state === 'listening'} aria-label="Hear it again" title="Hear it again" className="btn btn-white btn-small btn-round grid size-11 shrink-0 place-items-center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" /></svg></button>
        </div>
        {quiz && quiet && <AskWord w={quiz.w} l={learning} state={quiz.state} missed={quiz.missed} onHear={() => void say(quiz.w.word, true)} onShow={() => showWord(false)} onNext={closeQuiz} next={`Talk to ${who.name}`} />}
        {quiet && !over && !quiz && <Replies items={offers} title={first ? 'Try saying' : 'You could say'} disabled={busy} same={learning === comfortable} onHear={(r) => { begun.current = true; void say(r.say, true); }} onSay={(r) => void answer(r.say)} />}
        {quiet && over && <div className="mt-4 flex flex-wrap items-center gap-3"><button onClick={leave} className="btn btn-main btn-small">See what you learned</button><p className="text-[15px]">Or keep talking below.</p></div>}
        <div className="mt-4 flex items-center gap-3">
          <button onClick={() => void listen()} disabled={busy} aria-label={LABEL[state === 'speaking' ? 'idle' : state]} className={`btn btn-round relative grid size-16 shrink-0 place-items-center ${state === 'listening' ? 'btn-live' : 'btn-main'}`}>{state === 'listening' && <span className="absolute inset-0 animate-ping rounded-full bg-teal/50 motion-reduce:hidden" />}<svg className="relative" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{state === 'listening' ? <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" /> : <><rect x="9" y="2.5" width="6" height="12" rx="3" fill="currentColor" /><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22" /></>}</svg></button>
          <form className="min-w-0 flex-1" onSubmit={(e) => { e.preventDefault(); if (!busy && typed.trim()) { void answer(typed); setTyped(''); } }}>
            <p className={`mb-1 text-sm ${error ? 'font-semibold text-rust' : 'text-ink/70'}`} role={error ? 'alert' : undefined}>{error || (state === 'responding' ? `${who.name} is responding…` : LABEL[state])}</p>
            <div className="flex gap-2"><input ref={photo} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void showList(f); }} /><input value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') e.currentTarget.blur(); e.stopPropagation(); }} maxLength={400} aria-label="Type what you want to say" placeholder="Or type here" className="min-w-0 flex-1 rounded-xl bg-white px-3.5 py-2 placeholder:text-ink/60" /><button disabled={busy || state === 'listening' || !typed.trim()} className="btn btn-white btn-small">Say</button></div>
          </form>
          <button onClick={leave} className="btn-link shrink-0 self-end text-rust">Leave</button>
        </div>
        {id === 'sabzi' && !demo && !quiz && <button onClick={() => photo.current?.click()} disabled={busy || state === 'listening'} className="btn btn-white btn-small mt-3 w-full">Show Lakshmi your shopping list</button>}
      </div>
    </section>
  );
}
