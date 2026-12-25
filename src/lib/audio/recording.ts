// The player's own recordings, kept only in this tab's memory and forgotten when the conversation ends.
const RATE = 24000, LONGEST = 14; // the voice service takes clips of up to 15 seconds
let mine = new Float32Array(0);
export const forgetVoice = () => { mine = new Float32Array(0); };
export async function rememberVoice(recording: Blob) {
  try {
    const heard = (await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await recording.arrayBuffer())).getChannelData(0), all = new Float32Array(mine.length + heard.length);
    all.set(mine); all.set(heard, mine.length); mine = all.slice(-RATE * LONGEST); return mine.length >= RATE;
  } catch { return mine.length >= RATE; }
}
/** Those recordings as one WAV file. */
export function myVoice() {
  const v = new DataView(new ArrayBuffer(44 + mine.length * 2)), text = (at: number, s: string) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF'); v.setUint32(4, 36 + mine.length * 2, true); text(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); text(36, 'data'); v.setUint32(40, mine.length * 2, true);
  mine.forEach((s, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true));
  return new Blob([v.buffer], { type: 'audio/wav' });
}
/** Shrinks a photo so it uploads quickly and stays readable. */
export async function smaller(photo: Blob) {
  const b = await createImageBitmap(photo), k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
  c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height); return new Promise<Blob>((ok, no) => c.toBlob((x) => (x ? ok(x) : no(new Error('photo'))), 'image/jpeg', 0.86));
}
