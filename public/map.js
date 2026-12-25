import { $, addPhoto, isWorkout, picture, stickers } from './app.js';
import { toast } from './net.js';
import { BOARD, PLACES, drawTrail, nextRoad, paintRoad } from './trail.js';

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

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const trail = $('trail'), canvas = $('map-owl');
const PACE = 130; // how far the owl walks in a second, on the 360-wide board
const read = () => { try { return JSON.parse(localStorage.getItem('trail')); } catch { return null; } };

// Where the owl is, the roads it has walked, and the stops it has already celebrated.
const trip = { at: 'start', walked: [], done: [], ...read() };
if (!PLACES[trip.at]) trip.at = 'start';
const save = () => localStorage.setItem('trail', JSON.stringify(trip));

let now = progress(), before = null, loaded = false;
let picked = null, goal = null, walking = false, owl = null;
const stopAt = (id) => now.find((s) => s.id === id);
const isOpen = (id) => Boolean(stopAt(id)?.open);

/* ---------- Stops and the card ---------- */

const place = (element, [x, y]) => {
  element.style.left = `${(x / BOARD.width) * 100}%`;
  element.style.top = `${(y / BOARD.height) * 100}%`;
};

function render() {
  now = progress();
  if (before) {
    const finished = now.filter((s) => s.complete && !before.find((b) => b.id === s.id).complete);
    const opened = now.filter((s) => s.open && !before.find((b) => b.id === s.id).open).map((s) => s.name);
    if (finished.length) toast(`${finished.map((s) => s.name).join(' and ')} done.${opened.length ? ` Now open: ${opened.join(' and ')}.` : ''}`);
  }
  before = now;
  picked ??= (now.find((s) => s.open && !s.complete) ?? now.at(-1)).id;

  $('stops').replaceChildren(...now.map((stop) => {
    const item = document.createElement('li');
    item.className = `stop ${stop.complete ? 'complete' : stop.open ? 'open' : 'locked'}`;
    place(item, PLACES[stop.id].mark);
    const button = document.createElement('button');
    button.dataset.stop = stop.id;
    button.setAttribute('aria-pressed', stop.id === picked);
    button.setAttribute('aria-label', `${stop.name}, ${stop.complete ? 'done' : stop.open ? `${stop.have} of ${stop.need}` : 'locked'}`);
    const spot = document.createElement('span');
    spot.className = 'spot';
    if (stop.complete && stop.latest) spot.append(picture(stop.latest));
    else spot.textContent = stop.complete ? '★' : stop.open ? `${stop.have}/${stop.need}` : '?';
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = stop.name;
    button.append(spot, name);
    button.onclick = () => { pick(stop.id); if (stop.open) walkTo(stop.id); };
    item.append(button);
    return item;
  }));
  if (!walking) settle();
  renderCard();
}

function pick(id) {
  picked = id;
  document.querySelectorAll('[data-stop]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.stop === id));
  renderCard();
}

function renderCard() {
  const stop = stopAt(picked);
  const title = document.createElement('h2');
  title.textContent = stop.name;
  const task = document.createElement('p');
  task.textContent = stop.open
    ? stop.task
    : `Finish ${stop.after.map((id) => STOPS.find((s) => s.id === id).name).join(' or ')} first`;
  const parts = [title, task];
  if (stop.open && !stop.complete) {
    const button = document.createElement('button');
    button.className = 'primary';
    button.textContent = 'Add a photo';
    button.onclick = () => addPhoto(stop.activity);
    parts.push(button);
  }
  $('stop-card').replaceChildren(...parts);
}

/* ---------- The owl's walk ---------- */

function settle() {
  place(canvas, PLACES[trip.at].at);
  trail.querySelectorAll('[data-road]').forEach(({ dataset: { road } }) => {
    const ends = road.split('-');
    paintRoad(trail, road, trip.walked.includes(road) && ends.every((id) => id === 'start' || isOpen(id)) ? 1 : 0);
  });
}

// Keep the owl on screen while it walks, until the person scrolls for themselves.
let follow = false;
['wheel', 'touchmove', 'keydown'].forEach((name) => addEventListener(name, () => { follow = false; }, { passive: true }));

function stroll({ road, back }) {
  const fresh = !trip.walked.includes(road.id);
  const time = (road.length / PACE) * 1000;
  return new Promise((done) => {
    const start = performance.now();
    const frame = (moment) => {
      const part = calm || $('view-map').hidden ? 1 : Math.min(1, Math.max(0, (moment - start) / time));
      const [x, y] = road.point(back ? 1 - part : part);
      const [ax, ay] = road.point(back ? 1 - part - 0.03 : part + 0.03);
      place(canvas, [x, y]);
      if (part < 0.97) owl?.stroll(Math.atan2(ax - x, ay - y));
      if (fresh) paintRoad(trail, road.id, part, back);
      if (follow) {
        const box = trail.getBoundingClientRect();
        const target = scrollY + box.top + (y / BOARD.height) * box.height - innerHeight * 0.45;
        scrollTo({ top: scrollY + (target - scrollY) * 0.08, behavior: 'instant' });
      }
      part < 1 ? requestAnimationFrame(frame) : done();
    };
    requestAnimationFrame(frame);
  });
}

// Tapping another stop on the way changes the goal, and the owl turns at the next stop.
async function walkTo(id) {
  goal = id;
  if (walking) return;
  walking = true;
  follow = !calm;
  while (trip.at !== goal) {
    const next = nextRoad(trip.at, goal, isOpen);
    if (!next) break;
    await stroll(next);
    trip.at = next.there;
    if (!trip.walked.includes(next.road.id)) trip.walked.push(next.road.id);
    save();
  }
  owl?.stroll(null);
  walking = false;
  settle();
}

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
let loading = null;
function wakeOwl() {
  loading ??= import('./owl.js').then(({ createOwl }) => { owl = createOwl(canvas, 'walk'); }).catch((error) => {
    console.error(error);
    canvas.hidden = true; // the map works fine without it
  });
  return loading;
}

// Opening the map: celebrate anything new, then walk to the next open stop.
let visiting = false;
async function visit() {
  if (!loaded || visiting || walking || $('view-map').hidden) return;
  visiting = true;
  try {
    await wakeOwl();
    if ($('view-map').hidden) return;
    const news = now.filter((s) => s.complete && !trip.done.includes(s.id));
    trip.done = now.filter((s) => s.complete).map((s) => s.id);
    save();
    const here = stopAt(trip.at);
    if (here && !here.open) { trip.at = 'start'; settle(); } // a removed sticker locked this stop
    if (news.length && trip.at !== 'start') { owl?.cheer(); await wait(2200); }
    const stay = here?.open && (!here.complete || !news.length);
    if (!stay) {
      const next = now.find((s) => s.open && !s.complete) ?? now.at(-1);
      pick(next.id);
      await walkTo(next.id);
      if (news.length && next.complete) owl?.cheer(); // the whole map is done
    } else pick(trip.at);
  } finally {
    visiting = false;
  }
}

trail.insertAdjacentHTML('afterbegin', drawTrail());
document.addEventListener('loaded', () => { loaded = true; before = null; picked = null; render(); visit(); });
document.addEventListener('stickers', () => { if (loaded) render(); });
document.addEventListener('view', (event) => { if (event.detail === 'map') visit(); });
render();
