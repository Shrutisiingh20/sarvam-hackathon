import { ApiError } from './_sarvam.js';

// Keeps one visitor, or one bad day, from using up all the credits.
// Counts live in this server's memory, so they reset on restart and aren't shared between copies.
const DAILY_CREDITS = Number(process.env.DAILY_CREDITS || 150);
const VISITOR_CREDITS = Number(process.env.VISITOR_CREDITS || 40);
let day = '';
let total = 0;
let visitors = new Map();

function spend(request, credits) {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; total = 0; visitors = new Map(); }
  const who = (request.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  const used = visitors.get(who) || 0;
  if (total + credits > DAILY_CREDITS) throw new ApiError(429, 'That’s all for today. Come back tomorrow.');
  if (used + credits > VISITOR_CREDITS) throw new ApiError(429, 'You’ve used today’s turns. Come back tomorrow.');
  total += credits;
  visitors.set(who, used + credits);
}

// Wraps a handler: same site only, size limit, credit limit, tidy errors.
export const guarded = (credits, handler) => async (request) => {
  try {
    const origin = request.headers.get('origin');
    if (origin && new URL(origin).host !== request.headers.get('host')) throw new ApiError(403, 'Not allowed.');
    if (Number(request.headers.get('content-length')) > 4_000_000) throw new ApiError(413, 'That file is too big.');
    spend(request, credits);
    return Response.json(await handler(request));
  } catch (error) {
    if (!(error instanceof ApiError)) console.error(error);
    const known = error instanceof ApiError;
    return Response.json({ error: known ? error.message : 'Something went wrong. Try again.' }, { status: known ? error.status : 500 });
  }
};

export const text = (value, max) => String(value ?? '').trim().slice(0, max);

export function imageFrom(value) {
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(value || '');
  if (!match) throw new ApiError(400, 'That photo won’t open. Try another.');
  return { url: value, blob: new Blob([Buffer.from(match[2], 'base64')], { type: `image/${match[1]}` }) };
}
