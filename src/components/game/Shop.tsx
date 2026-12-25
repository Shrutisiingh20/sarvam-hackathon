'use client';
import type { Shop as ShopData } from '@/data/shops';
import { nextMission } from '@/lib/game/missions';
import { ROOF } from '@/lib/world/layout';
import { useProgress } from '@/store/gameStore';
import { Marker } from './Marker';
import { Keeper } from './NPC';

export function Shop({ s }: { s: ShopData }) {
  const next = useProgress((p) => nextMission(p.done)?.shop === s.id);
  return <><Keeper id={s.id} /><Marker at={s.stand} y={s.floor * ROOF.y} lit={(g) => g.near === s.id} pointer={next} /></>;
}
