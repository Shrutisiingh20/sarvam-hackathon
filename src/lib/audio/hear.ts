import type { TalkId } from '@/data/cast';
import type { Lang } from '@/data/languages';
import { post } from '@/lib/api';
import { playVoice, stopVoice } from './sounds';

const kept = new Map<string, string>();
/** Bulbul's voice for a line. Anything already heard is replayed without asking again. */
export async function voiceFor(text: string, language: Lang, who: TalkId, slow = false) {
  const key = [language, who, slow, text].join('|'); let a = kept.get(key);
  if (!a) { a = (await post<{ audio: string }>('speak', { text, language, shop: who, slow })).audio; if (kept.size > 80) kept.delete(kept.keys().next().value!); kept.set(key, a); } return a;
}
/** The browser's own voice, for when Sarvam can't be reached. False if it has none for this language. */
export function browserSay(text: string, language: Lang, slow = false) {
  if (typeof speechSynthesis === 'undefined') return Promise.resolve(false);
  const tag = language.replace('od', 'or').slice(0, 2), v = speechSynthesis.getVoices().find((x) => x.lang.slice(0, 2) === tag); if (!v) return Promise.resolve(false);
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = slow ? 0.6 : 0.95;
  return new Promise<boolean>((done) => { u.onend = () => done(true); u.onerror = () => done(false); speechSynthesis.speak(u); });
}
/** For a single word or phrase outside a conversation. False if there was no sound. */
export async function hear(text: string, language: Lang, who: TalkId = 'chai', slow = false) {
  stopVoice(); try { await playVoice(await voiceFor(text, language, who, slow)); return true; } catch { return browserSay(text, language, slow); }
}
