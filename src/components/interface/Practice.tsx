'use client';
import { useEffect, useRef, useState } from 'react';
import type { Lang } from '@/data/languages';
import { hear } from '@/lib/audio/hear';
import { listen, micProblem } from '@/lib/audio/listen';
import { reward, stopVoice, tick } from '@/lib/audio/sounds';
import { remembered } from '@/lib/game/recall';
import { useProgress, type Word } from '@/store/gameStore';
import { AskWord, type Asked } from './AskWord';

/** A short round of words from your wordbook, said out loud. */
export function Practice({ words, l, onDone }: { words: Word[]; l: Lang; onDone: () => void }) {
  const recalled = useProgress((p) => p.recalled), [n, setN] = useState(0), [state, setState] = useState<Asked>('ask'), [missed, setMissed] = useState(false), [score, setScore] = useState(0), [mic, setMic] = useState<'idle' | 'on' | 'busy'>('idle'), [typed, setTyped] = useState(''), [note, setNote] = useState('');
  const stop = useRef<(() => void) | null>(null), alive = useRef(true), w = words[n]; useEffect(() => { alive.current = true; return () => { alive.current = false; stop.current?.(); stopVoice(); }; }, []);
  const play = () => void hear(w.word, l, w.from, true), next = () => { stop.current?.(); setN(n + 1); setState('ask'); setMissed(false); setNote(''); setTyped(''); };
  const show = (wrong: boolean) => { recalled(w, false); setMissed(wrong); setState('shown'); play(); };
  const check = (said: string) => { setNote(`You said “${said}”`); if (remembered(said, w)) { if (state === 'ask') { recalled(w, true); setScore(score + 1); reward(); } setMissed(state !== 'ask'); setState('right'); } else if (state === 'ask') show(true); else { setMissed(true); play(); } };
  const talk = async () => {
    if (mic === 'on') { stop.current?.(); return; } stopVoice(); setNote('');
    try { const r = await listen(); if (!alive.current) { r.stop(); r.text.catch(() => {}); return; } stop.current = r.stop; setMic('on'); tick(); const at = n; const text = await r.text.finally(() => { stop.current = null; if (alive.current) setMic('idle'); }); if (alive.current && at === n) check(text); }
    catch (e) { if (alive.current) { setMic('idle'); setNote(e instanceof DOMException ? micProblem(e) : (e as Error).message); } }
  };
  if (!w) return <div className="mt-5"><p className="font-title text-2xl font-extrabold">You remembered {score} of {words.length}</p><p className="mt-1 text-lg">{score === words.length ? 'These will come back in a day or more.' : 'The ones you missed will come back in ten minutes.'}</p><button autoFocus onClick={onDone} className="btn btn-main btn-small mt-4">Back to your words</button></div>;
  return (
    <div className="mt-2">
      <p className="text-ink/75">Word {n + 1} of {words.length}</p>
      <AskWord w={w} l={l} state={state} missed={missed} onHear={play} onShow={() => show(false)} onNext={next} next="Next word" />
      {state !== 'right' && <div className="mt-4 flex items-center gap-3">
        <button onClick={() => void talk()} aria-label={mic === 'on' ? 'Listening… tap when done' : 'Tap to speak'} className={`btn btn-round grid size-14 shrink-0 place-items-center ${mic === 'on' ? 'btn-live' : 'btn-main'}`}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{mic === 'on' ? <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" /> : <><rect x="9" y="2.5" width="6" height="12" rx="3" fill="currentColor" /><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22" /></>}</svg></button>
        <form className="flex min-w-0 flex-1 gap-2" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) { check(typed.trim()); setTyped(''); } }}><input value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => e.key !== 'Escape' && e.stopPropagation()} maxLength={80} aria-label="Type the word" placeholder="Or type here" className="min-w-0 flex-1 rounded-xl bg-white px-3.5 py-2 placeholder:text-ink/60" /><button disabled={!typed.trim() || mic === 'on'} className="btn btn-white btn-small">Say</button></form>
      </div>}
      <p role="status" className="mt-3 min-h-6 text-[15px] text-ink/75">{mic === 'on' ? 'Listening… tap when done' : note}</p>
    </div>
  );
}
