'use client';
import { useEffect, useRef, useState } from 'react';
import type { BrowserAudioInterface, ConversationAgent } from '@sarvam/voice-agents-sdk/browser';
import { DRIVER, hail, STOPS } from '@/data/auto';
import { LANGUAGES } from '@/data/languages';
import { post } from '@/lib/api';
import { micProblem } from '@/lib/audio/listen';
import { stopVoice } from '@/lib/audio/sounds';
import { live, useGame, useProgress } from '@/store/gameStore';

type Line = { who: 'you' | 'driver'; text: string };
type Stage = 'calling' | 'listening' | 'speaking' | 'leaving' | 'failed';
const LABEL: Record<Stage, string> = { calling: 'Waving Munna over…', listening: 'Just talk. He can hear you.', speaking: 'Munna is talking. You can cut in.', leaving: 'Off we go…', failed: '' };
const LONGEST = 150_000; // a ride is charged by the minute

/** Set down at a stop, behind the same fade as the stairs. */
function drop(id: string) {
  const g = useGame.getState(), s = STOPS[id]; g.set({ moving: true });
  setTimeout(() => { [live.x, live.z] = s.at; live.heading = s.heading; live.yaw = s.heading - Math.PI; live.pitch = 0.2; g.set({ ride: false, nearAuto: false, toast: { title: 'Here you are', body: s.arrived } }); setTimeout(() => g.set({ moving: false }), 450); }, 380);
}

/** A hands-free call with the driver: no button to hold, and either side can interrupt. */
export function RidePanel() {
  const p = useProgress(), set = useGame((g) => g.set), [stage, setStage] = useState<Stage>('calling'), [chat, setChat] = useState<Line[]>([]), [error, setError] = useState('');
  const agent = useRef<ConversationAgent | null>(null), sound = useRef<BrowserAudioInterface | null>(null), lines = useRef<Line[]>([]), over = useRef(false), alive = useRef(true), end = useRef<HTMLLIElement>(null);
  const hangUp = () => { const a = agent.current; agent.current = null; set({ keeperSpeaking: false }); void a?.stop().catch(() => {});
    const s = sound.current; sound.current = null; if (s) setTimeout(() => void s.stop().catch(() => {}), 1500); }; // again, in case the microphone was still opening
  const add = (who: Line['who'], text: string) => { const t = text.trim(); if (!t || over.current) return; const l = lines.current, last = l.at(-1); lines.current = last?.who === who ? [...l.slice(0, -1), { who, text: t.startsWith(last.text) ? t : `${last.text} ${t}` }] : [...l, { who, text: t }]; setChat(lines.current); };
  /** The call is over, whoever ended it. Go wherever was asked for. */
  const finish = async () => {
    if (over.current) return; over.current = true; hangUp(); const said = lines.current; if (!said.some((x) => x.who === 'you')) { if (alive.current) set({ ride: false }); return; }
    if (alive.current) setStage('leaving'); p.conversation(p.learning); p.save({ rode: true, xp: useProgress.getState().xp + 15 });
    const { stop } = await post<{ stop: string | null }>('where', { chat: said.slice(-40).map((x) => ({ ...x, text: x.text.slice(0, 400) })) }).catch(() => ({ stop: null })); if (!alive.current) return;
    if (stop) drop(stop); else set({ ride: false, toast: { title: 'Thanks for stopping', body: 'Next time, tell Munna where you want to go.' } });
  };
  useEffect(() => {
    alive.current = true; over.current = false; let mine = true; stopVoice();
    const fail = (m: string) => { if (!mine || over.current) return; over.current = true; hangUp(); setError(m); setStage('failed'); }, limit = setTimeout(() => void finish(), LONGEST);
    void (async () => {
      try { (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach((t) => t.stop()); } catch (e) { fail(micProblem(e).replace(', or type', '').replace(' Type instead.', ' Plug one in and try again.')); return; }
      try {
        const { ConversationAgent, BrowserAudioInterface, AgentState, InteractionType } = await import('@sarvam/voice-agents-sdk/browser'); if (!mine) return;
        const audio = new BrowserAudioInterface(16000); sound.current = audio;
        const a = new ConversationAgent({
          apiKey: '', baseUrl: '/api/auto/', audioInterface: audio,
          config: { org_id: 'bazaar', workspace_id: 'bazaar', app_id: 'munna', user_identifier: crypto.randomUUID(), user_identifier_type: 'custom', interaction_type: InteractionType.CALL, input_sample_rate: 16000, output_sample_rate: 16000, initial_language_name: LANGUAGES[p.learning].name as never, initial_bot_message: hail(p.learning) },
          transcriptCallback: async (m) => { if (mine) add(String(m.role) === 'user' ? 'you' : 'driver', m.content); },
          stateCallback: (s) => { if (!mine || over.current) return; if (s === AgentState.ERROR) { if (lines.current.length) void finish(); else fail('Munna didn’t hear you. Try again.'); return; } const talking = s === AgentState.SPEAKING; set({ keeperSpeaking: talking }); if (talking) setStage('speaking'); else if (s === AgentState.LISTENING || s === AgentState.CONNECTED) setStage('listening'); },
          endCallback: async () => { if (mine && agent.current === a) void finish(); },
        });
        agent.current = a; await a.start(); if (!(await a.waitForConnect(12))) throw new Error('no answer'); void a.waitForDisconnect().then(() => { if (mine && agent.current === a) void finish(); }); // the line dropped
      } catch (e) { const said = /"error":"([^"]+)"/.exec(String((e as Error).message))?.[1]; fail(said ?? 'Munna didn’t hear you. Try again.'); }
    })();
    return () => { mine = false; alive.current = false; clearTimeout(limit); hangUp(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { void end.current?.scrollIntoView({ block: 'nearest' }); }, [chat]);
  return (
    <section aria-label={`Talking to ${DRIVER.name}`} className="rise pointer-events-none fixed inset-x-0 bottom-0 flex justify-center p-3 sm:p-6">
      <div className="pointer-events-auto w-full max-w-2xl rounded-[28px] bg-cream p-4 shadow-[0_6px_0_#dcbd86,0_18px_50px_rgba(50,20,8,.45)] sm:p-5">
        <div className="flex items-center gap-4">
          <div aria-hidden className="relative grid size-12 shrink-0 place-items-center rounded-full font-title text-xl font-extrabold" style={{ background: DRIVER.colour[0], color: DRIVER.colour[1] }}>{stage === 'listening' && <span className="absolute inset-0 animate-ping rounded-full bg-teal/50 motion-reduce:hidden" />}<span className="relative">{DRIVER.name[0]}</span></div>
          <div className="min-w-0 flex-1"><p className="text-sm text-ink/70"><b className="font-semibold text-ink">{DRIVER.name}</b> {LANGUAGES[p.learning].name}</p><p role="status" className={`text-lg font-semibold leading-snug ${error ? 'text-rust' : ''}`}>{error || LABEL[stage]}</p></div>
          <button onClick={() => (stage === 'failed' || stage === 'calling' ? set({ ride: false }) : void finish())} disabled={stage === 'leaving'} className="btn btn-small shrink-0">{stage === 'failed' ? 'Close' : stage === 'calling' ? 'Never mind' : chat.some((x) => x.who === 'you') ? 'Let’s go' : 'Never mind'}</button>
        </div>
        {chat.length ? <ul aria-live="polite" className="mt-4 grid max-h-[34vh] gap-2 overflow-auto">{chat.map((x, i) => <li key={i} ref={i === chat.length - 1 ? end : undefined} className={`max-w-[85%] rounded-2xl px-4 py-2 text-lg leading-snug ${x.who === 'you' ? 'justify-self-end bg-teal text-cream' : 'justify-self-start bg-white'}`}>{x.text}</li>)}</ul>
          : stage !== 'failed' && <p className="mt-3 text-[15px]">Tell him where to go, like the vegetable stall or the cloth shop. No buttons needed.</p>}
      </div>
    </section>
  );
}
