import { STOCK } from '@/data/stock';
import type { ShopId } from '@/store/gameStore';
import type { Turn } from './interactions';
import { MISSIONS } from './missions';

const squash = (s: string) => s.toLowerCase().replace(/[\s.,!?।'"“”‘’-]+/g, '');

/** Prism has the main say. A borderline "no" gives way to the coach, and with no answer from Prism the coach decides alone. */
export function attempted(turn: Turn, mission: string, coachAgrees: boolean) { const p = turn.mission_progress.judged[mission]; return p === undefined ? coachAgrees : p >= 0.5 || (coachAgrees && p >= 0.2); }

/** The AI reports what it heard. This decides whether it really earns a mission. */
export function completed(shop: ShopId, said: string, turn: Turn, haggled: boolean, done: string[]): string[] {
  const p = turn.mission_progress, has = (i: string) => (p.intents as string[]).includes(i);
  const quote = squash(p.quote); // the AI must point at the player's own words
  if (!quote || !squash(said).includes(quote)) return [];
  const item = STOCK[shop].find((i) => i.id === p.item), won: string[] = [];
  if (shop === 'chai' && attempted(turn, 'order_chai', has('order')) && item && attempted(turn, 'in_language', p.used_learning_language)) won.push('order_chai'); // Raju pours once you try it in the language you're learning
  if (shop === 'sabzi' && attempted(turn, 'tomato_price', has('ask_price')) && item?.id === 'tomato') won.push('tomato_price');
  if (shop === 'sabzi' && haggled && item && p.agreed_price !== null && p.agreed_price >= item.floor && p.agreed_price < item.price) won.push('bargain');
  if (shop === 'kapde' && attempted(turn, 'red_saree', has('ask_to_see') || has('order')) && item?.id.endsWith('saree') && /^red$/i.test(p.colour.trim())) won.push('red_saree');
  return won.filter((id) => !done.includes(id) && MISSIONS.some((m) => m.id === id));
}
