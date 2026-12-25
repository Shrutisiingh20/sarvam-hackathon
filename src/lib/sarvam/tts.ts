import type { Lang } from '@/data/languages';
import { CAST, type TalkId } from '@/data/cast';
import { sarvam } from './client';
// Bulbul v3 lets one voice speak every language, so each person always sounds like themselves.
export async function speak(text: string, lang: Lang, shop: TalkId, slow: boolean) {
  const v = CAST[shop], r = await sarvam<{ audios: string[] }>('/text-to-speech', { text, language_code: lang, model: 'bulbul:v3', speaker: v.voice, pace: slow ? 0.72 : v.pace ?? 1, output_audio_codec: 'mp3', speech_sample_rate: 24000, enable_preprocessing: true });
  return r.audios[0];
}
