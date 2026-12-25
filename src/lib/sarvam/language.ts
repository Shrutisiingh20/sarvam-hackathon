import type { Lang } from '@/data/languages';
import { sarvam } from './client';
/** Mayura: explains any phrase in the player's comfortable language. */
export async function translate(text: string, from: Lang, to: Lang) {
  if (from === to) return text;
  return (await sarvam<{ translated_text: string }>('/translate', { input: text, source_language_code: from, target_language_code: to, model: 'mayura:v1', mode: 'modern-colloquial' })).translated_text;
}
