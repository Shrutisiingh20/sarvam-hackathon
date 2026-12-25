import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { plaster, rng, signTexture, wood, zigzag, type SignOptions } from './textures';

export type V3 = [number, number, number];
export const time = { value: 0 }; // shared by everything that sways

// Three's bump mapping normalises a zero vector on surfaces seen edge-on. That gives NaN, which bloom spreads over the whole screen.
const bump = THREE.ShaderChunk.bumpmap_pars_fragment, fixed = bump.replace('normalize( abs( fDet ) * surf_norm - vGrad )', 'normalize( max( abs( fDet ), 1e-7 ) * surf_norm - vGrad )');
if (fixed === bump && !bump.includes('1e-7')) console.warn('bump map fix did not apply');
THREE.ShaderChunk.bumpmap_pars_fragment = fixed;
if (!THREE.ShaderChunk.opaque_fragment.includes('// safe')) THREE.ShaderChunk.opaque_fragment += '\n// safe\ngl_FragColor.rgb = min( max( gl_FragColor.rgb, vec3( 0.0 ) ), vec3( 60.0 ) );\n';

const TILE: Record<string, number> = { plaster: 0.22, wood: 0.55 };
const cache = new Map<string, THREE.Material>();
let family = 'sans-serif';
export const setSignFont = (f: string) => { family = f; };

function sway(m: THREE.MeshStandardMaterial) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = time;
    s.vertexShader = 'attribute float aSway;\nuniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float sw = sin(uTime*1.3 + position.x*.7 + position.z*.9) + .5*sin(uTime*2.7 + position.x*1.9 + position.y);
      transformed.x += sw*aSway*.06; transformed.z += sw*aSway*.05; transformed.y += sin(uTime*1.9+position.x*2.)*aSway*.018;`);
  };
  return m;
}

export function material(key: string): THREE.Material {
  const hit = cache.get(key); if (hit) return hit;
  const [kind, arg] = key.split(':');
  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, ...p });
  let m: THREE.Material;
  if (kind === 'plaster') { const t = plaster(); m = std({ map: t.map, bumpMap: t.bump, bumpScale: 5, roughness: 0.94 }); }
  else if (kind === 'wood') { const t = wood(); m = std({ map: t.map, bumpMap: t.bump, bumpScale: 2.5, roughness: 0.78 }); }
  else if (kind === 'metal') m = std({ metalness: 0.85, roughness: 0.32 });
  else if (kind === 'glaze') m = std({ roughness: 0.34 });
  else if (kind === 'cloth') m = sway(std({ side: THREE.DoubleSide, roughness: 0.95 }));
  else if (kind === 'leaf') m = sway(std({ side: THREE.DoubleSide, roughness: 0.68 }));
  else if (kind === 'zig') m = sway(std({ side: THREE.DoubleSide, map: zigzag(arg), roughness: 0.95 }));
  else if (kind === 'glow') m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  else m = std({});
  cache.set(key, m); return m;
}

// Three works out every rounded box from scratch. The street has thousands, so this stretches one ready-made box instead.
const block = new RoundedBoxGeometry(4, 4, 4, 1, 1), blockN = block.attributes.normal.array as Float32Array, blockS = (block.attributes.position.array as Float32Array).map((v, i) => Math.sign(v - blockN[i])), blockUv = block.attributes.uv.array as Float32Array;
function roundedBox(w: number, h: number, d: number, r: number) {
  const half = [w / 2 - r, h / 2 - r, d / 2 - r], pos = new Float32Array(blockN.length); for (let i = 0; i < pos.length; i++) pos[i] = blockS[i] * half[i % 3] + blockN[i] * r;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(blockN.slice(), 3)); g.setAttribute('uv', new THREE.BufferAttribute(blockUv.slice(), 2)); return g;
}

type Opt = { own?: boolean;  p?: V3; r?: V3; s?: V3 | number; sway?: (x: number, y: number, z: number) => number; uv?: boolean };

/** Collects many small shapes and merges them by material, so a detailed street stays cheap to draw. */
export class Kit {
  private parts = new Map<string, THREE.BufferGeometry[]>();
  private m = new THREE.Matrix4();
  private stack: THREE.Matrix4[] = [];
  private extras: THREE.Object3D[] = [];
  r: () => number;
  constructor(seed = 1) { this.r = rng(seed); }

  at(p: V3, ry: number, fn: () => void, scale = 1) {
    this.stack.push(this.m.clone());
    this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3().setScalar(scale)));
    fn(); this.m = this.stack.pop()!;
  }
  add(key: string, geo: THREE.BufferGeometry, color: string, o: Opt = {}) {
    const g = geo.index ? geo.toNonIndexed() : o.own ? geo : geo.clone();
    for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
    g.morphAttributes = {};
    const pos0 = g.attributes.position, n = pos0.count, sw = new Float32Array(n);
    if (o.sway) for (let i = 0; i < n; i++) sw[i] = o.sway(pos0.getX(i), pos0.getY(i), pos0.getZ(i));
    const s = o.s ?? 1;
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...(o.p ?? [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r ?? [0, 0, 0]))), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s)));
    const local = g.attributes.position.clone(), ln = g.attributes.normal.clone();
    g.applyMatrix4(this.m);
    const wn = g.attributes.normal; // a zero normal turns to NaN on the GPU and blacks out the whole frame
    for (let i = 0; i < n; i++) if (!(Math.hypot(wn.getX(i), wn.getY(i), wn.getZ(i)) > 0.5)) wn.setXYZ(i, 0, 1, 0);
    const kind = key.split(':')[0], tile = TILE[kind], uv = new Float32Array(n * 2), src = g.attributes.uv;
    if (tile && !o.uv) {
      g.computeBoundingBox(); const b = new THREE.Box3().setFromBufferAttribute(local as THREE.BufferAttribute).getSize(new THREE.Vector3());
      const tall = b.y > Math.max(b.x, b.z), ox = this.r() * 3;
      for (let i = 0; i < n; i++) {
        const ax = Math.abs(ln.getX(i)), ay = Math.abs(ln.getY(i)), az = Math.abs(ln.getZ(i));
        let u: number, v: number;
        if (ay > ax && ay > az) { u = local.getX(i); v = local.getZ(i); if (b.z > b.x) [u, v] = [v, u]; }
        else { u = ax > az ? local.getZ(i) : local.getX(i); v = local.getY(i); if (kind === 'wood' && tall) [u, v] = [v, u]; }
        uv[i * 2] = u * tile + ox; uv[i * 2 + 1] = v * tile + ox * 0.37;
      }
    } else if (src) for (let i = 0; i < n * 2; i++) uv[i] = src.array[i];
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const c = new THREE.Color(color), col = new Float32Array(n * 3); c.multiplyScalar(kind === 'glow' ? 1 : 0.94 + this.r() * 0.12);
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aSway', new THREE.BufferAttribute(sw, 1));
    const list = this.parts.get(key); if (list) list.push(g); else this.parts.set(key, [g]);
  }
  box(key: string, w: number, h: number, d: number, color: string, p: V3, r?: V3, bevel?: number) {
    const rad = bevel ?? Math.min(0.03, w / 4, h / 4, d / 4);
    this.add(key, rad > 0.004 ? roundedBox(w, h, d, Math.min(rad, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d), color, { p, r, own: true });
  }
  cyl(key: string, rt: number, rb: number, h: number, color: string, p: V3, r?: V3, seg = 14) { this.add(key, new THREE.CylinderGeometry(rt, rb, h, seg), color, { p, r }); }
  ball(key: string, rad: number, color: string, p: V3, s?: V3, detail = 12) { this.add(key, new THREE.SphereGeometry(rad, detail, Math.ceil(detail * 0.75)), color, { p, s }); }
  lathe(key: string, pts: [number, number][], color: string, p: V3, s: V3 | number = 1, seg = 18, r?: V3) {
    if (pts[pts.length - 1][1] < pts[0][1]) pts = [...pts].reverse(); // points must climb, or the surface faces inwards
    this.add(key, new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), color, { p, s, r }); }
  tube(key: string, pts: V3[], rad: number, color: string, seg = 16) { this.add(key, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, rad, 6), color); }
  extrude(key: string, shape: THREE.Shape, depth: number, color: string, p: V3, r?: V3, bevel = 0) {
    this.add(key, new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 10 }), color, { p, r });
  }
  /** A parametric sheet: cloth, leaves, awnings. */
  sheet(key: string, nu: number, nv: number, f: (u: number, v: number) => V3, color: string, sw?: (u: number, v: number) => number, uvScale: [number, number] = [1, 1]) {
    const g = new THREE.PlaneGeometry(1, 1, nu, nv), a = g.attributes.position, uv = g.attributes.uv, s: number[] = [];
    for (let i = 0; i < a.count; i++) { const u = uv.getX(i), v = 1 - uv.getY(i); a.setXYZ(i, ...f(u, v)); s.push(sw ? sw(u, v) : 0); uv.setXY(i, u * uvScale[0], v * uvScale[1]); }
    const idx = g.index!; g.computeVertexNormals(); let k = 0; const order = Array.from(idx.array);
    this.add(key, g, color, { sway: () => s[order[k++]] });
  }
  sign(lines: string[], w: number, h: number, p: V3, r: V3 = [0, 0, 0], o: SignOptions = {}) {
    const px = Math.min(1024, Math.round(w * 220) + 160), tex = signTexture(lines, family, { w: px, h: Math.round((px * h) / w), ...o });
    this.plane(tex, w, h, p, r, !o.bg);
  }
  plane(tex: THREE.Texture, w: number, h: number, p: V3, r: V3 = [0, 0, 0], transparent = false) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, transparent, alphaTest: transparent ? 0.4 : 0, roughness: 0.9 }));
    mesh.position.set(...p); mesh.rotation.set(...r); mesh.updateMatrix(); mesh.receiveShadow = true;
    const holder = new THREE.Group(); holder.applyMatrix4(this.m); holder.add(mesh); this.extras.push(holder);
  }
  /** Give `section` (metres along the street) to split large builds, so whatever is out of view is skipped. */
  build(shadows = true, section = 0) {
    const group = new THREE.Group();
    for (const [key, all] of this.parts) {
      const lists = new Map<string, THREE.BufferGeometry[]>();
      for (const g of all) { let at = ''; if (section) { g.computeBoundingBox(); const c = g.boundingBox!.getCenter(new THREE.Vector3()); at = `${c.x < 0}${Math.floor(c.z / section)}`; } const l = lists.get(at); if (l) l.push(g); else lists.set(at, [g]); }
      for (const list of lists.values()) {
        const mesh = new THREE.Mesh(mergeGeometries(list)!, material(key));
        mesh.castShadow = shadows && key !== 'glow'; mesh.receiveShadow = key !== 'glow'; group.add(mesh); list.forEach((g) => g.dispose());
      }
    }
    this.extras.forEach((e) => group.add(e)); this.parts.clear(); return group;
  }
}

/** Arch outline: pointed, or with the scalloped edge of a Mughal doorway. */
export function arch(w: number, h: number, cusps = 0): THREE.Shape {
  const s = new THREE.Shape(), hw = w / 2, rise = Math.min(hw * 1.15, h * 0.62), spring = h - rise;
  s.moveTo(-hw, 0); s.lineTo(-hw, spring);
  const pt = (t: number): [number, number] => { const a = Math.PI * (1 - t); const lift = 1 + 0.18 * Math.sin(Math.PI * t) ** 6; return [Math.cos(a) * hw, spring + (Math.sin(a) * rise * lift) / 1.18]; };
  if (!cusps) for (let i = 1; i <= 16; i++) s.lineTo(...pt(i / 16));
  else for (let i = 0; i < cusps; i++) {
    const [ax, ay] = pt(i / cusps), [bx, by] = pt((i + 1) / cusps), mx = (ax + bx) / 2, my = (ay + by) / 2, len = Math.hypot(mx, my - spring) || 1;
    s.quadraticCurveTo(mx + (mx / len) * hw * 0.16, my + ((my - spring) / len) * hw * 0.16, bx, by);
  }
  s.lineTo(hw, 0); s.closePath(); return s;
}
