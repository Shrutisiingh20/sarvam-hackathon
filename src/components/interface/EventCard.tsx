'use client';
import { useEffect } from 'react';
import { CAST } from '@/data/cast';
import { EVENTS } from '@/data/events';
import { tick } from '@/lib/audio/sounds';
import { useGame, useProgress } from '@/store/gameStore';

const FIRST = 25, GAP = 50, STAYS = 240; // seconds
/** Every so often, someone in the bazaar needs a hand. */
export function EventCard() {
  const event = useGame((g) => EVENTS.find((e) => e.id === g.event)), started = useProgress((p) => p.done.length > 0);
  useEffect(() => {
    if (!started) return; let wait = FIRST, left = STAYS;
    const t = setInterval(() => {
      const g = useGame.getState(); if (g.talking || g.panel || g.recap || g.roof || g.moving) return;
      if (g.event) { wait = GAP; if (--left <= 0) g.set({ event: null }); return; }
      if (--wait > 0) return; const lately = useProgress.getState().solved.slice(-6), open = EVENTS.filter((e) => !lately.includes(e.id) && e.who !== g.near); if (!open.length) return;
      left = STAYS; g.set({ event: open[Math.floor(Math.random() * open.length)].id }); tick();
    }, 1000);
    return () => clearInterval(t);
  }, [started]);
  if (!event) return null;
  return <div role="status" className="rise mt-3 flex items-start gap-3 rounded-[18px] bg-white p-3.5 shadow-[0_5px_0_#dcbd86,0_12px_24px_rgba(50,20,8,.3)]"><span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-[#d9421f] font-title text-lg font-extrabold text-white">!</span><span className="leading-snug"><b className="block font-title font-extrabold leading-tight">{event.title}</b><span className="text-[15px]">{event.goal}</span><span className="sr-only"> Find {CAST[event.who].name} on the map.</span></span></div>;
}
