// Clink's sounds, made in code: coins, clay, crunching and cracks.
import { soundContext } from './voice.js';

const live = () => { const c = soundContext(); return c?.state === 'running' ? c : null; };
const buzz = (pattern) => navigator.vibrate?.(pattern); // Android only; iPhones ignore it

function tone(c, { from, to = from, length, volume, at = 0, type = 'sine' }) {
  const start = c.currentTime + at, osc = c.createOscillator(), gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(c.destination);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

let hiss;
function noise(c, { pitch, narrow = 1, length, volume, at = 0 }) {
  if (!hiss) {
    hiss = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const start = c.currentTime + at, source = c.createBufferSource(), filter = c.createBiquadFilter(), gain = c.createGain();
  source.buffer = hiss;
  filter.type = 'bandpass';
  filter.frequency.value = pitch;
  filter.Q.value = narrow;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(filter).connect(gain).connect(c.destination);
  source.start(start, Math.random() * 0.7, length + 0.02);
}

const clinkAt = (c, at, volume) => {
  const pitch = 2100 + Math.random() * 900;
  [1, 1.52, 2.41, 3.18].forEach((ratio, i) => tone(c, { from: pitch * ratio, length: 0.34 - i * 0.06, volume: volume / (i + 1), at }));
};
const knockAt = (c, at, volume) => {
  tone(c, { from: 310, to: 130, length: 0.13, volume, at });
  noise(c, { pitch: 900, narrow: 2, length: 0.05, volume: volume * 0.6, at });
};

export const sounds = {
  press() { const c = live(); buzz(8); if (c) knockAt(c, 0, 0.16); },
  bite() { const c = live(); buzz(18); if (c) { clinkAt(c, 0, 0.13); knockAt(c, 0.03, 0.2); } },
  crunch() {
    const c = live();
    buzz([10, 40, 10]);
    if (c) for (let i = 0; i < 4; i++) noise(c, { pitch: 1100 + Math.random() * 2200, narrow: 0.9, length: 0.07, volume: 0.3, at: i * 0.035 + Math.random() * 0.02 });
  },
  gulp() { const c = live(); buzz(30); if (c) { tone(c, { from: 420, to: 95, length: 0.2, volume: 0.3 }); tone(c, { from: 160, to: 340, length: 0.09, volume: 0.16, at: 0.2 }); } },
  rattle(coins = 4) {
    const c = live();
    buzz([12, 30, 12, 30, 12]);
    if (!c) return;
    knockAt(c, 0, 0.28);
    for (let i = 0; i < coins; i++) clinkAt(c, 0.03 + i * 0.055 + Math.random() * 0.03, 0.06);
  },
  stack(level) { const c = live(); buzz(6); if (c) { const pitch = 1500 * 1.075 ** level; [1, 2.4].forEach((ratio, i) => tone(c, { from: pitch * ratio, length: 0.16, volume: 0.07 / (i + 1) })); } },
  smash() {
    const c = live();
    buzz([140, 40, 60, 30, 60, 30, 40]);
    if (!c) return;
    noise(c, { pitch: 700, narrow: 0.4, length: 0.5, volume: 0.9 });
    tone(c, { from: 190, to: 45, length: 0.45, volume: 0.6 });
    for (let i = 0; i < 16; i++) noise(c, { pitch: 1800 + Math.random() * 4200, narrow: 4, length: 0.07, volume: 0.45 * (1 - i / 20), at: 0.02 + (i * i) / 260 });
    for (let i = 0; i < 14; i++) clinkAt(c, 0.3 + Math.random() * 0.85, 0.06);
  },
  glue() { const c = live(); buzz([10, 60, 20]); if (c) { tone(c, { from: 200, to: 760, length: 0.8, volume: 0.1, type: 'triangle' }); [1, 1.25, 1.5, 2].forEach((r, i) => tone(c, { from: 880 * r, length: 0.7, volume: 0.07, at: 0.85 + i * 0.07 })); } },
  crack() {
    const c = live();
    buzz([60, 40, 90]);
    if (!c) return;
    for (let i = 0; i < 6; i++) noise(c, { pitch: 2600 + Math.random() * 2600, narrow: 3, length: 0.05, volume: 0.6, at: i * 0.05 * (1 + Math.random()) });
    knockAt(c, 0, 0.4);
  },
};
