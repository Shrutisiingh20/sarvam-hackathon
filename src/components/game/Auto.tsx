'use client';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { DRIVER, DRIVER_LOOK } from '@/data/auto';
import { Human } from '@/lib/world/human';
import { useGame, useProgress } from '@/store/gameStore';
import { Marker } from './Marker';

/** Munna, waiting by his auto. He only comes when his Voice Agent is set up. */
export function Driver() {
  const ready = useGame((g) => g.autoReady), met = useProgress((p) => p.rode), h = useMemo(() => { const x = new Human(DRIVER_LOOK, 41); x.group.position.set(DRIVER.at[0], 0, DRIVER.at[1]); x.group.rotation.y = DRIVER.ry; return x; }, []);
  useEffect(() => { fetch('/api/auto/ready').then((r) => r.json()).then((j) => useGame.getState().set({ autoReady: j.ready === true })).catch(() => {}); }, []);
  useFrame((s, dt) => { const g = useGame.getState(); h.pose = g.ride ? (g.keeperSpeaking ? 'talk' : 'idle') : g.nearAuto ? 'wave' : 'idle'; h.speaking = g.ride && g.keeperSpeaking; h.update(s.clock.elapsedTime, Math.min(dt, 0.05)); });
  return ready ? <><primitive object={h.group} /><Marker at={[DRIVER.at[0] - 1.1, DRIVER.at[1]]} lit={(g) => g.nearAuto} pointer={!met} colour="#58d0c0" /></> : null;
}
