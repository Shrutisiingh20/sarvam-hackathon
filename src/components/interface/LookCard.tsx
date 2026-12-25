'use client';
import { useEffect } from 'react';
import { THINGS, wordFor } from '@/data/objects';
import { hear } from '@/lib/audio/hear';
import { touch } from '@/lib/audio/sounds';
import { useProgress } from '@/store/gameStore';

/** The word for something you've stopped to look at. It goes straight into your wordbook. */
export function LookCard({ id }: { id: string }) {
  const { learning, comfortable, words, reward } = useProgress(), w = wordFor(id, learning), meaning = wordFor(id, comfortable).word, found = THINGS.filter((t) => words.some((x) => x.lang === learning && x.word === wordFor(t.id, learning).word)).length;
  useEffect(() => {
    touch(THINGS.find((t) => t.id === id)!.sound); if (!useProgress.getState().words.some((x) => x.lang === learning && x.word === w.word)) reward({ words: [{ ...w, meaning }] }, learning);
    const t = setTimeout(() => void hear(w.word, learning, 'chai', true), 550); return () => clearTimeout(t);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div role="status" className="rise fixed bottom-48 left-1/2 flex -translate-x-1/2 items-center gap-4 rounded-[24px] bg-cream p-4 pr-6 shadow-[0_6px_0_#dcbd86,0_14px_30px_rgba(50,20,8,.4)] xl:bottom-28">
      <button onClick={() => void hear(w.word, learning, 'chai', true)} aria-label="Hear it again" className="btn btn-main btn-round grid size-12 shrink-0 place-items-center">▶</button>
      <span className="leading-tight"><b className="block whitespace-nowrap font-title text-3xl font-extrabold">{w.word}</b>{w.romanised && <span className="text-ink/75">{w.romanised} </span>}<span className="text-teal">{meaning}</span><span className="block text-sm text-ink/75">{found} of {THINGS.length} things found</span></span>
    </div>
  );
}
