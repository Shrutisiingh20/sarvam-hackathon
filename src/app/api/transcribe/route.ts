import { guarded } from '@/lib/sarvam/guard';
import { transcribe } from '@/lib/sarvam/speech';
export const POST = guarded(async (r) => transcribe(await r.arrayBuffer(), r.headers.get('content-type') ?? ''));
