import { z } from 'zod';
import { whereTo } from '@/lib/sarvam/auto';
import { guarded } from '@/lib/sarvam/guard';
const Body = z.object({ chat: z.array(z.object({ who: z.enum(['you', 'driver']), text: z.string().max(400) })).min(1).max(40) });
export const POST = guarded(async (r) => ({ stop: await whereTo(Body.parse(await r.json()).chat) }));
