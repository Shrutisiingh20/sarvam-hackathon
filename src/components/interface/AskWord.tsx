'use client';
import { LANGUAGES, type Lang } from '@/data/languages';
import type { Word } from '@/store/gameStore';

export type Asked = 'ask' | 'right' | 'shown';
/** "Remember this?" One word you've met before, asked for from its meaning. */
export function AskWord({ w, l, state, missed, onHear, onShow, onNext, next }: { w: Word; l: Lang; state: Asked; missed: boolean; onHear: () => void; onShow: () => void; onNext: () => void; next: string }) {
  return (
    <div className="mt-4 rounded-2xl bg-white p-4" aria-live="polite">
      {state === 'ask' ? <><p className="font-title text-lg font-extrabold leading-tight">Remember this?</p><p className="mt-1 text-lg">How do you say <b className="font-semibold text-teal">“{w.meaning}”</b> in {LANGUAGES[l].name}?</p></>
        : <div className="flex items-center gap-3"><button onClick={onHear} aria-label={`Hear ${w.word}`} className="btn btn-main btn-tiny btn-round grid size-10 shrink-0 place-items-center text-sm">▶</button><p className="leading-tight"><span className={`block text-[15px] font-semibold ${state === 'right' ? 'text-teal' : 'text-rust'}`}>{state === 'right' ? (missed ? 'That’s it!' : 'You remembered! +5 XP') : missed ? 'Not quite. Listen, then say it.' : 'Listen, then say it.'}</span><b className="font-title text-xl font-extrabold">{w.word}</b>{w.romanised && <span className="text-ink/75"> {w.romanised}</span>}<span className="text-teal"> {w.meaning}</span></p></div>}
      <div className="mt-3 flex flex-wrap gap-2.5">{state === 'ask' && <button onClick={onShow} className="btn btn-small">Show me</button>}<button onClick={onNext} className={`btn btn-small ${state === 'ask' ? '' : 'btn-main'}`}>{state === 'ask' ? 'Skip' : next}</button></div>
    </div>
  );
}
