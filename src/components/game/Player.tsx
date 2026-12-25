'use client';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { PLAYER } from '@/data/characters';
import { SHOPS, shop } from '@/data/shops';
import { Human } from '@/lib/world/human';
import { pushOut } from '@/lib/world/layout';
import { step, tick } from '@/lib/audio/sounds';
import { live, useGame, useProgress } from '@/store/gameStore';

const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '');

export function Player() {
  const me = useMemo(() => new Human(PLAYER, 3), []), stride = useRef(0);
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (typing()) return;
      live.keys[e.code] = true;
      if (e.code.startsWith('Arrow')) e.preventDefault();
      const g = useGame.getState();
      if (e.code !== 'KeyE' || e.repeat || g.talking || g.panel || !useProgress.getState().onboarded) return;
      if (g.rooftop) g.set({ rooftop: false }); else if (g.near) { e.preventDefault(); tick(); g.set({ talking: g.near }); } else if (g.stairs && useProgress.getState().done.length >= 3) g.set({ rooftop: true });
    };
    const up = (e: KeyboardEvent) => { live.keys[e.code] = false; };
    const clear = () => { live.keys = {}; };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', clear);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear); };
  }, []);
  useFrame((s, delta) => {
    const dt = Math.min(delta, 0.05), g = useGame.getState(), k = live.keys;
    let mx = 0, mz = 0;
    if (!g.talking && !g.panel && !g.rooftop && useProgress.getState().onboarded) {
      mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + live.stick.x;
      mz = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0) + live.stick.y;
    }
    const len = Math.hypot(mx, mz), v = k.ShiftLeft || k.ShiftRight ? 5.2 : 3;
    let turn = live.heading;
    if (len > 0.08) {
      const n = Math.max(1, len), c = Math.cos(live.yaw), q = Math.sin(live.yaw), wx = (mx * c + mz * q) / n, wz = (-mx * q + mz * c) / n;
      [live.x, live.z] = pushOut(live.x + wx * v * dt, live.z + wz * v * dt, 0.34);
      turn = Math.atan2(wx, wz); me.pose = 'walk'; me.speed = v * Math.min(1, len); if ((stride.current += me.speed * dt) > 1.05) { stride.current = 0; step(); }
    } else if (g.talking) {
      const sh = shop(g.talking), e = 1 - Math.exp(-dt * 4); live.x += (sh.stand[0] - live.x) * e; live.z += (sh.stand[1] - live.z) * e;
      const [kx, , kz] = g.talking === 'chai' ? [-4.3, 0, 3.5] : g.talking === 'sabzi' ? [4.6, 0, -9] : [-1.55, 0, -33.7];
      turn = Math.atan2(kx - live.x, kz - live.z); me.pose = Math.hypot(sh.stand[0] - live.x, sh.stand[1] - live.z) > 0.15 ? 'walk' : 'idle'; me.speed = 1.5;
    } else me.pose = 'idle';
    const d = Math.atan2(Math.sin(turn - live.heading), Math.cos(turn - live.heading)); live.heading += d * (1 - Math.exp(-dt * 11));
    me.group.position.set(live.x, 0, live.z); me.group.rotation.y = live.heading; me.update(s.clock.elapsedTime, dt);
    const near = SHOPS.find((sh) => Math.hypot(live.x - sh.at[0], live.z - sh.at[1]) < sh.reach)?.id ?? null;
    if (near !== g.near) g.set({ near });
    const stairs = Math.hypot(live.x - 4.7, live.z + 16.4) < 1.7; if (stairs !== g.stairs) g.set({ stairs });
  });
  return <primitive object={me.group} />;
}
