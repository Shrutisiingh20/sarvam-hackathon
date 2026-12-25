import type { TalkId } from '@/data/cast';
import { stockOf } from '@/data/stock';
import type { Turn } from './interactions';
import { openMissions } from './missions';

const squash = (s: string) => s.toLowerCase().replace(/[\s.,!?।'"“”‘’-]+/g, '');

/** Prism has the main say. A borderline "no" gives way to the coach, and with no answer from Prism the coach decides alone. */
export function attempted(turn: Turn, id: string, coachAgrees: boolean) { const p = turn.mission_progress.judged[id]; return p === undefined ? coachAgrees : p >= 0.5 || (coachAgrees && p >= 0.2); }
/** The AI must point at the player's own words before anything counts. */
const spoke = (said: string, turn: Turn) => { const q = squash(turn.mission_progress.quote); return !!q && squash(said).includes(q); };

/** The AI reports what it heard. This decides whether it really earns a mission. */
export function completed(who: TalkId, said: string, turn: Turn, haggled: boolean, done: string[]): string[] {
  if (!spoke(said, turn)) return [];
  const p = turn.mission_progress, has = (i: string) => (p.intents as string[]).includes(i), item = stockOf(who).find((i) => i.id === p.item);
  const rules: Record<string, () => boolean> = {
    order_chai: () => attempted(turn, 'order_chai', has('order')) && !!item && attempted(turn, 'in_language', p.used_learning_language), // Raju pours once you try it in the language you're learning
    tomato_price: () => attempted(turn, 'tomato_price', has('ask_price')) && item?.id === 'tomato',
    bargain: () => haggled && !!item && p.agreed_price !== null && p.agreed_price >= item.floor && p.agreed_price < item.price,
    red_saree: () => attempted(turn, 'red_saree', has('ask_to_see') || has('order')) && !!item?.id.endsWith('saree') && /^red$/i.test(p.colour.trim()),
  };
  return openMissions(done).filter((m) => m.shop === who && (rules[m.id] ?? (() => attempted(turn, m.id, false)))()).map((m) => m.id);
}
/** Bazaar events count only when they're tried in the language being learned. */
export const solved = (event: string, said: string, turn: Turn) => spoke(said, turn) && attempted(turn, event, false) && attempted(turn, 'in_language', turn.mission_progress.used_learning_language);
