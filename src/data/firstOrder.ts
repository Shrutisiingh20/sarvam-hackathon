import type { Lang } from './languages';
/** "One tea, please" in each language, shown to someone ordering their first chai. [line, romanised] */
export const FIRST_ORDER: Record<Lang, [string, string]> = {
  'hi-IN': ['मुझे एक चाय चाहिए।', 'Mujhe ek chai chahiye.'], 'kn-IN': ['ನನಗೆ ಒಂದು ಚಹಾ ಬೇಕು.', 'Nanage ondu chaha beku.'], 'ta-IN': ['ஒரு டீ கொடுங்க.', 'Oru tea kodunga.'], 'te-IN': ['ఒక టీ ఇవ్వండి.', 'Oka tea ivvandi.'],
  'bn-IN': ['এক কাপ চা দিন।', 'Ek kaap cha din.'], 'mr-IN': ['मला एक चहा द्या.', 'Mala ek chaha dya.'], 'ml-IN': ['ഒരു ചായ തരൂ.', 'Oru chaaya tharoo.'], 'gu-IN': ['મને એક ચા આપો.', 'Mane ek cha aapo.'],
  'pa-IN': ['ਮੈਨੂੰ ਇੱਕ ਚਾਹ ਦਿਓ ਜੀ।', 'Mainu ikk chah dio ji.'], 'od-IN': ['ମୋତେ ଗୋଟିଏ ଚା ଦିଅନ୍ତୁ।', 'Mote gotie cha diantu.'], 'en-IN': ['One tea, please.', ''],
};
