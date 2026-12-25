import type { Turn } from '@/lib/game/interactions';
import type { TalkId } from './cast';
import type { Lang } from './languages';
/** Short scripted chats for when Sarvam can't be reached, so the whole story can still be played. Always shown as "Demo mode". */
type Line = [string, string];
type Book = Record<Lang, Record<string, [Line, Line, Line, Line]>>;
let book: Book | null = null;
export type Scene = { key: string; open: Line; say: Line; reply: Line; word: Line; meaning: { open: string; say: string; reply: string; word: string } };
/** What to talk about, in order: someone's problem, the next mission, then a little small talk. */
export async function scenes(who: TalkId, keys: (string | undefined)[], learning: Lang, comfortable: Lang): Promise<Scene[]> {
  book ??= (await import('./offline.json')).default as unknown as Book;
  return [...keys, who].flatMap((key) => { const a = key && book![learning][key], b = key && book![comfortable][key]; return a && b ? [{ key, open: a[0], say: a[1], reply: a[2], word: a[3], meaning: { open: b[0][0], say: b[1][0], reply: b[2][0], word: b[3][0] } }] : []; });
}
const words = (s: string) => new Set(s.toLowerCase().replace(/[.,!?।'"’]/g, ' ').split(/\s+/).filter(Boolean));
/** Close enough to the line on offer, in its own script or in Latin letters. */
export function matches(said: string, s: Scene) { const a = words(said); return [s.say[0], s.say[1]].some((x) => { const b = words(x); return b.size > 0 && [...b].filter((w) => a.has(w)).length / b.size >= 0.5; }); }
export function demoTurn(s: Scene, next: Scene | undefined): Turn {
  return { spoken_response: s.reply[0], romanised: s.reply[1], translation: s.meaning.reply, slip: false, correction: '', pronunciation_help: { phrase: s.say[0], romanised: s.say[1] }, conversation_status: next ? 'ongoing' : 'finished', remember: '',
    vocabulary: [{ word: s.word[0], romanised: s.word[1], meaning: s.meaning.word }], suggestions: next ? [offer(next)] : [],
    mission_progress: { intents: [], item: '', colour: '', quote: '', used_learning_language: true, agreed_price: null, judged: {} } };
}
export const offer = (s: Scene) => ({ say: s.say[0], romanised: s.say[1], meaning: s.meaning.say });
