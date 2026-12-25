import { ApiError } from '@/lib/sarvam/client';
import { guarded } from '@/lib/sarvam/guard';
import { readList } from '@/lib/sarvam/list';
export const maxDuration = 60;
export const POST = guarded(async (r) => { if (r.headers.get('content-type') !== 'image/jpeg') throw new ApiError(400, 'That file isn’t a photo.'); return { text: await readList(await r.arrayBuffer()) }; });
