import * as THREE from 'three';
import { Kit, type V3 } from './kit';
import { C } from './props';

export type Look = {
  skin: string; hair: string; outfit: 'kurta' | 'shirt' | 'saree'; main: string; accent: string; legs: string;
  hat?: 'topi' | 'cap' | 'turban'; hatColor?: string; moustache?: boolean; beard?: boolean; glasses?: boolean; apron?: string; bag?: string; scarf?: string; bun?: boolean; longHair?: boolean; belly?: number; scale?: number; bindi?: boolean;
};
export type Pose = 'idle' | 'walk' | 'talk' | 'wave' | 'sit';
type J = THREE.Group;

/** A jointed figure: each limb is one merged mesh, moved in code. */
export class Human {
  group = new THREE.Group(); pose: Pose = 'idle'; speed = 0; speaking = false;
  private j: Record<string, J> = {}; private phase: number; private lids: THREE.Mesh[] = []; private mouth!: THREE.Mesh; private hipY = 0.93;

  constructor(private look: Look, seed = 1) {
    this.phase = seed * 1.7;
    const part = (name: string, parent: THREE.Object3D, p: V3, draw?: (k: Kit) => void) => {
      const g = new THREE.Group(); g.position.set(...p); parent.add(g); this.j[name] = g;
      if (draw) { const k = new Kit(seed + name.length); draw(k); g.add(k.build()); } return g;
    };
    const L = look, saree = L.outfit === 'saree', b = L.belly ?? 0, sleeve = L.main;
    const hips = part('hips', this.group, [0, this.hipY, 0], (k) => {
      if (saree) {
        k.lathe('matte', [[0.17, 0.12], [0.2, 0.02], [0.215, -0.14], [0.2, -0.45], [0.235, -0.8], [0.25, -0.86], [0.24, -0.88]], L.main, [0, 0, 0], [1, 1, 0.82], 22);
        k.lathe('matte', [[0.243, -0.76], [0.259, -0.865]], L.accent, [0, 0, 0], [1, 1, 0.82], 22);
        for (let i = 0; i < 6; i++) k.box('matte', 0.022, 0.82, 0.025, L.main, [-0.05 + i * 0.022, -0.4, 0.176 + i * 0.002], [-0.03, 0, 0], 0.008);
      } else if (L.outfit === 'kurta') {
        k.lathe('matte', [[0.17 + b * 0.5, 0.12], [0.185 + b * 0.5, 0], [0.205 + b * 0.4, -0.2], [0.24 + b * 0.2, -0.43], [0.235 + b * 0.2, -0.445]], L.main, [0, 0, 0], [1, 1, 0.78], 22);
        k.lathe('matte', [[0.234 + b * 0.2, -0.38], [0.243 + b * 0.2, -0.43]], L.accent, [0, 0, 0], [1, 1, 0.785], 22);
      } else { k.lathe('matte', [[0.165 + b * 0.5, 0.1], [0.18 + b * 0.4, 0], [0.16, -0.12], [0, -0.14]], L.legs, [0, 0, 0], [1, 1, 0.75], 18); k.lathe('matte', [[0.175 + b * 0.5, 0.12], [0.187 + b * 0.5, -0.03]], L.main, [0, 0, 0], [1, 1, 0.77], 20); }
      if (L.apron) k.sheet('cloth', 6, 6, (u, v) => { const a = (u - 0.5) * 1.9; return [Math.sin(a) * (0.23 + b * 0.5), 0.13 - v * 0.56, Math.cos(a) * (0.2 + b * 0.5) + v * 0.02]; }, L.apron, (_, v) => v * 0.2);
    });
    const chest = part('chest', hips, [0, 0.1, 0], (k) => {
      k.lathe('matte', [[0.165 + b * 0.6, -0.01], [0.17 + b, 0.1], [0.188 + b * 0.5, 0.25], [0.19, 0.35], [0.13, 0.425], [0.068, 0.45], [0.062, 0.47]], saree ? L.accent : L.main, [0, 0, 0], [1.06, 1, 0.74], 22);
      for (const s of [-1, 1]) k.ball('matte', 0.07, saree ? L.accent : sleeve, [s * 0.168, 0.358, 0], [1, 0.92, 0.92], 14);
      k.cyl('matte', 0.052, 0.058, 0.13, L.skin, [0, 0.49, 0], undefined, 12);
      if (saree) {
        k.sheet('cloth', 10, 14, (u, v) => { const t = v * Math.PI * 1.06 - 0.35, w = 0.2 * (1 - v * 0.15); const x = -0.19 + v * 0.35 + (u - 0.5) * w * 0.55, y = 0.0 + v * 0.42 + (0.5 - u) * w * 0.85; const front = 0.155 + Math.sin(t) * 0.03 - Math.max(0, v - 0.72) * 0.42; return [x, y, front + Math.sin(u * 22) * 0.004]; }, L.main);
        k.sheet('cloth', 6, 12, (u, v) => [0.15 + (u - 0.5) * 0.19, 0.43 - v * 0.82, -0.07 - Math.sin(Math.min(1, v * 2) * 1.57) * 0.1 + Math.sin(u * 14) * 0.012], L.main, (_, v) => v * 0.5);
        k.sheet('cloth', 6, 2, (u, v) => [0.15 + (u - 0.5) * 0.195, -0.31 - v * 0.09, -0.177 + Math.sin(u * 14) * 0.012], L.accent, () => 0.45);
      } else {
        k.box('matte', 0.05, 0.2, 0.012, L.accent, [0, 0.31, 0.138], [-0.16, 0, 0], 0.005); for (let i = 0; i < 3; i++) k.ball('matte', 0.008, C.cream, [0, 0.25 + i * 0.055, 0.151 - i * 0.008], undefined, 6);
        k.add('matte', new THREE.TorusGeometry(0.066, 0.017, 6, 18), L.accent, { p: [0, 0.45, 0], r: [Math.PI / 2, 0, 0], s: [1.05, 0.9, 1] });
      }
      if (L.apron) { k.box('cloth', 0.22, 0.28, 0.012, L.apron, [0, 0.14, 0.15 + b * 0.75], [-0.05, 0, 0], 0.004); }
      if (L.scarf) { k.add('cloth', new THREE.TorusGeometry(0.095, 0.036, 8, 20), L.scarf, { p: [0, 0.445, 0.005], r: [Math.PI / 2, 0, 0] }); for (const s of [-1, 1]) k.sheet('cloth', 3, 8, (u, v) => [s * 0.085 + (u - 0.5) * 0.085, 0.44 - v * 0.42, 0.115 + Math.sin(v * 2.6) * 0.05], L.scarf, (_, v) => v * 0.35); }
      if (L.bag) { k.tube('cloth', [[0.13, 0.44, 0.02], [0.03, 0.28, 0.16], [-0.14, 0.06, 0.16], [-0.23, -0.1, 0.02]], 0.017, L.bag, 14); k.tube('cloth', [[0.13, 0.44, -0.02], [0.02, 0.28, -0.16], [-0.14, 0.06, -0.16], [-0.23, -0.1, 0]], 0.017, L.bag, 14); k.box('matte', 0.1, 0.27, 0.26, L.bag, [-0.27, -0.2, 0], [0, 0, -0.08], 0.03); k.box('matte', 0.105, 0.045, 0.262, C.mustard, [-0.27, -0.23, 0], [0, 0, -0.08], 0.01); }
    });
    const head = part('head', chest, [0, 0.53, 0], (k) => {
      const lip = saree ? '#a34a44' : '#96574a', dark = new THREE.Color(L.skin).multiplyScalar(0.83).getHexString();
      k.ball('matte', 0.118, L.skin, [0, 0.115, 0], [0.93, 1.12, 0.98], 26); k.ball('matte', 0.086, L.skin, [0, 0.055, 0.024], [0.98, 0.84, 0.95], 18);
      for (const s of [-1, 1]) {
        k.ball('matte', 0.027, L.skin, [s * 0.11, 0.105, -0.004], [0.5, 1.15, 0.8], 10);
        k.ball('glaze', 0.0175, '#fffaf0', [s * 0.041, 0.122, 0.1], [1.15, 0.82, 0.55], 12); k.ball('glaze', 0.0105, '#2a1712', [s * 0.041, 0.122, 0.1075], [1, 1.1, 0.5], 10); k.ball('glow', 0.0026, '#ffffff', [s * 0.041 + 0.003, 0.127, 0.1135], undefined, 5);
        k.box('matte', 0.043, 0.0095, 0.012, L.hair, [s * 0.043, 0.156, 0.106], [0, s * 0.3, s * -0.12], 0.004);
        if (saree) k.ball('metal', 0.012, C.brass, [s * 0.116, 0.066, 0.004], undefined, 8);
      }
      k.ball('matte', 0.0185, '#' + dark, [0, 0.088, 0.121], [0.86, 1, 0.9], 12); k.box('matte', 0.018, 0.045, 0.02, L.skin, [0, 0.112, 0.112], [-0.25, 0, 0], 0.007); k.ball('matte', 0.021, lip, [0, 0.043, 0.0995], [1.25, 0.3, 0.45], 10);
      if (L.bindi) k.ball('matte', 0.0065, '#b5162b', [0, 0.158, 0.115], [1, 1, 0.4], 8);
      if (L.moustache) for (const s of [-1, 1]) k.ball('matte', 0.021, L.hair, [s * 0.019, 0.062, 0.108], [1.25, 0.42, 0.5], 10);
      if (L.beard) { k.ball('matte', 0.083, L.hair, [0, 0.022, 0.036], [0.98, 0.72, 0.86], 16); k.ball('matte', 0.02, lip, [0, 0.044, 0.107], [1.1, 0.3, 0.4], 8); }
      if (L.glasses) { for (const s of [-1, 1]) { k.add('metal', new THREE.TorusGeometry(0.028, 0.0032, 5, 18), C.ink, { p: [s * 0.041, 0.119, 0.121] }); k.tube('metal', [[s * 0.069, 0.122, 0.118], [s * 0.112, 0.124, 0.01]], 0.0028, C.ink, 2); } k.box('metal', 0.022, 0.004, 0.004, C.ink, [0, 0.123, 0.124], undefined, 0); }
      const cap = new THREE.SphereGeometry(0.126, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);
      if (!L.hat) { k.add('matte', cap, L.hair, { p: [0, 0.128, -0.011], r: [-0.42, 0, 0], s: [0.96, 1.06, 1] }); k.ball('matte', 0.1, L.hair, [0, 0.1, -0.04], [1.08, 1.02, 0.9], 16); if (!saree && !L.longHair) for (let i = 0; i < 5; i++) k.ball('matte', 0.042, L.hair, [-0.055 + i * 0.028, 0.222 - Math.abs(i - 1.6) * 0.007, 0.05], [1, 0.6, 1.2], 9); }
      else k.ball('matte', 0.1, L.hair, [0, 0.085, -0.035], [1.09, 0.95, 0.88], 16);
      if (L.bun) { k.ball('matte', 0.058, L.hair, [0, 0.105, -0.15], undefined, 14); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; k.ball('matte', 0.0145, '#fff3df', [Math.cos(a) * 0.052, 0.105 + Math.sin(a) * 0.052, -0.128], undefined, 6); } }
      if (L.longHair) k.lathe('matte', [[0.092, 0.1], [0.105, 0], [0.085, -0.13], [0.03, -0.19], [0, -0.2]], L.hair, [0, 0.05, -0.05], [1.05, 1, 0.56], 16);
      const hc = L.hatColor ?? '#f4ead6';
      if (L.hat === 'cap') { k.add('matte', cap, hc, { p: [0, 0.145, -0.008], r: [-0.13, 0, 0], s: [1, 0.86, 1.02] }); k.ball('matte', 0.082, hc, [0, 0.163, 0.105], [1, 0.13, 0.85], 14); }
      if (L.hat === 'topi') k.lathe('matte', [[0.121, 0], [0.123, 0.07], [0.105, 0.1], [0, 0.108]], hc, [0, 0.165, -0.012], [0.95, 1, 1.06], 22, [-0.1, 0, 0]);
      if (L.hat === 'turban') { for (let i = 0; i < 6; i++) k.add('matte', new THREE.TorusGeometry(0.107 - i * 0.011, 0.034, 8, 26), i % 2 ? hc : '#' + new THREE.Color(hc).offsetHSL(0, 0, 0.04).getHexString(), { p: [0, 0.183 + i * 0.022, -0.012], r: [Math.PI / 2 + (i % 2 ? 0.2 : -0.14), (i % 2 ? 0.18 : -0.2), 0] }); k.ball('matte', 0.085, hc, [0, 0.265, -0.012], [1, 0.72, 1], 14); }
    });
    const mat = new THREE.MeshStandardMaterial({ color: L.skin, roughness: 0.85 });
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.0205, 12, 8), mat); m.scale.set(1.1, 0.9, 0.62); m.position.set(s * 0.041, 0.122, 0.1045); m.visible = false; head.add(m); this.lids.push(m); }
    this.mouth = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 8), new THREE.MeshStandardMaterial({ color: '#4a1a18', roughness: 0.6 })); this.mouth.position.set(0, 0.04, 0.1055); this.mouth.scale.set(1, 0, 0.35); head.add(this.mouth);
    for (const [n, s] of [['L', 1], ['R', -1]] as const) {
      const arm = part('arm' + n, chest, [s * 0.19, 0.355, 0], (k) => k.lathe('matte', saree ? [[0, 0.05], [0.058, 0.02], [0.056, -0.12], [0.05, -0.13]] : [[0, 0.05], [0.061, 0.02], [0.057, -0.13], [0.056, -0.27], [0, -0.28]], saree ? L.accent : sleeve, [0, 0, 0], 1, 12));
      if (saree) { const k = new Kit(3); k.cyl('matte', 0.041, 0.037, 0.17, L.skin, [0, -0.19, 0], undefined, 10); arm.add(k.build()); }
      const fore = part('fore' + n, arm, [0, -0.265, 0], (k) => {
        k.ball('matte', 0.04, saree || L.outfit === 'shirt' ? L.skin : sleeve, [0, 0, 0], undefined, 10);
        if (L.outfit === 'kurta') { k.cyl('matte', 0.05, 0.054, 0.14, sleeve, [0, -0.06, 0], undefined, 12); k.cyl('matte', 0.056, 0.056, 0.022, L.accent, [0, -0.125, 0], undefined, 12); }
        k.cyl('matte', 0.038, 0.028, 0.23, L.skin, [0, -0.12, 0], undefined, 10);
        if (saree) for (let i = 0; i < 4; i++) k.add('metal', new THREE.TorusGeometry(0.034, 0.005, 5, 14), i % 2 ? C.brass : C.red, { p: [0, -0.18 - i * 0.012, 0], r: [Math.PI / 2, 0, 0] });
        k.ball('matte', 0.036, L.skin, [0, -0.27, 0.004], [0.62, 1.1, 1], 12); for (let i = 0; i < 4; i++) k.cyl('matte', 0.0095, 0.008, 0.062, L.skin, [0, -0.325 + Math.abs(i - 1.5) * 0.005, -0.02 + i * 0.0165], undefined, 6); k.cyl('matte', 0.0105, 0.009, 0.05, L.skin, [s * -0.006, -0.275, 0.043], [-0.6, 0, 0], 6);
      }); void fore;
      const leg = part('leg' + n, hips, [s * 0.092, -0.06, 0], (k) => { if (!saree) k.lathe('matte', [[0, 0.04], [0.088, 0], [0.075, -0.22], [0.062, -0.41], [0, -0.43]], L.legs, [0, 0, 0], 1, 13); });
      part('shin' + n, leg, [0, -0.41, 0], (k) => {
        if (!saree) k.lathe('matte', [[0, 0.05], [0.061, 0], [0.058, -0.16], [0.049, -0.37], [0.052, -0.385], [0.03, -0.385]], L.legs, [0, 0, 0], 1, 12);
        k.cyl('matte', 0.03, 0.033, 0.1, L.skin, [0, -0.4, 0], undefined, 8); k.ball('matte', 0.05, L.skin, [0, -0.432, 0.045], [0.8, 0.45, 1.7], 12); k.box('matte', 0.088, 0.02, 0.2, '#6b3f28', [0, -0.45, 0.042], undefined, 0.009); k.box('matte', 0.094, 0.022, 0.045, '#8a5233', [0, -0.421, 0.075], undefined, 0.009);
      });
    }
    this.group.scale.setScalar(look.scale ?? 1);
  }
  update(t: number, dt: number) {
    const j = this.j, saree = this.look.outfit === 'saree', p = t + this.phase, e = 1 - Math.exp(-dt * 12);
    const to = (o: THREE.Object3D, x: number, y = 0, z = 0) => { o.rotation.x += (x - o.rotation.x) * e; o.rotation.y += (y - o.rotation.y) * e; o.rotation.z += (z - o.rotation.z) * e; };
    const breathe = Math.sin(p * 1.7) * 0.012; let y = this.hipY;
    if (this.pose === 'walk') {
      const run = Math.min(1.7, this.speed / 2), a = p * 0 + (this.walk += dt * (3.1 + this.speed * 1.75)), s = Math.sin(a), amp = (saree ? 0.24 : 0.5) * Math.min(1.25, 0.55 + run * 0.42);
      to(j.legL, s * -amp); to(j.legR, s * amp); to(j.shinL, Math.max(0, Math.sin(a - 0.9)) * amp * 1.6 + 0.05); to(j.shinR, Math.max(0, -Math.sin(a - 0.9)) * amp * 1.6 + 0.05);
      to(j.armL, s * amp * 0.85, 0, 0.1); to(j.armR, -s * amp * 0.85, 0, -0.1); to(j.foreL, -0.3 - run * 0.2); to(j.foreR, -0.3 - run * 0.2); to(j.chest, 0.04 + run * 0.03, s * 0.09, 0); to(j.head, -0.03, -s * 0.05); to(j.hips, 0, -s * 0.05, Math.cos(a) * 0.02); y += Math.abs(Math.cos(a)) * 0.032 - 0.018;
    } else if (this.pose === 'sit') {
      y = 0.54; for (const n of ['L', 'R']) { to(j['leg' + n], -1.45, n === 'L' ? 0.14 : -0.14); to(j['shin' + n], 1.45); } to(j.armL, -0.5 + breathe, 0, 0.12); to(j.armR, -0.5 + Math.sin(p * 0.5) * 0.09, 0, -0.12); to(j.foreL, -0.7); to(j.foreR, -0.75); to(j.chest, 0.05 + breathe); to(j.head, Math.sin(p * 0.4) * 0.06, Math.sin(p * 0.31) * 0.4);
    } else {
      to(j.legL, 0, 0, 0.03); to(j.legR, 0, 0, -0.03); to(j.shinL, 0); to(j.shinR, 0); to(j.hips, 0, 0, Math.sin(p * 0.6) * 0.018); to(j.chest, 0.01 + breathe, Math.sin(p * 0.5) * 0.05, Math.sin(p * 0.6) * -0.015);
      if (this.pose === 'talk') { to(j.armR, -0.7 + Math.sin(p * 2.3) * 0.22, 0, -0.18 + Math.sin(p * 1.7) * 0.12); to(j.foreR, -1.1 + Math.sin(p * 3.1) * 0.3); to(j.armL, -0.4 + Math.sin(p * 1.9 + 1) * 0.16, 0, 0.15); to(j.foreL, -1.05 + Math.sin(p * 2.2) * 0.22); to(j.head, Math.sin(p * 2.6) * 0.075, Math.sin(p * 1.2) * 0.11, Math.sin(p * 1.6) * 0.05); }
      else if (this.pose === 'wave') { to(j.armR, -0.25, 0, -2.5); to(j.foreR, 0, 0, -0.25 + Math.sin(p * 7) * 0.4); to(j.armL, 0, 0, 0.1); to(j.foreL, -0.2); to(j.head, 0, 0, 0.09); }
      else { to(j.armL, Math.sin(p * 0.9) * 0.03, 0, 0.09); to(j.armR, Math.sin(p * 0.9 + 1) * 0.03, 0, -0.09); to(j.foreL, -0.16); to(j.foreR, -0.16); to(j.head, Math.sin(p * 0.7) * 0.03, Math.sin(p * 0.37) * 0.26); }
    }
    j.hips.position.y += (y - j.hips.position.y) * e;
    const bl = p % 3.7 < 0.13 ? 1 : 0; this.lids.forEach((l) => { l.visible = !!bl; });
    this.mouth.scale.y = this.pose === 'talk' || this.speaking ? 0.25 + Math.abs(Math.sin(p * 9) * Math.sin(p * 5.3)) * 0.7 : 0;
  }
  private walk = 0;
}
