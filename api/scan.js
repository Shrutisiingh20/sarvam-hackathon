import { ApiError, readLabel, startLabel } from './_sarvam.js';
import { guarded, imageFrom } from './_guard.js';
import { secretsOf } from './_secrets.js';

// Document AI works as a job: POST starts it, GET checks on it.
export const POST = guarded(1.2, async (request) => {
  const { image } = await request.json();
  return { job: await startLabel(imageFrom(image).blob) };
});

export const GET = guarded(0, async (request) => {
  const job = new URL(request.url).searchParams.get('job') || '';
  if (!/^[\w-]{8,80}$/.test(job)) throw new ApiError(400, 'That scan has gone. Take the photo again.');
  const result = await readLabel(job);
  if (result.status === 'reading') return { status: 'reading' };
  if (result.status === 'failed' || secretsOf(result.label).length < 2) {
    throw new ApiError(422, 'Couldn’t read that label. Try a flat, close-up photo of the ingredients.');
  }
  return result;
});
