import * as THREE from 'three';
import { Kit, type V3 } from './kit';

export const C = {
  sand: '#e3b878', sandDeep: '#cf9a5e', cream: '#f2dcb0', terracotta: '#c8683f', rust: '#a8452b', red: '#c7301f', mustard: '#e6a92e', teal: '#2c9c90',
  tealDeep: '#1b6e68', green: '#3f7a43', greenDeep: '#24513a', pink: '#cf7f86', magenta: '#a82a62', plum: '#6c2450', wood: '#8a5534', woodDark: '#5d3524', indigo: '#33548f',
  brass: '#d9a441', steel: '#c9ced0', ink: '#2b211d',
};
const pick = <T,>(k: Kit, a: T[]) => a[Math.floor(k.r() * a.length)];

export function matka(k: Kit, p: V3, s = 1, color = C.terracotta, fill?: string) {
  k.lathe('matte', [[0, 0], [0.16, 0], [0.27, 0.1], [0.33, 0.24], [0.3, 0.38], [0.19, 0.48], [0.17, 0.52], [0.22, 0.56], [0.23, 0.59], [0.18, 0.59], [0.15, 0.53], [0.02, 0.5]], color, p, s);
  k.add('matte', new THREE.TorusGeometry(0.325, 0.012, 5, 20), '#f0c48d', { p: [p[0], p[1] + 0.26 * s, p[2]], r: [Math.PI / 2, 0, 0], s });
  if (fill) for (let i = 0; i < 9; i++) { const a = i * 2.4, q = Math.sqrt(i / 9) * 0.15 * s; k.ball('glaze', 0.06 * s, fill, [p[0] + Math.cos(a) * q, p[1] + (0.6 - q * 0.25) * s, p[2] + Math.sin(a) * q], undefined, 8); }
}
export function jug(k: Kit, p: V3, color: string, s = 1) {
  k.lathe('glaze', [[0, 0], [0.1, 0], [0.14, 0.08], [0.13, 0.2], [0.07, 0.3], [0.065, 0.36], [0.095, 0.4], [0.03, 0.43], [0.02, 0.47], [0, 0.48]], color, p, s, 14);
  k.add('glaze', new THREE.TorusGeometry(0.085, 0.014, 6, 12, Math.PI * 1.2), color, { p: [p[0] + 0.1 * s, p[1] + 0.24 * s, p[2]], r: [0, 0, -1.8], s });
}
export function kulhad(k: Kit, p: V3, tea = true) {
  k.lathe('matte', [[0, 0], [0.028, 0], [0.034, 0.02], [0.042, 0.085], [0.045, 0.09], [0.038, 0.088], [0.034, 0.07]], '#b9633c', p, 1, 10);
  if (tea) k.cyl('glaze', 0.036, 0.036, 0.004, '#b9763d', [p[0], p[1] + 0.074, p[2]], undefined, 10);
}
export function kettle(k: Kit, p: V3, s = 1, color = C.steel) {
  k.at(p, 0.5, () => {
    k.lathe('metal', [[0, 0], [0.2, 0], [0.225, 0.06], [0.21, 0.17], [0.12, 0.25], [0.1, 0.27], [0.03, 0.3], [0.03, 0.33], [0, 0.35]], color, [0, 0, 0], 1, 22);
    k.tube('metal', [[0.18, 0.08, 0], [0.29, 0.13, 0], [0.32, 0.24, 0], [0.38, 0.28, 0]], 0.026, color, 12);
    k.add('metal', new THREE.TorusGeometry(0.17, 0.014, 6, 20, Math.PI), C.ink, { p: [0, 0.22, 0] });
  }, s);
}
export function carpetRoll(k: Kit, p: V3, color: string, len = 1.1, ry = 0, rad = 0.14) {
  k.at(p, ry, () => {
    k.add(`zig:${color}`, new THREE.CylinderGeometry(rad, rad, len, 18, 1, true), '#ffffff', { r: [0, 0, Math.PI / 2] });
    for (const e of [-1, 1]) {
      k.cyl('matte', rad * 0.98, rad * 0.98, 0.01, color, [(len / 2) * e, 0, 0], [0, 0, Math.PI / 2], 18);
      for (const q of [0.7, 0.4]) k.add('matte', new THREE.TorusGeometry(rad * q, 0.008, 4, 16), '#f0cc86', { p: [(len / 2 + 0.006) * e, 0, 0], r: [0, Math.PI / 2, 0] });
    }
  });
}
export function crate(k: Kit, p: V3, w = 0.8, d = 0.55, h = 0.3, tilt = 0, fill?: () => void) {
  k.at(p, 0, () => {
    for (let i = 0; i < 3; i++) for (const z of [-1, 1]) k.box('wood', w, h / 3 - 0.015, 0.025, '#d8a878', [0, h / 6 + (i * h) / 3, (z * d) / 2], [tilt, 0, 0]);
    for (let i = 0; i < 3; i++) for (const x of [-1, 1]) k.box('wood', 0.025, h / 3 - 0.015, d, '#cf9e70', [(x * w) / 2, h / 6 + (i * h) / 3, 0]);
    k.box('wood', w, 0.03, d, '#a87850', [0, 0.02, 0]); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box('wood', 0.05, h + 0.03, 0.05, '#b98a5e', [(x * w) / 2, h / 2, (z * d) / 2]);
    fill?.();
  });
}
export function heap(k: Kit, kind: 'tomato' | 'onion' | 'potato' | 'chilli' | 'brinjal' | 'lemon' | 'leafy' | 'carrot', w: number, d: number, y: number) {
  const n = kind === 'chilli' ? 70 : kind === 'leafy' ? 9 : 44;
  for (let i = 0; i < n; i++) {
    const x = (k.r() - 0.5) * w, z = (k.r() - 0.5) * d, q = 1 - Math.max(Math.abs(x) / (w / 2), Math.abs(z) / (d / 2)), Y = y + q * 0.13 + k.r() * 0.02;
    if (kind === 'tomato') { k.ball('glaze', 0.052, pick(k, ['#d3311f', '#c1261a', '#e04a28']), [x, Y, z], [1, 0.86, 1], 9); k.ball('matte', 0.013, C.green, [x, Y + 0.043, z], [1.5, 0.5, 1.5], 5); }
    if (kind === 'lemon') k.ball('glaze', 0.042, pick(k, ['#eec22f', '#d8cf3f']), [x, Y, z], [1.2, 1, 1], 8);
    if (kind === 'onion') k.lathe('glaze', [[0, 0], [0.035, 0.012], [0.053, 0.045], [0.032, 0.08], [0.007, 0.1], [0, 0.115]], pick(k, ['#a8436a', '#8f3358', '#bb5a74']), [x, Y - 0.03, z], 1, 9, [(k.r() - 0.5) * 2, 0, (k.r() - 0.5) * 2]);
    if (kind === 'potato') k.ball('matte', 0.055, pick(k, ['#bd8f58', '#a97d4a', '#c99e68']), [x, Y, z], [1.25, 0.8, 0.95], 8);
    if (kind === 'chilli') k.add('glaze', new THREE.ConeGeometry(0.013, 0.15, 6), pick(k, ['#3f8a35', '#56a03e', '#c4261b']), { p: [x, Y, z], r: [1.4 + k.r() * 0.3, k.r() * 6, k.r() * 0.4] });
    if (kind === 'brinjal') { k.ball('glaze', 0.05, '#4b2350', [x, Y, z], [0.95, 0.95, 1.7], 9); k.ball('matte', 0.028, C.green, [x, Y, z + 0.075], undefined, 6); }
    if (kind === 'carrot') k.add('glaze', new THREE.ConeGeometry(0.027, 0.21, 8), pick(k, ['#d9502a', '#e0672c']), { p: [x, Y, z], r: [1.5, k.r() * 0.6, 0] });
    if (kind === 'leafy') tuft(k, [x, y, z], 0.2, pick(k, ['#5a9a3c', '#3f7f3a']), 16);
  }
}
export function tuft(k: Kit, p: V3, s: number, color: string, n = 14) {
  for (let i = 0; i < n; i++) {
    const a = k.r() * 6.283, lean = 0.2 + k.r() * 0.7, h = s * (0.6 + k.r() * 0.6), dx = Math.cos(a), dz = Math.sin(a), w = s * 0.13;
    k.sheet('leaf', 1, 3, (u, v) => [p[0] + dx * lean * h * v * v + -dz * (u - 0.5) * w * 2 * (1 - v * 0.9), p[1] + h * v * (1 - v * lean * 0.3), p[2] + dz * lean * h * v * v + dx * (u - 0.5) * w * 2 * (1 - v * 0.9)], color, (_, v) => v * s);
  }
}
/** Leafy mass built from small folded leaves over a lumpy shape. */
export function foliage(k: Kit, p: V3, s: V3, colors: string[], n = 200, leaf = 0.13) {
  const pos: number[] = [], byColor = colors.map(() => [] as number[]); void pos;
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(k.r() * 2 - 1, k.r() * 2 - 1, k.r() * 2 - 1).normalize(), q = 0.62 + k.r() * 0.45;
    const c = new THREE.Vector3(v.x * s[0] * q, v.y * s[1] * q, v.z * s[2] * q), a = new THREE.Vector3(k.r() - 0.5, k.r() - 0.8, k.r() - 0.5).normalize(), b = new THREE.Vector3().crossVectors(a, v).normalize().multiplyScalar(leaf * 0.42), L = leaf * (0.7 + k.r() * 0.7);
    const tip = c.clone().addScaledVector(a, L), mid = c.clone().addScaledVector(a, L * 0.45).addScaledVector(v, leaf * 0.13), l = mid.clone().add(b), r = mid.clone().sub(b), arr = byColor[Math.floor(k.r() * colors.length)];
    for (const t of [[c, l, tip], [c, tip, r]]) for (const x of t) arr.push(x.x, x.y, x.z);
  }
  byColor.forEach((arr, i) => {
    if (!arr.length) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    const nor = new Float32Array(arr.length);
    for (let j = 0; j < arr.length; j += 3) { const v = new THREE.Vector3(arr[j] / s[0], arr[j + 1] / s[1] + 0.35, arr[j + 2] / s[2]).normalize(); nor.set([v.x, v.y, v.z], j); }
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((arr.length / 3) * 2), 2));
    k.add('leaf', g, colors[i], { p, sway: () => 0.5 });
  });
}
export function bougainvillea(k: Kit, p: V3, w = 1.6, drop = 1.5) {
  const pinks = ['#c8336f', '#de5a8c', '#b02562', '#e27fa3'];
  for (let i = 0; i < 6; i++) { const x = p[0] + (i / 5 - 0.5) * w, len = drop * (0.4 + k.r() * 0.6); foliage(k, [x, p[1], p[2]], [0.36, 0.26, 0.24], [...pinks, '#4f7f3a'], 90, 0.13); foliage(k, [x, p[1] - len * 0.45, p[2] + 0.07], [0.2, len * 0.5, 0.13], [...pinks, '#3f6f35'], 80, 0.12); }
}
export function planter(k: Kit, p: V3, s = 1, kind: 'bush' | 'tulsi' | 'flower' = 'bush') {
  k.lathe('matte', [[0, 0], [0.13, 0], [0.18, 0.26], [0.21, 0.27], [0.21, 0.32], [0.17, 0.32], [0.16, 0.28], [0, 0.27]], pick(k, [C.terracotta, '#b85a38', C.tealDeep, '#d98c5a']), p, s, 14);
  const cs = kind === 'flower' ? ['#e2a52e', '#d9722b', '#4d8440'] : ['#4f8a40', '#376d39', '#6ba04b'];
  foliage(k, [p[0], p[1] + 0.52 * s, p[2]], [0.24 * s, 0.28 * s, 0.24 * s], cs, 110, 0.12 * s);
}
export function bananaPlant(k: Kit, p: V3, s = 1) {
  for (let t = 0; t < 2; t++) k.cyl('matte', 0.09 * s, 0.16 * s, 2.1 * s, '#6d7a3d', [p[0] + t * 0.35 * s, p[1] + 1.05 * s, p[2] + t * 0.2], [0, 0, t * 0.1], 9);
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4, L = (1.9 + k.r() * 0.9) * s, w = 0.36 * s, dx = Math.cos(a), dz = Math.sin(a), up = 0.75 + k.r() * 0.65, y0 = p[1] + 1.95 * s;
    const f = (u: number, v: number): V3 => { const q = (u - 0.5) * 2, half = w * Math.sin(Math.PI * Math.min(1, v * 0.93 + 0.06)) ** 0.6, tear = Math.abs(q) > 0.75 && Math.sin(v * 46 + i) > 0.55 ? 0.78 : 1, out = L * (v * 0.86 - v * v * 0.12), y = y0 + L * (up * v - up * 0.98 * v * v) + Math.abs(q) * half * 0.42; return [p[0] + dx * out - dz * q * half * tear, y, p[2] + dz * out + dx * q * half * tear]; };
    k.sheet('leaf', 4, 22, f, pick(k, ['#6f9a3a', '#5b8a37', '#86aa45', '#4a7a36']), (_, v) => v * 1.4);
    k.tube('leaf', [0, 0.25, 0.5, 0.75, 0.97].map((v) => f(0.5, v)), 0.02 * s, '#b5bf66', 10);
  }
}
export function palm(k: Kit, p: V3, h = 7, lean = 0.8) {
  const pt = (t: number): V3 => [p[0] + lean * t * t, p[1] + h * t, p[2]];
  for (let i = 0; i < 18; i++) { const a = pt(i / 18), b = pt((i + 1) / 18); k.cyl('matte', 0.13, 0.17, h / 18 + 0.03, i % 2 ? '#8b6747' : '#7a583c', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]], [0, 0, -(lean * 2 * (i / 18)) / h], 9); }
  const top = pt(1);
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4, L = 2.2 + k.r() * 0.7, up = 0.15 + k.r() * 0.75, dx = Math.cos(a), dz = Math.sin(a), g = pick(k, ['#7d9a3c', '#64863a', '#94aa48']);
    const c = (t: number): V3 => [top[0] + dx * L * t, top[1] + L * (up * t - 1.05 * t * t), top[2] + dz * L * t];
    k.tube('leaf', [0, 0.3, 0.6, 1].map(c), 0.022, '#9a9450', 8);
    for (const side of [-1, 1]) k.sheet('leaf', 1, 34, (u, v) => { const b = c(v), wide = u * 0.52 * Math.sin(Math.PI * (v * 0.86 + 0.1)) * (Math.floor(v * 34) % 2 ? 1 : 0.32); return [b[0] - dz * side * wide + dx * wide * 0.35, b[1] - wide * 0.42, b[2] + dx * side * wide + dz * wide * 0.35]; }, g, (_, v) => v * 1.6);
  }
}
export function tree(k: Kit, p: V3, s = 1) {
  k.tube('matte', [[p[0], p[1], p[2]], [p[0] + 0.15 * s, p[1] + 1.6 * s, p[2]], [p[0] - 0.2 * s, p[1] + 3.2 * s, p[2] + 0.1]], 0.24 * s, '#5b3c2b');
  for (const [x, y, z] of [[-1.3, 4.6, 0.3], [1.2, 4.9, -0.4], [0, 5.5, 0.6], [0.4, 4.3, 1.2]] as V3[]) {
    k.tube('matte', [[p[0], p[1] + 2.6 * s, p[2]], [p[0] + x * 0.5 * s, p[1] + 3.6 * s, p[2] + z * 0.5 * s], [p[0] + x * s, p[1] + y * s, p[2] + z * s]], 0.1 * s, '#5b3c2b', 8);
    foliage(k, [p[0] + x * s, p[1] + y * s, p[2] + z * s], [1.5 * s, 0.95 * s, 1.4 * s], ['#3c6b3a', '#4f8241', '#2f5a35', '#6d9647'], 420, 0.34 * s);
  }
}
export function lantern(k: Kit, p: V3, color = C.mustard, s = 1) {
  k.at(p, 0, () => {
    k.cyl('metal', 0.006, 0.006, 0.4, C.ink, [0, 0.36, 0], undefined, 4);
    k.lathe('glow', [[0.05, -0.13], [0.12, -0.05], [0.12, 0.05], [0.05, 0.13]], color, [0, 0, 0], 1, 8);
    k.cyl('metal', 0.03, 0.075, 0.07, C.brass, [0, 0.16, 0], undefined, 8); k.cyl('metal', 0.07, 0.02, 0.06, C.brass, [0, -0.16, 0], undefined, 8);
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.4; k.cyl('metal', 0.006, 0.006, 0.26, C.brass, [Math.cos(a) * 0.125, 0, Math.sin(a) * 0.125], undefined, 4); }
  }, s);
}
export function stool(k: Kit, p: V3, color = C.wood, h = 0.45) {
  k.box('wood', 0.4, 0.045, 0.32, color, [p[0], p[1] + h, p[2]]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.box('wood', 0.04, h, 0.04, color, [p[0] + x * 0.16, p[1] + h / 2, p[2] + z * 0.12], [z * -0.08, 0, x * 0.08]);
  k.box('wood', 0.34, 0.03, 0.03, color, [p[0], p[1] + h * 0.4, p[2]]);
}
export function bench(k: Kit, p: V3, ry: number, len = 1.5, color = C.wood) {
  k.at(p, ry, () => { for (let i = 0; i < 3; i++) k.box('wood', len, 0.04, 0.11, color, [0, 0.45, (i - 1) * 0.125]); for (const x of [-1, 1]) { k.box('wood', 0.06, 0.44, 0.32, color, [x * (len / 2 - 0.15), 0.22, 0]); } });
}
export function wheel(k: Kit, p: V3, r: number, color = C.rust, spokes = 12) {
  k.at(p, 0, () => {
    k.add('wood', new THREE.TorusGeometry(r, 0.045, 7, 34), C.woodDark); k.add('wood', new THREE.TorusGeometry(r * 0.9, 0.028, 6, 34), color);
    for (let i = 0; i < spokes; i++) { const a = (i / spokes) * 6.283; k.cyl('wood', 0.017, 0.024, r * 0.82, color, [Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48, 0], [0, 0, a - Math.PI / 2], 6); }
    k.cyl('wood', 0.09, 0.09, 0.15, C.woodDark, [0, 0, 0], [Math.PI / 2, 0, 0], 14); k.cyl('metal', 0.045, 0.045, 0.19, C.brass, [0, 0, 0], [Math.PI / 2, 0, 0], 12);
  });
}
export function scooter(k: Kit, p: V3, ry: number, color: string) {
  k.at(p, ry, () => {
    for (const x of [-0.55, 0.62]) { k.add('matte', new THREE.TorusGeometry(0.2, 0.065, 8, 20), '#2a2624', { p: [x, 0.265, 0] }); k.cyl('metal', 0.13, 0.13, 0.08, C.steel, [x, 0.265, 0], [Math.PI / 2, 0, 0], 14); }
    k.ball('glaze', 0.36, color, [-0.44, 0.52, 0], [1.2, 0.74, 0.62], 18); k.box('glaze', 0.62, 0.07, 0.32, color, [0.1, 0.3, 0], undefined, 0.03);
    k.box('glaze', 0.07, 0.62, 0.4, color, [0.43, 0.6, 0], [0, 0, -0.18], 0.03); k.ball('glaze', 0.21, color, [0.62, 0.4, 0], [1.15, 0.6, 0.55], 14);
    k.box('matte', 0.68, 0.11, 0.27, '#4b3027', [-0.36, 0.83, 0], undefined, 0.05); k.cyl('metal', 0.025, 0.025, 0.42, C.steel, [0.42, 0.98, 0], [0, 0, -0.18], 8);
    k.box('glaze', 0.17, 0.16, 0.2, color, [0.37, 1.1, 0], undefined, 0.05); k.cyl('metal', 0.075, 0.075, 0.05, '#fff3cf', [0.47, 1.11, 0], [0, 0, Math.PI / 2], 14);
    k.cyl('matte', 0.022, 0.022, 0.64, '#2a2624', [0.34, 1.13, 0], [Math.PI / 2, 0, 0], 8);
    for (const z of [-1, 1]) { k.tube('metal', [[0.36, 1.15, z * 0.22], [0.36, 1.3, z * 0.29]], 0.008, C.steel, 4); k.ball('metal', 0.055, C.steel, [0.36, 1.35, z * 0.3], [0.25, 1, 1], 10); }
    k.tube('metal', [[-0.2, 0.25, 0.14], [-0.5, 0.2, 0.19], [-0.8, 0.24, 0.19]], 0.03, C.steel, 8);
  });
}
/** A green and yellow three-wheeler, facing +x. */
export function rickshaw(k: Kit, p: V3, ry: number) {
  const G = '#2f7d4f', Y = '#f2b92c', K = '#2a2624';
  k.at(p, ry, () => {
    for (const [x, z] of [[1.02, 0], [-0.78, 0.6], [-0.78, -0.6]] as const) { k.add('matte', new THREE.TorusGeometry(0.21, 0.075, 8, 20), K, { p: [x, 0.285, z] }); k.cyl('metal', 0.14, 0.14, 0.09, C.steel, [x, 0.285, z], [Math.PI / 2, 0, 0], 14); }
    k.box('glaze', 2.15, 0.1, 1.2, G, [-0.12, 0.42, 0], undefined, 0.04); k.box('glaze', 0.95, 0.6, 1.26, G, [-0.86, 0.74, 0], undefined, 0.12); k.box('glaze', 0.97, 0.09, 1.28, Y, [-0.86, 1.05, 0], undefined, 0.04);
    k.box('glaze', 0.16, 0.72, 1.12, G, [0.86, 0.78, 0], [0, 0, 0.16], 0.07); k.box('glaze', 0.17, 0.09, 1.14, Y, [0.82, 1.13, 0], [0, 0, 0.16], 0.04); k.ball('glaze', 0.3, Y, [1.02, 0.55, 0], [1.05, 0.6, 0.62], 16);
    k.box('matte', 0.62, 0.15, 1.04, '#5d2f24', [-0.62, 0.72, 0], undefined, 0.06); k.box('matte', 0.13, 0.52, 1.04, '#5d2f24', [-0.96, 1.04, 0], [0, 0, 0.12], 0.05); k.box('matte', 0.36, 0.13, 0.5, '#5d2f24', [0.24, 0.76, 0], undefined, 0.05); k.box('metal', 0.24, 0.28, 0.4, K, [0.24, 0.56, 0]);
    for (const z of [-0.55, 0.55]) { k.tube('metal', [[0.8, 1.1, z], [0.6, 1.62, z], [0.5, 1.76, z]], 0.024, K, 8); k.cyl('metal', 0.022, 0.022, 0.74, K, [-0.32, 1.42, z], undefined, 8); k.tube('metal', [[-1.24, 1.02, z], [-1.27, 1.45, z], [-1.14, 1.74, z]], 0.024, K, 8); k.ball('metal', 0.07, '#fff3cf', [0.98, 0.93, z * 0.66], [0.6, 1, 1], 12); k.tube('metal', [[0.78, 1.2, z], [0.84, 1.26, z * 1.24]], 0.01, K, 4); k.ball('metal', 0.065, C.steel, [0.84, 1.3, z * 1.26], [0.25, 1, 0.9], 10); }
    k.sheet('cloth', 18, 10, (u, v) => { const x = -1.3 + u * 1.95, z = (v - 0.5) * 1.28; return [x, 1.8 + Math.sin(u * Math.PI) * 0.09 - Math.pow(Math.abs(v - 0.5) * 2, 3) * 0.14 - Math.pow(Math.max(0, 0.16 - u) / 0.16, 2) * 0.16, z]; }, Y);
    k.box('cloth', 0.05, 0.62, 1.16, Y, [-1.29, 1.36, 0], undefined, 0.02); k.box('glaze', 0.035, 0.07, 1.1, K, [0.55, 1.71, 0]); k.cyl('metal', 0.016, 0.016, 0.62, K, [0.64, 1.2, 0], [Math.PI / 2, 0, 0], 8); k.cyl('metal', 0.018, 0.018, 0.62, K, [0.76, 0.92, 0], [0, 0, 0.32], 8);
    k.box('metal', 0.1, 0.16, 0.13, '#d8d2c4', [0.62, 1.18, 0.4]); for (let i = 0; i < 9; i++) k.ball('matte', 0.035, i % 2 ? '#e8902a' : '#f0b92f', [0.6, 1.66 - Math.sin((i / 8) * Math.PI) * 0.13, -0.44 + i * 0.11], undefined, 8);
  });
}
export function bicycle(k: Kit, p: V3, ry: number, color = '#2f3a35') {
  k.at(p, ry, () => {
    for (const x of [-0.52, 0.52]) { k.add('matte', new THREE.TorusGeometry(0.33, 0.02, 6, 28), '#25211f', { p: [x, 0.35, 0] }); for (let i = 0; i < 9; i++) k.cyl('metal', 0.003, 0.003, 0.64, C.steel, [x, 0.35, 0], [0, 0, (i / 9) * Math.PI], 3); }
    const t = (a: V3, b: V3) => k.tube('glaze', [a, b], 0.017, color, 2);
    t([-0.52, 0.35, 0], [-0.08, 0.32, 0]); t([-0.08, 0.32, 0], [-0.2, 0.82, 0]); t([-0.2, 0.76, 0], [0.38, 0.8, 0]); t([-0.08, 0.32, 0], [0.38, 0.75, 0]); t([-0.52, 0.35, 0], [-0.2, 0.76, 0]); t([0.35, 0.96, 0], [0.52, 0.35, 0]);
    k.box('matte', 0.25, 0.05, 0.13, '#5d3726', [-0.21, 0.86, 0]); k.tube('metal', [[0.22, 0.98, -0.25], [0.36, 0.99, 0], [0.22, 0.98, 0.25]], 0.013, C.steel, 10);
  });
}
export function sack(k: Kit, p: V3, fill: string, s = 1) {
  k.lathe('matte', [[0, 0], [0.22, 0], [0.27, 0.12], [0.25, 0.34], [0.23, 0.4], [0.27, 0.42], [0.25, 0.46], [0.2, 0.42], [0, 0.44]], '#c9a979', p, s, 13);
  k.ball('matte', 0.2 * s, fill, [p[0], p[1] + 0.42 * s, p[2]], [1, 0.38, 1], 12);
}
export function scale(k: Kit, p: V3) {
  k.at(p, 0, () => {
    k.cyl('metal', 0.012, 0.012, 0.5, C.brass, [0, 0.1, 0], undefined, 6); k.box('metal', 0.74, 0.028, 0.03, C.brass, [0, -0.15, 0], [0, 0, 0.06]); k.ball('metal', 0.035, C.brass, [0, -0.14, 0]);
    for (const x of [-1, 1]) { const y = -0.15 + x * 0.022; for (let i = 0; i < 3; i++) { const a = i * 2.094; k.tube('metal', [[x * 0.36, y, 0], [x * 0.36 + Math.cos(a) * 0.15, y - 0.36, Math.sin(a) * 0.15]], 0.004, C.steel, 2); } k.lathe('metal', [[0, -0.05], [0.09, -0.04], [0.16, 0.005], [0.15, 0.005], [0.08, -0.03], [0, -0.035]], C.brass, [x * 0.36, y - 0.37, 0], 1, 18); }
  });
}
/** Striped awning with a scalloped edge; hangs from y=0 at the back to the front of +z. */
export function awning(k: Kit, p: V3, w: number, d: number, fall: number, colors: [string, string], o: { scallop?: string; stripes?: number; sag?: number } = {}) {
  const n = o.stripes ?? Math.round(w / 0.32), sw = w / n, sag = o.sag ?? 0.12;
  k.at(p, 0, () => {
    for (let i = 0; i < n; i++) {
      const x0 = -w / 2 + i * sw;
      k.sheet('cloth', 2, 8, (u, v) => [x0 + u * sw, -fall * v - Math.sin(v * Math.PI) * sag + Math.sin(((x0 + u * sw) / w + 0.5) * Math.PI * 3) * 0.012, d * v], colors[i % 2], (_, v) => v * 0.45);
      const g = new THREE.CircleGeometry(sw / 2, 10, Math.PI, Math.PI); k.add('cloth', g, o.scallop ?? colors[(i + 1) % 2], { p: [x0 + sw / 2, -fall - 0.13, d + 0.006], sway: () => 0.6 });
      k.box('cloth', sw, 0.14, 0.008, o.scallop ?? colors[(i + 1) % 2], [x0 + sw / 2, -fall - 0.065, d], undefined, 0);
    }
  });
}
export function zigAwning(k: Kit, p: V3, w: number, d: number, fall: number, color: string) {
  k.at(p, 0, () => {
    k.sheet(`zig:${color}`, 18, 10, (u, v) => [(u - 0.5) * w, -fall * v - Math.sin(v * Math.PI) * 0.2 - Math.abs(Math.sin(u * Math.PI * 3)) * 0.07 * v, d * v], '#ffffff', (_, v) => v * 0.6, [Math.max(1, Math.round(w / 1.6)), 1]);
    k.cyl('wood', 0.03, 0.03, w + 0.3, C.wood, [0, -fall - 0.02, d - 0.03], [0, 0, Math.PI / 2], 8);
  });
}
export function hangingCloth(k: Kit, p: V3, w: number, h: number, color: string, key = 'cloth', ry = 0, border = C.mustard) {
  k.at(p, ry, () => {
    const f = (u: number, v: number): V3 => [(u - 0.5) * w * (1 - 0.08 * Math.sin(v * 3)), -h * v, Math.sin(u * 17 + v * 1.5) * 0.045 * (0.4 + v)];
    k.sheet(key, 18, 10, f, key === 'cloth' ? color : '#ffffff', (_, v) => v * v * 1.1);
    if (key === 'cloth') { k.sheet('cloth', 18, 2, (u, v) => { const q = f(u, 0.86 + v * 0.1); return [q[0], q[1], q[2] + 0.006]; }, border, (_, v) => (0.86 + v * 0.1) ** 2 * 1.1); k.sheet('cloth', 18, 1, (u, v) => { const q = f(u, 0.79 + v * 0.02); return [q[0], q[1], q[2] + 0.006]; }, border, () => 0.7); }
  });
}
export function wire(k: Kit, a: V3, b: V3, sag = 0.7, rad = 0.012) { const m = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t]; k.tube('matte', [0, 0.25, 0.5, 0.75, 1].map(m), rad, C.ink, 14); return m; }
export function bunting(k: Kit, a: V3, b: V3, sag = 0.6, n = 16) {
  const m = wire(k, a, b, sag, 0.008), cs = [C.mustard, C.teal, C.terracotta, C.pink, C.cream, C.green], dir = new THREE.Vector3(b[0] - a[0], 0, b[2] - a[2]).normalize();
  for (let i = 0; i < n; i++) { const q = m((i + 0.5) / n); k.sheet('cloth', 1, 3, (u, v) => [q[0] + dir.x * (u - 0.5) * 0.3 * (1 - v), q[1] - v * 0.34, q[2] + dir.z * (u - 0.5) * 0.3 * (1 - v)], cs[i % cs.length], (_, v) => v * 1.6); }
}
export function garland(k: Kit, a: V3, b: V3, sag = 0.3, n = 26) { for (let i = 0; i <= n; i++) { const t = i / n; k.ball('matte', 0.052, i % 3 ? '#e8902a' : '#f0b92f', [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t], undefined, 7); } }
export function folded(k: Kit, p: V3, colors: string[], n: number, w = 0.42, d = 0.34) { for (let i = 0; i < n; i++) k.box('matte', w * (0.94 + k.r() * 0.08), 0.06, d, colors[Math.floor(k.r() * colors.length)], [p[0] + (k.r() - 0.5) * 0.02, p[1] + 0.032 + i * 0.063, p[2]], [0, (k.r() - 0.5) * 0.08, 0], 0.022); }
