import * as THREE from 'three';
import { arch, Kit, type V3 } from './kit';
import { cartMural } from './textures';
import { awning, bananaPlant, bench, C, carpetRoll, crate, folded, foliage, garland, hangingCloth, heap, jug, kettle, kulhad, lantern, matka, sack, scale, stool, wheel, zigAwning } from './props';

/** The yellow handcart with green awning and painted teal swirl. Front faces +z. */
export function chaiCart(k: Kit) {
  const W = 3.3, D = 1.25, by = 0.62, top = 1.24;
  k.box('wood', W + 0.1, 0.1, D + 0.05, C.wood, [0, by - 0.05, 0]); k.box('matte', W, top - by, D, C.mustard, [0, (top + by) / 2, 0], undefined, 0.04);
  k.plane(cartMural(), 1.92, 0.56, [-0.66, 0.93, D / 2 + 0.008]);
  k.box('wood', 0.98, 0.58, 0.05, '#d4613c', [0.86, 0.93, D / 2 + 0.01]); for (const x of [0.62, 1.1]) k.box('wood', 0.4, 0.46, 0.04, '#b9472c', [x, 0.93, D / 2 + 0.03]); k.ball('metal', 0.025, C.brass, [0.86, 0.93, D / 2 + 0.07]);
  k.box('wood', W + 0.28, 0.075, D + 0.34, '#d39a62', [0, top + 0.03, 0.02]); k.box('wood', W + 0.3, 0.05, 0.06, C.wood, [0, top - 0.02, D / 2 + 0.18]);
  wheel(k, [-0.92, 0.52, D / 2 + 0.2], 0.5); wheel(k, [1.12, 0.52, D / 2 + 0.2], 0.5); wheel(k, [-0.92, 0.52, -D / 2 - 0.2], 0.5); wheel(k, [1.12, 0.52, -D / 2 - 0.2], 0.5);
  for (const x of [-0.92, 1.12]) k.cyl('wood', 0.05, 0.05, D + 0.4, C.woodDark, [x, 0.52, 0], [Math.PI / 2, 0, 0]);
  k.add('matte', new THREE.TorusGeometry(0.62, 0.045, 6, 22, Math.PI * 0.9), C.rust, { p: [1.12, 0.52, D / 2 + 0.2], r: [0, 0, 0.15], s: [1, 1, 2.2] });
  for (const z of [-0.4, 0.4]) k.tube('wood', [[W / 2, 0.68, z], [W / 2 + 0.42, 0.7, z], [W / 2 + 0.72, 0.85, z]], 0.034, C.wood, 6); k.cyl('wood', 0.034, 0.034, 0.95, C.wood, [W / 2 + 0.72, 0.85, 0], [Math.PI / 2, 0, 0], 8);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { k.lathe('wood', [[0.05, 0], [0.036, 0.1], [0.045, 0.6], [0.032, 0.66], [0.045, 0.72], [0.032, 1.28], [0.05, 1.42]], '#b9774c', [(x * W) / 2, top + 0.06, (z * D) / 2], 1, 10); }
  k.box('wood', W + 0.2, 0.08, 0.08, C.wood, [0, 2.66, D / 2]); k.box('wood', W + 0.2, 0.08, 0.08, C.wood, [0, 2.66, -D / 2]);
  for (const f of [0, Math.PI]) k.at([0, 3.06, 0], f, () => awning(k, [0, 0, 0], W + 0.75, D / 2 + 0.52, 0.42, ['#2f9a72', '#58b98a'], { scallop: '#eeb23a', sag: -0.06 }));
  for (const x of [-1, 1]) { k.box('wood', 0.07, 0.07, D + 0.6, C.wood, [x * (W / 2 + 0.35), 2.7, 0]); k.lathe('metal', [[0, 0], [0.05, 0.02], [0.08, 0.1], [0.03, 0.17], [0.045, 0.22], [0, 0.32]], C.brass, [x * (W / 2 + 0.33), 3.05, 0], 1, 12); }
  k.cyl('wood', 0.032, 0.032, W + 0.8, C.wood, [0, 3.07, 0], [0, 0, Math.PI / 2], 8);
  // Left shelf unit: jars, tins, cups
  k.box('wood', 1.3, 1.25, 0.05, C.woodDark, [-0.93, 1.93, -0.52]);
  for (let s = 0; s < 3; s++) { const y = 1.52 + s * 0.38; k.box('wood', 1.32, 0.035, 0.24, '#b9774c', [-0.93, y, -0.4]); for (let i = 0; i < 7; i++) { const x = -1.47 + i * 0.18; if (s === 2) kulhad(k, [x, y + 0.02, -0.37], false); else if ((i + s) % 3) { k.cyl('glaze', 0.06, 0.06, 0.2, ['#c94a2e', '#e8b445', '#2f8f82', '#efe0bd'][(i + s) % 4], [x, y + 0.12, -0.38], undefined, 12); k.cyl('metal', 0.063, 0.063, 0.028, C.brass, [x, y + 0.23, -0.38], undefined, 12); } else { k.lathe('glaze', [[0, 0], [0.055, 0], [0.065, 0.06], [0.06, 0.15], [0.035, 0.19], [0.045, 0.21], [0, 0.23]], '#d8a05c', [x, y + 0.02, -0.38], 1, 12); } } }
  // Right glass cabinet with biscuits
  k.box('wood', 0.68, 0.05, 0.5, C.wood, [1.24, 1.34, -0.24]); k.box('wood', 0.68, 0.05, 0.5, C.wood, [1.24, 1.98, -0.24]); for (const x of [0.92, 1.56]) for (const z of [-0.47, -0.01]) k.box('wood', 0.04, 0.62, 0.04, C.wood, [x, 1.66, z]);
  for (let s = 0; s < 2; s++) { k.box('wood', 0.62, 0.02, 0.44, '#c98f60', [1.24, 1.38 + s * 0.3, -0.24]); for (let i = 0; i < 12; i++) k.cyl('matte', 0.048, 0.048, 0.028, ['#d99b4f', '#c67e3c'][i % 2], [0.99 + (i % 6) * 0.1, 1.41 + s * 0.3 + (i > 5 ? 0.03 : 0), -0.12 - (i > 5 ? 0.02 : 0)], undefined, 12); }
  // Counter: stove, kettle, pans, cups
  k.cyl('metal', 0.23, 0.25, 0.13, '#5a4c44', [-0.3, 1.36, 0.1]); k.add('glow', new THREE.TorusGeometry(0.13, 0.016, 5, 20), '#ff7a2a', { p: [-0.3, 1.435, 0.1], r: [Math.PI / 2, 0, 0] }); kettle(k, [-0.3, 1.45, 0.1], 1.12);
  k.lathe('metal', [[0, 0], [0.2, 0], [0.23, 0.2], [0.24, 0.21], [0.22, 0.2], [0.2, 0.05]], C.brass, [-0.95, 1.31, 0.12], 1, 22); k.cyl('glaze', 0.21, 0.21, 0.01, '#b87b46', [-0.95, 1.47, 0.12], undefined, 20); k.tube('metal', [[-0.9, 1.45, 0.14], [-0.82, 1.62, 0.2], [-0.75, 1.75, 0.24]], 0.01, C.steel, 6);
  for (let i = 0; i < 5; i++) kulhad(k, [0.14 + i * 0.105, 1.31, 0.43 + (i % 2) * 0.06]); for (let y = 0; y < 3; y++) for (let i = 0; i < 4 - y; i++) kulhad(k, [-1.5 + i * 0.1 + y * 0.05, 1.31 + y * 0.09, 0.42], false);
  jug(k, [0.78, 1.31, 0.3], '#2f8f9a', 0.7);
  for (let i = 0; i < 3; i++) k.cyl('matte', 0.05, 0.03, 0.12, C.green, [-0.62 + i * 0.09, 1.37, 0.46], undefined, 8);
  k.sign(['चाय'], 1.55, 0.6, [0, 2.79, D / 2 + 0.6], [0.2, 0, 0], { bg: '#a5321f', fg: '#ffe9b8', border: '#eeb23a' });
  k.box('wood', 0.62, 0.9, 0.05, C.wood, [2.12, 0.62, 0.62], [-0.14, -0.28, 0]); k.sign(['चाय ₹10', 'अदरक ₹15', 'मसाला ₹20'], 0.54, 0.8, [2.105, 0.62, 0.652], [-0.14, -0.28, 0], { bg: '#26463e', fg: '#fff1cf', worn: true });
  lantern(k, [-1.36, 2.35, 0.72], '#ffb03d', 0.85); lantern(k, [1.36, 2.35, 0.72], '#ffb03d', 0.85); garland(k, [-1.62, 2.55, D / 2 + 0.05], [1.62, 2.55, D / 2 + 0.05], 0.2, 40);
}
export function chaiSeating(k: Kit) {
  bench(k, [0, 0, 0], 0, 1.7); k.box('wood', 0.9, 0.05, 0.55, '#a5683f', [0, 0.62, 0.78]); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box('wood', 0.05, 0.62, 0.05, C.wood, [x * 0.38, 0.31, 0.78 + z * 0.21]);
  kulhad(k, [0.2, 0.645, 0.8]); kulhad(k, [-0.22, 0.645, 0.72]); stool(k, [-0.7, 0, 1.5]); stool(k, [0.65, 0, 1.55], '#a5462c');
}

/** Sandstone stall with zigzag awnings, stepped crates and clay pots. Front faces +z. */
export function sabziStall(k: Kit) {
  const W = 5.4;
  for (const x of [-W / 2, 0, W / 2]) { k.box('wood', 0.13, 2.9, 0.13, C.wood, [x, 1.45, -0.75]); if (x) k.box('wood', 0.11, 2.2, 0.11, C.wood, [x, 1.1, 1.25]); }
  k.box('wood', W + 0.3, 0.11, 0.11, C.wood, [0, 2.88, -0.75]);
  zigAwning(k, [-W / 4, 2.93, -0.8], W / 2 - 0.04, 2.55, 0.72, '#26998e'); zigAwning(k, [W / 4, 2.93, -0.8], W / 2 - 0.04, 2.55, 0.72, '#e0614a');
  // Stepped display
  k.box('wood', W - 0.2, 0.42, 0.75, '#a9573a', [0, 0.21, 0.95]); k.box('wood', W - 0.2, 0.78, 0.7, '#a9573a', [0, 0.39, 0.3]); for (let i = 0; i < 15; i++) { k.box('wood', 0.03, 0.4, 0.02, C.woodDark, [-W / 2 + 0.3 + i * 0.35, 0.21, 1.333], undefined, 0); }
  const goods = ['tomato', 'potato', 'onion', 'chilli', 'brinjal'] as const, back = ['leafy', 'carrot', 'lemon', 'leafy', 'tomato'] as const;
  goods.forEach((g, i) => crate(k, [-2.1 + i * 1.05, 0.42, 0.98], 0.94, 0.66, 0.2, 0, () => { k.box('matte', 0.88, 0.05, 0.6, '#8a6a45', [0, 0.13, 0]); heap(k, g, 0.82, 0.54, 0.19); }));
  back.forEach((g, i) => { if (i === 2) return; crate(k, [-2.1 + i * 1.05, 0.78, 0.3], 0.94, 0.6, 0.2, 0, () => { k.box('matte', 0.88, 0.05, 0.54, '#8a6a45', [0, 0.13, 0]); heap(k, g, 0.82, 0.48, 0.19); }); });
  const price = (t: string[], x: number, y: number, z: number) => { k.cyl('wood', 0.012, 0.012, 0.36, C.wood, [x, y - 0.1, z - 0.01], undefined, 5); k.box('wood', 0.46, 0.25, 0.018, C.woodDark, [x, y + 0.12, z - 0.012], [-0.1, 0, 0]); k.sign(t, 0.42, 0.21, [x, y + 0.12, z + 0.002], [-0.1, 0, 0], { bg: '#24332e', fg: '#fff3d6', w: 320, h: 160 }); };
  price(['टमाटर ₹40'], -2.1, 0.92, 0.72); price(['आलू ₹25'], -1.05, 0.92, 0.72); price(['प्याज़ ₹35'], 0, 0.92, 0.72); price(['मिर्च ₹60'], 1.05, 0.92, 0.72); price(['बैंगन ₹30'], 2.1, 0.92, 0.72);
  scale(k, [0.72, 2.0, 0.55]);
  k.box('wood', 4.4, 0.75, 0.1, C.wood, [0, 3.35, -0.62]); k.sign(['सब्ज़ी मंडी'], 4.2, 0.62, [0, 3.35, -0.56], [0, 0, 0], { bg: '#235b45', fg: '#ffe9b8', border: '#e6a92e', worn: true });
  matka(k, [3.15, 0, 1.25], 1.35, '#d99255', '#c6281e'); matka(k, [3.7, 0, 0.75], 1.05, '#b9532f'); matka(k, [3.15, 0, 0.35], 1.2, '#c4623c'); matka(k, [-3.15, 0, 1.1], 1.1, '#c4623c'); sack(k, [-3.2, 0, 0.35], '#d9a13f', 1.15); sack(k, [-3.75, 0, 0.75], '#8f3d28', 1.05);
  for (let i = 0; i < 6; i++) k.ball('glaze', 0.052, '#c6281e', [2.75 + k.r() * 0.7, 0.05, 1.75 + k.r() * 0.5], undefined, 9);
  for (let i = 0; i < 4; i++) { const x = -2.4 + i * 1.6; k.tube('matte', [[x, 2.45, 0.6], [x, 1.98, 0.6]], 0.006, C.ink, 2); foliage(k, [x, 1.86, 0.6], [0.09, 0.2, 0.09], ['#7f9a3c', '#a9b34d', '#e9dfb4'], 60, 0.09); }
  lantern(k, [-1.4, 1.98, 1.35], '#ffb03d', 0.9); lantern(k, [1.6, 1.98, 1.35], '#ffb03d', 0.9);
}

/** The big red painted shop with huge white lettering. Front faces +z. */
export function kapdeShop(k: Kit) {
  const W = 11, H = 5.6, D = 5, red = '#cf2f1c', dx = -2.35, dw = 3.9, dh = 2.75;
  // Shell with a real doorway, so you see into the shop
  const s = new THREE.Shape([[-W / 2, 0], [dx - dw / 2, 0], [dx - dw / 2, dh], [dx + dw / 2, dh], [dx + dw / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]].map(([x, y]) => new THREE.Vector2(x, y)));
  k.extrude('plaster', s, 0.3, red, [0, 0, -0.3]); for (const x of [-1, 1]) k.box('plaster', 0.3, H, D, red, [x * (W / 2 - 0.15), H / 2, -D / 2]); k.box('plaster', W, H, 0.3, red, [0, H / 2, -D]); k.box('plaster', W, 0.2, D, '#b7a184', [0, H - 0.2, -D / 2]);
  k.box('plaster', W + 0.16, 0.22, 0.5, '#e0573a', [0, H, -0.12], undefined, 0.05); k.box('plaster', 1.2, 0.75, 1, red, [-W / 2 + 1.1, H + 0.36, -0.7], undefined, 0.05);
  k.box('plaster', dx - dw / 2 + W / 2, 0.45, 0.08, '#8e2015', [(-W / 2 + dx - dw / 2) / 2, 0.22, 0.03]); k.box('plaster', W / 2 - dx - dw / 2, 0.45, 0.08, '#8e2015', [(W / 2 + dx + dw / 2) / 2, 0.22, 0.03]);
  // Peeled plaster
  const peel = (x: number, y: number, r: number, squash: number) => { const n = 13, sh = new THREE.Shape(), a0 = k.r() * 6; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, q = r * (0.62 + k.r() * 0.45); sh[i ? 'lineTo' : 'moveTo'](Math.cos(a + a0) * q, Math.sin(a + a0) * q * squash); } sh.closePath(); k.extrude('plaster', sh, 0.012, ['#cdb193', '#b99c80', '#d8c2a2'][Math.floor(k.r() * 3)], [x, y, 0.002]); };
  peel(1.1, 5.2, 0.75, 0.45); peel(2, 5.35, 0.5, 0.4); peel(4.9, 4.5, 0.5, 0.8); peel(5, 1.2, 0.42, 1.3); peel(-5, 3.6, 0.45, 0.9); peel(-4.9, 1.2, 0.4, 1.4); peel(0.25, 0.9, 0.34, 0.8); peel(-0.05, 4.4, 0.3, 0.8); peel(4.2, 0.75, 0.4, 0.5);
  k.sign(['कपड़े', 'की', 'दुकान'], 4.6, 4.3, [2.75, 2.75, 0.03], [0, 0, 0], { fg: '#fff8ea', worn: true, w: 1024, h: 957, size: 285, leading: 295 });
  for (const x of [-4.2, -1.1]) { k.box('matte', 0.95, 0.5, 0.05, '#4b2a22', [x, 4.55, 0.0]); for (let i = 0; i < 5; i++) k.box('wood', 0.9, 0.055, 0.07, '#a5532f', [x, 4.37 + i * 0.09, 0.04], [0.5, 0, 0], 0); k.box('plaster', 1.15, 0.07, 0.22, '#e0573a', [x, 4.85, 0.08]); }
  // Tin awnings and rolled shutter
  const tin = (y: number, w: number, z: number, col: string) => { for (let i = 0; i < w / 0.13; i++) k.cyl('matte', 0.068, 0.068, 1.45, i % 6 === 2 ? '#a65b3a' : col, [dx - w / 2 + 0.06 + i * 0.13, y, z], [Math.PI / 2 - 1.0 + 0.72, 0, 0].map((q, j) => (j === 0 ? Math.PI / 2 - 0.36 + Math.PI : q)) as V3, 7); };
  tin(3.52, dw + 0.7, 0.68, '#c9a98a'); k.box('metal', dw + 0.2, 0.42, 0.34, '#596562', [dx, dh + 0.12, 0.1], undefined, 0.1); for (const x of [-1, 1]) k.tube('wood', [[dx + (x * dw) / 2 + x * 0.14, 2.6, 0], [dx + (x * dw) / 2 + x * 0.14, 3.22, 1.28]], 0.03, C.wood, 2);
  // Interior
  k.box('wood', W - 0.6, 0.08, D - 0.3, '#a8693f', [0, 0.05, -D / 2]); k.box('matte', W - 0.6, H - 1, 0.05, '#e6b77c', [0, H / 2, -D + 0.42]);
  const cloth = [C.magenta, C.teal, C.mustard, C.red, C.indigo, C.pink, C.cream, C.plum, C.green, '#e07a3a'];
  for (let sft = 0; sft < 5; sft++) { const y = 0.95 + sft * 0.62; k.box('wood', 6.4, 0.05, 0.48, C.wood, [dx, y, -D + 0.72]); for (let i = 0; i < 12; i++) folded(k, [dx - 2.85 + i * 0.52, y + 0.03, -D + 0.74], cloth, 4 + Math.floor(k.r() * 4), 0.44, 0.36); }
  for (let i = 0; i < 6; i++) k.box('wood', 0.07, 3.3, 0.5, C.wood, [dx - 3.2 + i * 1.28, 2.1, -D + 0.7]);
  for (let sft = 0; sft < 4; sft++) k.at([dx - dw / 2 - 0.65, 0.95 + sft * 0.62, -2.4], Math.PI / 2, () => { k.box('wood', 2.8, 0.05, 0.45, C.wood, [0, 0, 0]); for (let i = 0; i < 5; i++) folded(k, [-1.05 + i * 0.52, 0.03, 0], cloth, 5, 0.44, 0.36); });
  k.box('wood', 2.6, 0.85, 0.7, '#b4683e', [dx + 0.15, 0.5, -1.55]); k.box('wood', 2.8, 0.07, 0.85, C.wood, [dx + 0.15, 0.96, -1.55]); for (let i = 0; i < 5; i++) k.extrude('wood', arch(0.38, 0.55, 5), 0.02, C.woodDark, [dx - 0.85 + i * 0.5, 0.2, -1.2]);
  folded(k, [dx - 0.7, 1, -1.5], cloth, 6); carpetRoll(k, [dx + 0.9, 1.13, -1.55], C.magenta, 0.75, 0.3, 0.13); k.sheet('cloth', 8, 8, (u, v) => [dx - 0.2 + u * 0.6, v < 0.5 ? 1.01 + Math.sin(u * 9) * 0.012 : 1.01 - (v - 0.5) * 1.1, -1.6 + Math.min(v, 0.5) * 1.02 + (v > 0.5 ? 0.012 : 0)], '#c2262f', (_, v) => (v > 0.5 ? v * 0.3 : 0));
  for (let i = 0; i < 3; i++) lantern(k, [dx - 1.2 + i * 1.2, 2.55, -2.2], '#ffd27a', 1);
  // Sarees hung across the doorway edge and outside rail
  k.cyl('wood', 0.03, 0.03, dw - 0.1, C.wood, [dx, 2.62, -0.45], [0, 0, Math.PI / 2], 8);
  [[-1.62, C.magenta], [-1.12, C.mustard], [1.18, C.teal], [1.66, '#d9442f']].forEach(([x, c]) => hangingCloth(k, [dx + (x as number), 2.6, -0.42], 0.46, 2.05, c as string, 'cloth', 0, c === C.mustard ? C.magenta : C.mustard));
  k.box('wood', 0.09, 2.45, 0.09, C.wood, [-5.9, 1.22, 1.5]); k.box('wood', 0.09, 2.45, 0.09, C.wood, [-8.5, 1.22, 1.1]); k.at([-7.2, 2.42, 1.3], 0.153, () => { k.cyl('wood', 0.035, 0.035, 3, C.wood, [0, 0, 0], [0, 0, Math.PI / 2], 8); [C.indigo, '#e07a3a', C.green, C.pink].forEach((c, i) => hangingCloth(k, [-0.99 + i * 0.66, 0, 0], 0.58, 1.95, c)); });
  // Outside: table of folded cloth, rolls, stools
  k.box('wood', 2.3, 0.07, 0.85, '#a5683f', [2.9, 0.78, 1.0]); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box('wood', 0.07, 0.78, 0.07, C.wood, [2.9 + x * 1.03, 0.39, 1.0 + z * 0.34]); k.box('wood', 2.0, 0.05, 0.05, C.wood, [2.9, 0.25, 1.0]);
  for (let i = 0; i < 4; i++) folded(k, [2.1 + i * 0.52, 0.82, 1.0], cloth, 3 + (i % 3) * 2); carpetRoll(k, [2.5, 0.15, 1.75], C.red, 1.5, 0.12, 0.15); carpetRoll(k, [3.1, 0.15, 2.08], C.teal, 1.35, 0.05, 0.15); carpetRoll(k, [2.8, 0.42, 1.9], C.magenta, 1.4, 0.1, 0.14);
  stool(k, [0.35, 0, 1.0], C.wood, 0.5); stool(k, [4.9, 0, 1.4], '#a5462c'); jug(k, [4.9, 0.48, 1.4], '#7a6fa8', 0.7);
  bananaPlant(k, [7.1, 0, 0.1], 1.25); bananaPlant(k, [8.5, 0, -1.2], 1.05);
}
