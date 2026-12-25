'use client';
import dynamic from 'next/dynamic';
import { GameHUD } from '@/components/interface/GameHUD';
const GameWorld = dynamic(() => import('@/components/game/GameWorld'), { ssr: false });
export default function Page() { return <main className="fixed inset-0"><GameWorld /><GameHUD /></main>; }
