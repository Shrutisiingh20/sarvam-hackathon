import type { PersonId, ShopId } from './cast';
import type { Look, Pose } from '@/lib/world/human';

const ROOF_Y = 7.05;
export const PLAYER: Look = { skin: '#b9784f', hair: '#2a1a15', outfit: 'kurta', main: '#2a8c84', accent: '#e9b447', legs: '#f1e2c4', scarf: '#d9563a', bag: '#8d4a2c', scale: 1 };

export const KEEPERS: Record<ShopId, { look: Look; p: [number, number, number]; ry: number; rest: Pose }> = {
  chai: { look: { skin: '#9c6240', hair: '#261a16', outfit: 'kurta', main: '#e3ad3c', accent: '#a5452b', legs: '#e9dcc2', hat: 'cap', hatColor: '#3c4a5c', moustache: true, belly: 0.045, scale: 1.02 }, p: [-4.2, 0.1, 3.68], ry: Math.PI / 2, rest: 'idle' },
  sabzi: { look: { skin: '#8f5a3b', hair: '#231815', outfit: 'saree', main: '#3d8a58', accent: '#d8a02f', legs: '#3d8a58', bun: true, bindi: true, belly: 0.02 }, p: [4.62, 0.52, -9], ry: -Math.PI / 2, rest: 'sit' },
  kapde: { look: { skin: '#b0764e', hair: '#e2ddd4', outfit: 'kurta', main: '#f4ead6', accent: '#8f2a4c', legs: '#f0e6d2', beard: true, moustache: true, glasses: true, hat: 'topi', hatColor: '#8f2a4c', belly: 0.03 }, p: [-1.55, 0.1, -33.7], ry: 0.15, rest: 'idle' },
  mithai: { look: { skin: '#a86d48', hair: '#241814', outfit: 'kurta', main: '#f4ead6', accent: '#d8a02f', legs: '#efe5d0', moustache: true, belly: 0.06, apron: '#c4522a' }, p: [4.3, 0, 5], ry: -Math.PI / 2, rest: 'idle' },
  mitti: { look: { skin: '#7f4f34', hair: '#4a3a32', outfit: 'shirt', main: '#b9764a', accent: '#8d3a22', legs: '#e9dcc2', apron: '#7a5a42' }, p: [-4.35, 0, -11.2], ry: Math.PI / 2, rest: 'idle' },
  masala: { look: { skin: '#a56a45', hair: '#241814', outfit: 'saree', main: '#c4522a', accent: '#1f6660', legs: '#c4522a', bun: true, glasses: true }, p: [12, 0, -23.4], ry: -Math.PI / 2, rest: 'idle' },
  kulfi: { look: { skin: '#b57a52', hair: '#271a15', outfit: 'kurta', main: '#c2477a', accent: '#f0d49a', legs: '#f1e4cb', longHair: true, scarf: '#58b98a', scale: 0.95 }, p: [13.5, ROOF_Y, -5.4], ry: -Math.PI / 2, rest: 'idle' },
  patang: { look: { skin: '#8d583a', hair: '#8b827a', outfit: 'kurta', main: '#33548f', accent: '#ffc233', legs: '#efe5d0', beard: true, moustache: true, hat: 'cap', hatColor: '#a8321f' }, p: [13.5, ROOF_Y, -10.6], ry: -Math.PI / 2, rest: 'idle' },
};

export type Walker = { id?: PersonId; look: Look; path?: [number, number][]; p?: [number, number, number]; ry?: number; pose?: Pose; speed?: number };
export const PEOPLE: Walker[] = [
  { id: 'meera', look: { skin: '#a56a45', hair: '#241814', outfit: 'saree', main: '#e07a3a', accent: '#8a2f68', legs: '#e07a3a', bun: true, bindi: true, scale: 0.96 }, path: [[1.9, 14], [1.4, -3], [2, -17], [2.6, -21], [5, -24], [2.4, -20.4], [1.2, -13], [1.2, -4], [2.3, 0]], speed: 0.95 },
  { id: 'anil', look: { skin: '#8d583a', hair: '#1f1613', outfit: 'shirt', main: '#f3e7cf', accent: '#d9c9a5', legs: '#4c5560', moustache: true }, path: [[-1.7, -20], [-1.5, 2], [-1.6, 12], [1, 22], [-0.8, 12], [-1.1, -4]], speed: 1.15 },
  { id: 'sara', look: { skin: '#b57a52', hair: '#271a15', outfit: 'kurta', main: '#b7606c', accent: '#f0d49a', legs: '#f1e4cb', longHair: true, scarf: '#e8b545', scale: 0.95 }, path: [[-7, -22], [-8, -29], [4.6, -28], [4.6, -23.2]], speed: 1 },
  { id: 'dadu', look: { skin: '#8a5638', hair: '#d8d3ca', outfit: 'kurta', main: '#efe5d0', accent: '#c9b48c', legs: '#efe5d0', hat: 'turban', hatColor: '#c8402c', moustache: true }, p: [-4.72, -0.08, 0.35], ry: Math.PI / 2, pose: 'sit' },
  { look: { skin: '#9d6442', hair: '#211714', outfit: 'shirt', main: '#6f9a86', accent: '#55806c', legs: '#584a3e' }, p: [-4.72, -0.08, -0.6], ry: Math.PI / 2 + 0.3, pose: 'sit' },
  { id: 'chintu', look: { skin: '#a86c47', hair: '#211714', outfit: 'shirt', main: '#cf7b3e', accent: '#a55c2a', legs: '#49525c', scale: 0.7 }, path: [[3.4, -24], [-5, -23.4], [-6, -27], [2.2, -26.6]], speed: 1.9 },
  { id: 'kamala', look: { skin: '#94603f', hair: '#231815', outfit: 'saree', main: '#a82a62', accent: '#e6a92e', legs: '#a82a62', bun: true, bindi: true, scale: 0.97 }, p: [2.15, 0, -7.4], ry: Math.PI / 2 + 0.2, pose: 'talk' },
  { look: { skin: '#a86d48', hair: '#241814', outfit: 'shirt', main: '#ece1c8', accent: '#cdbd98', legs: '#6b4a38' }, p: [9.7, -0.08, -26.05], ry: 0.1, pose: 'sit' },
];
