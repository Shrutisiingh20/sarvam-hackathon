'use client';
import { useEffect, useRef, useState } from 'react';
import { LANGUAGES, type Lang } from '@/data/languages';
import { hear } from '@/lib/audio/hear';
import { dueWords } from '@/lib/game/recall';
import { useGame, useProgress, type Word } from '@/store/gameStore';
import { Practice } from './Practice';

/** Every word you've picked up, to listen to again. */
export function Wordbook() {
  const { words, learning, forgetWord } = useProgress(), langs = [...new Set<Lang>([learning, ...words.map((w) => w.lang)])], [l, setL] = useState(learning), [find, setFind] = useState(''), [playing, setPlaying] = useState(''), [quiet, setQuiet] = useState(false), [round, setRound] = useState<Word[] | null>(null), comfortable = useProgress((p) => p.comfortable), due = l === comfortable ? [] : dueWords(words, l);
  const close = () => useGame.getState().set({ panel: null }), btn = useRef<HTMLButtonElement>(null); useEffect(() => btn.current?.focus(), []);
  const list = words.filter((w) => w.lang === l && [w.word, w.romanised, w.meaning].some((x) => x.toLowerCase().includes(find.trim().toLowerCase()))).reverse(), many = words.filter((w) => w.lang === l).length;
  const play = async (w: Word) => { setPlaying(w.word); setQuiet(!(await hear(w.word, w.lang, 'chai', true))); setPlaying(''); };
  return (
    <div role="dialog" aria-modal="true" aria-label="Wordbook" className="fixed inset-0 grid place-items-center overflow-auto bg-[#2a120a99] p-4" onClick={close}>
      <div onClick={(e) => e.stopPropagation()} className="rise flex max-h-[88vh] w-full max-w-2xl flex-col rounded-[28px] bg-cream p-6 shadow-[0_6px_0_#dcbd86,0_18px_50px_rgba(50,20,8,.45)]">
        <div className="flex items-start justify-between gap-4"><div><h2 className="font-title text-2xl font-extrabold leading-tight">Wordbook</h2><p className="text-ink/75">{many === 1 ? '1 word' : `${many} words`} in {LANGUAGES[l].name}</p></div><button ref={btn} onClick={close} className="btn btn-main btn-small">Close</button></div>
        {round ? <Practice words={round} l={l} onDone={() => setRound(null)} /> : <>
        {!!due.length && <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4"><p className="text-lg">{due.length === 1 ? '1 word is' : `${due.length} words are`} ready to practise.</p><button onClick={() => setRound(due.slice(0, 5))} className="btn btn-main btn-small">Practise</button></div>}
        {langs.length > 1 && <div className="mt-4 flex flex-wrap gap-2.5">{langs.map((x) => <button key={x} onClick={() => setL(x)} aria-pressed={x === l} className={`btn btn-tiny ${x === l ? 'btn-main' : 'btn-white'}`}>{LANGUAGES[x].name}</button>)}</div>}
        {many > 8 && <input value={find} onChange={(e) => setFind(e.target.value)} onKeyDown={(e) => e.key !== 'Escape' && e.stopPropagation()} aria-label="Find a word" placeholder="Find a word" className="mt-4 rounded-xl bg-white px-3.5 py-2.5 placeholder:text-ink/60" />}
        {quiet && <p role="alert" className="mt-3 font-semibold text-rust">No sound this time. Check your connection and try again.</p>}
        {list.length ? <ul className="mt-4 grid gap-2.5 overflow-auto pb-2 sm:grid-cols-2">{list.map((w) => <li key={w.word} className="flex items-center gap-3 rounded-2xl bg-white p-2.5"><button onClick={() => void play(w)} aria-label={`Hear ${w.word}`} className={`btn btn-tiny btn-round grid size-10 shrink-0 place-items-center text-sm ${playing === w.word ? 'btn-live' : 'btn-main'}`}>▶</button><span className="min-w-0 flex-1 leading-tight"><b className="block font-title text-xl font-extrabold">{w.word}</b>{w.romanised && <span className="text-ink/75">{w.romanised}</span>}<span className="block text-teal">{w.meaning}</span>{!!w.level && <span className="block text-sm font-semibold">You can say this</span>}</span><button onClick={() => forgetWord(w)} aria-label={`Remove ${w.word}`} title="Remove" className="grid size-9 shrink-0 place-items-center rounded-full text-xl leading-none text-ink/60 hover:bg-cream">×</button></li>)}</ul>
          : <p className="mt-4 text-lg">{many ? 'No words match that.' : 'No words yet. Talk to someone, or look at things around the bazaar.'}</p>}
        </>}
      </div>
    </div>
  );
}
