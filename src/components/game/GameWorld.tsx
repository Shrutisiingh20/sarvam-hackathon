'use client';
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette, HueSaturation } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { PEOPLE } from '@/data/characters';
import { SHOPS } from '@/data/shops';
import { setSignFont } from '@/lib/world/kit';
import { colliders, pushOut } from '@/lib/world/layout';
import { buildStreet } from '@/lib/world/scene';
import { useGame } from '@/store/gameStore';
import { Driver } from './Auto';
import { Atmosphere, Steam } from './Atmosphere';
import { CameraController } from './CameraController';
import { Person } from './NPC';
import { Player } from './Player';
import { Stairs } from './Marker';
import { Kites, Mela } from './Mela';
import { Shop } from './Shop';

// Render resolution steps. Moving one step at a time stops the canvas resizing on every small swing in frame rate.
const DPR_STEPS = [1, 1.25, 1.5, 1.75, 2];

/** N8AO switches to a transparency mode whenever the scene holds anything transparent. Here that is only dust, steam
 *  and four cut-out signs, and the mode re-renders the scene into two extra full-size targets each frame. */
const noTransparencyPass = (p: { autoDetectTransparency: boolean; configuration: { transparencyAware: boolean } } | null) => {
  if (p) { p.autoDetectTransparency = false; p.configuration.transparencyAware = false; }
};

/** Once the people and props have joined the street, compile any shaders they brought, off the main thread where supported. */
function Warmup() {
  const { gl, camera, scene } = useThree();
  useEffect(() => { void gl.compileAsync(scene, camera).catch(() => {}); }, [gl, camera, scene]);
  return null;
}

function Street() {
  const [g, setG] = useState<THREE.Group | null>(null), { gl, camera, scene } = useThree();
  useEffect(() => {
    let on = true;
    (async () => {
      const f = getComputedStyle(document.body).getPropertyValue('--font-display') || 'sans-serif';
      await Promise.race([document.fonts.load(`800 64px ${f}`, 'बोल बाज़ार'), new Promise((r) => setTimeout(r, 4000))]).catch(() => {});
      await new Promise((r) => setTimeout(r, 40)); if (!on) return; // lets the loading screen paint first
      setSignFont(f);
      try {
        const t = performance.now(); const built = buildStreet(); if (process.env.NODE_ENV === 'development') Object.assign(window, { street: built, layout: { colliders, pushOut, PEOPLE } });
        // Compile every shader and upload every texture behind the loading screen, so nothing stalls the first time it comes into view.
        built.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; for (const tex of [m?.map, m?.bumpMap]) if (tex) gl.initTexture(tex); });
        await gl.compileAsync(built, camera, scene).catch(() => {}); if (!on) return;
        setG(built); console.info('street built in', Math.round(performance.now() - t), 'ms'); useGame.getState().set({ ready: true });
      }
      catch (e) { console.error('street failed', e instanceof Error ? e.stack : e); useGame.getState().set({ failed: true }); }
    })();
    return () => { on = false; };
  }, [gl, camera, scene]);
  return g ? <primitive object={g} /> : null;
}

export default function GameWorld() {
  const high = useGame((s) => s.quality === 'high'), ready = useGame((s) => s.ready), [step, setStep] = useState(2);
  // Never render above the screen's own density; start at 1.5 and let the monitor climb to full sharpness if there is headroom.
  const top = typeof window === 'undefined' ? 0 : Math.max(0, DPR_STEPS.findLastIndex((d) => d <= Math.max(1, window.devicePixelRatio)));
  const dpr = DPR_STEPS[Math.min(step, top)];
  // A step that proved too slow becomes the ceiling for a while, so the resolution can't bounce between two steps (each change
  // resizes the canvas), yet a slow moment such as loading doesn't hold it down for the whole visit.
  const ceiling = useRef({ step: DPR_STEPS.length - 1, until: 0 });
  const incline = () => setStep((s) => Math.min(s + 1, top, performance.now() < ceiling.current.until ? ceiling.current.step : top));
  const decline = () => setStep((s) => { const next = Math.max(Math.min(s, top) - 1, 0); ceiling.current = { step: next, until: performance.now() + 20000 }; return next; });
  return (
    <Canvas shadows={{ type: THREE.PCFShadowMap }} dpr={high ? dpr : 1} camera={{ fov: 52, near: 0.1, far: 260, position: [0, 3, 25] }} gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: THREE.NoToneMapping }} style={{ touchAction: 'none' }}>
      {ready && <PerformanceMonitor bounds={() => [50, 58]} onIncline={incline} onDecline={decline} />}
      <Atmosphere /><Street />
      {ready && <><Warmup /><Player /><CameraController />{SHOPS.map((s) => <Shop key={s.id} s={s} />)}{PEOPLE.map((w, i) => <Person key={i} w={w} seed={i} />)}<Stairs /><Driver /><Kites /><Mela /><Steam at={[-3.18, 1.75, 4.1]} /><Steam at={[-3.18, 1.5, 4.95]} /></>}
      {high ? <EffectComposer multisampling={0}><N8AO ref={noTransparencyPass} aoRadius={1.1} intensity={2.6} distanceFalloff={0.8} color="#3a1a12" halfRes quality="medium" /><Bloom luminanceThreshold={1.1} intensity={0.45} mipmapBlur /><ToneMapping mode={ToneMappingMode.ACES_FILMIC} /><HueSaturation saturation={0.08} /><Vignette offset={0.28} darkness={0.5} /><SMAA /></EffectComposer>
        : <EffectComposer multisampling={0}><ToneMapping mode={ToneMappingMode.ACES_FILMIC} /><SMAA /></EffectComposer>}
    </Canvas>
  );
}
