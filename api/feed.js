import { ApiError, chatJson, decide } from './_sarvam.js';
import { guarded, text } from './_guard.js';
import { CATEGORIES, say, voice } from './_clink.js';

const rupees = (value) => {
  const amount = Math.round(Number(value) * 100) / 100;
  return amount > 0 && amount < 10_000_000 ? amount : null;
};
const sum = (list) => Math.round(list.reduce((total, n) => total + n, 0) * 100) / 100;

// This week so far, as kept in the person's browser.
function weekFrom(value) {
  const eaten = {};
  for (const id of Object.keys(CATEGORIES)) {
    const total = rupees(value?.eaten?.[id]?.total);
    if (total) eaten[id] = { times: Math.min(999, Math.round(Number(value.eaten[id].times)) || 1), total };
  }
  return { eaten, limit: rupees(value?.limit) };
}

// Prism decides what kind of message it is while 105B pulls out the amounts.
async function understand(said) {
  const [{ intent }, parsed] = await Promise.all([
    decide(said, {
      intent: {
        type: 'choice', instructions: 'This was said to a piggy bank that tracks spending. What is it?',
        criteria: {
          spend: 'They are reporting money they spent, or something they bought, ordered or paid for, even without a price',
          question: 'They are asking about their past spending, their total or their limit',
          chat: 'Anything else, such as a greeting or a joke',
        },
      },
    }),
    chatJson('sarvam-105b-conversations', [
      { role: 'system', content: 'List what the person says they spent money on. Reply with JSON only: {"meals":[{"what":string,"amount":number or null}]}. "what" is a short name of 1 to 4 words. "amount" is in rupees, and null if they did not say it. Never guess an amount. If one amount covers several things, make it one entry. Include things they bought without a price: "I got a bag" gives {"meals":[{"what":"bag","amount":null}]}. If they bought nothing, or only asked a question, give {"meals":[]}.' },
      { role: 'user', content: said },
    ], { temperature: 0, max_tokens: 300 }),
  ]);
  const meals = (Array.isArray(parsed.meals) ? parsed.meals : []).slice(0, 8)
    .map((m) => ({ what: text(m.what, 40).replace(/^./, (c) => c.toUpperCase()), amount: rupees(m.amount) })).filter((m) => m.what);
  return { intent: intent.choice, meals };
}

async function sorted(meals, details) {
  const answers = await decide(JSON.stringify(meals.map((m, i) => ({ id: i, bought: m.what, details }))),
    Object.fromEntries(meals.flatMap((m, i) => [
      [`category${i}`, { type: 'choice', instructions: `Which kind of spending is entry ${i}, "${m.what}"? In India, "auto" means an auto-rickshaw ride.`, criteria: CATEGORIES }],
      [`treat${i}`, { type: 'noul', instructions: `Is entry ${i}, "${m.what}", a treat rather than a need?` }],
    ])));
  return meals.map((m, i) => ({
    ...m, category: CATEGORIES[answers[`category${i}`].choice] ? answers[`category${i}`].choice : 'other', treat: answers[`treat${i}`].noul > 0.5,
  }));
}

export const POST = guarded(0.6, async (request) => {
  const body = await request.json();
  const week = weekFrom(body.week);
  const before = sum(Object.values(week.eaten).map((c) => c.total));
  let said = text(body.text, 400);
  let meals;

  if (body.bill) {
    const amount = rupees(body.bill.amount);
    if (!amount) throw new ApiError(400, 'That bill has no total. Tell him the amount instead.');
    said = 'Here is a bill.';
    meals = [{ what: text(body.bill.what, 40) || 'A bill', amount }];
  } else {
    if (!said) throw new ApiError(400, 'Tell him what you spent first.');
    const heard = await understand(said);
    if (heard.intent === 'question' || !heard.meals.length) {
      const facts = { spent_this_week: before, weekly_limit: week.limit ?? 'not set', by_kind: week.eaten };
      return { kind: 'chat', ...(await say(facts, said, before ? `I’ve eaten ₹${before} this week.` : 'My belly is empty. Feed me something.')) };
    }
    meals = heard.meals;
    if (meals.some((m) => !m.amount)) {
      const line = `How much did you pay for the ${meals.find((m) => !m.amount).what.toLowerCase()}?`;
      return { kind: 'ask', line, audio: await voice(line) };
    }
  }

  meals = await sorted(meals, text(body.bill?.bought, 300) || said);
  const after = sum([before, ...meals.map((m) => m.amount)]);
  const facts = {
    just_ate: meals.map((m) => {
      const same = meals.filter((other) => other.category === m.category);
      const past = week.eaten[m.category] ?? { times: 0, total: 0 };
      return {
        what: m.what, rupees: m.amount, treat: m.treat, kind: m.category,
        this_kind_all_week_including_now: { times: past.times + same.length, rupees: sum([past.total, ...same.map((s) => s.amount)]) },
      };
    }),
    rupees_just_now: sum(meals.map((m) => m.amount)),
    on_the_bill: text(body.bill?.bought, 300) || undefined,
    eaten_this_week: after,
    weekly_limit: week.limit ?? 'not set',
    belly: !week.limit ? 'fine' : after > week.limit ? 'cracking, they went over their limit' : after > week.limit * 0.75 ? 'very full, close to the limit' : 'fine',
  };
  return { kind: 'meal', meals, ...(await say(facts, said, `Mmm. ${meals[0].what}. ₹${sum(meals.map((m) => m.amount))}, swallowed whole.`)) };
});
