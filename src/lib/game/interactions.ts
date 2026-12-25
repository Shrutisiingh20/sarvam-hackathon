import { z } from 'zod';
import { LANG_CODES, LEVELS } from '@/data/languages';

export const INTENTS = ['greet', 'order', 'ask_price', 'bargain', 'accept_price', 'ask_to_see', 'ask_recommendation', 'customise', 'thank', 'other'] as const;
/** What a shopkeeper's turn must contain. Anything else is rejected before it reaches the game. */
export const Turn = z.object({
  // Judging comes first, so the reply is written after the visitor has been understood.
  mission_progress: z.object({
    quote: z.string().max(400).describe('The words from the visitor\'s LATEST message that show what they want, copied exactly. "" if they want nothing from the shop.'),
    intents: z.array(z.enum(INTENTS)).max(6).describe('What the visitor did in their latest message only.'),
    item: z.string().max(40).describe('Stock id they are talking about, or "".'),
    colour: z.string().max(30).describe('Colour they named, as one English word, or "".'),
    used_learning_language: z.boolean(),
    judged: z.record(z.string(), z.number()).describe('How likely Prism thinks each mission was attempted, 0 to 1.'),
    agreed_price: z.number().nullable().describe('Rupees per unit, only if a sale is agreed in this turn. Otherwise null.'),
  }),
  pronunciation_help: z.object({
    phrase: z.string().max(300).describe("The VISITOR's own latest message, said naturally in the learning language and its script. Never the shopkeeper's reply."),
    romanised: z.string().max(300).describe('That phrase in Latin letters.'),
  }),
  correction: z.string().max(500).describe('One short, kind sentence to the visitor, written in their comfortable language.'),
  spoken_response: z.string().min(1).max(600).describe("The shopkeeper's reply, in the learning language and its script."),
  romanised: z.string().max(700).describe('spoken_response in Latin letters only.'),
  translation: z.string().max(700).describe('spoken_response in the comfortable language and its script.'),
  conversation_status: z.enum(['ongoing', 'finished']),
  vocabulary: z.array(z.object({ word: z.string().max(60).describe('Learning language'), romanised: z.string().max(80).describe('Latin letters'), meaning: z.string().max(120).describe('Comfortable language') })).max(4),
});
export type Turn = z.infer<typeof Turn>;
export const Ask = z.object({
  shop: z.enum(['chai', 'sabzi', 'kapde']), text: z.string().trim().min(1).max(400), comfortable: z.enum(LANG_CODES), learning: z.enum(LANG_CODES), level: z.enum(LEVELS), mission: z.string().max(40).nullable(), list: z.boolean().default(false).describe('The text was read from a photo of a shopping list, not spoken.'),
  history: z.array(z.object({ who: z.enum(['user', 'keeper']), text: z.string().max(600) })).max(12),
});
export type Ask = z.infer<typeof Ask>;
