'use client';
import { useEffect, useRef, useState } from 'react';
import { LANGUAGES } from '@/data/languages';
import { CAST } from '@/data/cast';
import { placeOf } from '@/data/shops';
import { climb } from '@/lib/game/climb';
import { tick, wake } from '@/lib/audio/sounds';
import { live, useGame, useProgress } from '@/store/gameStore';
import { ConversationPanel } from './ConversationPanel';
import { LanguagePassport } from './LanguagePassport';
import { Cap, Keys } from './Keys';
import { EventCard } from './EventCard';
import { LookCard } from './LookCard';
import { MiniMap } from './MiniMap';
import { MissionPanel } from './MissionPanel';
import { Onboarding } from './Onboarding';
import { Opening } from './Opening';
import { RecapCard } from './RecapCard';
import { RidePanel } from './RidePanel';
import { SettingsPanel } from './SettingsPanel';
import { Wordbook } from './Wordbook';

function Stick() {
  const [p, setP] = useState({ x: 0, y: 0 }), box = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); live.stick = { x: x / l, y: y / l }; setP(live.stick); }, end = () => { live.stick = { x: 0, y: 0 }; setP(live.stick); };
  useEffect(() => end, []); // eslint-disable-line
  return <div ref={box} aria-hidden onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={(e) => e.buttons && move(e)} onPointerUp={end} onPointerCancel={end} className="fixed bottom-5 right-5 hidden size-28 touch-none rounded-full bg-cream/35 pointer-coarse:block"><span className="absolute left-1/2 top-1/2 size-12 rounded-full bg-cream shadow-lg" style={{ transform: `translate(calc(-50% + ${p.x * 34}px), calc(-50% + ${p.y * 34}px))` }} /></div>;
}
export function GameHUD() {
  const { ready, entered, failed, near, talking, ride, nearAuto, panel, toast, voice, roof, stairs, thing, looking, recap, moving, set } = useGame(), p = useProgress(), [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => { const k = (e: KeyboardEvent) => { wake(); if (e.key === 'Escape') { const g = useGame.getState(); if (g.panel) g.set({ panel: null }); else if (g.recap) g.set({ recap: null }); else if (g.talking) g.set({ talking: null }); else if (g.ride) g.set({ ride: false }); else if (g.looking) g.set({ looking: null }); } }, w = () => wake(); window.addEventListener('keydown', k); window.addEventListener('pointerdown', w); return () => { window.removeEventListener('keydown', k); window.removeEventListener('pointerdown', w); }; }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => set({ toast: null }), 5000); return () => clearTimeout(t); }, [toast, set]);
  if (!mounted) return <Opening />; // the picture is in the page itself, so it shows before anything else loads
  if (failed) return <Opening><p role="status" className="rounded-2xl bg-cream px-6 py-3 text-lg font-semibold">The bazaar couldn’t open. Refresh the page.</p></Opening>;
  if (!entered || !p.onboarded) return <Onboarding />;
  if (!ready) return <Opening><p role="status" className="rounded-2xl bg-cream px-6 py-3 text-lg font-semibold">Opening the shutters…</p></Opening>;
  const free = !talking && !ride && !recap && !moving, shade = 'drop-shadow-[0_2px_5px_rgba(60,25,10,.8)]', prompt = 'rise fixed bottom-48 left-1/2 -translate-x-1/2 xl:bottom-10 whitespace-nowrap', key = <Cap className="mr-3 !h-8 !min-w-8 pointer-coarse:hidden">E</Cap>;
  return <>
    <header className={`pointer-events-none fixed left-5 top-4 text-cream ${shade}`}><h1 className="font-title text-3xl font-extrabold leading-none">बोल बाज़ार</h1><p className="mt-1 font-semibold leading-tight">{roof ? 'Rooftop' : talking || near ? placeOf((talking ?? near)!) : 'Main lane'}</p></header>
    <div className="fixed right-4 top-4 flex max-w-[62vw] flex-wrap items-center justify-end gap-2.5"><p className={`mr-1 font-semibold text-cream ${shade}`}>{p.xp} XP<span className="ml-3">{p.coins} coins</span></p>{!talking && !ride && <><button className="btn btn-small" onClick={() => { tick(); set({ panel: 'words' }); }}>Words</button><button className="btn btn-small" onClick={() => { tick(); set({ panel: 'passport' }); }}>Passport</button><button className="btn btn-small" onClick={() => { tick(); set({ panel: 'settings' }); }}>{LANGUAGES[p.learning].name}<span className="sr-only">. Change language and settings</span> <span aria-hidden>⚙</span></button></>}</div>
    {!talking && !ride && <><div className="fixed left-5 top-24 w-[min(290px,calc(100vw-40px))] max-sm:top-32"><MissionPanel /><EventCard /></div><MiniMap /><p className="sr-only" role="status">{voice}</p><div className={`pointer-events-none fixed bottom-6 right-6 text-cream ${shade}`}><Keys talk /></div><Stick /></>}
    {free && (near ? <button onClick={() => { tick(); set({ talking: near, looking: null }); }} className={`btn btn-main ${prompt}`}>{key}Talk to {CAST[near].name}</button>
      : nearAuto ? <button onClick={() => { tick(); set({ ride: true, looking: null }); }} className={`btn btn-main ${prompt}`}>{key}Take an auto with Munna</button>
      : stairs ? <button onClick={climb} className={`btn btn-main ${prompt}`}>{key}{roof ? 'Go back down' : 'Climb to the rooftop'}</button>
      : thing && !looking ? <button onClick={() => set({ looking: thing })} className={`btn btn-white ${prompt}`}>{key}What’s this?</button> : null)}
    {free && looking && <LookCard key={looking} id={looking} />}{recap && !talking && <RecapCard r={recap} />}
    <div aria-hidden className={`pointer-events-none fixed inset-0 bg-[#2a120a] transition-opacity duration-300 ${moving ? 'opacity-100' : 'opacity-0'}`} />
    {ride && <RidePanel />}{talking && <ConversationPanel key={talking} id={talking} />}
    {toast && <div role="status" className={`rise pointer-events-none fixed left-1/2 top-20 -translate-x-1/2 ${talking ? 'xl:left-auto xl:right-5 xl:translate-x-0' : ''} rounded-2xl bg-teal px-7 py-4 text-center text-cream shadow-2xl`}><b className="block font-title text-2xl font-extrabold leading-tight">{toast.title}</b>{toast.body}</div>}
    {panel === 'passport' && <LanguagePassport />}{panel === 'settings' && <SettingsPanel />}{panel === 'words' && <Wordbook />}
  </>;
}
