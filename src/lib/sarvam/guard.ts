import 'server-only';
import { z } from 'zod';
import { ApiError } from './client';
// A brake on spending. Counts live in this server's memory, so they reset on restart and aren't shared between copies.
const HOURLY = Number(process.env.VISITOR_CALLS_PER_HOUR || 240), DAILY = Number(process.env.TOTAL_CALLS_PER_DAY || 6000);
let day = '', total = 0; const seen = new Map<string, { hour: number; n: number }>();
export const guarded = (handler: (r: Request) => Promise<unknown>) => async (r: Request) => {
  try {
    const origin = r.headers.get('origin'); if (origin && new URL(origin).host !== r.headers.get('host')) throw new ApiError(403, 'Not allowed.');
    if (Number(r.headers.get('content-length')) > 3_000_000) throw new ApiError(413, 'That recording is too long.');
    const now = new Date(), today = now.toISOString().slice(0, 10), hour = Math.floor(now.getTime() / 36e5); if (day !== today) { day = today; total = 0; seen.clear(); }
    const who = (r.headers.get('x-forwarded-for') || 'local').split(',')[0].trim(), s = seen.get(who), n = s?.hour === hour ? s.n + 1 : 1; seen.set(who, { hour, n });
    if (n > HOURLY || ++total > DAILY) throw new ApiError(429, 'You’ve talked a lot today. Come back in a while.', 'busy');
    return Response.json(await handler(r));
  } catch (e) {
    if (e instanceof ApiError) return Response.json({ error: e.message, code: e.code }, { status: e.status });
    if (e instanceof z.ZodError || e instanceof SyntaxError) return Response.json({ error: 'That request wasn’t right.', code: 'bad' }, { status: 400 });
    console.error(e); return Response.json({ error: 'Something went wrong. Try again.', code: 'failed' }, { status: 500 });
  }
};
