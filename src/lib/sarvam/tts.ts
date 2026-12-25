import type { Lang } from '@/data/languages';
import type { ShopId } from '@/store/gameStore';
import { sarvam } from './client';
// Bulbul v3 lets one voice speak every language, so each keeper always sounds like themselves.
const VOICE: Record<ShopId, { speaker: string; pace: number }> = { chai: { speaker: 'gokul', pace: 1 }, sabzi: { speaker: 'kavitha', pace: 1 }, kapde: { speaker: 'ratan', pace: 0.92 } };
export async function speak(text: string, lang: Lang, shop: ShopId, slow: boolean) {
  const v = VOICE[shop], r = await sarvam<{ audios: string[] }>('/text-to-speech', { text, language_code: lang, model: 'bulbul:v3', speaker: v.speaker, pace: slow ? 0.72 : v.pace, output_audio_codec: 'mp3', speech_sample_rate: 24000, enable_preprocessing: true });
  return r.audios[0];
}
