import type { ShopId } from '@/store/gameStore';
/** Prices in rupees. "floor" is the lowest the keeper may accept; the game enforces it, not the AI. */
export type Item = { id: string; name: string; unit: string; price: number; floor: number };
export const STOCK: Record<ShopId, Item[]> = {
  chai: [{ id: 'plain_chai', name: 'plain chai', unit: 'cup', price: 10, floor: 10 }, { id: 'ginger_chai', name: 'ginger chai', unit: 'cup', price: 15, floor: 15 }, { id: 'masala_chai', name: 'masala chai', unit: 'cup', price: 20, floor: 20 }],
  sabzi: [{ id: 'tomato', name: 'tomatoes', unit: 'kg', price: 40, floor: 30 }, { id: 'potato', name: 'potatoes', unit: 'kg', price: 25, floor: 20 }, { id: 'onion', name: 'onions', unit: 'kg', price: 35, floor: 28 }, { id: 'chilli', name: 'green chillies', unit: 'kg', price: 60, floor: 48 }, { id: 'brinjal', name: 'brinjal', unit: 'kg', price: 30, floor: 24 }],
  kapde: [{ id: 'cotton_saree', name: 'cotton saree', unit: 'piece', price: 900, floor: 700 }, { id: 'silk_saree', name: 'silk saree', unit: 'piece', price: 2400, floor: 1950 }, { id: 'kurta', name: 'kurta (sizes S to XL)', unit: 'piece', price: 650, floor: 500 }, { id: 'dupatta', name: 'dupatta', unit: 'piece', price: 300, floor: 230 }],
};
