import { create } from 'zustand';
export type ShopId = 'chai' | 'sabzi' | 'kapde';
/** Per-frame values. Kept outside React so moving around never re-renders the page. */
export const live = { x: 0, z: 19.5, heading: Math.PI, yaw: 0, pitch: 0.2, zoom: 4.6, keys: {} as Record<string, boolean>, stick: { x: 0, y: 0 } };
type Game = { ready: boolean; failed: boolean; near: ShopId | null; talking: ShopId | null; keeperSpeaking: boolean; quality: 'high' | 'low'; set: (p: Partial<Game>) => void };
export const useGame = create<Game>((set) => ({ ready: false, failed: false, near: null, talking: null, keeperSpeaking: false, quality: 'high', set }));
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') Object.assign(window, { bazaar: { live, useGame } });
