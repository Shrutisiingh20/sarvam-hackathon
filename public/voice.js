import { request } from './net.js';

const LONGEST = 25000; // Saaras takes up to 30 seconds at a time
let stopCurrent = null;

export function stopMic() { stopCurrent?.(); }

// Tap to talk, tap to stop. Calls onText with what was said, in English.
export function micButton(button, onText, onError) {
  const label = button.textContent;
  let state = 'idle';
  const reset = () => { state = 'idle'; button.textContent = label; button.disabled = false; button.classList.remove('live'); };
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { button.hidden = true; return; }

  button.onclick = async () => {
    if (state === 'live') { stopCurrent?.(); return; }
    if (state !== 'idle') return;
    state = 'starting';
    stopCurrent?.();
    onError('');
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      reset();
      onError('The mic is blocked. Allow it in your browser settings.');
      return;
    }
    const type = ['audio/webm', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported(t));
    const recorder = new MediaRecorder(stream, type ? { mimeType: type } : {});
    const parts = [];
    recorder.ondataavailable = (event) => { if (event.data.size) parts.push(event.data); };
    const stop = () => { if (recorder.state !== 'inactive') recorder.stop(); };
    const limit = setTimeout(stop, LONGEST);
    recorder.onstop = async () => {
      clearTimeout(limit);
      if (stopCurrent === stop) stopCurrent = null;
      stream.getTracks().forEach((track) => track.stop());
      state = 'thinking';
      button.disabled = true;
      button.classList.remove('live');
      button.textContent = 'Listening back…';
      try {
        const audio = new Blob(parts, { type: recorder.mimeType });
        const { text } = await request('listen', { method: 'POST', headers: { 'Content-Type': audio.type }, body: audio });
        await onText(text);
      } catch (error) {
        onError(error.message);
      }
      reset();
    };
    stopCurrent = stop;
    recorder.start();
    state = 'live';
    button.classList.add('live');
    button.textContent = 'Tap when you’re done';
  };
}

/* Sound: one audio context, woken by a tap so phones allow it. */
let context, playing, meter, wave;
export function wakeSound() {
  if (!context) {
    context = new (window.AudioContext || window.webkitAudioContext)();
    meter = context.createAnalyser();
    meter.fftSize = 512;
    meter.connect(context.destination);
    wave = new Uint8Array(meter.fftSize);
  }
  if (context.state !== 'running') context.resume().catch(() => {});
}

// How loud the sound is right now, 0 to 1. The owl's beak follows it.
export function loudness() {
  if (!meter) return 0;
  meter.getByteTimeDomainData(wave);
  let sum = 0;
  for (const value of wave) sum += ((value - 128) / 128) ** 2;
  return Math.min(1, Math.sqrt(sum / wave.length) * 4);
}

// For short effects that shouldn't move anyone's mouth.
export const soundContext = () => context;

export function hush() { try { playing?.stop(); } catch { /* already stopped */ } }

async function playBytes(bytes, rate = 1) {
  hush();
  const buffer = await context.decodeAudioData(bytes);
  await new Promise((done) => {
    playing = context.createBufferSource();
    playing.buffer = buffer;
    playing.playbackRate.value = rate; // above 1 is squeakier
    playing.connect(meter);
    playing.onended = done;
    playing.start();
    setTimeout(done, (buffer.duration / rate) * 1000 + 500); // in case the phone pauses the sound
  });
}

export async function playBase64(base64, rate) {
  if (!base64 || !context) return;
  try { await playBytes(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)).buffer, rate); } catch (error) { console.error(error); }
}

export async function playFile(url) {
  if (!context) return;
  try { await playBytes(await (await fetch(url)).arrayBuffer()); } catch (error) { console.error(error); }
}
