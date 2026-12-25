'use client';
import { useState } from 'react';
import { LANGUAGES, LANG_CODES, LEVELS, type Lang } from '@/data/languages';
import { tick, wake } from '@/lib/audio/sounds';
import { useProgress } from '@/store/gameStore';

const ABOUT = { Beginner: 'Short, simple lines', Intermediate: 'Everyday talk', Advanced: 'Like a local' };
export function Onboarding() {
  const p = useProgress(), [step, setStep] = useState(0), next = () => { wake(); tick(); setStep(step + 1); };
  const pick = (l: Lang, key: 'comfortable' | 'learning') => { p.save({ [key]: l }); if (key === 'comfortable' && p.learning === l) p.save({ learning: l === 'hi-IN' ? 'kn-IN' : 'hi-IN' }); next(); };
  const grid = (key: 'comfortable' | 'learning') => <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">{LANG_CODES.filter((l) => key === 'comfortable' || l !== p.comfortable).map((l) => <button key={l} onClick={() => pick(l, key)} className="rounded-2xl bg-white px-3 py-2 text-left sm:py-3 hover:bg-mustard"><span className="block text-xl font-semibold">{LANGUAGES[l].native}</span><span className="text-sm text-ink/75">{LANGUAGES[l].name}</span></button>)}</div>;
  const h = 'font-title text-3xl font-extrabold leading-tight';
  return (
    <div className="fixed inset-0 grid place-items-end overflow-auto bg-gradient-to-t from-[#3a1a0ecc] to-transparent p-4 sm:place-items-center sm:p-6">
      <div key={step} className="rise w-full max-w-xl rounded-3xl bg-cream p-6 shadow-2xl sm:p-8">
        {step === 0 && <><h2 className="font-title text-5xl font-extrabold leading-none text-rust sm:text-6xl">बोल बाज़ार</h2><p className="mt-3 text-2xl font-semibold">Welcome to Bol Bazaar</p><p className="mt-1 text-lg">Explore India. Discover languages. Find your voice.</p><button onClick={next} className="mt-6 rounded-full bg-rust px-7 py-3 text-lg font-semibold text-cream hover:bg-[#8d2817]">Start</button></>}
        {step === 1 && <><h2 className={h}>Which language are you comfortable in?</h2>{grid('comfortable')}</>}
        {step === 2 && <><h2 className={h}>Which one do you want to learn?</h2>{grid('learning')}</>}
        {step === 3 && <><h2 className={h}>How much {LANGUAGES[p.learning].name} do you know?</h2><div className="mt-5 grid gap-2">{LEVELS.map((l) => <button key={l} onClick={() => { p.save({ level: l }); next(); }} className="flex items-baseline justify-between rounded-2xl bg-white px-4 py-3.5 text-left hover:bg-mustard"><b className="text-lg font-semibold">{l}</b><span className="text-ink/75">{ABOUT[l]}</span></button>)}</div></>}
        {step === 4 && <><h2 className={h}>The bazaar is open</h2><p className="mt-2 text-lg pointer-coarse:hidden">Walk with <b>W A S D</b> or the arrow keys. Drag to look around. Press <b>E</b> at a shop to talk.</p><p className="mt-2 hidden text-lg pointer-coarse:block">Walk with the round pad. Drag anywhere else to look around. Tap <b>Talk</b> at a shop.</p><button onClick={() => { tick(); p.save({ onboarded: true }); }} className="mt-6 rounded-full bg-rust px-7 py-3 text-lg font-semibold text-cream hover:bg-[#8d2817]">Enter the bazaar</button></>}
        {step > 0 && <button onClick={() => setStep(step - 1)} className="mt-5 font-semibold text-rust">Back</button>}
      </div>
    </div>
  );
}
