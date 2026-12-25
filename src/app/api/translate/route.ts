import { z } from 'zod';
import { LANG_CODES } from '@/data/languages';
import { ApiError } from '@/lib/sarvam/client';
import { guarded } from '@/lib/sarvam/guard';
import { translate } from '@/lib/sarvam/language';
const Body = z.object({ text: z.string().trim().min(1).max(600), from: z.enum(LANG_CODES), to: z.enum(LANG_CODES) });
export const POST = guarded(async (r) => { if (process.env.TRANSLATE_OFF === '1') throw new ApiError(503, 'Translation is switched off.'); const b = Body.parse(await r.json()); return { text: await translate(b.text, b.from, b.to) }; });
