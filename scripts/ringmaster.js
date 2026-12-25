// Records the ringmaster's fixed lines once, so fights don't pay for them every time.
import { writeFile } from 'node:fs/promises';
import { speak } from '../api/_sarvam.js';
import { RINGMASTER } from '../public/ringmaster.js';

await Promise.all(Object.entries(RINGMASTER).map(async ([id, line]) => {
  await writeFile(new URL(`../public/audio/${id}.mp3`, import.meta.url), Buffer.from(await speak(line, 'shubh_enhi_ads', { temperature: 0.9 }), 'base64'));
  console.log(id);
}));
