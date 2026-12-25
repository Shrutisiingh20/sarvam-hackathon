'use client';
import { useEffect, useState } from 'react';

export const Cap = ({ children, on = false, className = '' }: { children: React.ReactNode; on?: boolean; className?: string }) => <kbd className={`cap ${on ? 'cap-on' : ''} ${className}`}>{children}</kbd>;

/** The keyboard, drawn as real keys that go down as you press them. Hidden on touch screens, which use the round pad. */
export function Keys({ talk = false }: { talk?: boolean }) {
  const [down, setDown] = useState<Record<string, boolean>>({});
  useEffect(() => {
    const set = (on: boolean) => (e: KeyboardEvent) => { if (!e.repeat) setDown((d) => ({ ...d, [e.code]: on })); }, press = set(true), lift = set(false), clear = () => setDown({});
    window.addEventListener('keydown', press); window.addEventListener('keyup', lift); window.addEventListener('blur', clear);
    return () => { window.removeEventListener('keydown', press); window.removeEventListener('keyup', lift); window.removeEventListener('blur', clear); };
  }, []);
  const key = (label: string, ...codes: string[]) => <Cap on={codes.some((c) => down[c])}>{label}</Cap>, word = 'text-center font-title font-extrabold';
  return (
    <div className="flex items-end gap-5 pointer-coarse:hidden">
      <span className="sr-only">Walk with W A S D or the arrow keys. Hold Shift to run. Press E at a shop to talk. Drag to look around.</span>
      <div aria-hidden className="grid justify-items-center gap-2.5">{key('W', 'KeyW')}<div className="flex gap-1.5">{key('A', 'KeyA')}{key('S', 'KeyS')}{key('D', 'KeyD')}</div><span className={word}>Walk</span></div>
      <div aria-hidden className="grid justify-items-center gap-2.5 max-lg:hidden">{key('↑', 'ArrowUp')}<div className="flex gap-1.5">{key('←', 'ArrowLeft')}{key('↓', 'ArrowDown')}{key('→', 'ArrowRight')}</div><span className={word}>or arrows</span></div>
      <div aria-hidden className="grid justify-items-center gap-2.5"><Cap on={down.ShiftLeft || down.ShiftRight} className="w-20">Shift</Cap><span className={word}>Run</span></div>
      {talk && <div aria-hidden className="grid justify-items-center gap-2.5">{key('E', 'KeyE')}<span className={word}>Talk</span></div>}
    </div>
  );
}
