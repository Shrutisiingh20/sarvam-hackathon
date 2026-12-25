export const LANGUAGES = {
  'hi-IN': { name: 'Hindi', native: 'हिन्दी', thanks: 'धन्यवाद' }, 'kn-IN': { name: 'Kannada', native: 'ಕನ್ನಡ', thanks: 'ಧನ್ಯವಾದ' }, 'ta-IN': { name: 'Tamil', native: 'தமிழ்', thanks: 'நன்றி' }, 'te-IN': { name: 'Telugu', native: 'తెలుగు', thanks: 'ధన్యవాదాలు' },
  'bn-IN': { name: 'Bengali', native: 'বাংলা', thanks: 'ধন্যবাদ' }, 'mr-IN': { name: 'Marathi', native: 'मराठी', thanks: 'धन्यवाद' }, 'ml-IN': { name: 'Malayalam', native: 'മലയാളം', thanks: 'നന്ദി' }, 'gu-IN': { name: 'Gujarati', native: 'ગુજરાતી', thanks: 'આભાર' }, 'pa-IN': { name: 'Punjabi', native: 'ਪੰਜਾਬੀ', thanks: 'ਧੰਨਵਾਦ' }, 'od-IN': { name: 'Odia', native: 'ଓଡ଼ିଆ', thanks: 'ଧନ୍ୟବାଦ' },
  'en-IN': { name: 'English', native: 'English', thanks: 'Thank you' },
} as const;
export type Lang = keyof typeof LANGUAGES;
export const LANG_CODES = Object.keys(LANGUAGES) as [Lang, ...Lang[]];
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;
export type Level = (typeof LEVELS)[number];
