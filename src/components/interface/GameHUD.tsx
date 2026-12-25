'use client';
import { useEffect, useRef, useState } from 'react';
import { LANGUAGES } from '@/data/languages';
import { shop } from '@/data/shops';
import { tick, wake } from '@/lib/audio/sounds';
import { live, useGame, useProgress } from '@/store/gameStore';
import { ConversationPanel } from './ConversationPanel';
import { LanguagePassport } from './LanguagePassport';
import { MissionPanel } from './MissionPanel';
import { Onboarding } from './Onboarding';
import { SettingsPanel } from './SettingsPanel';

function Stick() {
  const [p, setP] = useState({ x: 0, y: 0 }), box = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); live.stick = { x: x / l, y: y / l }; setP(live.stick); }, end = () => { live.stick = { x: 0, y: 0 }; setP(live.stick); };
  useEffect(() => end, []); // eslint-disable-line
  return <div ref={box} aria-hidden onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={(e) => e.buttons && move(e)} onPointerUp={end} onPointerCancel={end} className="fixed bottom-5 right-5 hidden size-28 touch-none rounded-full bg-cream/35 pointer-coarse:block"><span className="absolute left-1/2 top-1/2 size-12 rounded-full bg-cream shadow-lg" style={{ transform: `translate(calc(-50% + ${p.x * 34}px), calc(-50% + ${p.y * 34}px))` }} /></div>;
}
export function GameHUD() {
  const { ready, failed, near, talking, panel, toast, voice, rooftop, stairs, set } = useGame(), p = useProgress(), [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => { const k = (e: KeyboardEvent) => { wake(); if (e.key === 'Escape') { const g = useGame.getState(); if (g.panel) g.set({ panel: null }); else if (g.talking) g.set({ talking: null }); else if (g.rooftop) g.set({ rooftop: false }); } }, w = () => wake(); window.addEventListener('keydown', k); window.addEventListener('pointerdown', w); return () => { window.removeEventListener('keydown', k); window.removeEventListener('pointerdown', w); }; }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => set({ toast: null }), 5000); return () => clearTimeout(t); }, [toast, set]);
  if (!ready || !mounted) return <div className="fixed inset-0 grid place-items-center bg-[#d9945c] text-cream"><div className="text-center"><p className="font-title text-6xl font-extrabold">बोल बाज़ार</p><p className="mt-2 text-lg" role="status">{failed ? 'The bazaar couldn’t open. Refresh the page.' : 'Opening the shutters…'}</p></div></div>;
  if (!p.onboarded) return <Onboarding />;
  const s = near && shop(near), shade = 'drop-shadow-[0_2px_5px_rgba(60,25,10,.8)]', chip = 'rounded-full bg-cream/95 px-3.5 py-2 font-semibold shadow-lg hover:bg-mustard', prompt = 'rise fixed bottom-44 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cream px-6 py-3 text-lg font-semibold shadow-xl sm:bottom-24', key = <kbd className="mr-2 rounded-md bg-rust px-2.5 py-0.5 font-body text-cream pointer-coarse:hidden">E</kbd>;
  return <>
    <header className={`pointer-events-none fixed left-5 top-4 text-cream ${shade}`}><h1 className="font-title text-3xl font-extrabold leading-none">बोल बाज़ार</h1><p className="mt-1 font-semibold leading-tight">{rooftop ? 'Rooftop' : talking ? shop(talking).english : s ? s.english : 'Main lane'}</p></header>
    <div className="fixed right-4 top-4 flex max-w-[62vw] flex-wrap items-center justify-end gap-2"><p className={`mr-1 font-semibold text-cream ${shade}`}>{p.xp} XP<span className="ml-3">{p.coins} coins</span></p>{!talking && <><button className={chip} onClick={() => { tick(); set({ panel: 'passport' }); }}>Passport</button><button className={chip} onClick={() => { tick(); set({ panel: 'settings' }); }}>{LANGUAGES[p.learning].name}<span className="sr-only">. Change language and settings</span> <span aria-hidden>⚙</span></button></>}</div>
    {!talking && !rooftop && <><MissionPanel /><p className={`pointer-events-none fixed bottom-6 right-6 font-semibold text-cream pointer-coarse:hidden ${shade}`} role="status">{voice}</p><Stick /></>}
    {s && !talking && !rooftop && <button onClick={() => { tick(); set({ talking: s.id }); }} className={prompt}>{key}Talk to {s.keeper}</button>}
    {!s && stairs && !rooftop && (p.done.length >= 3 ? <button onClick={() => set({ rooftop: true })} className={prompt}>{key}Climb to the rooftop</button> : <p className={prompt}>Rooftop opens after 3 missions</p>)}
    {rooftop && <button onClick={() => set({ rooftop: false })} className={prompt}>{key}Go back down</button>}
    {talking && <ConversationPanel key={talking} id={talking} />}
    {toast && <div role="status" className="rise pointer-events-none fixed left-1/2 top-20 -translate-x-1/2 rounded-2xl bg-teal px-7 py-4 text-center text-cream shadow-2xl"><b className="block font-title text-2xl font-extrabold leading-tight">{toast.title}</b>{toast.body}</div>}
    {panel === 'passport' && <LanguagePassport />}{panel === 'settings' && <SettingsPanel />}
  </>;
}
