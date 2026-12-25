// The owl on the calendar: watches stickers fly in, cheers when they land, and sleeps on rest days.
import { $, dayKey, dayOf, stickers } from './app.js';

const canvas = $('home-owl');

async function moveIn() {
  const { createOwl } = await import('./owl.js');
  const owl = createOwl(canvas, 'peek');
  let resting = false;

  const checkRest = () => {
    const today = dayKey(dayOf(new Date()));
    const list = stickers.filter((s) => s.day === today);
    const rest = list.length > 0 && list.every((s) => s.kind === 'rest');
    if (rest !== resting) owl.setAsleep(rest); // only on a change, so a tap can still wake it
    resting = rest;
  };
  document.addEventListener('stickers', checkRest);
  checkRest();

  document.addEventListener('sticker-flying', (event) => owl.lookTo(event.detail.x, event.detail.y));
  document.addEventListener('sticker-landed', () => {
    canvas.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    owl.cheer();
  });
}

moveIn().catch((error) => {
  console.error(error);
  canvas.hidden = true; // the calendar works fine without it
});
