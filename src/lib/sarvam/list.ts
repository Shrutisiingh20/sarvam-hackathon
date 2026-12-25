import { ApiError, sarvam } from './client';
const SCHEMA = { type: 'object', properties: { items: { type: 'array', description: 'Every line of the shopping list, in order', items: { type: 'object', properties: { name: { type: 'string', description: 'The thing to buy, in plain English' }, quantity: { type: 'string', description: 'The amount written next to it, or empty' } } } } } };
type Items = { items?: { name?: string | null; quantity?: string | null }[] };
/** Document AI: reads a photo of a shopping list, printed or handwritten. It works as a job, so this waits for it to finish. */
export async function readList(photo: ArrayBuffer) {
  const f = new FormData(); f.append('file', new Blob([photo], { type: 'image/jpeg' }), 'list.jpg'); f.append('schema', JSON.stringify(SCHEMA)); f.append('language', 'en-IN'); f.append('output_format', 'json'); f.append('auto_orient', 'true'); f.append('instructions', 'A photo of a shopping list. Only return what is written on it. If it is not a list of things to buy, return no items.');
  const { job_id } = await sarvam<{ job_id: string }>('/doc-ai/v1/job/extract', f);
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 1200));
    const { status } = await sarvam<{ status: string }>(`/doc-ai/v1/job/${job_id}/status`); if (status === 'failed' || status === 'rejected') break;
    if (status !== 'completed' && status !== 'partially_completed') continue;
    const { result } = await sarvam<{ result: Items | null }>(`/doc-ai/v1/job/${job_id}/results`), lines = (result?.items ?? []).filter((x) => x.name?.trim()).slice(0, 12).map((x) => [x.name, x.quantity].filter(Boolean).join(' ').slice(0, 60));
    if (lines.length) return lines.join(', ').slice(0, 400); break;
  }
  throw new ApiError(422, 'Couldn’t find a shopping list in that photo. Try a closer one.', 'no_list');
}
