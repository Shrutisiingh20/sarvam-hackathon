import * as THREE from 'three';
import { arch, Kit, type V3 } from './kit';
import { awning, bougainvillea, C, carpetRoll, folded, hangingCloth, lantern, planter, zigAwning } from './props';

export type BuildingSpec = {
  w: number; h: number; d?: number; color: string; trim?: string; ground: 'door' | 'shop' | 'shutter' | 'plain' | 'stairs'; upper: ('window' | 'jharokha' | 'balcony' | 'none')[];
  sign?: string[]; signColors?: [string, string]; awning?: [string, string]; zig?: string; vine?: boolean; parapet?: 'merlon' | 'flat' | 'dome'; goods?: 'pots' | 'cloth' | 'tins' | 'sweets'; terrace?: boolean; vertical?: string[];
};

export function archedOpening(k: Kit, x: number, y: number, w: number, h: number, frame: string, panel: string, o: { cusps?: number; door?: boolean; dark?: boolean } = {}) {
  k.extrude('plaster', arch(w + 0.3, h + 0.2, o.cusps), 0.12, frame, [x, y, 0], undefined, 0.02);
  k.extrude('matte', arch(w + 0.06, h + 0.04, o.cusps), 0.02, C.woodDark, [x, y, 0.14]);
  if (!o.dark) {
    k.extrude('wood', arch(w - 0.06, h - 0.05), 0.03, panel, [x, y, 0.15]);
    if (o.door) for (let i = 0; i < 6; i++) k.box('metal', 0.045, 0.045, 0.03, C.brass, [x + (i % 2 ? 0.22 : -0.22), y + 0.5 + Math.floor(i / 2) * 0.4, 0.2]);
    k.box('matte', 0.018, h * 0.92, 0.01, C.woodDark, [x, y + h * 0.46, 0.187], undefined, 0);
  }
}
/** The dark carved timber window box from the lane reference. */
export function jharokha(k: Kit, x: number, y: number, w = 1.7, h = 1.7) {
  k.at([x, y, 0], 0, () => {
    const d = 0.72, wd = '#7b4531', dk = '#5b3022';
    k.box('wood', w, 0.12, d, dk, [0, 0, d / 2]); k.box('wood', w, h * 0.34, d - 0.08, wd, [0, h * 0.2, d / 2 - 0.02]); k.box('wood', w - 0.12, h * 0.52, d - 0.2, '#38201a', [0, h * 0.62, d / 2 - 0.05]);
    k.box('wood', w + 0.12, 0.1, d + 0.06, dk, [0, h * 0.4, d / 2]); k.box('wood', w + 0.12, 0.1, d + 0.06, dk, [0, h * 0.9, d / 2]);
    for (let i = 0; i <= 3; i++) k.box('wood', 0.085, h * 0.5, 0.085, wd, [-w / 2 + 0.05 + (i * (w - 0.1)) / 3, h * 0.64, d - 0.06]);
    for (let b = 0; b < 3; b++) { // lattice
      const cx = -w / 2 + (w / 3) * (b + 0.5), cw = w / 3 - 0.1;
      if (b === 1) { k.extrude('wood', arch(cw * 0.92, h * 0.4, 5), 0.02, dk, [cx, h * 0.43, d - 0.1]); continue; }
      for (let i = 1; i < 5; i++) { k.box('wood', 0.018, h * 0.45, 0.02, wd, [cx - cw / 2 + (i * cw) / 5, h * 0.65, d - 0.07], undefined, 0); k.box('wood', cw, 0.018, 0.02, wd, [cx, h * 0.42 + (i * h * 0.46) / 5, d - 0.07], undefined, 0); }
    }
    for (let i = 0; i < 5; i++) k.extrude('wood', arch((w / 5) * 0.7, h * 0.25, 3), 0.02, dk, [-w / 2 + (w / 5) * (i + 0.5), h * 0.07, d - 0.06]);
    k.box('wood', w + 0.45, 0.07, d + 0.36, wd, [0, h * 1.02, d / 2 + 0.06], [0.32, 0, 0]);
    for (let i = 0; i < 9; i++) k.box('wood', 0.035, 0.04, d + 0.34, dk, [-w / 2 - 0.15 + (i * (w + 0.3)) / 8, h * 1.055, d / 2 + 0.06], [0.32, 0, 0]);
    for (const s of [-1, 1]) { k.box('wood', 0.12, 0.62, 0.12, dk, [s * (w / 2 - 0.14), -0.27, 0.26], [0.75, 0, 0]); k.ball('wood', 0.09, dk, [s * (w / 2 - 0.14), -0.53, 0.06]); }
  });
}
function balcony(k: Kit, x: number, y: number, w: number, trim: string) {
  k.at([x, y, 0], 0, () => {
    const d = 0.85; k.box('plaster', w, 0.15, d, trim, [0, 0, d / 2], undefined, 0.03);
    for (let i = 0; i < 4; i++) k.box('plaster', 0.14, 0.32, 0.5, trim, [-w / 2 + 0.25 + (i * (w - 0.5)) / 3, -0.2, 0.25], undefined, 0.05);
    const n = Math.round(w / 0.17);
    for (let i = 0; i <= n; i++) k.lathe('matte', [[0.02, 0], [0.045, 0.12], [0.02, 0.28], [0.045, 0.45], [0.02, 0.6], [0.025, 0.7]], '#f0d9ae', [-w / 2 + 0.05 + (i * (w - 0.1)) / n, 0.07, d - 0.06], 1, 7);
    k.box('wood', w + 0.08, 0.07, 0.11, C.wood, [0, 0.8, d - 0.06]); for (const s of [-1, 1]) k.box('wood', 0.07, 0.06, d, C.wood, [(s * w) / 2, 0.8, d / 2]);
    for (let i = 0; i < 3; i++) planter(k, [-w / 2 + 0.4 + k.r() * (w - 0.8), 0.07, d - 0.28], 0.75, i % 2 ? 'flower' : 'bush');
    const cs = [C.pink, C.teal, C.cream, C.mustard, C.terracotta]; for (let i = 0; i < 2; i++) hangingCloth(k, [-w / 4 + (i * w) / 2 + (k.r() - 0.5) * 0.3, 0.84, d + 0.02], 0.5 + k.r() * 0.3, 0.75 + k.r() * 0.35, cs[Math.floor(k.r() * 5)]);
  });
}
function windowUnit(k: Kit, x: number, y: number, trim: string) {
  const col = ['#2c7f78', '#8c4a30', '#3f6f52', '#9c5634'][Math.floor(k.r() * 4)];
  archedOpening(k, x, y, 0.8, 1.35, trim, col, { cusps: 5, dark: true });
  for (const s of [-1, 1]) k.at([x + s * 0.4, y + 0.03, 0.16], s * (0.5 + k.r() * 0.5) + (s > 0 ? 0 : Math.PI), () => { k.box('wood', 0.38, 0.98, 0.035, col, [0.19, 0.5, 0]); for (let i = 0; i < 6; i++) k.box('wood', 0.3, 0.035, 0.05, col, [0.19, 0.17 + i * 0.13, 0], [0.4, 0, 0], 0); });
  k.box('plaster', 1.25, 0.1, 0.32, trim, [x, y - 0.05, 0.12]); k.box('plaster', 1.3, 0.08, 0.4, trim, [x, y + 1.6, 0.15], [0.18, 0, 0]);
  if (k.r() > 0.45) planter(k, [x, y, 0.2], 0.55, k.r() > 0.5 ? 'flower' : 'bush');
}

/** Front face on +z, standing at the origin. */
export function building(k: Kit, p: V3, ry: number, b: BuildingSpec) {
  k.at(p, ry, () => {
    const { w, h, d = 5, color } = b, trim = b.trim ?? C.cream, gh = 3.15;
    k.box('plaster', w, h, d, color, [0, h / 2, -d / 2], undefined, 0.07);
    k.box('plaster', w + 0.1, 0.5, 0.16, C.sandDeep, [0, 0.25, 0.02], undefined, 0.05);
    k.box('plaster', w + 0.12, 0.16, 0.3, trim, [0, gh, 0.08], undefined, 0.05); k.box('plaster', w + 0.06, 0.07, 0.2, trim, [0, gh - 0.18, 0.05], undefined, 0.02);
    for (const s of [-1, 1]) k.box('plaster', 0.3, h, 0.2, trim, [s * (w / 2 - 0.13), h / 2, 0.03], undefined, 0.05);
    // Roofline
    if (b.parapet === 'merlon') { const n = Math.round(w / 0.5); for (let i = 0; i < n; i++) k.extrude('plaster', arch(0.4, 0.55), 0.18, trim, [-w / 2 + (w / n) * (i + 0.5), h, -0.18], undefined, 0.015); k.box('plaster', w + 0.2, 0.18, 0.42, trim, [0, h - 0.05, 0], undefined, 0.05); }
    else { k.box('plaster', w + 0.24, 0.24, 0.5, trim, [0, h - 0.02, 0], undefined, 0.07); k.box('plaster', w, 0.45, 0.2, color, [0, h + 0.3, -0.12], undefined, 0.05); }
    if (b.parapet === 'dome') chhatri(k, [0, h, -1.7], 1);
    // Ground floor
    if (b.ground === 'door') { archedOpening(k, -w * 0.2, 0.05, 1.25, 2.35, trim, '#2f7f77', { cusps: 7, door: true }); k.box('plaster', 1.9, 0.16, 0.6, C.sandDeep, [-w * 0.2, 0.08, 0.35]); if (w > 5) archedOpening(k, w * 0.24, 0.95, 0.85, 1.3, trim, '#8c4a30'); }
    if (b.ground === 'shutter' || b.ground === 'shop') {
      const sw = w * 0.66;
      k.box('wood', sw + 0.36, 2.72, 0.16, C.wood, [0, 1.36, 0.04]); k.box('matte', sw, 2.45, 0.06, b.ground === 'shop' ? '#3a241b' : '#38605c', [0, 1.27, 0.11], undefined, 0);
      if (b.ground === 'shutter') for (let i = 0; i < 17; i++) k.box('matte', sw - 0.04, 0.1, 0.045, i % 5 ? '#4a7d77' : '#5d948c', [0, 0.18 + i * 0.137, 0.15], undefined, 0.015);
      else {
        for (let s = 0; s < 3; s++) {
          k.box('wood', sw - 0.1, 0.045, 0.3, '#b88058', [0, 0.85 + s * 0.52, 0.24]);
          for (let i = 0; i < sw / 0.3 - 1; i++) {
            const x = -sw / 2 + 0.3 + i * 0.3;
            if (b.goods === 'cloth') folded(k, [x, 0.87 + s * 0.52, 0.26], [C.teal, C.pink, C.mustard, C.magenta, C.cream, C.indigo], 4, 0.26, 0.22);
            else if (b.goods === 'pots') k.lathe('matte', [[0, 0], [0.06, 0], [0.11, 0.1], [0.06, 0.2], [0.08, 0.24], [0, 0.22]], [C.terracotta, C.teal, C.mustard, '#e8d0a0'][Math.floor(k.r() * 4)], [x, 0.87 + s * 0.52, 0.26], 1, 10);
            else if (b.goods === 'sweets') { const c = ['#f0912e', '#f6e3bd', '#e8b93a', '#d9688a'][(i + s) % 4]; k.box('metal', 0.26, 0.02, 0.24, C.brass, [x, 0.89 + s * 0.52, 0.26]); for (let q = 0; q < 5; q++) k.ball('matte', 0.055, c, [x + (q < 4 ? (q % 2 ? 0.055 : -0.055) : 0), 0.95 + s * 0.52 + (q < 4 ? 0 : 0.075), 0.26 + (q < 4 ? (q < 2 ? 0.055 : -0.055) : 0)], undefined, 8); }
            else { k.cyl('glaze', 0.085, 0.085, 0.27, [C.red, C.mustard, C.tealDeep, C.cream, C.pink][Math.floor(k.r() * 5)], [x, 1.01 + s * 0.52, 0.26], undefined, 12); k.cyl('metal', 0.088, 0.088, 0.03, C.brass, [x, 1.16 + s * 0.52, 0.26], undefined, 12); }
          }
        }
        k.box('wood', sw, 0.72, 0.62, '#a5643f', [0, 0.36, 0.5]); k.box('wood', sw + 0.14, 0.07, 0.76, C.wood, [0, 0.75, 0.5]);
        if (b.goods === 'sweets') for (let t = 0; t < 5; t++) { const x = -sw / 2 + 0.6 + (t * (sw - 1.2)) / 4, c = ['#f0912e', '#e8b93a', '#f6e3bd', '#d9688a', '#7f9a3c'][t]; k.cyl('metal', 0.36, 0.33, 0.05, C.brass, [x, 0.81, 0.5], undefined, 20); for (let r = 0; r < 3; r++) for (let q = 0; q < 9 - r * 3; q++) { const a = (q / (9 - r * 3)) * 6.283, d = 0.24 - r * 0.085; k.ball('matte', 0.07, c, [x + Math.cos(a) * d, 0.89 + r * 0.1, 0.5 + Math.sin(a) * d], undefined, 8); } }
        if (b.goods === 'cloth') for (let i = 0; i < 3; i++) carpetRoll(k, [-sw / 3 + (i * sw) / 3, 0.92, 0.5], [C.red, C.magenta, C.teal][i], 0.7, 1.3);
      }
    }
    if (b.ground === 'stairs') { // a lit archway with steps climbing out of sight
      k.extrude('plaster', arch(2.3, 3, 7), 0.16, trim, [0, 0, 0], undefined, 0.03); k.extrude('glow', arch(1.8, 2.72, 7), 0.02, '#ffcf7a', [0, 0, 0.18]);
      for (let i = 0; i < 6; i++) k.box('plaster', 1.72 - i * 0.12, 0.17, 0.05, i % 2 ? '#d9a266' : '#c98a55', [0, 0.62 + i * 0.27, 0.23], undefined, 0.01);
      for (let i = 0; i < 3; i++) k.box('plaster', 2.1 + i * 0.16, 0.18 * (3 - i), 0.32, C.sandDeep, [0, 0.09 * (3 - i), 0.34 + i * 0.3], undefined, 0.03);
      for (const s of [-1, 1]) lantern(k, [s * 1.45, 2.2, 0.35], '#ffb03d', 1.2);
    }
    if (b.ground === 'plain') archedOpening(k, 0, 0.9, 0.9, 1.4, trim, '#7b4a30', { cusps: 5 });
    if (b.awning) awning(k, [0, gh - 0.28, 0.12], w * 0.8, 1.35, 0.55, b.awning);
    if (b.zig) { zigAwning(k, [0, gh - 0.28, 0.12], w * 0.78, 1.6, 0.6, b.zig); for (const s of [-1, 1]) k.tube('wood', [[s * w * 0.38, 1.7, 0.1], [s * w * 0.38, gh - 0.9, 1.66]], 0.025, C.wood, 2); }
    if (b.sign) { const [bg, fg] = b.signColors ?? ['#1f6660', '#fbe6b4'], sw = Math.min(w * 0.66, 3.2); k.box('wood', sw + 0.16, 0.78, 0.08, C.wood, [0, gh + 0.5, 0.16]); k.sign(b.sign, sw, 0.64, [0, gh + 0.5, 0.215], [0, 0, 0], { bg, fg, worn: true, border: fg }); }
    if (b.vertical) { k.box('wood', 0.08, 1.5, 0.52, C.wood, [w / 2 - 0.35, gh + 1.2, 0.42]); for (const s of [-1, 1]) k.sign(b.vertical, 0.46, 1.4, [w / 2 - 0.35 + s * 0.046, gh + 1.2, 0.42], [0, (s * Math.PI) / 2, 0], { bg: '#f5e3bd', fg: C.rust, worn: true }); }
    // Upper floor
    b.upper.forEach((u, i) => {
      const n = b.upper.length, x = n === 1 ? 0 : -w / 2 + (w / n) * (i + 0.5), y = gh + (b.sign ? 1.35 : 0.8);
      if (u === 'window') windowUnit(k, x, y, trim); if (u === 'jharokha') jharokha(k, x, y); if (u === 'balcony') { archedOpening(k, x, y - 0.35, 1, 1.75, trim, '#8c4a30', { cusps: 5 }); balcony(k, x, y - 0.4, Math.min(w / n - 0.5, 2.8), trim); }
    });
    if (b.vine) bougainvillea(k, [-w * 0.28, h - 0.15, 0.25], w * 0.45, 1.9);
    if (b.ground !== 'plain') lantern(k, [w * 0.41, gh - 0.62, 0.62], '#ffb03d');
    if (k.r() > 0.5 && !b.terrace) { k.cyl('matte', 0.42, 0.45, 0.8, '#3b4a48', [w * 0.2, h + 0.55, -2], undefined, 18); }
  });
}
export function chhatri(k: Kit, p: V3, s = 1, color = C.cream) {
  k.at(p, 0, () => {
    k.box('plaster', 2.3, 0.2, 2.3, color, [0, 0.1, 0], undefined, 0.05); for (const x of [-1, 1]) for (const z of [-1, 1]) { k.cyl('plaster', 0.11, 0.13, 1.35, color, [x * 0.85, 0.87, z * 0.85], undefined, 10); }
    for (const r of [0, Math.PI / 2]) for (const z of [-1, 1]) k.at([0, 0, 0], r, () => { const hole = arch(1.5, 1.2, 5), s2 = new THREE.Shape([new THREE.Vector2(-1, 0.6), new THREE.Vector2(1, 0.6), new THREE.Vector2(1, 1.55), new THREE.Vector2(-1, 1.55)]); void hole; k.extrude('plaster', (() => { const t = s2; const pts = arch(1.5, 0.75, 5).getPoints().map((q) => new THREE.Vector2(q.x, q.y + 0.61)); t.holes.push(new THREE.Path(pts)); return t; })(), 0.12, color, [0, 0, z * 0.85 - 0.06]); });
    k.box('plaster', 2.7, 0.13, 2.7, color, [0, 1.6, 0], undefined, 0.05); dome(k, [0, 1.66, 0], 1, color);
  }, s);
}
export function dome(k: Kit, p: V3, s = 1, color = C.cream) {
  k.lathe('plaster', [[0.95, 0], [1.02, 0.1], [0.98, 0.18], [1.1, 0.42], [1.08, 0.72], [0.88, 1.06], [0.5, 1.35], [0.16, 1.52], [0.05, 1.62], [0, 1.63]], color, p, s, 26);
  k.lathe('metal', [[0, 0], [0.07, 0.03], [0.11, 0.12], [0.03, 0.2], [0.06, 0.28], [0.015, 0.36], [0, 0.6]], C.brass, [p[0], p[1] + 1.6 * s, p[2]], s, 10);
}
/** A sandstone arch spanning the lane. */
export function streetArch(k: Kit, z: number, span: number, h: number, color: string, o: { sign?: string[]; ornate?: boolean } = {}) {
  k.at([0, 0, z], 0, () => {
    const W = span + 2.4, top = h + 1.5, s = new THREE.Shape([[-W / 2, 0], [W / 2, 0], [W / 2, top], [-W / 2, top]].map(([x, y]) => new THREE.Vector2(x, y)));
    s.holes.push(new THREE.Path(arch(span, h, o.ornate ? 9 : 0).getPoints()));
    k.extrude('plaster', s, 1.1, color, [0, 0, -0.55], undefined, 0.05);
    k.box('plaster', W + 0.3, 0.26, 1.5, C.cream, [0, top + 0.05, 0], undefined, 0.07);
    if (o.ornate) {
      for (const f of [-1, 1]) {
        k.box('plaster', W * 0.98, 0.12, 0.12, C.cream, [0, h + 0.2, f * 0.62]);
        for (const x of [-1, 1]) { k.box('plaster', 0.75, h - 0.3, 0.14, '#d98e63', [x * (span / 2 + 0.6), h / 2, f * 0.6], undefined, 0.05); k.extrude('matte', arch(0.46, 1.5, 5), 0.03, C.tealDeep, [x * (span / 2 + 0.6), 1.5, f * 0.68 - (f < 0 ? 0.03 : 0)]); }
      }
      const n = 15; for (let i = 0; i < n; i++) k.extrude('plaster', arch(0.46, 0.62), 0.2, C.cream, [-W / 2 + (W / n) * (i + 0.5), top + 0.16, -0.1], undefined, 0.015);
      for (const x of [-1, 1]) chhatri(k, [x * (W / 2 - 0.6), top + 0.15, 0], 0.62);
    }
    if (o.sign) for (const f of [1, -1]) { k.box('wood', 5, 1.05, 0.12, C.wood, [0, h + 0.8, f * 0.64]); k.sign(o.sign, 4.8, 0.88, [0, h + 0.8, f * 0.71], [0, f > 0 ? 0 : Math.PI, 0], { bg: '#8f2a1c', fg: '#ffe9b8', border: '#e6a92e' }); }
  });
}
