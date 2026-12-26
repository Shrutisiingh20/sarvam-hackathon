import type { Look } from '@/lib/world/human';
import { greeting } from './greetings';
import type { Lang } from './languages';

/** Munna and his auto, parked just inside the gate. He's a Sarvam Voice Agent, so talking to him is hands-free. */
export const DRIVER = { name: 'Munna', at: [3, 18.6] as const, stand: [1.9, 20.1] as const, ry: -Math.PI / 2, reach: 2, colour: ['#2f7d4f', '#fff3da'] as const };
export const DRIVER_LOOK: Look = { skin: '#9a6140', hair: '#231815', outfit: 'shirt', main: '#a58a5b', accent: '#7d673f', legs: '#5a4a36', moustache: true, belly: 0.03, scarf: '#c8402c' };

const WHERE: Record<Lang, string> = {
  'hi-IN': 'आज कहाँ जाएँगे?', 'kn-IN': 'ಇವತ್ತು ಎಲ್ಲಿಗೆ ಹೋಗ್ಬೇಕು?', 'ta-IN': 'இன்னைக்கு எங்க போகணும்?', 'te-IN': 'ఈ రోజు ఎక్కడికి వెళ్దాం?', 'bn-IN': 'আজকে কোথায় যাবেন?', 'mr-IN': 'आज कुठे जाऊया?', 'ml-IN': 'ഇന്ന് എവിടേക്കാണ് പോകേണ്ടത്?', 'gu-IN': 'આજે ક્યાં જઈશું?', 'pa-IN': 'ਅੱਜ ਕਿੱਥੇ ਜਾਣਾ ਹੈ?', 'od-IN': 'ଆଜି କେଉଁଠିକୁ ଯିବା?', 'en-IN': 'Where shall we go today?',
};
export const hail = (l: Lang) => `${greeting(l, 'chai')[0].split('!')[0]}! ${WHERE[l]}`;

/** Where he can drop you. The rooftop stalls are up the stairs, so he stops there. */
export const STOPS: Record<string, { is: string; at: [number, number]; heading: number; arrived: string }> = {
  chai: { is: 'Raju\'s chai (tea) cart', at: [-1.7, 3.6], heading: -Math.PI / 2, arrived: 'Raju’s chai cart is right here.' },
  mithai: { is: 'Gopal\'s sweet shop, for laddus and other sweets', at: [2.6, 5], heading: Math.PI / 2, arrived: 'Gopal’s sweet shop is right here.' },
  sabzi: { is: 'Lakshmi\'s vegetable stall', at: [2.2, -9.2], heading: Math.PI / 2, arrived: 'Lakshmi’s vegetables are right here.' },
  mitti: { is: 'Bhola\'s clay pot shop', at: [-2.6, -11.2], heading: -Math.PI / 2, arrived: 'Bhola’s pots are right here.' },
  masala: { is: 'Zubeida\'s spice shop', at: [10.4, -23.4], heading: Math.PI / 2, arrived: 'Zubeida’s spices are right here.' },
  kapde: { is: 'Imran\'s cloth and saree shop', at: [-2.2, -31.9], heading: Math.PI, arrived: 'Imran’s cloth shop is right here.' },
  roof: { is: 'the rooftop, the stairs, Pinky\'s kulfi (ice cream) or Salim\'s kites', at: [3.2, -17.7], heading: Math.PI / 2, arrived: 'Take the stairs to the rooftop.' },
  square: { is: 'the square, the cow, the big tree or the temple bell', at: [0, -24], heading: Math.PI, arrived: 'This is the square.' },
};
