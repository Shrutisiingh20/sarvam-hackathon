import { CallError, post } from '@/lib/api';

export const micProblem = (e: unknown) => ((e as Error).name === 'NotAllowedError' ? 'The microphone is blocked. Allow it in your browser, or type.' : 'No microphone found. Type instead.');
/** Records one short answer. Call `stop` when they've finished, then `text` is what Saaras heard. */
export async function listen(): Promise<{ stop: () => void; text: Promise<string> }> {
  const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }), type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((t) => MediaRecorder.isTypeSupported(t));
  const r = new MediaRecorder(mic, type ? { mimeType: type } : undefined), parts: Blob[] = [], began = Date.now(), stop = () => { if (r.state === 'recording') r.stop(); }, limit = setTimeout(stop, 10000);
  r.ondataavailable = (e) => parts.push(e.data);
  const text = new Promise<Blob>((done) => { r.onstop = () => { clearTimeout(limit); mic.getTracks().forEach((t) => t.stop()); done(new Blob(parts, { type: r.mimeType.split(';')[0] })); }; })
    .then((b) => { if (Date.now() - began < 400) throw new CallError('That was too short. Tap, speak, then tap again.', 'short'); return post<{ text: string }>('transcribe', b); }).then((x) => x.text);
  r.start(); return { stop, text };
}
