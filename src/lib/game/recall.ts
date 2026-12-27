import type { TalkId } from '@/data/cast';
import type { Lang } from '@/data/languages';
import type { Word } from '@/store/gameStore';
import { alike } from './alike';

const MINUTE = 60_000, DAY = 1440 * MINUTE;
/** A new word comes back after two minutes. Each time you remember it, the wait gets longer. */
export const FIRST = 2 * MINUTE, MISSED = 10 * MINUTE;
const WAITS = [DAY, 3 * DAY, 7 * DAY, 30 * DAY];
export const nextDue = (level: number) => Date.now() + WAITS[Math.min(level, WAITS.length) - 1];

const askable = (w: Word) => !!w.meaning && /\p{L}/u.test(w.word) && !/\d/.test(w.word) && w.word.trim().split(/\s+/).length < 4;
/** Words worth asking about now, the longest-waiting first. */
export const dueWords = (words: Word[], l: Lang) => words.filter((w) => w.lang === l && askable(w) && (w.due ?? 0) <= Date.now()).sort((a, b) => (a.due ?? 0) - (b.due ?? 0));
/** What someone might ask when you come back: a word they taught you, if there is one. */
export const wordFrom = (words: Word[], l: Lang, who: TalkId) => { const due = dueWords(words, l); return due.find((w) => w.from === who) ?? due[0] ?? null; };
/** Words you've said without help. */
export const known = (words: Word[], l?: Lang) => words.filter((w) => (!l || w.lang === l) && (w.level ?? 0) > 0);

const flat = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{M}\d\s]/gu, ' ').trim().split(/\s+/);
/** True if the word is somewhere in what they said, in either script, allowing for small spelling differences. */
export function remembered(said: string, w: Word) {
  const heard = flat(said);
  return [w.word, w.romanised].filter(Boolean).some((t) => { const want = flat(t), n = want.length; return heard.some((_, i) => i + n <= heard.length && alike(heard.slice(i, i + n).join(''), want.join('')) > 0.74); });
}
