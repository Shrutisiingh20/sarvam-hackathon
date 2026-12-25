import { isShop, type ShopId, type TalkId } from './cast';
/** Prices in rupees. "floor" is the lowest the keeper may accept; the game enforces it, not the AI. */
export type Item = { id: string; name: string; unit: string; price: number; floor: number };
const item = (id: string, name: string, unit: string, price: number, floor = price): Item => ({ id, name, unit, price, floor });
export const STOCK: Record<ShopId, Item[]> = {
  chai: [item('plain_chai', 'plain chai', 'cup', 10), item('ginger_chai', 'ginger chai', 'cup', 15), item('masala_chai', 'masala chai', 'cup', 20)],
  sabzi: [item('tomato', 'tomatoes', 'kg', 40, 30), item('potato', 'potatoes', 'kg', 25, 20), item('onion', 'onions', 'kg', 35, 28), item('chilli', 'green chillies', 'kg', 60, 48), item('brinjal', 'brinjal', 'kg', 30, 24), item('marigold', 'marigold garland', 'garland', 20, 15)],
  kapde: [item('cotton_saree', 'cotton saree', 'piece', 900, 700), item('silk_saree', 'silk saree', 'piece', 2400, 1950), item('kurta', 'kurta (sizes S to XL)', 'piece', 650, 500), item('dupatta', 'dupatta', 'piece', 300, 230)],
  mithai: [item('laddu', 'laddu', 'piece', 15, 12), item('jalebi', 'jalebi', 'plate', 30, 25), item('barfi', 'barfi', 'piece', 20, 16)],
  masala: [item('turmeric', 'turmeric', 'packet', 30, 24), item('chilli_powder', 'red chilli powder', 'packet', 40, 32), item('cardamom', 'green cardamom', 'packet', 120, 100)],
  mitti: [item('water_pot', 'clay water pot', 'piece', 150, 120), item('clay_cup', 'clay cup', 'piece', 20, 15), item('diya', 'clay lamp (diya)', 'piece', 5, 4)],
  kulfi: [item('malai_kulfi', 'malai kulfi', 'stick', 40), item('mango_kulfi', 'mango kulfi', 'stick', 50)],
  patang: [item('small_kite', 'small paper kite', 'piece', 20, 15), item('big_kite', 'big striped kite', 'piece', 50, 40), item('string', 'spool of kite string', 'spool', 60, 48)],
};
export const stockOf = (id: TalkId): Item[] => (isShop(id) ? STOCK[id] : []);
/** Shops where the price is the price. */
export const FIXED: readonly TalkId[] = ['chai', 'kulfi'];
