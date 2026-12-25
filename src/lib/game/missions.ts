import type { ShopId } from '@/store/gameStore';
export type Mission = { id: string; title: string; description: string; hint: string; difficulty: 'Easy' | 'Medium' | 'Hard'; shop: ShopId; xp: number; coins: number; badge: string; stamp: string };
export const MISSIONS: Mission[] = [
  { id: 'order_chai', title: 'Order a chai', description: 'Ask Raju for a chai in the language you’re learning.', hint: 'Say you want one tea.', difficulty: 'Easy', shop: 'chai', xp: 40, coins: 10, badge: 'First chai', stamp: 'चाय' },
  { id: 'tomato_price', title: 'Ask the price of tomatoes', description: 'Find out what Lakshmi charges for a kilo.', hint: 'Ask how much the tomatoes are.', difficulty: 'Easy', shop: 'sabzi', xp: 50, coins: 15, badge: 'Price finder', stamp: 'भाव' },
  { id: 'bargain', title: 'Bargain with Lakshmi', description: 'Buy vegetables for less than the marked price.', hint: 'Say it’s too costly and offer less.', difficulty: 'Hard', shop: 'sabzi', xp: 90, coins: 30, badge: 'Master bargainer', stamp: 'मोल' },
  { id: 'red_saree', title: 'Ask for a red saree', description: 'Ask Imran to show you a saree in red.', hint: 'Say the colour and what you want to see.', difficulty: 'Medium', shop: 'kapde', xp: 60, coins: 20, badge: 'Silk eye', stamp: 'साड़ी' },
];
export const ROOFTOP_AT = 3; // missions needed to open the rooftop
