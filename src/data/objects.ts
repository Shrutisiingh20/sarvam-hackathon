import type { Lang } from './languages';
/** Things in the bazaar you can stop and look at. Words are "native|Latin letters". */
export type Thing = { id: string; floor: 0 | 1; at: [number, number]; reach: number; sound: 'horn' | 'bell' | 'clay' | 'moo' | 'soft' };
export const THINGS: Thing[] = [
  { id: 'scooter', floor: 0, at: [4.4, 9.6], reach: 1.7, sound: 'horn' }, { id: 'pot', floor: 0, at: [4.5, 1.1], reach: 1.7, sound: 'clay' }, { id: 'flower', floor: 0, at: [4.8, 12.6], reach: 1.6, sound: 'soft' },
  { id: 'bicycle', floor: 0, at: [6.5, -21.7], reach: 1.8, sound: 'bell' }, { id: 'tree', floor: 0, at: [9.5, -24], reach: 1.5, sound: 'soft' }, { id: 'carpet', floor: 0, at: [2.9, -30.6], reach: 2.2, sound: 'soft' },
  { id: 'cow', floor: 0, at: [-10.3, -30], reach: 2.1, sound: 'moo' }, { id: 'bell', floor: 0, at: [-7.6, -21], reach: 1.4, sound: 'bell' }, { id: 'kite', floor: 1, at: [8.2, -3.1], reach: 1.6, sound: 'soft' },
];
const ORDER = ['scooter', 'pot', 'flower', 'bicycle', 'tree', 'carpet', 'cow', 'bell', 'kite'];
const WORDS: Record<Lang, string> = {
  'hi-IN': 'स्कूटर|skootar,मटका|matka,फूल|phool,साइकिल|saaikil,पेड़|ped,कालीन|kaaleen,गाय|gaay,घंटी|ghanti,पतंग|patang',
  'kn-IN': 'ಸ್ಕೂಟರ್|skootar,ಮಡಕೆ|madake,ಹೂವು|hoovu,ಸೈಕಲ್|saikal,ಮರ|mara,ರತ್ನಗಂಬಳಿ|ratnagambali,ಹಸು|hasu,ಗಂಟೆ|gante,ಗಾಳಿಪಟ|gaalipata',
  'ta-IN': 'ஸ்கூட்டர்|skoottar,பானை|paanai,பூ|poo,சைக்கிள்|saikkil,மரம்|maram,கம்பளம்|kambalam,பசு|pasu,மணி|mani,பட்டம்|pattam',
  'te-IN': 'స్కూటర్|skootar,కుండ|kunda,పువ్వు|puvvu,సైకిల్|saikil,చెట్టు|chettu,తివాచీ|tivaachi,ఆవు|aavu,గంట|ganta,గాలిపటం|gaalipatam',
  'bn-IN': 'স্কুটার|skutaar,কলসি|kolshi,ফুল|phul,সাইকেল|saaikel,গাছ|gaachh,গালিচা|gaalicha,গরু|goru,ঘণ্টা|ghonta,ঘুড়ি|ghuri',
  'mr-IN': 'स्कूटर|skootar,मडके|madke,फूल|phool,सायकल|saaykal,झाड|jhaad,गालिचा|gaalicha,गाय|gaay,घंटा|ghanta,पतंग|patang',
  'ml-IN': 'സ്കൂട്ടർ|skoottar,കുടം|kudam,പൂവ്|poovu,സൈക്കിൾ|saikkil,മരം|maram,പരവതാനി|paravathaani,പശു|pashu,മണി|mani,പട്ടം|pattam',
  'gu-IN': 'સ્કૂટર|skootar,માટલું|maatlu,ફૂલ|phool,સાઇકલ|saaikal,ઝાડ|jhaad,ગાલીચો|gaalicho,ગાય|gaay,ઘંટ|ghant,પતંગ|patang',
  'pa-IN': 'ਸਕੂਟਰ|skootar,ਘੜਾ|ghara,ਫੁੱਲ|phull,ਸਾਈਕਲ|saaikal,ਰੁੱਖ|rukkh,ਗਲੀਚਾ|galeecha,ਗਾਂ|gaan,ਘੰਟੀ|ghanti,ਪਤੰਗ|patang',
  'od-IN': 'ସ୍କୁଟର|skutar,ମାଠିଆ|maathia,ଫୁଲ|phula,ସାଇକେଲ|saaikel,ଗଛ|gachha,ଗାଲିଚା|gaalicha,ଗାଈ|gaai,ଘଣ୍ଟି|ghanti,ଗୁଡ଼ି|gudi',
  'en-IN': 'scooter|,clay pot|,flower|,bicycle|,tree|,carpet|,cow|,bell|,kite|',
};
export const wordFor = (id: string, l: Lang) => { const [word, romanised] = WORDS[l].split(',')[ORDER.indexOf(id)].split('|'); return { word, romanised }; };
