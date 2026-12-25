'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Shop as ShopData } from '@/data/shops';
import { useGame } from '@/store/gameStore';
import { Keeper } from './NPC';

/** A shop's keeper, and the ring on the ground showing where to stand. */
export function Shop({ s }: { s: ShopData }) {
  const ring = useRef<THREE.Mesh>(null), geo = useMemo(() => new THREE.RingGeometry(0.42, 0.5, 40).rotateX(-Math.PI / 2), []);
  useFrame(({ clock }) => { const m = ring.current; if (!m) return; const g = useGame.getState(); m.visible = !g.talking; m.scale.setScalar((g.near === s.id ? 1.25 : 1) + Math.sin(clock.elapsedTime * 2.4) * 0.07); (m.material as THREE.MeshBasicMaterial).opacity = g.near === s.id ? 0.95 : 0.5; });
  return <><Keeper id={s.id} /><mesh ref={ring} geometry={geo} position={[s.stand[0], 0.055, s.stand[1]]}><meshBasicMaterial color="#ffd36b" transparent depthWrite={false} /></mesh></>;
}
