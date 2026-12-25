'use client';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { time } from '@/lib/world/kit';
import { live, useGame } from '@/store/gameStore';

const SUN = new THREE.Vector3(9, 15, 7.5);
const skyMaterial = () => new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTime: time, uSun: { value: SUN.clone().normalize() } },
  vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 d; uniform float uTime; uniform vec3 uSun;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.; a*=.5; } return s; }
    void main(){ vec3 v=normalize(d); float y=max(v.y,0.);
      vec3 c=mix(vec3(.98,.72,.44),vec3(.42,.66,.76),smoothstep(0.,.32,y)); c=mix(c,vec3(.13,.36,.56),smoothstep(.25,.95,y));
      vec2 q=v.xz/(y+.22)*1.5+uTime*.004; float cl=smoothstep(.5,.78,fbm(q)+.1*fbm(q*4.)); cl*=smoothstep(.02,.2,y);
      c=mix(c,mix(vec3(1.,.8,.6),vec3(1.05,.98,.9),smoothstep(.1,.5,y)),cl*.82);
      c+=vec3(1.,.72,.38)*pow(max(dot(v,uSun),0.),24.)*.45; gl_FragColor=vec4(c,1.); }`,
});

function particles(n: number, size: number, color: string, opacity: number) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size, map: new THREE.CanvasTexture(c), transparent: true, opacity, depthWrite: false, color })); p.frustumCulled = false; return p;
}
export function Steam({ at }: { at: [number, number, number] }) {
  const p = useMemo(() => particles(26, 0.2, '#fff6ea', 0.26), []);
  useFrame(({ clock }) => { const a = p.geometry.attributes.position as THREE.BufferAttribute, t = clock.elapsedTime; for (let i = 0; i < a.count; i++) { const q = (t * 0.32 + i / a.count) % 1; a.setXYZ(i, Math.sin(t * 0.9 + i * 1.7) * 0.11 * q, q * 0.95, Math.cos(t * 0.7 + i * 2.3) * 0.11 * q); } a.needsUpdate = true; });
  return <primitive object={p} position={at} />;
}
function Dust() {
  const p = useMemo(() => particles(260, 0.034, '#ffe2a8', 0.6), []);
  const seed = useMemo(() => Array.from({ length: 260 }, () => [Math.random(), Math.random(), Math.random()]), []);
  useFrame(({ clock }) => { const a = p.geometry.attributes.position as THREE.BufferAttribute, t = clock.elapsedTime * 0.12, m = (v: number, s: number) => ((v % s) + s) % s; seed.forEach(([x, y, z], i) => a.setXYZ(i, live.x - 8 + m(x * 16 + t * 1.5 - live.x, 16), 0.2 + m(y * 5 + Math.sin(t * 3 + i) * 0.25, 5), live.z - 10 + m(z * 20 + t - live.z, 20))); a.needsUpdate = true; });
  return <primitive object={p} />;
}

export function Atmosphere() {
  const { scene, gl } = useThree(), high = useGame((s) => s.quality === 'high');
  const sky = useMemo(() => new THREE.Mesh(new THREE.SphereGeometry(130, 40, 24), skyMaterial()), []);
  const sun = useRef<THREE.DirectionalLight>(null), target = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => {
    scene.fog = new THREE.Fog('#efbd88', 26, 118);
    const pm = new THREE.PMREMGenerator(gl), s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 20), skyMaterial()), new THREE.Mesh(new THREE.CircleGeometry(20, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#c08a58' }))); (s.children[1] as THREE.Mesh).position.y = -1;
    const env = pm.fromScene(s, 0.03); scene.environment = env.texture; scene.environmentIntensity = 0.42; pm.dispose(); return () => env.dispose();
  }, [scene, gl]);
  useFrame(({ clock, camera }) => {
    time.value = clock.elapsedTime; sky.position.copy(camera.position);
    const step = 44 / 2048 * 8, x = Math.round(live.x / step) * step, z = Math.round((live.z - 5) / step) * step; // steps stop the shadows shimmering
    sun.current?.position.set(x + SUN.x * 2, SUN.y * 2, z + SUN.z * 2); target.position.set(x, 0, z);
  });
  return <>
    <primitive object={sky} /><primitive object={target} />
    <directionalLight key={high ? 'h' : 'l'} ref={sun} target={target} color="#ffd9a0" intensity={4.1} castShadow shadow-mapSize={high ? [2048, 2048] : [1024, 1024]} shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={24} shadow-camera-bottom={-24} shadow-camera-near={2} shadow-camera-far={80} shadow-bias={-0.0004} shadow-normalBias={0.04} />
    <hemisphereLight args={['#a9cbd6', '#d08a50', 0.95]} />
    {/* Lamplight under the shop awnings, so faces read in the shade */}
    {([[-2.75, 2.15, 3.3], [3.1, 2.15, -9.7], [-1.3, 2.3, -31.9]] as const).map((p, i) => <pointLight key={i} position={[...p]} color="#ffcf94" intensity={i === 0 ? 4.5 : i === 2 ? 4 : 8} distance={5.5} decay={1.7} />)}
    <Dust />
  </>;
}
