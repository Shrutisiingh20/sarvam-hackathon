'use client';
import { useState } from 'react';
import { LANGUAGES } from '@/data/languages';
import { shop } from '@/data/shops';
import { MISSIONS } from '@/lib/game/missions';
import { useProgress } from '@/store/gameStore';
export function MissionPanel() {
  const { done, learning } = useProgress(), [open, setOpen] = useState(false), m = MISSIONS.find((x) => !done.includes(x.id));
  return (
    <div className="fixed left-5 top-24 max-sm:top-32 w-[min(290px,calc(100vw-40px))] rounded-[18px] bg-cream p-4 shadow-[0_5px_0_#dcbd86,0_12px_24px_rgba(50,20,8,.3)]">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="w-full text-left"><b className="block font-title text-lg font-extrabold leading-tight">{m ? m.title : 'Every mission done'}</b><span className="block text-[15px] leading-snug">{m ? m.description : 'Keep chatting to collect new words.'}</span>
        <span className="mt-2.5 flex gap-1.5" role="img" aria-label={`${done.length} of ${MISSIONS.length} missions done`}>{MISSIONS.map((x) => <span key={x.id} className={`h-1.5 flex-1 rounded-full ${done.includes(x.id) ? 'bg-teal' : 'bg-ink/20'}`} />)}</span></button>
      {open && <div className="rise mt-3 text-[15px] leading-snug">{m && <p><b className="font-semibold">Hint:</b> {m.hint}<br />{m.difficulty}, in {LANGUAGES[learning].name}, at {shop(m.shop).english}. {m.xp} XP and {m.coins} coins.</p>}<ul className="mt-2">{MISSIONS.map((x) => <li key={x.id} className={done.includes(x.id) ? 'text-teal' : 'text-ink/75'}>{done.includes(x.id) ? '✓ ' : ''}{x.title}</li>)}</ul></div>}
    </div>
  );
}
