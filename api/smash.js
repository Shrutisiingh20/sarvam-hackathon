import { guarded, text } from './_guard.js';
import { rupees, say, weekFrom } from './_clink.js';

// His last words, once he's in pieces.
export const POST = guarded(0.5, async (request) => {
  const body = await request.json();
  const { eaten, limit } = weekFrom(body.week);
  const kinds = Object.entries(eaten).sort((a, b) => b[1].total - a[1].total);
  const priciest = { what: text(body.priciest?.what, 40), rupees: rupees(body.priciest?.amount) };
  const facts = {
    what_happened: 'They smashed you open to see their week. You are in pieces on the floor, and only your face is whole. The coins are in stacks in front of you.',
    biggest_kind: kinds[0] && { kind: kinds[0][0], ...kinds[0][1] },
    priciest_meal: priciest.what && priciest.rupees ? priciest : undefined,
    total: Math.round(kinds.reduce((sum, [, k]) => sum + k.total, 0) * 100) / 100,
    went_over_limit: limit ? kinds.reduce((sum, [, k]) => sum + k.total, 0) > limit : 'no limit set',
  };
  return say(facts, 'I smashed you! Where did my money go?', 'Ow. So that’s where it all went.');
});
