import { CAST, isShop, type ShopId, type TalkId } from './cast';
export type Shop = { id: ShopId; name: string; english: string; keeper: string; floor: 0 | 1; at: [number, number]; reach: number; cam: { p: [number, number, number]; look: [number, number, number] }; stand: [number, number] };
const make = (id: ShopId, name: string, english: string, at: [number, number], reach: number, stand: [number, number], p: [number, number, number], look: [number, number, number], floor: 0 | 1 = 0): Shop => ({ id, name, english, keeper: CAST[id].name, floor, at, reach, stand, cam: { p, look } });
export const SHOPS: Shop[] = [
  make('chai', 'चायवाला', 'Chai Wala', [-2.1, 3.6], 2.3, [-1.75, 4.6], [-0.95, 1.86, 2.95], [-4.2, 1.62, 3.72]),
  make('sabzi', 'सब्ज़ी मंडी', 'Sabzi Mandi', [2.6, -9], 2.6, [2.3, -8], [1.35, 2.05, -9.75], [4.6, 1.5, -8.95]),
  make('kapde', 'कपड़ों की दुकान', 'Kapde Ki Dukaan', [-1.9, -32.4], 2.6, [-2.7, -32.1], [0.35, 1.9, -30.3], [-1.75, 1.6, -33.8]),
  make('mithai', 'मिठाई', 'Mithai', [2.9, 5], 1.7, [2.7, 4.3], [1.9, 1.85, 6.2], [4.3, 1.5, 4.9]),
  make('mitti', 'मिट्टी के बर्तन', 'Mitti Ke Bartan', [-2.9, -11.2], 1.8, [-2.7, -10.5], [-1.9, 1.85, -12.4], [-4.35, 1.5, -11.1]),
  make('masala', 'मसाले', 'Masale', [10.8, -23.2], 1.9, [10.4, -23.9], [9.9, 1.85, -21.9], [12, 1.5, -23.4]),
  make('kulfi', 'कुल्फ़ी', 'Kulfi', [11.4, -5.4], 2, [11.3, -6.2], [10.4, 8.95, -4.3], [13.5, 8.6, -5.4], 1),
  make('patang', 'पतंग', 'Patang', [11.4, -10.6], 2, [11.3, -11.4], [10.4, 8.95, -9.5], [13.5, 8.6, -10.6], 1),
];
export const shop = (id: ShopId) => SHOPS.find((s) => s.id === id)!;
export const placeOf = (id: TalkId) => (isShop(id) ? shop(id).english : 'Main lane');
