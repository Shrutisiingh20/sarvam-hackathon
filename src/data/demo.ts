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
export const demoReady = (l: Lang) => !!SCRIPT[l];
export function demoTurn(said: string, learning: Lang, comfortable: Lang, turnsSoFar: number): Turn | null {
  const steps = SCRIPT[learning]; if (!steps) return null;
  const tea = said.match(TEA), s = steps[turnsSoFar ? 1 : 0]; if (!turnsSoFar && !tea) return null;
  return { spoken_response: s.say, romanised: s.roman, translation: comfortable === 'hi-IN' ? s.hi : s.en, pronunciation_help: { phrase: s.phrase, romanised: s.phraseRoman }, correction: '', conversation_status: turnsSoFar ? 'finished' : 'ongoing',
    mission_progress: { intents: tea && !turnsSoFar ? ['order'] : ['customise'], item: 'plain_chai', colour: '', quote: tea?.[0] ?? '', used_learning_language: false, agreed_price: null, judged: {} }, vocabulary: s.words.map(([word, romanised, meaning]) => ({ word, romanised, meaning })) };
}
