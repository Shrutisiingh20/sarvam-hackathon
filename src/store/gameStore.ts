import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang, Level } from '@/data/languages';
import { MISSIONS, ROOFTOP_AT } from '@/lib/game/missions';

export type ShopId = 'chai' | 'sabzi' | 'kapde';
/** Per-frame values. Kept outside React so moving around never re-renders the page. */
export const live = { x: 0, z: 19.5, heading: Math.PI, yaw: 0, pitch: 0.2, zoom: 4.6, keys: {} as Record<string, boolean>, stick: { x: 0, y: 0 } };

type Game = { ready: boolean; entered: boolean; failed: boolean; near: ShopId | null; talking: ShopId | null; keeperSpeaking: boolean; voice: string; quality: 'high' | 'low'; rooftop: boolean; stairs: boolean; panel: 'passport' | 'settings' | null; toast: { title: string; body: string } | null; set: (p: Partial<Game>) => void };
export const useGame = create<Game>((set) => ({ ready: false, entered: false, failed: false, near: null, talking: null, keeperSpeaking: false, voice: 'Walk up to a shop', quality: 'high', rooftop: false, stairs: false, panel: null, toast: null, set }));

export type Word = { word: string; romanised: string; meaning: string; lang: Lang };
type Progress = {
  onboarded: boolean; comfortable: Lang; learning: Lang; level: Level; xp: number; coins: number; done: string[]; words: Word[]; talks: Partial<Record<Lang, number>>; stamps: { id: string; label: string; mark: string; on: string }[]; days: string[]; ambience: boolean; voices: boolean; ownVoice: boolean;
  save: (p: Partial<Progress>) => void; reset: () => void; conversation: (l: Lang) => void; reward: (missions: string[], spokeIt: boolean, words: Omit<Word, 'lang'>[], l: Lang) => void;
};
const today = () => new Date().toLocaleDateString('en-CA');
const fresh = { onboarded: false, comfortable: 'en-IN' as Lang, learning: 'kn-IN' as Lang, level: 'Beginner' as Level, xp: 0, coins: 0, done: [], words: [], talks: {}, stamps: [], days: [], ambience: true, voices: true, ownVoice: false };
const stamp = (s: Progress['stamps'], id: string, label: string, mark: string) => (s.some((x) => x.id === id) ? s : [...s, { id, label, mark, on: today() }]);

export const useProgress = create<Progress>()(persist((set) => ({
  ...fresh,
  save: (p) => set(p), reset: () => set(fresh),
  conversation: (l) => set((s) => {
    const talks = { ...s.talks, [l]: (s.talks[l] ?? 0) + 1 }, sum = Object.values(talks).reduce((a, b) => a + b, 0);
    let stamps = stamp(s.stamps, `lang-${l}`, 'First conversation', l); if (sum >= 5) stamps = stamp(stamps, 'five', 'Five conversations', '५');
    return { talks, stamps, days: s.days.includes(today()) ? s.days : [...s.days, today()] };
  }),
  reward: (missions, spokeIt, words, l) => set((s) => {
    const won = MISSIONS.filter((m) => missions.includes(m.id) && !s.done.includes(m.id)); let stamps = s.stamps;
    if (won.length) stamps = stamp(stamps, 'first-mission', 'First mission', '१'); won.forEach((m) => { stamps = stamp(stamps, m.id, m.badge, m.stamp); });
    const known = new Set(s.words.map((w) => w.lang + w.word)), added = words.filter((w) => w.word && !known.has(l + w.word)).map((w) => ({ ...w, lang: l })), done = [...s.done, ...won.map((m) => m.id)];
    const m = won[0]; if (m) useGame.getState().set({ toast: { title: m.badge, body: `+${won.reduce((a, x) => a + x.xp, 0)} XP, +${won.reduce((a, x) => a + x.coins, 0)} coins${s.done.length < ROOFTOP_AT && done.length >= ROOFTOP_AT ? '. The rooftop is open.' : ''}` } });
    return { done, stamps, words: [...s.words, ...added], xp: s.xp + 5 + (spokeIt ? 10 : 0) + won.reduce((a, x) => a + x.xp, 0), coins: s.coins + won.reduce((a, x) => a + x.coins, 0) };
  }),
}), { name: 'bol-bazaar', version: 1 }));

export function streak(days: string[]) { let n = 0; const d = new Date(); if (!days.includes(d.toLocaleDateString('en-CA'))) d.setDate(d.getDate() - 1); while (days.includes(d.toLocaleDateString('en-CA'))) { n++; d.setDate(d.getDate() - 1); } return n; }
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') Object.assign(window, { bazaar: { live, useGame, useProgress } });
