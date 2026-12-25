'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { STAIRS, ROOF } from '@/lib/world/layout';
import { openMissions } from '@/lib/game/missions';
import { useGame, useProgress } from '@/store/gameStore';

/** The ring on the ground showing where to stand, with a bobbing pointer when this is where to go next. */
export function Marker({ at, y = 0, lit, pointer, colour = '#ffc233' }: { at: readonly [number, number] | [number, number]; y?: number; lit: (g: ReturnType<typeof useGame.getState>) => boolean; pointer: boolean; colour?: string }) {
  const ring = useRef<THREE.Mesh>(null), arrow = useRef<THREE.Mesh>(null), geo = useMemo(() => new THREE.RingGeometry(0.42, 0.5, 40).rotateX(-Math.PI / 2), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, g = useGame.getState(), a = arrow.current, m = ring.current;
    if (a) { a.visible = !g.talking; a.position.y = y + 2.75 + Math.sin(t * 2.6) * 0.14; a.rotation.y = t * 1.4; }
    if (m) { const on = lit(g); m.visible = !g.talking; m.scale.setScalar((on ? 1.25 : 1) + Math.sin(t * 2.4) * 0.07); (m.material as THREE.MeshBasicMaterial).opacity = on ? 0.95 : 0.5; }
  });
  return <><mesh ref={ring} geometry={geo} position={[at[0], y + 0.055, at[1]]}><meshBasicMaterial color="#ffd36b" transparent depthWrite={false} /></mesh>{pointer && <mesh ref={arrow} position={[at[0], y + 2.75, at[1]]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.24, 0.42, 4]} /><meshBasicMaterial color={colour} /></mesh>}</>;
}
/** The stairs always have a pointer until you've been up once. */
export function Stairs() {
  const been = useProgress((p) => p.roofSeen), next = useProgress((p) => openMissions(p.done)[0]?.shop === 'roof'), roof = useGame((g) => g.roof);
  return <><Marker at={STAIRS.lane.at} lit={(g) => g.stairs && !g.roof} pointer={!roof && (!been || next)} colour={next ? '#ffc233' : '#58d0c0'} /><Marker at={STAIRS.roof.at} y={ROOF.y} lit={(g) => g.stairs && g.roof} pointer={false} /></>;
}
