import { live, useGame, useProgress } from '@/store/gameStore';
// All sound effects are made here in code, so there is nothing to license.
let ctx: AudioContext | null = null, bed: GainNode, kettle: GainNode, noise: AudioBuffer, voice: HTMLAudioElement | null = null;

export function wake() {
  if (ctx) { void ctx.resume(); return; }
  ctx = new AudioContext(); const c = ctx;
  noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  bed = c.createGain(); bed.gain.value = 0; bed.connect(c.destination);
  const loop = (freq: number, q: number, gain: number, type: BiquadFilterType, out: AudioNode) => { const s = c.createBufferSource(); s.buffer = noise; s.loop = true; s.playbackRate.value = 0.8 + Math.random() * 0.3; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = c.createGain(); g.gain.value = gain; s.connect(f).connect(g).connect(out); s.start(); return g; };
  loop(260, 0.4, 0.1, 'lowpass', bed);
  for (const [f, sp] of [[420, 0.31], [640, 0.47], [980, 0.23]]) { const g = loop(f, 2.4, 0.035, 'bandpass', bed), l = c.createOscillator(), a = c.createGain(); l.frequency.value = sp; a.gain.value = 0.025; l.connect(a).connect(g.gain); l.start(); } // distant chatter
  kettle = loop(3400, 0.8, 0, 'bandpass', bed);
  const bird = () => { const t = c.currentTime, base = 2300 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4), pan = c.createStereoPanner(); pan.pan.value = Math.random() * 2 - 1; pan.connect(bed); for (let i = 0; i < n; i++) { const o = c.createOscillator(), g = c.createGain(), s = t + i * 0.13; o.frequency.setValueAtTime(base, s); o.frequency.exponentialRampToValueAtTime(base * (1.15 + Math.random() * 0.3), s + 0.05); o.frequency.exponentialRampToValueAtTime(base * 0.9, s + 0.1); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.03, s + 0.02); g.gain.linearRampToValueAtTime(0, s + 0.1); o.connect(g).connect(pan); o.start(s); o.stop(s + 0.12); } setTimeout(bird, 2500 + Math.random() * 7000); };
  setTimeout(bird, 1200);
  // Only make sound while the bazaar is the visible tab.
  document.addEventListener('visibilitychange', () => { if (document.hidden) void c.suspend(); else void c.resume(); });
  setInterval(() => { const on = useProgress.getState().ambience, talking = useGame.getState().talking || useGame.getState().ride; bed.gain.setTargetAtTime(on ? (talking ? 0.35 : 1) : 0, c.currentTime, 0.3); const near = Math.max(0, 1 - Math.hypot(live.x + 3.2, live.z - 4) / 6); kettle.gain.setTargetAtTime(near * near * 0.045, c.currentTime, 0.2); }, 200);
}
const fx = () => (ctx && useProgress.getState().ambience ? ctx : null);
export function step() { const c = fx(); if (!c) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = noise; f.type = 'lowpass'; f.frequency.value = 480 + Math.random() * 260; g.gain.setValueAtTime(0.11, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09); s.connect(f).connect(g).connect(c.destination); s.start(t, Math.random() * 2, 0.1); }
function tones(fs: number[], gap: number, len: number, vol: number) { const c = fx(); if (!c) return; fs.forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * gap; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t + len); o.connect(g).connect(c.destination); o.start(t); o.stop(t + len); }); }
export const tick = () => tones([660, 880], 0.06, 0.16, 0.05);
/** Something bursting far away. */
export function boom() { const c = fx(); if (!c) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + 0.1; s.buffer = noise; f.type = 'lowpass'; f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(120, t + 0.6); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.8); s.connect(f).connect(g).connect(c.destination); s.start(t, Math.random() * 2, 0.9); }
/** What an object sounds like when you touch it. */
export function touch(kind: 'horn' | 'bell' | 'clay' | 'moo' | 'soft') {
  if (kind === 'bell') return tones([1320, 1980, 2640], 0.004, 1.6, 0.06); if (kind === 'clay') return tones([410, 620], 0.02, 0.22, 0.1); if (kind === 'soft') return tick();
  const c = fx(); if (!c) return; const t = c.currentTime, moo = kind === 'moo';
  for (const at of moo ? [0] : [0, 0.2]) { const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), len = moo ? 1.3 : 0.14, s = t + at; o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = moo ? 480 : 1500; o.frequency.setValueAtTime(moo ? 125 : 430, s); if (moo) { o.frequency.linearRampToValueAtTime(165, s + 0.35); o.frequency.linearRampToValueAtTime(105, s + len); } g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(moo ? 0.16 : 0.07, s + (moo ? 0.2 : 0.01)); g.gain.linearRampToValueAtTime(0, s + len); o.connect(f).connect(g).connect(c.destination); o.start(s); o.stop(s + len); }
}
export const reward = () => tones([523, 659, 784, 1047, 1319], 0.095, 0.7, 0.085);
export function stopVoice() { voice?.pause(); voice = null; }
export function playVoice(b64: string) { stopVoice(); const a = new Audio('data:audio/mpeg;base64,' + b64); voice = a; return new Promise<void>((done, fail) => { a.onended = () => done(); a.onpause = () => done(); a.onerror = () => fail(new Error('audio')); a.play().catch(fail); }); }
