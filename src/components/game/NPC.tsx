'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { KEEPERS, type Walker } from '@/data/characters';
import { EVENTS } from '@/data/events';
import { Human } from '@/lib/world/human';
import { live, useGame, type ShopId } from '@/store/gameStore';

/** The "!" over someone who needs a hand. */
const Bang = () => <><mesh position={[0, 0.16, 0]}><capsuleGeometry args={[0.055, 0.2, 4, 10]} /><meshBasicMaterial color="#ff5a36" /></mesh><mesh position={[0, -0.1, 0]}><sphereGeometry args={[0.06, 12, 10]} /><meshBasicMaterial color="#ff5a36" /></mesh></>;
function Alert({ at }: { at: [number, number, number] }) { const r = useRef<THREE.Group>(null); useFrame(({ clock }) => { if (r.current) { r.current.position.y = at[1] + Math.sin(clock.elapsedTime * 3) * 0.07; r.current.visible = !useGame.getState().talking; } }); return <group ref={r} position={at}><Bang /></group>; }
export function Keeper({ id }: { id: ShopId }) {
  const k = KEEPERS[id], h = useMemo(() => { const x = new Human(k.look, id.length * 3); x.group.position.set(...k.p); x.group.rotation.y = k.ry; return x; }, [id, k]);
  const alert = useGame((g) => EVENTS.find((e) => e.id === g.event)?.who === id);
  useFrame((s, dt) => {
    const g = useGame.getState();
    h.pose = k.rest === 'sit' ? 'sit' : g.talking === id ? (g.keeperSpeaking ? 'talk' : 'idle') : g.near === id ? 'wave' : k.rest;
    h.speaking = g.talking === id && g.keeperSpeaking;
    h.update(s.clock.elapsedTime, Math.min(dt, 0.05));
  });
  return <><primitive object={h.group} />{alert && <Alert at={[k.p[0], k.p[1] + 2.3, k.p[2]]} />}</>;
}
export function Person({ w, seed }: { w: Walker; seed: number }) {
  const h = useMemo(() => { const x = new Human(w.look, seed + 5); if (w.p) { x.group.position.set(...w.p); x.group.rotation.y = w.ry ?? 0; } else x.group.position.set(w.path![0][0], 0, w.path![0][1]); x.pose = w.pose ?? 'walk'; return x; }, [w, seed]);
  const next = useRef(1), mark = useRef<THREE.Group>(null), event = useGame((g) => !!w.id && EVENTS.find((e) => e.id === g.event)?.who === w.id);
  useFrame((s, delta) => {
    const dt = Math.min(delta, 0.05), o = h.group, g = useGame.getState(), mine = !!w.id && g.talking === w.id;
    if (w.id) live.people[w.id] = { x: o.position.x, z: o.position.z, sit: w.pose === 'sit', scale: w.look.scale ?? 1 };
    h.speaking = mine && g.keeperSpeaking;
    if (mine) { if (w.pose !== 'sit') { h.pose = g.keeperSpeaking ? 'talk' : 'idle'; const want = Math.atan2(live.x - o.position.x, live.z - o.position.z); o.rotation.y += Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)) * (1 - Math.exp(-dt * 6)); } }
    else if (w.path) {
      const [tx, tz] = w.path[next.current], dx = tx - o.position.x, dz = tz - o.position.z, d = Math.hypot(dx, dz), v = w.speed ?? 1;
      const px = live.x - o.position.x, pz = live.z - o.position.z, blocked = !!event || (!!w.id && g.near === w.id) || (Math.hypot(px, pz) < 1.1 && px * dx + pz * dz > 0); // stops for the player, and while they need help
      if (d < 0.25) next.current = (next.current + 1) % w.path.length;
      else if (!blocked) { const want = Math.atan2(dx, dz), t = Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)); o.rotation.y += t * (1 - Math.exp(-dt * 4)); o.position.x += (dx / d) * v * dt; o.position.z += (dz / d) * v * dt; }
      h.pose = blocked ? (w.id && g.near === w.id ? 'wave' : 'idle') : 'walk'; h.speed = v;
    }
    if (w.path === undefined && !mine && w.pose !== 'sit') o.rotation.y += Math.atan2(Math.sin((w.ry ?? 0) - o.rotation.y), Math.cos((w.ry ?? 0) - o.rotation.y)) * (1 - Math.exp(-dt * 4));
    if (mark.current) { mark.current.position.set(o.position.x, 2.35 * (w.look.scale ?? 1) - (w.pose === 'sit' ? 0.5 : 0) + Math.sin(s.clock.elapsedTime * 3) * 0.07, o.position.z); mark.current.visible = !g.talking; mark.current.quaternion.copy(s.camera.quaternion); }
    o.visible = mine || !g.talking || Math.hypot(o.position.x - s.camera.position.x, o.position.z - s.camera.position.z) > 2; // never blocks the view of a shopkeeper
    h.update(s.clock.elapsedTime, dt);
  });
  return <><primitive object={h.group} />{event && <group ref={mark}><Bang /></group>}</>;
}
