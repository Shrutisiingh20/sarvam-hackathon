// Every call to Sarvam goes through here, so the key never reaches the browser.
const BASE = 'https://api.sarvam.ai';

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export async function call(path, { json, form, timeout = 30000 } = {}) {
  const key = process.env.SARVAM_API_KEY;
  if (!key) throw new ApiError(500, 'The Sarvam key is missing on the server.');
  const headers = { 'api-subscription-key': key };
  if (json) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch(BASE + path, {
      method: json || form ? 'POST' : 'GET',
      headers,
      body: json ? JSON.stringify(json) : form,
      signal: AbortSignal.timeout(timeout),
    });
  } catch {
    throw new ApiError(504, 'Sarvam took too long. Try again.');
  }
  if (!response.ok) {
    console.error('Sarvam', path, response.status, (await response.text()).slice(0, 400));
    if (response.status === 402) throw new ApiError(503, 'We’re out of credits for now.');
    if (response.status === 429) throw new ApiError(429, 'Too busy right now. Try again in a minute.');
    throw new ApiError(502, 'Sarvam couldn’t do that. Try again.');
  }
  return response.json();
}

// Chat that must answer in JSON. Retries once if the reply doesn't parse.
export async function chatJson(model, messages, { temperature = 0.6, max_tokens = 400 } = {}) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const result = await call('/v2/chat/completions', { json: { model, messages, temperature, max_tokens } });
    const text = result.choices?.[0]?.message?.content ?? '';
    const start = text.indexOf('{'), end = text.lastIndexOf('}');
    try { return JSON.parse(text.slice(start, end + 1)); } catch { console.error('Not JSON:', text.slice(0, 200)); }
  }
  throw new ApiError(502, 'That answer got garbled. Try again.');
}

// Returns an MP3 as base64.
export async function speak(text, speaker, { pace = 1, temperature = 0.8 } = {}) {
  const result = await call('/text-to-speech', {
    json: {
      text: text.slice(0, 400), model: 'bulbul:v4-flash', speaker, language_code: 'en-IN',
      pace, temperature, output_audio_codec: 'mp3', enable_preprocessing: true,
    },
  });
  return result.audios[0];
}

export async function listen(blob, name) {
  const form = new FormData();
  form.append('file', blob, name);
  form.append('model', 'saaras:v4');
  form.append('mode', 'translate'); // any language in, English out
  const result = await call('/speech-to-text', { form });
  return result.transcript.trim();
}

const LABEL = {
  type: 'object',
  properties: {
    product_name: { type: 'string', description: 'Name of the food product, if printed' },
    ingredients: { type: 'string', description: 'The full ingredients list exactly as printed, in order' },
    serving_basis: { type: 'string', description: 'What the nutrition values are measured per, such as "100 g"' },
    energy_kcal: { type: 'number', description: 'Energy in kcal per 100 g or 100 ml' },
    sugar_g: { type: 'number', description: 'Total sugars in grams per 100 g or 100 ml' },
    saturated_fat_g: { type: 'number', description: 'Saturated fat in grams per 100 g or 100 ml' },
    sodium_mg: { type: 'number', description: 'Sodium in milligrams per 100 g or 100 ml' },
  },
};

export async function startLabel(blob) {
  const form = new FormData();
  form.append('file', blob, 'label.jpg');
  form.append('schema', JSON.stringify(LABEL));
  form.append('language', 'en-IN');
  form.append('output_format', 'json');
  form.append('auto_orient', 'true');
  form.append('instructions', 'This is a photo of a food packet. Only return values printed on it. Use the per 100 g or per 100 ml column. Leave a field empty if it is not printed.');
  return (await call('/doc-ai/v1/job/extract', { form })).job_id;
}

export async function readLabel(jobId) {
  const { status } = await call(`/doc-ai/v1/job/${jobId}/status`);
  if (status === 'failed' || status === 'rejected') return { status: 'failed' };
  if (status !== 'completed' && status !== 'partially_completed') return { status: 'reading' };
  const { result } = await call(`/doc-ai/v1/job/${jobId}/results`);
  return { status: 'done', label: result };
}
