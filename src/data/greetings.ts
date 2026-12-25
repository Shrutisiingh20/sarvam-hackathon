import type { TalkId } from './cast';
import type { Lang } from './languages';
/** Opening lines are fixed so a shop greets you at once. [line, romanised] */
type Opening = 'chai' | 'sabzi' | 'kapde';
const GREETINGS: Record<Lang, Record<Opening, [string, string]>> = {
  'hi-IN': { chai: ['नमस्ते! क्या लेंगे?', 'Namaste! Kya lenge?'], sabzi: ['आइए! क्या चाहिए?', 'Aaiye! Kya chahiye?'], kapde: ['नमस्ते! क्या दिखाऊँ?', 'Namaste! Kya dikhaoon?'] },
  'kn-IN': { chai: ['ನಮಸ್ಕಾರ! ಏನು ಬೇಕು?', 'Namaskara! Enu beku?'], sabzi: ['ಬನ್ನಿ! ಏನು ಬೇಕು?', 'Banni! Enu beku?'], kapde: ['ನಮಸ್ಕಾರ! ಏನು ತೋರಿಸಲಿ?', 'Namaskara! Enu torisali?'] },
  'ta-IN': { chai: ['வணக்கம்! என்ன வேண்டும்?', 'Vanakkam! Enna vendum?'], sabzi: ['வாங்க! என்ன வேண்டும்?', 'Vaanga! Enna vendum?'], kapde: ['வணக்கம்! என்ன காட்டட்டும்?', 'Vanakkam! Enna kaattattum?'] },
  'te-IN': { chai: ['నమస్కారం! ఏం కావాలి?', 'Namaskaram! Em kaavaali?'], sabzi: ['రండి! ఏం కావాలి?', 'Randi! Em kaavaali?'], kapde: ['నమస్కారం! ఏం చూపించమంటారు?', 'Namaskaram! Em choopinchamantaaru?'] },
  'bn-IN': { chai: ['নমস্কার! কী নেবেন?', 'Nomoshkar! Ki neben?'], sabzi: ['আসুন! কী লাগবে?', 'Ashun! Ki lagbe?'], kapde: ['নমস্কার! কী দেখাব?', 'Nomoshkar! Ki dekhabo?'] },
  'mr-IN': { chai: ['नमस्कार! काय घेणार?', 'Namaskar! Kaay ghenaar?'], sabzi: ['या! काय हवं?', 'Yaa! Kaay hava?'], kapde: ['नमस्कार! काय दाखवू?', 'Namaskar! Kaay daakhavu?'] },
  'ml-IN': { chai: ['നമസ്കാരം! എന്താ വേണ്ടത്?', 'Namaskaram! Enthaa vendathu?'], sabzi: ['വരൂ! എന്താ വേണ്ടത്?', 'Varoo! Enthaa vendathu?'], kapde: ['നമസ്കാരം! എന്താ കാണിക്കേണ്ടത്?', 'Namaskaram! Enthaa kaanikkendathu?'] },
  'gu-IN': { chai: ['નમસ્તે! શું લેશો?', 'Namaste! Shu lesho?'], sabzi: ['આવો! શું જોઈએ?', 'Aavo! Shu joiye?'], kapde: ['નમસ્તે! શું બતાવું?', 'Namaste! Shu bataavu?'] },
  'pa-IN': { chai: ['ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਕੀ ਲਓਗੇ?', 'Sat sri akaal! Ki laoge?'], sabzi: ['ਆਓ ਜੀ! ਕੀ ਚਾਹੀਦਾ ਹੈ?', 'Aao ji! Ki chaahida hai?'], kapde: ['ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਕੀ ਦਿਖਾਵਾਂ?', 'Sat sri akaal! Ki dikhaavaan?'] },
  'od-IN': { chai: ['ନମସ୍କାର! କଣ ନେବେ?', 'Namaskar! Kana nebe?'], sabzi: ['ଆସନ୍ତୁ! କଣ ଦରକାର?', 'Aasantu! Kana darakaar?'], kapde: ['ନମସ୍କାର! କଣ ଦେଖାଇବି?', 'Namaskar! Kana dekhaaibi?'] },
  'en-IN': { chai: ['Hello! What will you have?', ''], sabzi: ['Come, come! What do you need?', ''], kapde: ['Welcome! What may I show you?', ''] },
};
const LIKE: Partial<Record<TalkId, Opening>> = { chai: 'chai', mithai: 'chai', kulfi: 'chai', sabzi: 'sabzi', masala: 'sabzi', kapde: 'kapde', mitti: 'kapde', patang: 'kapde' };
const HELLO: Record<Lang, [string, string]> = { 'hi-IN': ['नमस्ते!', 'Namaste!'], 'kn-IN': ['ನಮಸ್ಕಾರ!', 'Namaskara!'], 'ta-IN': ['வணக்கம்!', 'Vanakkam!'], 'te-IN': ['నమస్కారం!', 'Namaskaram!'], 'bn-IN': ['নমস্কার!', 'Nomoshkar!'], 'mr-IN': ['नमस्कार!', 'Namaskar!'], 'ml-IN': ['നമസ്കാരം!', 'Namaskaram!'], 'gu-IN': ['નમસ્તે!', 'Namaste!'], 'pa-IN': ['ਸਤ ਸ੍ਰੀ ਅਕਾਲ!', 'Sat Sri Akal!'], 'od-IN': ['ନମସ୍କାର!', 'Namaskar!'], 'en-IN': ['Hello!', 'Hello!'] };
export const greeting = (l: Lang, who: TalkId) => { const o = LIKE[who]; return o ? GREETINGS[l][o] : HELLO[l]; };
