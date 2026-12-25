import type { Lang } from './languages';
import type { Turn } from '@/lib/game/interactions';
/** Scripted chai order for when no Sarvam key is available. Always shown as "Demo mode". */
type Step = { say: string; roman: string; en: string; hi: string; phrase: string; phraseRoman: string; words: [string, string, string][] };
const SCRIPT: Partial<Record<Lang, Step[]>> = {
  'hi-IN': [
    { say: 'ज़रूर! चीनी कितनी डालूँ?', roman: 'Zaroor! Cheeni kitni daaloon?', en: 'Sure! How much sugar?', hi: 'ज़रूर! चीनी कितनी डालूँ?', phrase: 'मुझे एक चाय चाहिए।', phraseRoman: 'Mujhe ek chai chahiye.', words: [['चीनी', 'cheeni', 'sugar'], ['कितनी', 'kitni', 'how much']] },
    { say: 'ठीक है! यह लीजिए, दस रुपये।', roman: 'Theek hai! Yeh leejiye, das rupaye.', en: 'All right! Here you go, ten rupees.', hi: 'ठीक है! यह लीजिए, दस रुपये।', phrase: 'चीनी कम डालिए।', phraseRoman: 'Cheeni kam daaliye.', words: [['कम', 'kam', 'less'], ['दस', 'das', 'ten']] },
  ],
  'kn-IN': [
    { say: 'ಖಂಡಿತ! ಸಕ್ಕರೆ ಎಷ್ಟು ಹಾಕಲಿ?', roman: 'Khandita! Sakkare eshtu haakali?', en: 'Sure! How much sugar?', hi: 'ज़रूर! चीनी कितनी डालूँ?', phrase: 'ನನಗೆ ಒಂದು ಚಹಾ ಬೇಕು.', phraseRoman: 'Nanage ondu chaha beku.', words: [['ಸಕ್ಕರೆ', 'sakkare', 'sugar'], ['ಎಷ್ಟು', 'eshtu', 'how much']] },
    { say: 'ಸರಿ! ತಗೊಳ್ಳಿ, ಹತ್ತು ರೂಪಾಯಿ.', roman: 'Sari! Tagolli, hattu roopaayi.', en: 'All right! Here you go, ten rupees.', hi: 'ठीक है! यह लीजिए, दस रुपये।', phrase: 'ಸಕ್ಕರೆ ಕಡಿಮೆ ಹಾಕಿ.', phraseRoman: 'Sakkare kadime haaki.', words: [['ಕಡಿಮೆ', 'kadime', 'less'], ['ಹತ್ತು', 'hattu', 'ten']] },
  ],
};
const TEA = /chai|chaha|\btea\b|चाय|ಚಹಾ|ಚಾಯ್|ಟೀ/i;
// Raju won't pour until the order is tried in the language being learned.
const TRY: Partial<Record<Lang, { own: RegExp; step: Step }>> = {
  'hi-IN': { own: /[\u0900-\u097F]|\b(mujhe|chahiye|ek|dijiye|dena|do)\b/i, step: { ...SCRIPT['hi-IN']![0], say: 'हिन्दी में बोलिए, फिर चाय पक्की!', roman: 'Hindi mein boliye, phir chai pakki!', en: 'Say it in Hindi, then the chai is yours!', hi: 'हिन्दी में बोलिए, फिर चाय पक्की!', words: [['बोलिए', 'boliye', 'say']] } },
  'kn-IN': { own: /[\u0C80-\u0CFF]|\b(nanage|ondu|beku|kodi|chaha)\b/i, step: { ...SCRIPT['kn-IN']![0], say: 'ಕನ್ನಡದಲ್ಲಿ ಹೇಳಿ, ಚಹಾ ಕೊಡ್ತೀನಿ!', roman: 'Kannadadalli heli, chaha kodtini!', en: 'Say it in Kannada and I’ll give you chai!', hi: 'कन्नड़ में बोलिए, फिर चाय दूँगा!', words: [['ಹೇಳಿ', 'heli', 'say']] } },
};
export const demoReady = (l: Lang) => !!SCRIPT[l];
export const demoOrdered = (l: Lang, keeperSaid: string[]) => keeperSaid.includes(SCRIPT[l]?.[0].say ?? '');
export function demoTurn(said: string, learning: Lang, comfortable: Lang, ordered: boolean): Turn | null {
  const steps = SCRIPT[learning]; if (!steps) return null;
  const tea = said.match(TEA), own = TRY[learning]!.own.test(said); if (!ordered && !tea) return null; const s = ordered ? steps[1] : own ? steps[0] : TRY[learning]!.step;
  return { spoken_response: s.say, romanised: s.roman, translation: comfortable === 'hi-IN' ? s.hi : s.en, pronunciation_help: { phrase: s.phrase, romanised: s.phraseRoman }, correction: '', conversation_status: ordered ? 'finished' : 'ongoing',
    mission_progress: { intents: tea && !ordered ? ['order'] : ['customise'], item: 'plain_chai', colour: '', quote: tea?.[0] ?? '', used_learning_language: own, agreed_price: null, judged: {} }, vocabulary: s.words.map(([word, romanised, meaning]) => ({ word, romanised, meaning })) };
}
