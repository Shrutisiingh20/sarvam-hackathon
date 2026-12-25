import 'server-only';
// Every Sarvam call goes through here, so the key never reaches the browser.
export class ApiError extends Error { constructor(public status: number, message: string, public code = 'failed') { super(message); } }
export async function sarvam<T>(path: string, body?: object | FormData, timeout = 25000): Promise<T> {
  const key = process.env.SARVAM_API_KEY; if (!key) throw new ApiError(503, 'No Sarvam key is set, so this is demo mode.', 'no_key');
  const form = body instanceof FormData;
  for (let attempt = 0; ; attempt++) {
    let r: Response;
    try { r = await fetch('https://api.sarvam.ai' + path, { method: body ? 'POST' : 'GET', headers: { 'api-subscription-key': key, ...(form || !body ? {} : { 'Content-Type': 'application/json' }) }, body: form ? body : body && JSON.stringify(body), signal: AbortSignal.timeout(timeout) }); }
    catch { throw new ApiError(504, 'That took too long. Try again.', 'timeout'); }
    if (r.ok) return r.json() as Promise<T>;
    console.error('Sarvam', path, r.status, (await r.text()).slice(0, 300));
    if (attempt === 0 && [500, 502, 503].includes(r.status)) { await new Promise((f) => setTimeout(f, 500)); continue; }
    if (r.status === 402 || r.status === 403) throw new ApiError(503, 'Live voices are unavailable, so this is demo mode.', 'no_key');
    if (r.status === 429) throw new ApiError(429, 'The bazaar is busy. Try again in a minute.', 'busy');
    throw new ApiError(502, 'That didn’t go through. Try again.');
  }
}
