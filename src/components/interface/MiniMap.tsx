'use client';
import { useEffect, useRef } from 'react';
import { SHOPS } from '@/data/shops';
import { MISSIONS, ROOFTOP_AT } from '@/lib/game/missions';
import { colliders } from '@/lib/world/layout';
import { live, useProgress, type ShopId } from '@/store/gameStore';

const COLOUR: Record<ShopId, [string, string]> = { chai: ['#e3ad3c', '#33211a'], sabzi: ['#3d8a58', '#fff3da'], kapde: ['#8f2a4c', '#fff3da'] };
const SIZE = 200, R = SIZE / 2, SCALE = 5.2; // pixels for each metre

/** A round map that turns with the camera. You are the arrow; the ringed shop is where your next mission is. */
export function MiniMap() {
  const box = useRef<HTMLCanvasElement>(null), done = useProgress((p) => p.done), label = useRef<HTMLParagraphElement>(null);
  const target = SHOPS.find((s) => s.id === MISSIONS.find((m) => !done.includes(m.id))?.shop);
  useEffect(() => {
    const el = box.current!, c = el.getContext('2d')!, dpr = Math.min(2, window.devicePixelRatio || 1); el.width = el.height = SIZE * dpr;
    const font = getComputedStyle(document.body).getPropertyValue('--font-display') || 'sans-serif'; let id = 0, last = 0;
    const draw = (now: number) => {
      id = requestAnimationFrame(draw); if (now - last < 33) return; last = now;
      const cos = Math.cos(live.yaw), sin = Math.sin(live.yaw), k = SCALE * dpr;
      const spot = (x: number, z: number) => { const dx = x - live.x, dz = z - live.z; return [(dx * cos - dz * sin) * SCALE, (dx * sin + dz * cos) * SCALE]; };
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#b9764a'; c.fillRect(0, 0, el.width, el.height);
      c.setTransform(cos * k, sin * k, -sin * k, cos * k, R * dpr - (live.x * cos - live.z * sin) * k, R * dpr - (live.x * sin + live.z * cos) * k);
      c.fillStyle = '#f3d6a0'; c.fillRect(-5.4, -21, 10.8, 47); c.fillRect(-13, -37.5, 25.7, 19); // the lane and the square
      for (const b of colliders) { c.fillStyle = (b.h ?? 3) >= 5 ? '#b9764a' : '#d9a868'; c.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d); }
      c.setTransform(dpr, 0, 0, dpr, R * dpr, R * dpr);
      const pin = (x: number, z: number, bg: string, fg: string, text: string, aim: boolean) => {
        let [px, py] = spot(x, z); const d = Math.hypot(px, py), edge = R - 17; if (d > edge) { px *= edge / d; py *= edge / d; }
        if (aim) { c.beginPath(); c.arc(px, py, 13.5 + Math.sin(now / 260) * 1.8, 0, 7); c.fillStyle = '#ffc233'; c.fill(); }
        c.beginPath(); c.arc(px, py, 10, 0, 7); c.fillStyle = bg; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff3da'; c.stroke();
        c.fillStyle = fg; c.font = `800 13px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, px, py + 1);
      };
      if (done.length >= ROOFTOP_AT) pin(4.7, -16.4, '#33548f', '#fff3da', '↑', false);
      for (const s of SHOPS) if (s !== target) pin(s.at[0], s.at[1], ...COLOUR[s.id], s.keeper[0], false);
      if (target) pin(target.at[0], target.at[1], ...COLOUR[target.id], target.keeper[0], true);
      c.rotate(Math.PI - (live.heading - live.yaw)); c.beginPath(); c.moveTo(0, -11); c.lineTo(8, 8); c.lineTo(0, 4); c.lineTo(-8, 8); c.closePath(); c.fillStyle = '#a8321f'; c.fill(); c.lineWidth = 2.5; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.stroke();
      if (label.current && target) { const t = `${target.keeper}, ${Math.round(Math.hypot(target.at[0] - live.x, target.at[1] - live.z))} m`; if (label.current.textContent !== t) label.current.textContent = t; }
    };
    id = requestAnimationFrame(draw); return () => cancelAnimationFrame(id);
  }, [target, done]);
  return (
    <div className="pointer-events-none fixed bottom-6 left-5 w-[200px] pointer-coarse:w-32 max-sm:w-32">
      <canvas ref={box} role="img" aria-label={target ? `Map. Your next mission is with ${target.keeper}.` : 'Map of the bazaar'} className="block aspect-square w-full rounded-full border-[6px] border-cream shadow-[0_6px_0_#dcbd86,0_14px_26px_rgba(50,20,8,.45)]" />
      {target && <p ref={label} aria-hidden className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-xl bg-mustard px-3 py-0.5 font-title text-sm font-extrabold shadow-[0_3px_0_#c98509]" />}
    </div>
  );
}
