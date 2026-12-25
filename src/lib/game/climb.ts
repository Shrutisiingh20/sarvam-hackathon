import { ROOF, STAIRS } from '@/lib/world/layout';
import { reward as rewardSound, tick } from '@/lib/audio/sounds';
import { live, useGame, useProgress } from '@/store/gameStore';
import { nextMission } from './missions';

/** Up or down the stairs, behind a quick fade. Reaching the roof on festival night finishes the story. */
export function climb() {
  const g = useGame.getState(); if (g.moving) return; g.set({ moving: true, stairs: false, thing: null, looking: null }); tick();
  setTimeout(() => {
    const up = live.floor === 0, to = up ? STAIRS.roof : STAIRS.lane, p = useProgress.getState(), finale = up && nextMission(p.done)?.id === 'mela_night';
    live.floor = up ? 1 : 0; live.y = up ? ROOF.y : 0; [live.x, live.z] = to.arrive; live.heading = up ? 0 : -Math.PI / 2; live.yaw = live.heading - Math.PI; live.pitch = 0.2;
    if (up && !p.roofSeen) p.save({ roofSeen: true });
    g.set({ roof: up, night: up && (finale || p.done.includes('mela_night')) });
    setTimeout(() => { g.set({ moving: false }); if (finale) { p.reward({ missions: ['mela_night'] }, p.learning); rewardSound(); } }, 450);
  }, 380);
}
