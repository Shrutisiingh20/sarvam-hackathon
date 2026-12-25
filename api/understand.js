import { chatJson } from './_sarvam.js';
import { guarded, text } from './_guard.js';

const KNOWN = ['Gym', 'MMA', 'Cycling', 'Push-ups', 'Tennis'];
const name = (value) => KNOWN.find((k) => k.toLowerCase() === text(value, 20).toLowerCase()) || text(value, 12);

// Sarvam 105B: turns a spoken line into a filled-in form.
export const POST = guarded(0.1, async (request) => {
  const body = await request.json();
  const said = text(body.text, 400);
  const now = text(body.now, 40);
  if (body.kind === 'goal') {
    const result = await chatJson('sarvam-105b-conversations', [
      { role: 'system', content: `Turn the user's weekly fitness goal into JSON: {"goals":[{"activity":string,"times":number}]}. Use these names when they fit: ${KNOWN.join(', ')}. Otherwise use a name of 12 characters or fewer. "times" is days per week, 1 to 7. Only include what they said. Reply with JSON only.` },
      { role: 'user', content: said },
    ], { temperature: 0, max_tokens: 200 });
    const goals = (Array.isArray(result.goals) ? result.goals : []).slice(0, 6)
      .map((g) => ({ activity: name(g.activity), times: Math.min(7, Math.max(1, Math.round(Number(g.times)) || 1)) }))
      .filter((g) => g.activity);
    return { goals };
  }
  const result = await chatJson('sarvam-105b-conversations', [
    { role: 'system', content: `The user says which workout they did and maybe when. It is now ${now}. Reply with JSON only: {"activity":string or null,"when":"YYYY-MM-DDTHH:mm" or null}. Use these names when they fit: ${KNOWN.join(', ')}. Otherwise use a name of 12 characters or fewer. "when" is null unless they give a time or a day. Never invent a time. "Last night" with a time from 12 am to 4 am means the early hours of today's date, not yesterday's.` },
    { role: 'user', content: said },
  ], { temperature: 0, max_tokens: 100 });
  return {
    activity: result.activity ? name(result.activity) : null,
    when: /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(result.when) ? result.when : null,
  };
});
