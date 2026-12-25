import { guarded } from '@/lib/sarvam/guard';
import { preview } from '@/lib/sarvam/speech';
export const POST = guarded(async (r) => preview(await r.arrayBuffer(), r.headers.get('content-type') ?? ''));
