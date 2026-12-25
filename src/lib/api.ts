export class CallError extends Error { constructor(message: string, public code: string) { super(message); } }
export async function post<T>(path: string, body: object | Blob | FormData): Promise<T> {
  const raw = body instanceof Blob; let r: Response;
  try { r = await fetch('/api/' + path, { method: 'POST', headers: body instanceof FormData ? {} : { 'Content-Type': raw ? body.type : 'application/json' }, body: raw || body instanceof FormData ? body : JSON.stringify(body), signal: AbortSignal.timeout(58000) }); }
  catch { throw new CallError('No connection. Check your internet and try again.', 'offline'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new CallError(j.error ?? 'Something went wrong. Try again.', j.code ?? 'failed'); return j as T;
}
