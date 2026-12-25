'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { KEEPERS } from '@/data/characters';
import { boom } from '@/lib/audio/sounds';
import { Human } from '@/lib/world/human';
import { Kit } from '@/lib/world/kit';
import { ROOF } from '@/lib/world/layout';
import { kite } from '@/lib/world/rooftop';
import { particles } from './Atmosphere';
import { useGame } from '@/store/gameStore';

const HUES = ['#ffb013', '#ff4a26', '#ff3f93', '#25d0b8', '#ffd24a'].map((c) => new THREE.Color(c).multiplyScalar(1.5));
const SHELLS = 6, SPARKS = 110;
function Fireworks() {
  const { points, dirs } = useMemo(() => {
    const n = SHELLS * SPARKS, p = particles(n, 1.05, '#ffffff', 1), g = p.geometry, m = p.material as THREE.PointsMaterial; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    m.vertexColors = true; m.blending = THREE.AdditiveBlending; m.fog = false;
    return { points: p, dirs: Array.from({ length: n }, (_, i) => { const y = 1 - (2 * ((i % SPARKS) + 0.5)) / SPARKS, a = i * 2.39996, r = Math.sqrt(1 - y * y), v = 7.5 + (i % 3) * 0.8; return [Math.cos(a) * r * v, y * v, Math.sin(a) * r * v]; }) };
  }, []);
  const cycle = useRef<number[]>(Array(SHELLS).fill(-1));
  useFrame(({ clock }) => {
    const pos = points.geometry.attributes.position as THREE.BufferAttribute, col = points.geometry.attributes.color as THREE.BufferAttribute;
    for (let s = 0; s < SHELLS; s++) {
      const T = clock.elapsedTime / 3.6 + s / SHELLS, n = Math.floor(T), t = (T - n) * 3.6, h = (k: number) => { const q = Math.sin((n * 7 + s) * 12.9898 + k * 78.233) * 43758.5453; return q - Math.floor(q); };
      if (cycle.current[s] !== n) { if (cycle.current[s] >= 0) boom(); cycle.current[s] = n; }
      const a = h(1) * 6.283, ox = 8 + Math.cos(a) * 34, oz = -8 + Math.sin(a) * 34, oy = 19 + h(2) * 9, e = (1 - Math.exp(-2.4 * t)) / 1.35, c = HUES[Math.floor(h(3) * HUES.length)], f = Math.max(0, 1 - t / 2.4) ** 1.4;
      for (let i = 0; i < SPARKS; i++) { const k = s * SPARKS + i, d = dirs[k]; pos.setXYZ(k, ox + d[0] * e, oy + d[1] * e - 1.1 * t * t, oz + d[2] * e); col.setXYZ(k, c.r * f, c.g * f, c.b * f); }
    }
    pos.needsUpdate = col.needsUpdate = true;
  });
  return <primitive object={points} />;
}
const GUESTS = [['chai', 7.2, -6.2, 0.9], ['sabzi', 10.6, -6.1, -0.7], ['kapde', 10.5, -10.6, -2.3]] as const;
function Guest({ g: [id, x, z, ry], i }: { g: (typeof GUESTS)[number]; i: number }) {
  const h = useMemo(() => { const m = new Human(KEEPERS[id].look, i + 20); m.group.position.set(x, ROOF.y, z); m.group.rotation.y = ry; return m; }, [id, x, z, ry, i]);
  useFrame(({ clock }, dt) => { h.pose = Math.floor(clock.elapsedTime / 4 + i) % 3 === 0 ? 'wave' : 'talk'; h.update(clock.elapsedTime, Math.min(dt, 0.05)); });
  return <primitive object={h.group} />;
}
/** Festival night on the rooftop. */
export const Mela = () => (useGame((g) => g.night) ? <><Fireworks />{GUESTS.map((g, i) => <Guest key={g[0]} g={g} i={i} />)}</> : null);

const SKY = [[2, 17, -14, '#a8321f', '#ffc233'], [-9, 19, -4, '#1f7a72', '#fff3da'], [15, 15.5, -20, '#c2477a', '#ffc233'], [-3, 21, 6, '#33548f', '#e07a3a'], [6, 22, -34, '#e07a3a', '#fff3da']] as const;
/** Kites over the rooftops, tugging in the wind. */
export function Kites() {
  const all = useMemo(() => SKY.map(([, , , a, b], i) => { const k = new Kit(i + 60); kite(k, [0, 0, 0], 1.7, a, b); k.tube('matte', [[0, -1.05, 0], [0.12, -1.7, 0], [-0.1, -2.3, 0], [0.08, -2.9, 0]], 0.02, b, 10); return k.build(); }), []);
  useFrame(({ clock }) => all.forEach((g, i) => { const [x, y, z] = SKY[i], t = clock.elapsedTime * 0.5 + i * 2.1; g.position.set(x + Math.sin(t) * 2.2, y + Math.sin(t * 1.7) * 0.8, z + Math.cos(t * 0.8) * 1.6); g.rotation.set(0.35, 0.5 + Math.sin(t * 0.6) * 0.4, Math.cos(t) * 0.35); }));
  return <>{all.map((g, i) => <primitive key={i} object={g} />)}</>;
}
