'use client';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { isShop } from '@/data/cast';
import { DRIVER } from '@/data/auto';
import { shop } from '@/data/shops';
import { blocksView, roofBlocksView } from '@/lib/world/layout';
import { live, useGame } from '@/store/gameStore';

/** Follows behind the player; drag to look round, scroll or pinch to zoom. Moves in close when talking. */
export function CameraController() {
  const { camera, gl, size, scene } = useThree();
  const look = useRef(new THREE.Vector3(0, 1.5, 16)), dist = useRef(4.6), started = useRef(false), jumped = useRef(0);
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
    const dt = Math.min(delta, 0.05), { talking, ride } = useGame.getState();
    if (ride) { want.current.set(0.7, 1.95, 17.4); aim.current.set(DRIVER.at[0] + 0.5, size.width < size.height ? 0.7 : 1, DRIVER.at[1] + 0.7); } // Munna with his auto behind him
    else if (talking && !isShop(talking)) { // over the shoulder, on whichever side is clear
      const w = live.people[talking], a = Math.atan2(live.x - w.x, live.z - w.z), head = (w.sit ? 1.12 : 1.6) * w.scale;
      const spot = (t: number, d: number) => [w.x + Math.sin(a + t) * d, w.z + Math.cos(a + t) * d], side = [0.7, -0.7, 1.2, -1.2].find((t) => [0.9, 1.6, 2.4].every((d) => { const [x, z] = spot(t, d); return !blocksView(x, head + 0.2, z); })) ?? 0.7, [x, z] = spot(side, 2.5);
      want.current.set(x, head + 0.25, z); aim.current.set(w.x, head - (size.width < size.height ? 0.85 : 0.62), w.z);
    } else if (talking && isShop(talking)) { const c = shop(talking).cam; want.current.set(...c.p); aim.current.set(...c.look); aim.current.y -= size.width < size.height ? 1 : 0.78; } // tilt down, so the shopkeeper sits above the panel
    else {
      const hx = live.x, hy = 1.62 + live.y, hz = live.z, cp = Math.cos(live.pitch), dx = Math.sin(live.yaw) * cp, dy = Math.sin(live.pitch), dz = Math.cos(live.yaw) * cp;
      let free = live.zoom; for (let d = 0.5; d <= live.zoom; d += 0.2) if ((live.floor ? roofBlocksView : blocksView)(hx + dx * d, hy + dy * d, hz + dz * d)) { free = Math.max(0.9, d - 0.3); break; }
      dist.current += (free - dist.current) * (1 - Math.exp(-dt * (free < dist.current ? 14 : 4)));
      const d = dist.current; want.current.set(hx + dx * d + Math.cos(live.yaw) * 0.35, Math.max(live.y + 0.35, hy + dy * d), hz + dz * d - Math.sin(live.yaw) * 0.35); aim.current.set(hx + Math.cos(live.yaw) * 0.3, hy + 0.12, hz - Math.sin(live.yaw) * 0.3);
    }
    if (jumped.current !== live.floor) { jumped.current = live.floor; started.current = false; } // no swooping between floors
    const e = started.current ? 1 - Math.exp(-dt * (talking || ride ? 3.2 : 9)) : 1; started.current = true;
    camera.position.lerp(want.current, e); look.current.lerp(aim.current, e); camera.lookAt(look.current);
  });
  return null;
}
