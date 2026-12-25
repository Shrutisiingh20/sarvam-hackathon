'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { KEEPERS, type Walker } from '@/data/characters';
import { Human } from '@/lib/world/human';
import { live, useGame, type ShopId } from '@/store/gameStore';

export function Keeper({ id }: { id: ShopId }) {
  const k = KEEPERS[id], h = useMemo(() => { const x = new Human(k.look, id.length * 3); x.group.position.set(...k.p); x.group.rotation.y = k.ry; return x; }, [id, k]);
  useFrame((s, dt) => {
    const g = useGame.getState();
    h.pose = k.rest === 'sit' ? 'sit' : g.talking === id ? (g.keeperSpeaking ? 'talk' : 'idle') : g.near === id ? 'wave' : k.rest;
    h.speaking = g.talking === id && g.keeperSpeaking;
    h.update(s.clock.elapsedTime, Math.min(dt, 0.05));
  });
  return <primitive object={h.group} />;
}
export function Person({ w, seed }: { w: Walker; seed: number }) {
  const h = useMemo(() => { const x = new Human(w.look, seed + 5); if (w.p) { x.group.position.set(...w.p); x.group.rotation.y = w.ry ?? 0; } else x.group.position.set(w.path![0][0], 0, w.path![0][1]); x.pose = w.pose ?? 'walk'; return x; }, [w, seed]);
  const next = useRef(1);
  useFrame((s, delta) => {
    const dt = Math.min(delta, 0.05), o = h.group;
    if (w.path) {
      const [tx, tz] = w.path[next.current], dx = tx - o.position.x, dz = tz - o.position.z, d = Math.hypot(dx, dz), v = w.speed ?? 1;
      const px = live.x - o.position.x, pz = live.z - o.position.z, blocked = Math.hypot(px, pz) < 1.1 && px * dx + pz * dz > 0; // waits politely for the player
      if (d < 0.25) next.current = (next.current + 1) % w.path.length;
      else { const want = Math.atan2(dx, dz), t = Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)); o.rotation.y += t * (1 - Math.exp(-dt * 4)); if (!blocked) { o.position.x += (dx / d) * v * dt; o.position.z += (dz / d) * v * dt; } }
      h.pose = blocked ? 'idle' : 'walk'; h.speed = v;
    }
    o.visible = !useGame.getState().talking || Math.hypot(o.position.x - s.camera.position.x, o.position.z - s.camera.position.z) > 2; // never blocks the view of a shopkeeper
    h.update(s.clock.elapsedTime, dt);
  });
  return <primitive object={h.group} />;
}
