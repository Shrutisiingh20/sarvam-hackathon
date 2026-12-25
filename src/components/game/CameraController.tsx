'use client';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { shop } from '@/data/shops';
import { blocksView } from '@/lib/world/layout';
import { live, useGame } from '@/store/gameStore';

/** Follows behind the player; drag to look round, scroll or pinch to zoom. Moves in close when talking. */
export function CameraController() {
  const { camera, gl, size, scene } = useThree();
  const look = useRef(new THREE.Vector3(0, 1.5, 16)), dist = useRef(4.6), started = useRef(false);
  useEffect(() => { if (process.env.NODE_ENV === 'development') Object.assign(window, { stage: { gl, scene, camera } }); }, [gl, scene, camera]);
  useEffect(() => {
    const el = gl.domElement, fingers = new Map<number, [number, number]>(); let gap = 0;
    const down = (e: PointerEvent) => { fingers.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); gap = 0; };
    const move = (e: PointerEvent) => {
      const was = fingers.get(e.pointerId); if (!was) return;
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) live.zoom = THREE.MathUtils.clamp(live.zoom - (d - gap) * 0.015, 2.2, 8); gap = d; return; }
      live.yaw -= (e.clientX - was[0]) * 0.005; live.pitch = THREE.MathUtils.clamp(live.pitch + (e.clientY - was[1]) * 0.0035, -0.12, 0.95);
    };
    const up = (e: PointerEvent) => { fingers.delete(e.pointerId); gap = 0; };
    const wheel = (e: WheelEvent) => { e.preventDefault(); live.zoom = THREE.MathUtils.clamp(live.zoom + e.deltaY * 0.004, 2.2, 8); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('wheel', wheel, { passive: false });
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel); };
  }, [gl]);
  const want = useRef(new THREE.Vector3()), aim = useRef(new THREE.Vector3());
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05), { talking, rooftop } = useGame.getState();
    if (talking) { const c = shop(talking).cam; want.current.set(...c.p); aim.current.set(...c.look); aim.current.y -= size.width < size.height ? 1 : 0.78; } // tilt down, so the shopkeeper sits above the panel
    else if (rooftop) { const a = live.yaw * 0.6; want.current.set(8.4, 10.6 + live.pitch * 3, -15.5); aim.current.set(8.4 - Math.cos(a) * 10, 6.6, -15.5 - Math.sin(a) * 10 + 5); }
    else {
      const hx = live.x, hy = 1.62, hz = live.z, cp = Math.cos(live.pitch), dx = Math.sin(live.yaw) * cp, dy = Math.sin(live.pitch), dz = Math.cos(live.yaw) * cp;
      let free = live.zoom; for (let d = 0.5; d <= live.zoom; d += 0.2) if (blocksView(hx + dx * d, hy + dy * d, hz + dz * d)) { free = Math.max(0.9, d - 0.3); break; }
      dist.current += (free - dist.current) * (1 - Math.exp(-dt * (free < dist.current ? 14 : 4)));
      const d = dist.current; want.current.set(hx + dx * d + Math.cos(live.yaw) * 0.35, Math.max(0.35, hy + dy * d), hz + dz * d - Math.sin(live.yaw) * 0.35); aim.current.set(hx + Math.cos(live.yaw) * 0.3, hy + 0.12, hz - Math.sin(live.yaw) * 0.3);
    }
    const e = started.current ? 1 - Math.exp(-dt * (talking ? 3.2 : rooftop ? 1.6 : 9)) : 1; started.current = true;
    camera.position.lerp(want.current, e); look.current.lerp(aim.current, e); camera.lookAt(look.current);
  });
  return null;
}
