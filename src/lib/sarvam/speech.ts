import { ApiError, sarvam } from './client';
const TYPES: Record<string, string> = { 'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'audio/wav': 'wav' };
/** Dictate: a quick look at what has been said so far, shown while someone is still speaking. */
export async function preview(audio: ArrayBuffer, contentType: string) {
  const type = contentType.split(';')[0], ext = TYPES[type]; if (!ext) throw new ApiError(400, 'That recording won’t play.');
  const f = new FormData(); f.append('file', new Blob([audio], { type }), `voice.${ext}`); f.append('mode', 'codemix');
  return { text: (await sarvam<{ text: string }>('/v2/dictate', f, 6000)).text.trim() };
}
/** Saaras: hears mixed-language speech and works out the language itself. */
export async function transcribe(audio: ArrayBuffer, contentType: string) {
  const type = contentType.split(';')[0], ext = TYPES[type]; if (!ext) throw new ApiError(400, 'That recording won’t play. Type instead.');
  const f = new FormData(); f.append('file', new Blob([audio], { type }), `voice.${ext}`); f.append('model', 'saaras:v4'); f.append('mode', 'codemix');
  const r = await sarvam<{ transcript: string; language_code: string | null }>('/speech-to-text', f);
  if (!r.transcript.trim()) throw new ApiError(422, 'Didn’t catch that. Try again.', 'silent');
  return { text: r.transcript.trim(), language: r.language_code };
}
