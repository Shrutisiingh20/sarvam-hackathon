'use client';
import { useState } from 'react';
import { LANGUAGES, LANG_CODES, LEVELS, type Lang } from '@/data/languages';
import { tick, wake } from '@/lib/audio/sounds';
import { useGame, useProgress } from '@/store/gameStore';
import { Cap, Keys } from './Keys';
import { Opening } from './Opening';

const ABOUT = { Beginner: 'Short, simple lines', Intermediate: 'Everyday talk', Advanced: 'Like a local' };
/** The opening screen. New players choose their languages here; everyone else walks straight in. */
export function Onboarding() {
  const p = useProgress(), [step, setStep] = useState(0), next = () => { wake(); tick(); setStep(step + 1); };
  const enter = () => { wake(); tick(); p.save({ onboarded: true }); useGame.getState().set({ entered: true }); };
  const pick = (l: Lang, key: 'comfortable' | 'learning') => { p.save({ [key]: l }); if (key === 'comfortable' && p.learning === l) p.save({ learning: l === 'hi-IN' ? 'kn-IN' : 'hi-IN' }); next(); };
  const grid = (key: 'comfortable' | 'learning') => <div className="mt-5 grid grid-cols-2 gap-x-2.5 gap-y-3.5 sm:grid-cols-4">{LANG_CODES.filter((l) => key === 'comfortable' || l !== p.comfortable).map((l) => <button key={l} onClick={() => pick(l, key)} className="btn btn-white btn-small text-left"><span className="block text-xl">{LANGUAGES[l].native}</span>{LANGUAGES[l].native !== LANGUAGES[l].name && <span className="font-body text-sm font-normal text-ink/75">{LANGUAGES[l].name}</span>}</button>)}</div>;
  const h = 'font-title text-3xl font-extrabold leading-tight';
  if (step === 0) return <Opening><button onClick={p.onboarded ? enter : next} className="btn btn-main rise px-10 text-2xl sm:min-h-16">{p.onboarded ? 'Enter the bazaar' : 'Start'}</button></Opening>;
  return (
    <Opening>
      <div key={step} className="rise w-full max-w-xl self-center rounded-[28px] bg-cream p-6 shadow-[0_8px_0_#dcbd86,0_24px_60px_rgba(50,20,8,.5)] sm:p-8">
        {step === 1 && <><h2 className={h}>Which language are you comfortable in?</h2>{grid('comfortable')}</>}
        {step === 2 && <><h2 className={h}>Which one do you want to learn?</h2>{grid('learning')}</>}
        {step === 3 && <><h2 className={h}>How much {LANGUAGES[p.learning].name} do you know?</h2><div className="mt-5 grid gap-3.5">{LEVELS.map((l) => <button key={l} onClick={() => { p.save({ level: l }); next(); }} className="btn btn-white flex items-center justify-between text-left">{l}<span className="font-body text-base font-normal text-ink/75">{ABOUT[l]}</span></button>)}</div></>}
        {step === 4 && <><h2 className={h}>How to get around</h2><div className="mt-5 pointer-coarse:hidden"><Keys talk /><p className="mt-5 text-lg">Drag to look around. <Cap className="mx-1">Esc</Cap> closes anything that’s open.</p></div><p className="mt-2 hidden text-lg pointer-coarse:block">Walk with the round pad. Drag anywhere else to look around. Tap <b>Talk</b> at a shop.</p><p className="mt-3 text-lg">First stop: Raju’s chai cart. Follow the yellow arrow.</p><button onClick={enter} className="btn btn-main mt-6 px-8 text-xl">Enter the bazaar</button></>}
        <button onClick={() => setStep(step - 1)} className="btn-link mt-4 block text-rust">Back</button>
      </div>
    </Opening>
  );
}
