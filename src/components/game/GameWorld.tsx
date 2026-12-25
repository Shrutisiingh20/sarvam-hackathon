'use client';
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette, HueSaturation } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { PEOPLE } from '@/data/characters';
import { SHOPS } from '@/data/shops';
import { setSignFont } from '@/lib/world/kit';
import { colliders, pushOut } from '@/lib/world/layout';
import { buildStreet } from '@/lib/world/scene';
import { useGame } from '@/store/gameStore';
import { Atmosphere, Steam } from './Atmosphere';
import { CameraController } from './CameraController';
import { Person } from './NPC';
import { Player } from './Player';
import { Stairs } from './Marker';
import { Kites, Mela } from './Mela';
import { Shop } from './Shop';

function Street() {
  const [g, setG] = useState<THREE.Group | null>(null);
  useEffect(() => {
    let on = true;
    (async () => {
      const f = getComputedStyle(document.body).getPropertyValue('--font-display') || 'sans-serif';
      await Promise.race([document.fonts.load(`800 64px ${f}`, 'बोल बाज़ार'), new Promise((r) => setTimeout(r, 4000))]).catch(() => {});
      await new Promise((r) => setTimeout(r, 40)); if (!on) return; // lets the loading screen paint first
      setSignFont(f);
      try { const t = performance.now(); const built = buildStreet(); if (process.env.NODE_ENV === 'development') Object.assign(window, { street: built, layout: { colliders, pushOut, PEOPLE } }); setG(built); console.info('street built in', Math.round(performance.now() - t), 'ms'); useGame.getState().set({ ready: true }); }
      catch (e) { console.error('street failed', e instanceof Error ? e.stack : e); useGame.getState().set({ failed: true }); }
    })();
    return () => { on = false; };
  }, []);
  return g ? <primitive object={g} /> : null;
}

export default function GameWorld() {
  const high = useGame((s) => s.quality === 'high'), ready = useGame((s) => s.ready), [dpr, setDpr] = useState(1.25);
  return (
    <Canvas shadows={{ type: THREE.PCFShadowMap }} dpr={high ? dpr : 1} camera={{ fov: 52, near: 0.1, far: 260, position: [0, 3, 25] }} gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: THREE.NoToneMapping }} style={{ touchAction: 'none' }}>
      {ready && <PerformanceMonitor bounds={() => [40, 56]} flipflops={4} onChange={({ factor }) => setDpr(Math.min(window.devicePixelRatio, 0.85 + factor * 0.65))} />}
      <Atmosphere /><Street />
      {ready && <><Player /><CameraController />{SHOPS.map((s) => <Shop key={s.id} s={s} />)}{PEOPLE.map((w, i) => <Person key={i} w={w} seed={i} />)}<Stairs /><Kites /><Mela /><Steam at={[-3.18, 1.75, 4.1]} /><Steam at={[-3.18, 1.5, 4.95]} /></>}
      {high ? <EffectComposer multisampling={0}><N8AO aoRadius={1.1} intensity={2.6} distanceFalloff={0.8} color="#3a1a12" halfRes quality="medium" /><Bloom luminanceThreshold={1.1} intensity={0.45} mipmapBlur /><ToneMapping mode={ToneMappingMode.ACES_FILMIC} /><HueSaturation saturation={0.08} /><Vignette offset={0.28} darkness={0.5} /><SMAA /></EffectComposer>
        : <EffectComposer multisampling={0}><ToneMapping mode={ToneMappingMode.ACES_FILMIC} /><SMAA /></EffectComposer>}
    </Canvas>
  );
}
