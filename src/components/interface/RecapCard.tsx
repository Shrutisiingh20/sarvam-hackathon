'use client';
import { useEffect, useRef } from 'react';
import { CAST } from '@/data/cast';
import { hear } from '@/lib/audio/hear';
import { useGame, useProgress, type Recap } from '@/store/gameStore';

/** What a conversation taught you, shown once it's over. */
export function RecapCard({ r }: { r: Recap }) {
  const l = useProgress((p) => p.learning), close = () => useGame.getState().set({ recap: null }), btn = useRef<HTMLButtonElement>(null); useEffect(() => btn.current?.focus(), []);
  const slips = r.lines.filter((x) => x.slip && x.better).slice(-3), good = r.lines.filter((x) => !slips.includes(x) && x.better).slice(-3), h = 'mt-5 font-title text-lg font-extrabold';
  const play = (text: string) => <button onClick={() => void hear(text, l, r.who, true)} aria-label={`Hear ${text}`} className="btn btn-main btn-tiny btn-round grid size-8 shrink-0 place-items-center text-xs">▶</button>;
  return (
    <div role="dialog" aria-modal="true" aria-label={`Your chat with ${CAST[r.who].name}`} className="fixed inset-0 z-10 grid place-items-center overflow-auto bg-[#2a120a80] p-4" onClick={close}>
      <div onClick={(e) => e.stopPropagation()} className="rise w-full max-w-xl rounded-[28px] bg-cream p-6 shadow-[0_6px_0_#dcbd86,0_18px_50px_rgba(50,20,8,.45)]">
        <h2 className="font-title text-2xl font-extrabold leading-tight">Your chat with {CAST[r.who].name}</h2>
        {!!r.words.length && <><h3 className={h}>New words</h3><ul className="mt-2 grid gap-2 sm:grid-cols-2">{r.words.slice(-6).map((w) => <li key={w.word} className="flex items-center gap-2.5 rounded-2xl bg-white p-2">{play(w.word)}<span className="leading-tight"><b className="font-semibold">{w.word}</b>{w.romanised && <span className="text-ink/75"> {w.romanised}</span>}<span className="block text-sm text-teal">{w.meaning}</span></span></li>)}</ul></>}
        {!!slips.length && <><h3 className={h}>Try this next time</h3><ul className="mt-2 grid gap-2">{slips.map((x, i) => <li key={i} className="flex items-start gap-2.5 rounded-2xl bg-white p-2">{play(x.better)}<span className="leading-snug"><b className="font-semibold">{x.better}</b>{x.romanised && <span className="text-ink/75"> {x.romanised}</span>}<span className="block text-sm">{x.tip}</span></span></li>)}</ul></>}
        {!!good.length && <><h3 className={h}>Useful sentences</h3><ul className="mt-2 grid gap-2">{good.map((x, i) => <li key={i} className="flex items-center gap-2.5">{play(x.better)}<span className="leading-snug"><b className="font-semibold">{x.better}</b>{x.romanised && <span className="text-ink/75"> {x.romanised}</span>}</span></li>)}</ul></>}
        <div className="mt-6 flex items-center justify-between gap-3"><p className="text-sm text-ink/75">Words are saved in your wordbook.</p><button ref={btn} onClick={close} className="btn btn-main btn-small">Back to the bazaar</button></div>
      </div>
    </div>
  );
}
