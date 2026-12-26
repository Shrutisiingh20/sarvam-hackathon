import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang, Level } from '@/data/languages';
import { BONDS, bondLevel, CAST, type TalkId } from '@/data/cast';
import { THINGS, wordFor } from '@/data/objects';
import { CHAPTERS, MISSIONS } from '@/lib/game/missions';
import { FIRST, known as knownWords, MISSED, nextDue } from '@/lib/game/recall';

export type { ShopId, TalkId } from '@/data/cast';
/** Per-frame values. Kept outside React so moving around never re-renders the page. */
export const live = { x: 0, z: 19.5, y: 0, floor: 0 as 0 | 1, people: {} as Record<string, { x: number; z: number; sit?: boolean; scale: number }>, heading: Math.PI, yaw: 0, pitch: 0.2, zoom: 4.6, keys: {} as Record<string, boolean>, stick: { x: 0, y: 0 } };

/** What a chat taught you, shown when it ends. */
export type Recap = { who: TalkId; words: Word[]; lines: { said: string; better: string; romanised: string; tip: string; slip: boolean }[] };
type Game = { ready: boolean; entered: boolean; failed: boolean; near: TalkId | null; thing: string | null; looking: string | null; talking: TalkId | null; ride: boolean; nearAuto: boolean; autoReady: boolean; recap: Recap | null; event: string | null; demo: boolean; night: boolean; roof: boolean; moving: boolean; keeperSpeaking: boolean; voice: string; quality: 'high' | 'low'; stairs: boolean; panel: 'passport' | 'settings' | 'words' | null; toast: { title: string; body: string } | null; set: (p: Partial<Game>) => void };
export const useGame = create<Game>((set) => ({ ready: false, entered: false, failed: false, near: null, thing: null, looking: null, talking: null, ride: false, nearAuto: false, autoReady: false, recap: null, event: null, demo: false, night: false, roof: false, moving: false, keeperSpeaking: false, voice: 'Walk up to a shop', quality: 'high', stairs: false, panel: null, toast: null, set }));

/** `from` taught it to you. `level` counts how often you've remembered it, and `due` is when to ask again. */
export type Word = { word: string; romanised: string; meaning: string; lang: Lang; from?: TalkId; level?: number; due?: number };
type Progress = {
  onboarded: boolean; comfortable: Lang; learning: Lang; level: Level; xp: number; coins: number; done: string[]; words: Word[]; talks: Partial<Record<Lang, number>>; stamps: { id: string; label: string; mark: string; on: string }[]; days: string[]; ambience: boolean; voices: boolean; ownVoice: boolean; bonds: Partial<Record<TalkId, number>>; memories: Partial<Record<TalkId, string[]>>; solved: string[]; roofSeen: boolean; rode: boolean;
  save: (p: Partial<Progress>) => void; reset: () => void; conversation: (l: Lang) => void; reward: (won: { missions?: string[]; event?: string; who?: TalkId; spokeIt?: boolean; words?: Omit<Word, 'lang'>[]; remember?: string }, l: Lang) => void; forgetWord: (w: Word) => void; recalled: (w: Word, ok: boolean) => void;
};
const today = () => new Date().toLocaleDateString('en-CA');
const fresh = { onboarded: false, comfortable: 'en-IN' as Lang, learning: 'kn-IN' as Lang, level: 'Beginner' as Level, xp: 0, coins: 0, done: [], words: [], talks: {}, stamps: [], days: [], ambience: true, voices: true, ownVoice: false, bonds: {}, memories: {}, solved: [], roofSeen: false, rode: false };
const stamp = (s: Progress['stamps'], id: string, label: string, mark: string) => (s.some((x) => x.id === id) ? s : [...s, { id, label, mark, on: today() }]);

export const useProgress = create<Progress>()(persist((set) => ({
  ...fresh,
  save: (p) => set(p), reset: () => set(fresh),
  conversation: (l) => set((s) => {
    const talks = { ...s.talks, [l]: (s.talks[l] ?? 0) + 1 }, sum = Object.values(talks).reduce((a, b) => a + b, 0);
    let stamps = stamp(s.stamps, `lang-${l}`, 'First conversation', l); if (sum >= 5) stamps = stamp(stamps, 'five', 'Five conversations', '५');
    return { talks, stamps, days: s.days.includes(today()) ? s.days : [...s.days, today()] };
  }),
  forgetWord: (w) => set((s) => ({ words: s.words.filter((x) => x.word !== w.word || x.lang !== w.lang) })),
  recalled: (w, ok) => set((s) => {
    const words = s.words.map((x) => { if (x.word !== w.word || x.lang !== w.lang) return x; const level = ok ? (x.level ?? 0) + 1 : 0; return { ...x, level, due: ok ? nextDue(level) : Date.now() + MISSED }; });
    return { words, xp: s.xp + (ok ? 5 : 0), stamps: knownWords(words).length >= 10 ? stamp(s.stamps, 'memory', 'Ten words remembered', '१०') : s.stamps };
  }),
  reward: ({ missions = [], event, who, spokeIt = false, words = [], remember }, l) => set((s) => {
    const won = MISSIONS.filter((m) => missions.includes(m.id) && !s.done.includes(m.id)); let stamps = s.stamps;
    if (won.length) stamps = stamp(stamps, 'first-mission', 'First mission', '१'); won.forEach((m) => { stamps = stamp(stamps, m.id, m.badge, m.stamp); });
    const known = new Set(s.words.map((w) => w.lang + w.word)), added = words.filter((w) => w.word && !known.has(l + w.word)).map((w) => ({ ...w, lang: l, from: who, due: Date.now() + FIRST })), done = [...s.done, ...won.map((m) => m.id)];
    if (!who && THINGS.every((t) => [...s.words, ...added].some((w) => w.lang === l && w.word === wordFor(t.id, l).word))) stamps = stamp(stamps, `eyes-${l}`, 'Sharp eyes', '९');
    const before = who ? s.bonds[who] ?? 0 : 0, points = before + (spokeIt ? 2 : 1) + won.length * 3 + (event ? 3 : 0), closer = who && bondLevel(points) > bondLevel(before) ? BONDS[bondLevel(points)].name.toLowerCase() : '';
    const xp = won.reduce((a, x) => a + x.xp, 0) + (event ? 30 : 0), coins = won.reduce((a, x) => a + x.coins, 0) + (event ? 10 : 0), set = useGame.getState().set;
    const next = s.done.length < CHAPTERS[0].missions && done.length >= CHAPTERS[0].missions ? ' A new story has begun.' : '';
    if (won[0] || event) set({ toast: { title: won[0]?.badge ?? 'Good neighbour', body: `+${xp} XP, +${coins} coins.${next}` } }); else if (closer) set({ toast: { title: `${CAST[who!].name} sees you as ${closer === 'family' ? 'family' : `a ${closer}`}`, body: 'There’s something new you can ask.' } });
    return { done, stamps, words: [...s.words, ...added], xp: s.xp + (who ? 5 : 2) + (spokeIt ? 10 : 0) + xp, coins: s.coins + coins, solved: event ? [...s.solved, event].slice(-40) : s.solved,
      bonds: who ? { ...s.bonds, [who]: points } : s.bonds, memories: who && remember ? { ...s.memories, [who]: [...(s.memories[who] ?? []).filter((x) => x !== remember), remember].slice(-6) } : s.memories };
  }),
}), { name: 'bol-bazaar', version: 1 }));

export function streak(days: string[]) { let n = 0; const d = new Date(); if (!days.includes(d.toLocaleDateString('en-CA'))) d.setDate(d.getDate() - 1); while (days.includes(d.toLocaleDateString('en-CA'))) { n++; d.setDate(d.getDate() - 1); } return n; }
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') Object.assign(window, { bazaar: { live, useGame, useProgress } });
