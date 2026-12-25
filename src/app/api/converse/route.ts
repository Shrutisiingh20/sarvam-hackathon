import { Ask } from '@/lib/game/interactions';
import { guarded } from '@/lib/sarvam/guard';
import { converse } from '@/lib/sarvam/llm';
export const maxDuration = 60;
export const POST = guarded(async (r) => converse(Ask.parse(await r.json())));
