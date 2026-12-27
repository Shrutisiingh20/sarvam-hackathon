import * as THREE from 'three';
import { building, chhatri, dome, streetArch, type BuildingSpec } from './architecture';
import { Kit } from './kit';
import { LANE } from './layout';
import { bananaPlant, bench, bicycle, bougainvillea, bunting, C, carpetRoll, crate, hangingCloth, heap, jug, lantern, matka, palm, planter, rickshaw, sack, scooter, stool, tree, tuft, wire } from './props';
import { chaiCart, chaiSeating, kapdeShop, sabziStall } from './shopBuilders';
import { bell, cow, rooftop } from './rooftop';
import { ground, rng } from './textures';

const L = Math.PI / 2, R = -Math.PI / 2;
const left: [number, BuildingSpec][] = [
  [21.5, { w: 9, h: 6.6, color: '#dba165', ground: 'shop', goods: 'tins', upper: ['window', 'window'], sign: ['किराना स्टोर'], awning: [C.terracotta, C.cream] }],
  [12.2, { w: 8.4, h: 7.8, color: '#cf7d5c', ground: 'shutter', upper: ['balcony', 'window'], sign: ['दर्ज़ी'], signColors: ['#2c5b77', '#fbe6b4'], parapet: 'merlon', vine: true }],
  [4, { w: 7.6, h: 6.9, color: '#e0b277', ground: 'plain', upper: ['window', 'window'], parapet: 'flat' }],
  [-4.4, { w: 8.6, h: 8.4, color: '#d99a78', ground: 'door', upper: ['jharokha', 'window'], parapet: 'dome', vine: true }],
  [-13.8, { w: 9.6, h: 6.7, color: '#dfb06b', ground: 'shop', goods: 'pots', upper: ['window', 'jharokha'], sign: ['मिट्टी के बर्तन'], signColors: ['#8d3a22', '#fbe6b4'], zig: '#8a2f68', vertical: ['पा', 'न'] }],
];
const right: [number, BuildingSpec][] = [
  [21, { w: 9, h: 7.4, color: '#c98c86', ground: 'door', upper: ['jharokha', 'window'], parapet: 'merlon', vine: true }],
  [11.8, { w: 8.8, h: 6.5, color: '#e3b46f', ground: 'shop', goods: 'cloth', upper: ['window', 'window'], sign: ['फूल और माला'], signColors: ['#9b3052', '#fbe6b4'], zig: '#e0614a' }],
  [2.6, { w: 9, h: 8.1, color: '#d28a5e', ground: 'shop', goods: 'sweets', upper: ['jharokha', 'balcony'], sign: ['मिठाई'], signColors: ['#1f6660', '#fbe6b4'], awning: [C.teal, C.cream], vertical: ['ल', 'स्सी'] }],
  [-8.4, { w: 11.8, h: 7, color: '#e2b87f', ground: 'plain', upper: ['jharokha', 'window', 'window'], parapet: 'flat', terrace: true }],
  [-17.7, { w: 6.6, h: 7.9, color: '#7fa79a', trim: '#f0dfb8', ground: 'stairs', upper: ['window', 'window'], parapet: 'merlon', sign: ['छत  Rooftop'], signColors: ['#ffc233', '#33211a'] }],
];

export function buildStreet() {
  const g = new THREE.Group(), k = new Kit(11);
  for (const [z, b] of left) building(k, [-LANE, 0, z], L, b);
  for (const [z, b] of right) building(k, [LANE, 0, z], R, b);
  // Closing the view behind the gate
  building(k, [-4.6, 0, 26], Math.PI, { w: 9, h: 7.2, color: '#d9a06d', ground: 'shutter', upper: ['window', 'balcony'], sign: ['डाकघर'], signColors: ['#a5321f', '#fff1cf'] });
  building(k, [4.6, 0, 26], Math.PI, { w: 9, h: 6.4, color: '#cf8f78', ground: 'door', upper: ['window', 'window'], parapet: 'merlon' });
  streetArch(k, 16, 9, 4.7, '#d78f5f', { sign: ['बोल बाज़ार'], ornate: true });
  streetArch(k, -2.6, 9.6, 4.5, '#dfb27a'); streetArch(k, -19, 9.4, 4.2, '#d9a266', { ornate: false });

  // The square at the end of the lane
  building(k, [-13.4, 0, -22.4], L, { w: 8.4, h: 6.6, color: '#c9684c', ground: 'shutter', upper: ['window', 'balcony'], sign: ['जूते चप्पल'], signColors: ['#26463e', '#fbe6b4'], awning: ['#7b2f2a', '#c98a5a'] });
  building(k, [-13.4, 0, -31.6], L, { w: 9.6, h: 7.6, color: '#e2b87f', ground: 'door', upper: ['jharokha', 'window'], parapet: 'merlon', vine: true });
  building(k, [13.4, 0, -22.6], R, { w: 8.8, h: 7.4, color: '#dba165', ground: 'shop', goods: 'tins', upper: ['window', 'jharokha'], sign: ['मसाले'], signColors: ['#a5321f', '#fbe6b4'], awning: ['#33548f', '#e9d6ae'] });
  building(k, [13.4, 0, -32], R, { w: 9.6, h: 6.2, color: '#cf8f78', ground: 'door', upper: ['window', 'window'] });
  building(k, [-9.6, 0, -37.6], 0, { w: 8, h: 7.8, color: '#7fa79a', ground: 'plain', upper: ['window', 'jharokha'], parapet: 'dome' });
  building(k, [10.4, 0, -37.6], 0, { w: 9, h: 6.8, color: '#e0b277', ground: 'plain', upper: ['window', 'window'], parapet: 'merlon' });

  // Skyline: plain towers and domes that give depth above the rooftops
  const r = rng(5), tones = ['#d9a772', '#c98f70', '#e5c08c', '#bf8068', '#cfae8a'];
  for (let i = 0; i < 34; i++) {
    const side = i % 2 ? 1 : -1, z = 30 - i * 2.5, h = 7.5 + r() * 5, far = 15.5 + r() * 9 + (z < -17 ? 7 : 0), w = 4 + r() * 4, x = side * (side > 0 && z > -20 && z < 2 ? Math.max(far, 15.4 + w / 2) : far); // keeps the terrace clear
    k.box('plaster', w, h, w, tones[i % 5], [x, h / 2, z], undefined, 0.06); k.box('plaster', w + 0.3, 0.25, w + 0.3, C.cream, [x, h, z], undefined, 0.05);
    for (let j = 0; j < 3; j++) k.box('matte', 0.05, 1.1, 0.65, '#5c3a2b', [x - side * (w / 2 + 0.01), h - 1.4, z - w / 3 + (j * w) / 3], undefined, 0);
    if (i % 4 === 0) chhatri(k, [x, h, z], 1.1);
  }
  for (let i = 0; i < 7; i++) { const x = -27 + i * 9, h = 8 + r() * 4; k.box('plaster', 8.6, h, 5, tones[i % 5], [x, h / 2, -48 - r() * 6], undefined, 0.06); }
  // The white-domed building from the chai reference
  k.at([-5.5, 0, -54], 0, () => { k.box('plaster', 13, 12, 8, '#f0dcc0', [0, 6, 0]); dome(k, [0, 12, 0], 3.3, '#f6e8d2'); for (const x of [-1, 1]) { dome(k, [x * 5, 12, 2], 1.35, '#f6e8d2'); k.cyl('plaster', 0.65, 0.8, 17, '#f0dcc0', [x * 7.6, 8.5, 2], undefined, 14); dome(k, [x * 7.6, 17, 2], 0.8, '#f6e8d2'); } });
  dome(k, [17, 9, 8], 2.2, '#f3e2c8'); k.box('plaster', 5, 9, 5, '#e8cfa8', [17, 4.5, 8]);

  // Shops
  k.at([-3.3, 0, 4], L, () => chaiCart(k)); k.at([-4.75, 0, -0.2], L, () => chaiSeating(k), 0.9);
  k.at([4.3, 0, -9], R, () => sabziStall(k)); k.at([0, 0, -34], 0, () => kapdeShop(k));

  rooftop(k); cow(k, [-10.5, 0, -30], 0.35); bell(k, [-7.6, 0, -21]);

  // Greenery
  palm(k, [-7.6, 0, -35.4], 9, 1.1); palm(k, [8.6, 0, -36], 8.2, -0.9); palm(k, [-7.4, 5.4, 8.4], 4.4, 1.9); palm(k, [11.8, 0, -18.6], 8, -1.6);
  tree(k, [9.5, 0, -24], 1.12); bananaPlant(k, [-11.8, 0, -36], 1.2); bananaPlant(k, [-4.9, 0, 18], 0.62);
  for (const [x, z, t] of [[-4.95, 8.6, 'flower'], [-4.95, -9.4, 'bush'], [4.95, 16.9 + 1.3, 'bush'], [5, 6.7, 'flower'], [4.9, -14, 'bush'], [-4.8, -17.4, 'flower'], [4.9, -19.5, 'bush'], [-12.6, -26.9, 'bush'], [12.6, -27.4, 'flower'], [-6.1, -33.4, 'tulsi']] as [number, number, 'bush'][]) planter(k, [x, 0, z], 1.15 + r() * 0.35, t);
  for (let i = 0; i < 70; i++) { const s = r() > 0.5 ? 1 : -1; tuft(k, [s * (5.1 + r() * 0.35), 0, 25 - r() * 45], 0.12 + r() * 0.14, r() > 0.5 ? '#8d9a45' : '#6f8a3e', 7); }
  bougainvillea(k, [-3.9, 6.1, -2.0], 2, 1.3); bougainvillea(k, [3.6, 6.2, 16.7], 2.6, 1.6);

  // Everyday life along the walls
  rickshaw(k, [4.35, 0, 20.9], L); scooter(k, [4.7, 0, 9.6], 2.9, '#2f5fa5'); scooter(k, [-4.65, 0, -13.2], 1.35, '#c9852c'); bicycle(k, [-10.8, 0, -25.4], 0.3); bicycle(k, [6.4, 0, -21.6], 0.5, '#7b2f2a');
  for (const [x, z, s, c] of [[4.9, 0.7, 1.2, '#c4623c'], [4.55, 1.3, 0.9, '#d99255'], [4.95, 1.85, 1.35, '#b9532f'], [4.45, 2.2, 0.7, '#c4623c'], [-5, -5.3, 1.25, '#c4623c'], [-4.6, -5.9, 0.85, '#d99255'], [-5.05, -6.5, 1.1, '#b9532f'], [-4.55, 14.3, 1.1, '#c4623c'], [-12.4, -18.9, 1.2, '#c4623c']] as [number, number, number, string][]) matka(k, [x, 0, z], s, c);
  carpetRoll(k, [-4.75, 0.17, -7.2], C.red, 1.2, 1.4, 0.16); carpetRoll(k, [-4.4, 0.15, -7.3], C.teal, 1, 1.5, 0.14); jug(k, [4.5, 0, 0.35], '#6d79b5', 1); jug(k, [4.25, 0, 0.75], '#2f9f8f', 1.15);
  crate(k, [12, 0, -26], 0.9, 0.6, 0.34, 0, () => heap(k, 'lemon', 0.76, 0.46, 0.3)); sack(k, [11.6, 0, -20], '#c8842e', 1.2); sack(k, [11.9, 0, -20.7], '#a5321f', 1.1); sack(k, [11.5, 0, -21.5], '#dcb64c', 1.15);
  bench(k, [9.4, 0, -26.1], 0.1, 1.8); stool(k, [-11.6, 0, -23.2]); crate(k, [-4.9, 0, 10.8], 0.8, 0.5, 0.32); crate(k, [-4.9, 0.33, 10.75], 0.7, 0.46, 0.3);
  // Papers and petals on the ground
  for (let i = 0; i < 260; i++) { const x = (r() - 0.5) * 9.4, z = 24 - r() * 54; k.add('matte', new THREE.CircleGeometry(0.022 + r() * 0.022, 5), ['#d8447c', '#e8902a', '#f0b92f', '#b02562'][i % 4], { p: [x, 0.012, z], r: [-Math.PI / 2, 0, r() * 6] }); }
  for (let i = 0; i < 26; i++) { const x = (r() > 0.5 ? 1 : -1) * (3.2 + r() * 1.8), z = 23 - r() * 44; k.add('matte', new THREE.DodecahedronGeometry(0.04 + r() * 0.07, 0), '#a88a6c', { p: [x, 0.03, z], s: [1.3, 0.7, 1] }); }

  // Overhead: cloth, flags, wires, lanterns
  bunting(k, [-LANE, 5.4, 13], [LANE, 5.8, 9.5], 0.8, 24); bunting(k, [-LANE, 5.5, -7], [LANE, 5.1, -12.5], 0.8, 24); bunting(k, [-LANE, 5.2, 23], [LANE, 5.4, 19.5], 0.7, 24);
  for (const [z, n] of [[7.6, 3], [-15.2, 3]] as const) { const m = wire(k, [-LANE, 5.7, z], [LANE, 5.5, z - 0.8], 0.4, 0.014); for (let i = 0; i < n; i++) { const q = m(0.22 + i * 0.27); hangingCloth(k, [q[0], q[1], q[2]], 1.25, 1.1 + r() * 0.5, [C.mustard, C.pink, C.teal, C.cream, C.terracotta][(i + (z > 0 ? 0 : 2)) % 5]); } }
  for (const z of [14, 1.2, -5.5, -14, -17.4]) { const m = wire(k, [-LANE, 4.7, z], [LANE, 4.7, z + 0.7], 0.55, 0.009); for (let i = 0; i < 4; i++) { const q = m(0.18 + i * 0.21); lantern(k, [q[0], q[1] - 0.55, q[2]], ['#ffb03d', '#ff8242', '#ffc457', '#6fcfae'][i], 1.15); } }
  for (const [x, z] of [[-9.8, -20.4], [6.9, -28.2]]) { k.cyl('wood', 0.09, 0.12, 7.2, C.woodDark, [x, 3.6, z], undefined, 8); k.box('wood', 1.5, 0.09, 0.09, C.woodDark, [x, 6.7, z]); k.box('metal', 0.3, 0.45, 0.24, '#6b7370', [x + 0.2, 5.4, z + 0.16]); }
  for (let i = 0; i < 4; i++) { const o = -0.6 + i * 0.4; wire(k, [-9.8 + o, 6.75, -20.4], [6.9 + o, 6.75, -28.2], 0.9 + i * 0.12); wire(k, [6.9 + o, 6.75, -28.2], [13.4, 6 + o * 0.3, -24 + o], 0.5); wire(k, [-9.8 + o, 6.75, -20.4], [-13.4, 5.6 + o * 0.4, -24], 0.4); }
  g.add(k.build(true, 16));

  const t = ground(), geo = new THREE.PlaneGeometry(90, 110, 90, 110), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), wall = Math.max(0, Math.abs(x) - 4.4); pos.setZ(i, Math.min(0.05, wall * 0.04) * (0.5 + 0.5 * Math.sin(pos.getY(i) * 1.7 + x))); }
  geo.computeVertexNormals(); t.map.repeat.set(9, 11); t.bump.repeat.set(9, 11);
  const floor = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 6, roughness: 0.96, color: '#ffd3a4' })); floor.rotation.x = -Math.PI / 2; floor.position.z = -12; floor.receiveShadow = true; g.add(floor);
  return g;
}
