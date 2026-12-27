// Where everything stands. The lane runs from the gate (z=16) to the red cloth shop (z=-34).
export type Collider = { x: number; z: number; w: number; d: number; r?: number; h?: number };
export const LANE = 5.6;
export const SPAWN = { x: 0, z: 19.5 };
const FRONTS: [number, number, number, number][] = [
  [-1, 19, 26, 4.75], [-1, 16.8, 19, 4], [-1, 13.2, 16.8, 4.45], [-1, 8.2, 11.4, 4.55], [-1, -1.4, 0.6, 4.7], [-1, -7, -4.7, 4.45], [-1, -19.6, -8.7, 4.65],
  [1, 14.2, 18.9, 4.6], [1, 8.4, 14.2, 4.65], [1, 2.9, 7.2, 4.65], [1, 0, 2.9, 4.2], [1, -5, -3, 4.7], [1, -14.4, -12.7, 4.6], [1, -21, -16.7, 4.4],
];
/** The rooftop terrace, above the houses on the right of the lane. */
export const ROOF = { y: 7.05, x0: 6.1, x1: 14.1, z0: -14, z1: -2.8 };
export const STAIRS = { lane: { at: [3.9, -17.7], arrive: [3.2, -17.7] }, roof: { at: [7, -12.4], arrive: [9, -11.5] } } as const;
export const roofColliders: Collider[] = [{ x: 7, z: -13.7, w: 2, d: 1.3 }, { x: 13, z: -5.4, w: 1.9, d: 2.8 }, { x: 13, z: -10.6, w: 1.9, d: 2.8 }, { x: 10.6, z: -13.5, w: 1.9, d: 0.7 }, { x: 8.2, z: -3.1, w: 1, d: 0.4 }];
export const roofBlocksView = (x: number, y: number, z: number) => y < ROOF.y + 2.6 && roofColliders.some((c) => c.w > 1.8 && c.d > 1.2 && Math.abs(x - c.x) < c.w / 2 && Math.abs(z - c.z) < c.d / 2);
export const colliders: Collider[] = [
  { x: -LANE - 2.85, z: 8.7, w: 6.3, d: 56.6, h: 7 }, { x: LANE + 2.85, z: 8, w: 6.3, d: 58, h: 7 }, // the two sides of the lane
  { x: -13, z: -17.4, w: 5, d: 4, h: 7 }, { x: 13, z: -17, w: 5, d: 4, h: 7 }, // closes the gaps behind the square
  { x: 0, z: 27.5, w: 30, d: 3, h: 7 },
  { x: -15.1, z: -28, w: 4, d: 24, h: 7 }, { x: 14.7, z: -28, w: 4, d: 24, h: 7 }, { x: -10, z: -39.5, w: 12, d: 4, h: 7 }, { x: 11, z: -39.5, w: 12, d: 4, h: 7 },
  { x: -3.25, z: 4, w: 2.1, d: 4.7, h: 3 }, // chai cart
  { x: -3.9, z: -0.2, w: 2.2, d: 2.3, h: 0.7 }, { x: -2.95, z: 6.6, w: 0.5, d: 0.6, h: 1 },
  { x: 4.15, z: -9, w: 2.7, d: 8, h: 2.8 }, // sabzi stall
  { x: -2.5, z: -37.2, w: 11, d: 0.01 }, { x: 2.75, z: -34.2, w: 6.4, d: 5.2, h: 5 }, { x: -4.9, z: -34.2, w: 1.2, d: 5.2, h: 5 }, { x: -2.35, z: -34.9, w: 3.9, d: 3.6, h: 5 }, // cloth shop
  { x: 2.9, z: -30.6, w: 2.5, d: 1.9, h: 0.9 }, { x: -7.1, z: -32.8, w: 3, d: 0.7, h: 2 }, { x: 7.8, z: -32.8, w: 2.6, d: 3, h: 2 },
  { x: 9.5, z: -24, w: 0.9, d: 0.9, h: 4 }, { x: 4.7, z: 9.6, w: 1.5, d: 0.8, h: 1 }, { x: -4.6, z: -13.2, w: 0.8, d: 1.8, h: 1 }, { x: -10.8, z: -25.4, w: 2, d: 0.8, h: 1 },
  { x: 4.75, z: 1.5, w: 1.5, d: 2.2, h: 1 }, { x: -4.9, z: -6.4, w: 1.3, d: 3, h: 1 },
  // the square: stool, plants, bicycle, pole, bench, palm, sacks, crates
  { x: -11.6, z: -23.2, w: 0.5, d: 0.5, h: 1 }, { x: -12.7, z: -26.9, w: 1.2, d: 1.1, h: 1 }, { x: -11.7, z: -36, w: 1, d: 1.2, h: 1 }, { x: -6.1, z: -33.4, w: 0.8, d: 1, h: 1 }, { x: -7.6, z: -35.4, w: 0.6, d: 0.6, h: 4 },
  { x: 6.5, z: -21.7, w: 1.8, d: 0.9, h: 1 }, { x: 6.9, z: -28.2, w: 0.3, d: 0.3, h: 4 }, { x: 9.5, z: -26.1, w: 2, d: 0.6, h: 1 }, { x: 8.7, z: -35.5, w: 0.9, d: 1.8, h: 4 }, { x: -9.8, z: -20.4, w: 0.3, d: 0.3, h: 4 }, { x: 12.05, z: -20.9, w: 1.8, d: 2.6, h: 1 }, { x: 12.4, z: -26.2, w: 1, d: 2.9, h: 1 },
  { x: 2.15, z: -7.4, w: 0.3, d: 0.3, h: 1 }, // Lakshmi's customer
  { x: 4.3, z: 5, w: 0.5, d: 0.5, h: 1 }, { x: -4.35, z: -11.2, w: 0.5, d: 0.5, h: 1 }, { x: 12, z: -23.4, w: 0.5, d: 0.5, h: 1 }, // the new shopkeepers
  { x: 4.35, z: 20.9, w: 1.4, d: 2.8, h: 1.9 }, { x: 3, z: 18.6, w: 0.5, d: 0.5, h: 1 }, // the auto and its driver
  { x: -10.5, z: -30, w: 2.2, d: 0.9, h: 1 }, { x: -7.6, z: -21, w: 1.3, d: 0.4, h: 1 }, // cow, bell
];
for (const z of [16, -2.6, -19]) for (const s of [-1, 1]) colliders.push({ x: s * (z === 16 ? 4.9 : 5.25), z, w: 1.4, d: 1.4, h: 5 });

// Counters, doorsteps and pots that stick out from the shopfronts: [side, from z, to z, how far into the lane they reach]
for (const [s, a, b, x] of FRONTS) colliders.push({ x: s * (x + LANE) / 2, z: (a + b) / 2, w: LANE - x, d: b - a, h: 1 });

export function pushOut(x: number, z: number, r: number, floor: 0 | 1 = 0): [number, number] {
  if (floor) { x = Math.max(ROOF.x0 + r, Math.min(ROOF.x1 - r, x)); z = Math.max(ROOF.z0 + r, Math.min(ROOF.z1 - r, z)); }
  for (let pass = 0; pass < 2; pass++) for (const c of floor ? roofColliders : colliders) {
    const dx = x - c.x, dz = z - c.z, hw = c.w / 2, hd = c.d / 2;
    const nx = Math.max(-hw, Math.min(hw, dx)), nz = Math.max(-hd, Math.min(hd, dz)), ox = dx - nx, oz = dz - nz, q = ox * ox + oz * oz;
    if (q > r * r) continue;
    if (q > 1e-8) { const l = Math.sqrt(q); x = c.x + nx + (ox / l) * r; z = c.z + nz + (oz / l) * r; }
    else if (hw - Math.abs(dx) < hd - Math.abs(dz)) x = c.x + Math.sign(dx || 1) * (hw + r); else z = c.z + Math.sign(dz || 1) * (hd + r);
  }
  return [x, z];
}
export const blocksView = (x: number, y: number, z: number) => colliders.some((c) => (c.h ?? 3) > y && Math.abs(x - c.x) < c.w / 2 + 0.22 && Math.abs(z - c.z) < c.d / 2 + 0.22);
