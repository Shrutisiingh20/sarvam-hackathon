'use client';
import { shop } from '@/data/shops';
import { useGame } from '@/store/gameStore';
export function GameHUD() {
  const { ready, failed, near, talking, set } = useGame();
  if (!ready) return <div className="fixed inset-0 grid place-items-center bg-[#d9945c] text-cream"><div className="text-center"><p className="font-title text-6xl font-extrabold">बोल बाज़ार</p><p className="mt-2 text-lg">{failed ? 'The bazaar couldn’t open. Refresh the page.' : 'Opening the shutters…'}</p></div></div>;
  const s = near && shop(near);
  return <>
    <h1 className="pointer-events-none fixed left-6 top-5 font-title text-3xl font-extrabold leading-none text-cream drop-shadow-[0_2px_6px_rgba(60,25,10,.7)]">बोल बाज़ार</h1>
    {s && !talking && <button onClick={() => set({ talking: s.id })} className="rise fixed bottom-24 left-1/2 -translate-x-1/2 rounded-full bg-cream px-6 py-3 text-lg font-semibold shadow-xl"><kbd className="mr-2 rounded-md bg-rust px-2.5 py-0.5 text-cream">E</kbd>Talk to {s.keeper}</button>}
    {talking && <button onClick={() => set({ talking: null })} className="rise fixed bottom-10 left-1/2 -translate-x-1/2 rounded-full bg-cream px-6 py-3 font-semibold shadow-xl">Leave {shop(talking).english}</button>}
  </>;
}
