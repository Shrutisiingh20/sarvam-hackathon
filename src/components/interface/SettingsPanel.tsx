'use client';
import { useState } from 'react';
import { LANGUAGES, LANG_CODES, LEVELS, type Lang, type Level } from '@/data/languages';
import { useGame, useProgress } from '@/store/gameStore';

export function SettingsPanel() {
  const p = useProgress(), { quality, set } = useGame(), [sure, setSure] = useState(false), close = () => set({ panel: null });
  const field = 'mt-1 w-full rounded-xl bg-white px-3 py-2.5 font-semibold', toggle = (label: string, on: boolean, f: () => void) => <button role="switch" aria-checked={on} onClick={f} className="flex w-full items-center justify-between py-2"><span>{label}</span><span className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${on ? 'justify-end bg-teal' : 'bg-ink/30'}`}><span className="size-5 rounded-full bg-cream" /></span></button>;
  return (
    <div role="dialog" aria-modal="true" aria-label="Settings" className="fixed inset-0 grid place-items-center overflow-auto bg-[#2a120a99] p-4" onClick={close}>
      <div onClick={(e) => e.stopPropagation()} className="rise w-full max-w-md rounded-3xl bg-cream p-6 text-[17px] shadow-2xl">
        <h2 className="font-title text-2xl font-extrabold">Settings</h2>
        <label className="mt-4 block">Learning<select value={p.learning} onChange={(e) => p.save({ learning: e.target.value as Lang })} className={field}>{LANG_CODES.filter((l) => l !== p.comfortable).map((l) => <option key={l} value={l}>{LANGUAGES[l].name}</option>)}</select></label>
        <label className="mt-3 block">Comfortable in<select value={p.comfortable} onChange={(e) => p.save({ comfortable: e.target.value as Lang })} className={field}>{LANG_CODES.filter((l) => l !== p.learning).map((l) => <option key={l} value={l}>{LANGUAGES[l].name}</option>)}</select></label>
        <label className="mt-3 block">Level<select value={p.level} onChange={(e) => p.save({ level: e.target.value as Level })} className={field}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
        <div className="mt-4">{toggle('Bazaar sounds', p.ambience, () => p.save({ ambience: !p.ambience }))}{toggle('Shopkeeper voices', p.voices, () => p.save({ voices: !p.voices }))}{toggle('Hear my lines in my own voice', p.ownVoice, () => p.save({ ownVoice: !p.ownVoice }))}{toggle('High detail', quality === 'high', () => set({ quality: quality === 'high' ? 'low' : 'high' }))}</div>
        <div className="mt-5 flex justify-between"><button onClick={() => { if (sure) { p.reset(); close(); } else setSure(true); }} className="btn-link text-rust">{sure ? 'Tap again to erase everything' : 'Start over'}</button><button onClick={close} className="btn btn-main btn-small">Done</button></div>
      </div>
    </div>
  );
}
