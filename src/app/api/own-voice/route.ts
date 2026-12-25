import { z } from 'zod';
import { LANG_CODES } from '@/data/languages';
import { inOwnVoice } from '@/lib/sarvam/clone';
import { guarded } from '@/lib/sarvam/guard';
const Body = z.object({ text: z.string().trim().min(1).max(300), language: z.enum(LANG_CODES), clip: z.instanceof(Blob) });
export const POST = guarded(async (r) => { const b = Body.parse(Object.fromEntries(await r.formData())); return { audio: await inOwnVoice(b.clip, b.text, b.language) }; });
