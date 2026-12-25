'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { demoOrdered, demoReady, demoTurn } from '@/data/demo';
import { FIRST_ORDER } from '@/data/firstOrder';
import { GREETINGS } from '@/data/greetings';
import { LANGUAGES } from '@/data/languages';
import { shop } from '@/data/shops';
import { CallError, post } from '@/lib/api';
import { playVoice, reward as rewardSound, stopVoice, tick } from '@/lib/audio/sounds';
import { forgetVoice, myVoice, rememberVoice, smaller } from '@/lib/audio/recording';
import type { Turn } from '@/lib/game/interactions';
import { MISSIONS } from '@/lib/game/missions';
import { attempted, completed } from '@/lib/game/progression';
import { useGame, useProgress, type ShopId } from '@/store/gameStore';

type State = 'idle' | 'listening' | 'processing' | 'responding' | 'speaking';
const LABEL: Record<State, string> = { idle: 'Tap to speak', listening: 'Listening… tap when done', processing: 'Processing…', responding: 'is responding…', speaking: 'Speaking…' };
const FACE: Record<ShopId, string> = { chai: 'bg-[#e3ad3c]', sabzi: 'bg-[#3d8a58] text-cream', kapde: 'bg-[#8f2a4c] text-cream' };

export function ConversationPanel({ id }: { id: ShopId }) {
  const s = shop(id), p = useProgress(), { learning, comfortable } = p, set = useGame((g) => g.set);
  const hello = GREETINGS[learning][id];
  const [state, setState] = useState<State>('idle'), [line, setLine] = useState({ text: hello[0], roman: hello[1], meaning: GREETINGS[comfortable][id][0] });
  const [said, setSaid] = useState(''), [turn, setTurn] = useState<Turn | null>(null), [error, setError] = useState(''), [typed, setTyped] = useState(''), [demo, setDemo] = useState(false), [live, setLive] = useState(''), [list, setList] = useState(false), [mine, setMine] = useState(false), [asking, setAsking] = useState(false), [copying, setCopying] = useState(false), [explained, setExplained] = useState<{ word: string; text: string } | null>(null);
  const history = useRef<{ who: 'user' | 'keeper'; text: string }[]>([{ who: 'keeper', text: hello[0] }]), haggled = useRef(false), rec = useRef<MediaRecorder | null>(null), stream = useRef<MediaStream | null>(null), alive = useRef(true), waiting = useRef(false), photo = useRef<HTMLInputElement>(null), counted = useRef(false), cache = useRef(new Map<string, string>()), job = useRef(0);
  const mission = MISSIONS.find((m) => m.shop === id && !p.done.includes(m.id));

  const say = useCallback(async (text: string, slow = false) => {
    if (!useProgress.getState().voices) { setState('idle'); return; }
    const n = ++job.current, key = text + slow; stopVoice();
    try {
      let a = cache.current.get(key); if (!a) { a = (await post<{ audio: string }>('speak', { text, language: learning, shop: id, slow })).audio; cache.current.set(key, a); }
      if (!alive.current || n !== job.current) return;
      setState('speaking'); set({ keeperSpeaking: true }); await playVoice(a);
    } catch (e) { if (alive.current && n === job.current && e instanceof CallError) { if (e.code === 'no_key') setDemo(true); else setError('No sound this time. The words are above.'); } }
    finally { if (alive.current && n === job.current) { set({ keeperSpeaking: false }); setState((v) => (v === 'speaking' || v === 'responding' ? 'idle' : v)); } }
  }, [id, learning, set]);

  useEffect(() => { alive.current = true; forgetVoice(); void say(hello[0]); return () => { alive.current = false; forgetVoice(); job.current++; stopVoice(); if (rec.current?.state === 'recording') rec.current.stop(); stream.current?.getTracks().forEach((t) => t.stop()); set({ keeperSpeaking: false }); }; }, []); // eslint-disable-line
  useEffect(() => { set({ voice: LABEL[state === 'responding' ? 'processing' : state] }); return () => set({ voice: 'Walk up to a shop' }); }, [state, set]);

  const answer = async (text: string, fromList = false) => {
    const t = text.trim().slice(0, 400); if (!t || waiting.current) return; waiting.current = true;
    stopVoice(); job.current++; set({ keeperSpeaking: false }); setSaid(t); setList(fromList); setAsking(false); setError(''); setExplained(null); setState('responding');
    try {
      let r: Turn | null = null;
      const scripted = () => (id === 'chai' ? demoTurn(t, learning, comfortable, demoOrdered(learning, history.current.filter((h) => h.who === 'keeper').map((h) => h.text))) : null);
      const noScript = id === 'chai' && demoReady(learning) ? 'Demo mode: try asking for one chai.' : 'Demo mode only covers the chai stall in Hindi and Kannada.';
      if (demo) r = scripted();
      else try { r = await post<Turn>('converse', { shop: id, text: t, comfortable, learning, level: p.level, mission: mission?.id ?? null, list: fromList, history: history.current.slice(-10) }); }
      catch (e) { if (e instanceof CallError && e.code === 'no_key') { setDemo(true); r = scripted(); } else throw e; }
      if (!alive.current) return; if (!r) { setError(noScript); setState('idle'); return; }
      if (attempted(r, 'bargain', r.mission_progress.intents.includes('bargain'))) haggled.current = true;
      const won = completed(id, t, r, haggled.current, useProgress.getState().done);
      history.current.push({ who: 'user', text: t }, { who: 'keeper', text: r.spoken_response });
      if (!counted.current) { counted.current = true; p.conversation(learning); }
      p.reward(won, r.mission_progress.used_learning_language, r.vocabulary, learning); if (won.length) rewardSound();
      setTurn(r); setLine({ text: r.spoken_response, roman: r.romanised, meaning: r.translation }); if (demo) setState('idle'); else void say(r.spoken_response);
    } catch (e) { if (alive.current) { setError(e instanceof Error ? e.message : 'Try again.'); setState('idle'); } }
    finally { waiting.current = false; }
  };
  const listen = async () => {
    if (state === 'listening') { rec.current?.stop(); return; } if (state === 'processing' || state === 'responding') return;
    stopVoice(); job.current++; set({ keeperSpeaking: false }); setError('');
    if (demo) { setError('Demo mode can’t listen. Type instead.'); return; }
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
  const first = mission?.id === 'order_chai' ? FIRST_ORDER[learning] : null;
  const explain = async (word: string, meaning: string) => { setExplained({ word, text: meaning }); void say(word); if (demo) return; try { const { text } = await post<{ text: string }>('translate', { text: word, from: learning, to: comfortable }); if (alive.current) setExplained((x) => (x?.word === word && text.toLowerCase() !== meaning.toLowerCase() ? { word, text: `${meaning} (${text})` } : x)); } catch { /* the meaning is already showing */ } };
  const busy = state === 'processing' || state === 'responding', help = turn?.pronunciation_help;

  return (
    <section aria-label={`Talking to ${s.keeper}`} className="rise pointer-events-none fixed inset-x-0 bottom-0 flex flex-col items-center gap-3 p-3 sm:p-6">
      {(said || turn?.correction || state === 'listening') && <div className="pointer-events-auto max-h-[34vh] w-full max-w-2xl overflow-auto rounded-2xl bg-ink/85 px-5 py-3.5 text-cream">
        {state === 'listening' ? <p className="text-lg">{live || <span className="text-cream/70">Your words will appear here</span>}</p> : said && <p className="text-[15px]"><span className="text-cream/70">{list ? 'Your list ' : 'You said '}</span>{said}</p>}
        {turn && !busy && state !== 'listening' && !list && <>{turn.correction && <p className="mt-1 text-[15px] text-[#ffd98a]">{turn.correction}</p>}
          {help?.phrase && <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-3"><button onClick={() => void say(help.phrase, true)} className="btn btn-small text-left"><span aria-hidden>▶ </span>{help.phrase}{help.romanised && <span className="font-body font-normal text-ink/75"> {help.romanised}</span>}<span className="sr-only">Hear it slowly</span></button>{mine && !demo && <button onClick={() => void asMe(help.phrase)} disabled={copying} className="btn btn-main btn-small">{copying ? 'Copying your voice…' : 'In my voice'}</button>}</div>}
          {asking && help?.phrase && <div className="mt-3 rounded-xl bg-cream/15 p-3 text-[15px]"><p>Your recordings from this chat go to Sarvam to copy your voice. This game doesn’t save them.</p><div className="mt-2.5 flex gap-2.5"><button onClick={() => { p.save({ ownVoice: true }); setAsking(false); void asMe(help.phrase); }} className="btn btn-main btn-tiny">Allow</button><button onClick={() => setAsking(false)} className="btn btn-tiny">Not now</button></div></div>}
          {!asking && !!turn.vocabulary.length && <div className="mb-1 mt-3 flex flex-wrap gap-2">{turn.vocabulary.map((v) => <button key={v.word} onClick={() => void explain(v.word, v.meaning)} className={`btn btn-tiny ${explained?.word === v.word ? 'btn-main' : ''}`}>{v.word}</button>)}{explained && <span className="self-center text-sm text-cream/85">{explained.text}</span>}</div>}</>}
      </div>}
      <div className="pointer-events-auto w-full max-w-2xl rounded-[28px] bg-cream p-4 shadow-[0_6px_0_#dcbd86,0_18px_50px_rgba(50,20,8,.45)] sm:p-5">
        <div className="flex items-start gap-4">
          <div aria-hidden className={`grid size-12 shrink-0 place-items-center rounded-full font-title text-xl font-extrabold ${FACE[id]}`}>{s.keeper[0]}</div>
          <div className="min-w-0 flex-1" aria-live="polite">
            <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink/70"><b className="font-semibold text-ink">{s.keeper}</b>{LANGUAGES[learning].name}{demo && <span className="rounded bg-mustard px-1.5 font-semibold text-ink">Demo mode</span>}</p>
            <p className={`mt-0.5 text-lg font-semibold leading-snug sm:text-2xl ${state === 'responding' ? 'opacity-40' : ''}`}>{line.text}</p>
            {line.roman && learning !== 'en-IN' && <p className="text-[15px] leading-snug text-ink/75">{line.roman}</p>}{learning !== comfortable && <p className="mt-1 text-[15px] leading-snug text-teal">{line.meaning}</p>}
          </div>
          <button onClick={() => void say(line.text)} disabled={busy || state === 'listening' || demo} aria-label="Hear it again" title="Hear it again" className="btn btn-white btn-small btn-round grid size-11 shrink-0 place-items-center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" /></svg></button>
        </div>
        {first && !busy && state !== 'listening' && <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2"><span className="font-semibold">Try saying</span><button onClick={() => void say(first[0], true)} disabled={demo} className="btn btn-white btn-small text-left"><span aria-hidden>▶ </span>{first[0]}{first[1] && <span className="font-body font-normal text-ink/75"> {first[1]}</span>}<span className="sr-only">Hear it slowly</span></button></div>}
        <div className="mt-4 flex items-center gap-3">
          <button onClick={() => void listen()} disabled={busy} aria-label={LABEL[state === 'speaking' ? 'idle' : state]} className={`btn btn-round relative grid size-16 shrink-0 place-items-center ${state === 'listening' ? 'btn-live' : 'btn-main'}`}>{state === 'listening' && <span className="absolute inset-0 animate-ping rounded-full bg-teal/50 motion-reduce:hidden" />}<svg className="relative" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{state === 'listening' ? <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" /> : <><rect x="9" y="2.5" width="6" height="12" rx="3" fill="currentColor" /><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22" /></>}</svg></button>
          <form className="min-w-0 flex-1" onSubmit={(e) => { e.preventDefault(); if (!busy && typed.trim()) { void answer(typed); setTyped(''); } }}>
            <p className={`mb-1 text-sm ${error ? 'font-semibold text-rust' : 'text-ink/70'}`} role={error ? 'alert' : undefined}>{error || (state === 'responding' ? `${s.keeper} is responding…` : LABEL[state])}</p>
            <div className="flex gap-2"><input ref={photo} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void showList(f); }} /><input value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') e.currentTarget.blur(); e.stopPropagation(); }} maxLength={400} aria-label="Type what you want to say" placeholder="Or type here" className="min-w-0 flex-1 rounded-xl bg-white px-3.5 py-2 placeholder:text-ink/60" /><button disabled={busy || state === 'listening' || !typed.trim()} className="btn btn-white btn-small">Say</button></div>
          </form>
          <button onClick={() => set({ talking: null })} className="btn-link shrink-0 self-end text-rust">Leave</button>
        </div>
        {id === 'sabzi' && !demo && <button onClick={() => photo.current?.click()} disabled={busy || state === 'listening'} className="btn btn-white btn-small mt-4 w-full">Show Lakshmi your shopping list</button>}
      </div>
    </section>
  );
}
