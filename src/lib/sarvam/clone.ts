import type { Lang } from '@/data/languages';
import { sarvam } from './client';
/** Instant voice cloning: says a line in the visitor's own voice. The clip goes with this one request and is never saved as a voice. */
export async function inOwnVoice(clip: Blob, text: string, lang: Lang) {
  const f = new FormData(); f.append('ref_audio', clip, 'voice.wav'); f.append('text', text); f.append('language_code', lang); f.append('output_audio_codec', 'mp3'); f.append('speech_sample_rate', '24000'); f.append('remove_background_noise', 'true');
  return (await sarvam<{ audio_b64: string }>('/voices/clone', f)).audio_b64;
}
