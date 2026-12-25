import { ApiError, listen } from './_sarvam.js';
import { guarded } from './_guard.js';

const TYPES = { 'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'audio/wav': 'wav' };

// Saaras: speech in any supported language to English text.
export const POST = guarded(0.3, async (request) => {
  const type = (request.headers.get('content-type') || '').split(';')[0];
  if (!TYPES[type]) throw new ApiError(400, 'That recording won’t play. Type instead.');
  const audio = new Blob([await request.arrayBuffer()], { type });
  const heard = await listen(audio, `voice.${TYPES[type]}`);
  if (!heard) throw new ApiError(422, 'Didn’t catch that. Try again.');
  return { text: heard };
});
