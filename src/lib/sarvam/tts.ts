import type { Lang } from '@/data/languages';
import { CAST, type TalkId } from '@/data/cast';
import { sarvam } from './client';
// Bulbul v4 Flash voices are made for one language each and sound like everyday speech, so each person has one where it exists.
// Bulbul v3 covers the other languages: one v3 voice speaks them all, so a person still sounds like themselves.
export async function speak(text: string, lang: Lang, shop: TalkId, slow: boolean) {
  const v = CAST[shop], persona = v.voices?.[lang];
  const r = await sarvam<{ audios: string[] }>('/text-to-speech', { text, language_code: lang, model: persona ? 'bulbul:v4-flash' : 'bulbul:v3', speaker: persona ?? v.voice, pace: slow ? 0.72 : v.pace ?? 1, output_audio_codec: 'mp3', speech_sample_rate: 24000, enable_preprocessing: true });
  return r.audios[0];
}
