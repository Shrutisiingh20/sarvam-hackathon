import * as THREE from 'three';
import { archedOpening } from './architecture';
import type { Kit, V3 } from './kit';
import { ROOF } from './layout';
import { awning, bench, bunting, C, garland, kulhad, lantern, matka, planter, stool, wheel, wire } from './props';

const EAST = -Math.PI / 2, Y = ROOF.y;
export function kite(k: Kit, p: V3, s: number, a: string, b: string, r: V3 = [0, 0, 0]) {
  const half = (f: number, c: string) => { const h = new THREE.Shape(); h.moveTo(0, -0.62 * s); h.lineTo(f * 0.44 * s, 0.05 * s); h.lineTo(0, 0.5 * s); h.closePath(); k.add('leaf', new THREE.ShapeGeometry(h), c, { p, r }); };
  half(-1, a); half(1, b);
}
/** A small counter with a striped roof. Front faces +z. */
function stall(k: Kit, body: string, roof: [string, string], sign: string, goods: () => void) {
  const W = 2.5, D = 0.95;
  k.box('wood', W, 0.95, D, body, [0, 0.5, 0], undefined, 0.05); k.box('wood', W + 0.2, 0.08, D + 0.2, '#d39a62', [0, 1.0, 0]);
  for (let i = 0; i < 5; i++) k.box('wood', 0.36, 0.6, 0.03, i % 2 ? C.cream : C.mustard, [-0.96 + i * 0.48, 0.5, D / 2 + 0.01]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.box('wood', 0.08, 2.5, 0.08, C.wood, [x * (W / 2 - 0.02), 1.25, z * (D / 2 - 0.02)]);
  awning(k, [0, 2.75, -D / 2 - 0.1], W + 0.5, D + 0.75, 0.42, roof); k.box('wood', 1.9, 0.6, 0.06, C.wood, [0, 2.78, D / 2 - 0.1]); k.sign([sign], 1.78, 0.5, [0, 2.78, D / 2 - 0.065], [0, 0, 0], { bg: '#8f2a1c', fg: '#ffe9b8', border: '#e6a92e' });
  lantern(k, [-1.05, 1.95, D / 2 + 0.2], '#ffb03d', 0.9); lantern(k, [1.05, 1.95, D / 2 + 0.2], '#ffb03d', 0.9); goods();
}
export function rooftop(k: Kit) {
  k.box('plaster', 4.1, 7, 11.8, '#d9a772', [12.5, 3.5, -8.4], undefined, 0.05); k.box('plaster', 8.9, 0.1, 11.8, '#e6bf90', [10.05, Y - 0.05, -8.4], undefined, 0.02);
  for (let i = 0; i < 7; i++) k.box('plaster', 8.8, 0.012, 0.03, '#b98a5c', [10.05, Y + 0.004, -13.6 + i * 1.74], undefined, 0);
  // Low walls with a view, and a railing over the lane
  k.box('plaster', 0.22, 1, 11.8, '#e2b87f', [14.4, Y + 0.5, -8.4], undefined, 0.04); for (const z of [-14.25, -2.55]) k.box('plaster', 8.9, 1, 0.22, '#e2b87f', [10.05, Y + 0.5, z], undefined, 0.04);
  for (let i = 0; i < 10; i++) k.lathe('plaster', [[0.07, 0], [0.04, 0.12], [0.075, 0.3], [0.04, 0.46], [0.07, 0.56]], C.cream, [5.72, Y + 0.38, -13.6 + i * 1.16], 1, 10); k.box('plaster', 0.24, 0.1, 11.8, C.cream, [5.72, Y + 0.98, -8.4], undefined, 0.03);
  garland(k, [5.72, Y + 0.95, -14], [5.72, Y + 0.95, -8.4], 0.18, 50); garland(k, [5.72, Y + 0.95, -8.4], [5.72, Y + 0.95, -2.8], 0.18, 50);
  // The stair head
  k.box('plaster', 1.9, 2.5, 1.2, '#7fa79a', [7, Y + 1.25, -13.65], undefined, 0.05); k.box('plaster', 2.1, 0.16, 1.4, C.cream, [7, Y + 2.52, -13.65], undefined, 0.05);
  k.at([7, Y, -13.05], 0, () => { archedOpening(k, 0, 0, 1.1, 1.95, C.cream, '#38201a', { dark: true, cusps: 5 }); }); k.sign(['नीचे  Down'], 1.4, 0.34, [7, Y + 2.3, -13.03], [0, 0, 0], { bg: '#ffc233', fg: '#33211a' });
  // Two stalls
  k.at([13, Y, -5.4], EAST, () => stall(k, '#c2477a', ['#e06a93', C.cream], 'कुल्फ़ी', () => {
    for (const x of [-0.98, -0.52]) { matka(k, [x, 1.04, 0.05], 0.5, '#b9532f'); for (let i = 0; i < 5; i++) { const a = i * 1.257; k.cyl('wood', 0.008, 0.008, 0.2, '#e9cf9c', [x + Math.cos(a) * 0.07, 1.42, 0.05 + Math.sin(a) * 0.07], undefined, 5); } }
    for (let i = 0; i < 4; i++) { k.lathe('matte', [[0.028, 0], [0.05, 0.16], [0.03, 0.21], [0, 0.22]], ['#f6e3bd', '#f0a23a', '#d7e0a8', '#f3c3cf'][i], [0.55 + i * 0.15, 1.12, 0.25], 1, 10); k.cyl('wood', 0.008, 0.008, 0.1, '#e9cf9c', [0.55 + i * 0.15, 1.08, 0.25], undefined, 5); }
  }));
  k.at([13, Y, -10.6], EAST, () => stall(k, '#33548f', ['#4f7dc0', C.cream], 'पतंग', () => {
    const c = [C.red, C.mustard, C.teal, C.magenta, C.green, '#e07a3a', C.indigo]; for (let i = 0; i < 4; i++) kite(k, [-0.9 + i * 0.6, 1.8, -0.36], 0.62, c[i], c[i + 2], [0, 0, (i % 2 ? 1 : -1) * 0.12]);
    for (let i = 0; i < 5; i++) { const x = -0.85 + i * 0.42; k.cyl('wood', 0.035, 0.035, 0.34, C.wood, [x, 1.13, 0.2], [0, 0, Math.PI / 2], 8); k.cyl('cloth', 0.085, 0.085, 0.18, c[i], [x, 1.13, 0.2], [0, 0, Math.PI / 2], 14); }
  }));
  for (const [x, z, s, a, b] of [[14.2, -7.4, 0.8, C.red, C.mustard], [14.2, -8.6, 0.8, C.teal, C.cream]] as const) kite(k, [x, Y + 0.9, z], s, a, b, [0, EAST, 0]);
  kite(k, [8.2, Y + 0.75, -2.72], 1.1, C.magenta, C.mustard, [-0.12, Math.PI, 0]);
  // Somewhere to sit
  k.box('cloth', 3.1, 0.03, 3.6, C.red, [8.9, Y + 0.02, -8], undefined, 0.01); k.box('cloth', 2.7, 0.034, 3.2, '#d9954a', [8.9, Y + 0.022, -8], undefined, 0.01); k.box('cloth', 2.3, 0.038, 2.8, C.magenta, [8.9, Y + 0.024, -8], undefined, 0.01);
  for (const [x, z, c] of [[7.8, -9.2, C.teal], [10, -9.1, C.mustard], [7.85, -6.8, C.pink], [10, -6.9, C.indigo]] as const) k.ball('cloth', 0.3, c, [x, Y + 0.13, z], [1, 0.42, 1], 16);
  k.cyl('wood', 0.4, 0.4, 0.05, C.wood, [8.9, Y + 0.28, -8], undefined, 20); k.cyl('wood', 0.06, 0.12, 0.26, C.wood, [8.9, Y + 0.13, -8], undefined, 10); kulhad(k, [8.8, Y + 0.31, -7.9]); kulhad(k, [9.05, Y + 0.31, -8.1]);
  bench(k, [10.6, Y, -13.5], 0, 1.7); stool(k, [11.9, Y, -13.3], '#a5462c');
  planter(k, [13.7, Y, -13.5], 1.1, 'flower'); planter(k, [13.7, Y, -3.2], 1.1, 'bush'); planter(k, [6.5, Y, -3.2], 1, 'flower'); planter(k, [13.8, Y, -8], 0.9, 'tulsi');
  // Lights and flags strung between four poles
  const poles: V3[] = [[6.3, Y, -11.9], [14.1, Y, -12.6], [14.1, Y, -3], [6.3, Y, -3.4]]; for (const [x, y, z] of poles) { k.cyl('wood', 0.05, 0.06, 3.5, C.woodDark, [x, y + 1.75, z], undefined, 8); k.ball('metal', 0.09, C.brass, [x, y + 3.55, z], undefined, 10); }
  poles.forEach((a, i) => { const b = poles[(i + 1) % 4], up = (q: V3): V3 => [q[0], Y + 3.4, q[2]]; bunting(k, up(a), up(b), 0.5, 20); });
  for (const [a, b] of [[0, 2], [1, 3]]) { const m = wire(k, [poles[a][0], Y + 3.45, poles[a][2]], [poles[b][0], Y + 3.45, poles[b][2]], 0.55, 0.01); for (let i = 1; i < 6; i++) { const q = m(i / 6); lantern(k, [q[0], q[1] - 0.5, q[2]], ['#ffb03d', '#ff8242', '#ffc457', '#6fcfae', '#ff9ab5'][i % 5], 0.95); } }
}
/** A cream cow having a rest, with a garland and painted horns. */
export function cow(k: Kit, p: V3, ry: number) {
  k.at(p, ry, () => {
    const c = '#efe3cf', d = '#cdb799', dark = '#4b372d';
    k.ball('matte', 0.5, c, [0, 0.95, 0], [1.55, 0.86, 0.72], 22); k.ball('matte', 0.24, c, [0.42, 1.36, 0], [1.1, 0.75, 0.8], 14); k.ball('matte', 0.3, c, [-0.5, 1.0, 0], [1, 1.05, 1.02], 14);
    for (const x of [-0.52, 0.48]) for (const z of [-0.2, 0.2]) { k.cyl('matte', 0.09, 0.062, 0.68, c, [x, 0.4, z], undefined, 10); k.cyl('matte', 0.072, 0.08, 0.1, dark, [x, 0.05, z], undefined, 10); }
    k.cyl('matte', 0.17, 0.25, 0.55, c, [0.84, 1.28, 0], [0, 0, -0.85], 14); k.ball('matte', 0.19, c, [1.12, 1.5, 0], [1.25, 0.95, 0.85], 16); k.ball('matte', 0.13, d, [1.33, 1.42, 0], [0.85, 0.85, 1.02], 14);
    for (const s of [-1, 1]) { k.ball('matte', 0.09, d, [1.02, 1.55, s * 0.22], [0.5, 0.5, 1.3], 10); k.ball('glaze', 0.026, '#1f1410', [1.24, 1.55, s * 0.13], undefined, 10); k.tube('matte', [[1.06, 1.64, s * 0.09], [1.04, 1.78, s * 0.19], [1.12, 1.92, s * 0.17]], 0.027, s > 0 ? C.teal : C.red, 8); k.ball('matte', 0.015, dark, [1.43, 1.44, s * 0.05], undefined, 6); }
    k.tube('matte', [[-0.77, 1.18, 0], [-0.92, 0.9, 0.04], [-0.9, 0.55, 0.02]], 0.022, c, 8); k.ball('matte', 0.06, dark, [-0.9, 0.5, 0.02], [0.8, 1.5, 0.8], 8);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; k.ball('matte', 0.05, i % 2 ? '#e8902a' : '#f0b92f', [0.72 + Math.cos(a) * 0.12, 1.16 + Math.cos(a) * 0.3, Math.sin(a) * 0.29], undefined, 7); }
    k.ball('metal', 0.06, C.brass, [0.9, 0.86, 0], undefined, 10);
  });
}
/** A brass bell in a wooden frame. */
export function bell(k: Kit, p: V3) {
  k.at(p, 0, () => {
    for (const x of [-0.55, 0.55]) { k.box('wood', 0.12, 2.3, 0.12, C.wood, [x, 1.15, 0]); k.box('wood', 0.2, 0.12, 0.5, C.woodDark, [x, 0.06, 0]); } k.box('wood', 1.5, 0.14, 0.16, C.woodDark, [0, 2.34, 0]);
    k.tube('metal', [[0, 2.28, 0], [0, 2.0, 0]], 0.015, C.brass, 3); k.lathe('metal', [[0.21, 0], [0.2, 0.05], [0.14, 0.2], [0.12, 0.32], [0.05, 0.4], [0, 0.41]], C.brass, [0, 1.6, 0], 1, 22); k.ball('metal', 0.045, '#8a5a1a', [0, 1.59, 0], undefined, 10); garland(k, [-0.6, 2.24, 0.1], [0.6, 2.24, 0.1], 0.16, 18);
  });
}
