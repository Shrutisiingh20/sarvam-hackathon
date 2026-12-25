import { z } from 'zod';
import { TALK_IDS } from '@/data/cast';
import { LANG_CODES } from '@/data/languages';
import { guarded } from '@/lib/sarvam/guard';
import { speak } from '@/lib/sarvam/tts';
const Body = z.object({ text: z.string().trim().min(1).max(600), language: z.enum(LANG_CODES), shop: z.enum(TALK_IDS), slow: z.boolean().default(false) });
export const POST = guarded(async (r) => { const b = Body.parse(await r.json()); return { audio: await speak(b.text, b.language, b.shop, b.slow) }; });
