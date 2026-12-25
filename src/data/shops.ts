import type { ShopId } from '@/store/gameStore';
export type Shop = { id: ShopId; name: string; english: string; keeper: string; at: [number, number]; reach: number; cam: { p: [number, number, number]; look: [number, number, number] }; stand: [number, number] };
export const SHOPS: Shop[] = [
  { id: 'chai', name: 'चायवाला', english: 'Chai Wala', keeper: 'Raju', at: [-2.1, 3.6], reach: 2.3, cam: { p: [-0.95, 1.86, 2.95], look: [-4.2, 1.62, 3.72] }, stand: [-1.75, 4.6] },
  { id: 'sabzi', name: 'सब्ज़ी मंडी', english: 'Sabzi Mandi', keeper: 'Lakshmi', at: [2.6, -9], reach: 2.6, cam: { p: [1.35, 2.05, -9.75], look: [4.6, 1.5, -8.95] }, stand: [2.3, -8] },
  { id: 'kapde', name: 'कपड़ों की दुकान', english: 'Kapde Ki Dukaan', keeper: 'Imran', at: [-1.9, -32.4], reach: 2.6, cam: { p: [0.35, 1.9, -30.3], look: [-1.75, 1.6, -33.8] }, stand: [-2.7, -32.1] },
];
export const shop = (id: ShopId) => SHOPS.find((s) => s.id === id)!;
