'use client';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { isShop, type TalkId } from '@/data/cast';
import { DRIVER } from '@/data/auto';
import { KEEPERS, PLAYER } from '@/data/characters';
import { THINGS } from '@/data/objects';
import { SHOPS, shop } from '@/data/shops';
import { climb } from '@/lib/game/climb';
import { Human } from '@/lib/world/human';
import { pushOut, STAIRS } from '@/lib/world/layout';
import { step, tick } from '@/lib/audio/sounds';
import { live, useGame } from '@/store/gameStore';

const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '');

const busy = (g: ReturnType<typeof useGame.getState>) => !!(g.talking || g.ride || g.panel || g.recap || g.moving || !g.entered);
/** Whoever you're standing closest to. A shopkeeper wins unless you're clearly beside someone else. */
function whoIsNear(): TalkId | null {
  let best: TalkId | null = null, score = 1;
  for (const s of SHOPS) { if (s.floor !== live.floor) continue; const d = Math.hypot(live.x - s.at[0], live.z - s.at[1]) / s.reach; if (d < score) { score = d; best = s.id; } }
  if (best) score *= 0.6; if (!live.floor) for (const [id, w] of Object.entries(live.people)) { const d = Math.hypot(live.x - w.x, live.z - w.z) / 1.75; if (d < score) { score = d; best = id as TalkId; } }
  return best;
}

export function Player() {
  const me = useMemo(() => new Human(PLAYER, 3), []), stride = useRef(0);
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (typing()) return;
      live.keys[e.code] = true;
      if (e.code.startsWith('Arrow')) e.preventDefault();
      const g = useGame.getState();
      if (e.code !== 'KeyE' || e.repeat || busy(g)) return;
      if (g.near) { e.preventDefault(); tick(); g.set({ talking: g.near, looking: null }); } else if (g.nearAuto) { e.preventDefault(); tick(); g.set({ ride: true, looking: null }); } else if (g.stairs) climb(); else if (g.thing) g.set({ looking: g.looking ? null : g.thing });
    };
    const up = (e: KeyboardEvent) => { live.keys[e.code] = false; };
    const clear = () => { live.keys = {}; };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', clear);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear); };
  }, []);
  useFrame((s, delta) => {
    const dt = Math.min(delta, 0.05), g = useGame.getState(), k = live.keys;
    let mx = 0, mz = 0;
    if (!busy(g)) {
      mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + live.stick.x;
      mz = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0) + live.stick.y;
    }
    const len = Math.hypot(mx, mz), v = k.ShiftLeft || k.ShiftRight ? 5.2 : 3;
    let turn = live.heading;
    if (len > 0.08) {
      const n = Math.max(1, len), c = Math.cos(live.yaw), q = Math.sin(live.yaw), wx = (mx * c + mz * q) / n, wz = (-mx * q + mz * c) / n;
      [live.x, live.z] = pushOut(live.x + wx * v * dt, live.z + wz * v * dt, 0.34, live.floor);
      turn = Math.atan2(wx, wz); me.pose = 'walk'; me.speed = v * Math.min(1, len); if ((stride.current += me.speed * dt) > 1.05) { stride.current = 0; step(); }
    } else if (g.talking && isShop(g.talking)) {
      const [sx, sz] = shop(g.talking).stand, e = 1 - Math.exp(-dt * 4); live.x += (sx - live.x) * e; live.z += (sz - live.z) * e;
      const [kx, , kz] = KEEPERS[g.talking].p; turn = Math.atan2(kx - live.x, kz - live.z); me.pose = Math.hypot(sx - live.x, sz - live.z) > 0.15 ? 'walk' : 'idle'; me.speed = 1.5;
    } else if (g.talking) { const w = live.people[g.talking]; turn = Math.atan2(w.x - live.x, w.z - live.z); me.pose = 'idle';
    } else if (g.ride) { const [sx, sz] = DRIVER.stand, e = 1 - Math.exp(-dt * 4); live.x += (sx - live.x) * e; live.z += (sz - live.z) * e; turn = Math.atan2(DRIVER.at[0] - live.x, DRIVER.at[1] - live.z); me.pose = 'idle';
    } else me.pose = 'idle';
    const d = Math.atan2(Math.sin(turn - live.heading), Math.cos(turn - live.heading)); live.heading += d * (1 - Math.exp(-dt * 11));
    me.group.position.set(live.x, live.y, live.z); me.group.rotation.y = live.heading; me.update(s.clock.elapsedTime, dt);
    if (g.talking || g.ride || g.moving) return;
    const near = whoIsNear(); if (near !== g.near) g.set({ near });
    const nearAuto = g.autoReady && !live.floor && Math.hypot(live.x - DRIVER.at[0], live.z - DRIVER.at[1]) < DRIVER.reach; if (nearAuto !== g.nearAuto) g.set({ nearAuto });
    const [ax, az] = (live.floor ? STAIRS.roof : STAIRS.lane).at, stairs = Math.hypot(live.x - ax, live.z - az) < 1.6; if (stairs !== g.stairs) g.set({ stairs });
    const thing = THINGS.find((t) => t.floor === live.floor && Math.hypot(live.x - t.at[0], live.z - t.at[1]) < t.reach)?.id ?? null; if (thing !== g.thing) g.set({ thing, looking: null });
  });
  return <primitive object={me.group} />;
}
