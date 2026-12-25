import { ApiError, readLabel, startBill } from './_sarvam.js';
import { guarded, imageFrom, text } from './_guard.js';

// Document AI works as a job: POST starts it, GET checks on it.
export const POST = guarded(1.2, async (request) => {
  const { image } = await request.json();
  return { job: await startBill(imageFrom(image).blob) };
});

export const GET = guarded(0, async (request) => {
  const job = new URL(request.url).searchParams.get('job') || '';
  if (!/^[\w-]{8,80}$/.test(job)) throw new ApiError(400, 'That bill has gone. Take the photo again.');
  const { status, label: bill } = await readLabel(job);
  if (status === 'reading') return { status };
  const total = Number(bill?.total);
  if (status === 'failed' || !(total > 0)) throw new ApiError(422, 'Couldn’t find the total. Tell him the amount instead.');
  return { status, bill: { what: text(bill.shop, 40) || 'A bill', amount: total, bought: text(bill.bought, 300) } };
});
