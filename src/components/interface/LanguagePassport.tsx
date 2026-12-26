'use client';
import { useEffect, useRef } from 'react';
import { BONDS, bondLevel, CAST, type TalkId } from '@/data/cast';
import { LANGUAGES, type Lang } from '@/data/languages';
import { MISSIONS } from '@/lib/game/missions';
import { known } from '@/lib/game/recall';
import { streak, useGame, useProgress } from '@/store/gameStore';

const INK = ['#a8321f', '#1f7a72', '#33548f', '#8a2f68', '#8a5a12'];
export function LanguagePassport() {
  const p = useProgress(), close = () => useGame.getState().set({ panel: null }), btn = useRef<HTMLButtonElement>(null); useEffect(() => btn.current?.focus(), []);
  const langs = Object.entries(p.talks) as [Lang, number][], friends = (Object.entries(p.bonds) as [TalkId, number][]).sort((a, b) => b[1] - a[1]).slice(0, 8), row = 'flex justify-between border-b border-dashed border-ink/25 py-1.5';
  return (
    <div role="dialog" aria-modal="true" aria-label="Language passport" className="fixed inset-0 grid place-items-center overflow-auto bg-[#2a120acc] p-4" onClick={close}>
      <div onClick={(e) => e.stopPropagation()} className="rise w-full max-w-4xl rounded-2xl bg-[#6d1f2b] p-2.5 shadow-2xl sm:p-3.5">
        <div className="grid overflow-hidden rounded-lg md:grid-cols-2" style={{ backgroundColor: '#f7e8c9', backgroundImage: 'repeating-radial-gradient(circle at 0 100%, transparent 0 13px, rgba(168,50,31,.055) 13px 14px), repeating-radial-gradient(circle at 100% 0, transparent 0 13px, rgba(31,122,114,.06) 13px 14px)' }}>
          <div className="p-6 md:border-r md:border-ink/20 md:shadow-[inset_-22px_0_26px_-20px_rgba(70,30,10,.4)]">
            <h2 className="font-title text-3xl font-extrabold leading-none text-[#6d1f2b]">भाषा पासपोर्ट</h2><p className="text-sm">Language passport of Bol Bazaar</p>
            <dl className="mt-5 text-[17px]"><div className={row}><dt>Learning</dt><dd className="font-semibold">{LANGUAGES[p.learning].name} {LANGUAGES[p.learning].native !== LANGUAGES[p.learning].name && LANGUAGES[p.learning].native}</dd></div><div className={row}><dt>Conversations</dt><dd className="font-semibold">{langs.reduce((a, [, n]) => a + n, 0)}</dd></div><div className={row}><dt>Missions</dt><dd className="font-semibold">{p.done.length} of {MISSIONS.length}</dd></div><div className={row}><dt>Words met</dt><dd className="font-semibold">{p.words.length}</dd></div><div className={row}><dt>Words you can say</dt><dd className="font-semibold">{known(p.words).length}</dd></div><div className={row}><dt>Day streak</dt><dd className="font-semibold">{streak(p.days)}</dd></div></dl>
            {!!langs.length && <p className="mt-3 text-sm">{langs.map(([l, n]) => `${LANGUAGES[l].name}: ${n}`).join(', ')}</p>}
            <h3 className="mt-5 font-title text-xl font-extrabold">Friends</h3>
            {friends.length ? <ul className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1">{friends.map(([id, n]) => <li key={id}><b className="font-semibold">{CAST[id].name}</b> {BONDS[bondLevel(n)].name}</li>)}</ul> : <p className="mt-1">People you talk to often will become friends.</p>}
          </div>
          <div className="min-h-80 p-6"><h3 className="font-title text-xl font-extrabold">Stamps</h3>
            {p.stamps.length ? <ul className="mt-4 flex flex-wrap gap-4">{p.stamps.map((s, i) => { const c = INK[i % INK.length], l = LANGUAGES[s.mark as Lang]; return <li key={s.id} style={{ color: c, borderColor: c, transform: `rotate(${((i * 37) % 23) - 11}deg)` }} className={`grid size-[118px] place-content-center border-[3px] p-2 text-center opacity-85 mix-blend-multiply outline-2 -outline-offset-8 outline-dashed ${i % 3 === 1 ? 'rounded-xl' : 'rounded-full'}`}><span className="font-title text-xl font-extrabold leading-tight">{l ? l.native : s.mark}</span><span className="text-xs font-semibold leading-tight">{s.label}</span><span className="text-[11px]">{s.on}</span></li>; })}</ul> : <p className="mt-2">Talk to a shopkeeper to earn your first stamp.</p>}
          </div>
        </div>
        <button ref={btn} onClick={close} className="btn btn-main btn-small mx-auto mb-2 mt-3.5 block">Close</button>
      </div>
    </div>
  );
}
