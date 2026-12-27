import { autoReady, hailAuto } from '@/lib/sarvam/auto';
import { guarded } from '@/lib/sarvam/guard';
// Sarvam's voice SDK asks here for a call address. Which agent to use is decided by the server, whatever the path says.
export const GET = guarded(async (r) => (new URL(r.url).pathname.endsWith('/ready') ? { ready: autoReady() } : hailAuto((r.headers.get('x-forwarded-for') || 'local').split(',')[0].trim())));
