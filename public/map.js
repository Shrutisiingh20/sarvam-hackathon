import { $, addPhoto, isWorkout, picture, stickers } from './app.js';
import { toast } from './net.js';

const STOPS = [
  { id: 'first', name: 'First Rep', activity: 'Push-ups', need: 1, task: 'Do 10 push-ups', after: [] },
  { id: 'gym', name: 'Midnight Gym', activity: 'Gym', need: 3, task: '3 gym sessions, any time of day', after: ['first'] },
  { id: 'road', name: 'The Open Road', activity: 'Cycling', need: 1, task: 'Go for a cycle ride', after: ['gym'] },
  { id: 'cage', name: 'The Cage', activity: 'MMA', need: 1, task: 'Go to an MMA class', after: ['gym'] },
  { id: 'treasure', name: 'Your Thing', need: 3, task: 'Go back to your favourite stop 3 more times', after: ['road', 'cage'] },
];

function progress() {
  const counted = stickers.filter((s) => isWorkout(s) && s.checked);
  const of = (activity) => counted.filter((s) => s.activity === activity);
  const done = new Set();
  return STOPS.map((stop) => {
    const open = !stop.after.length || stop.after.some((id) => done.has(id));
    const extra = STOPS.filter((s) => s.activity && done.has(s.id)).map((s) => of(s.activity).length - s.need);
    const have = Math.min(stop.need, stop.activity ? of(stop.activity).length : Math.max(0, ...extra));
    const complete = open && have >= stop.need;
    if (complete) done.add(stop.id);
    return { ...stop, open, have, complete, latest: stop.activity && of(stop.activity).sort((a, b) => b.at - a.at)[0] };
  });
}

let before = null;
function render() {
  const now = progress();
  if (before) {
    const finished = now.filter((s) => s.complete && !before.find((b) => b.id === s.id).complete);
    const opened = now.filter((s) => s.open && !before.find((b) => b.id === s.id).open).map((s) => s.name);
    if (finished.length) toast(`${finished.map((s) => s.name).join(' and ')} done.${opened.length ? ` Now open: ${opened.join(' and ')}.` : ''}`);
  }
  before = now;
  $('stops').replaceChildren(...now.map((stop) => {
    const item = document.createElement('li');
    item.className = `stop ${stop.id} ${stop.complete ? 'complete' : stop.open ? 'open' : 'locked'}`;
    const spot = document.createElement('div');
    spot.className = 'spot';
    if (stop.complete && stop.latest) spot.append(picture(stop.latest));
    else spot.textContent = stop.complete ? '★' : stop.open ? `${stop.have}/${stop.need}` : '?';
    const words = document.createElement('div');
    const title = document.createElement('h2');
    title.textContent = stop.name;
    const task = document.createElement('p');
    task.textContent = stop.open
      ? stop.task
      : `Finish ${stop.after.map((id) => STOPS.find((s) => s.id === id).name).join(' or ')} first`;
    words.append(title, task);
    if (stop.open && !stop.complete) {
      const button = document.createElement('button');
      button.className = 'secondary';
      button.textContent = 'Add a photo';
      button.onclick = () => addPhoto(stop.activity);
      words.append(button);
    }
    item.append(spot, words);
    return item;
  }));
}

let loaded = false;
document.addEventListener('loaded', () => { loaded = true; before = null; render(); });
document.addEventListener('stickers', () => { if (loaded) render(); });
render();
