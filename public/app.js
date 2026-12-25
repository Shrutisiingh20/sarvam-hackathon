import { cutOut, loadCutter, makeCanvas } from './cutout.js';
import { allStickers, saveSticker, removeSticker } from './store.js';
import { SEAL_ANGLE, drawMoon, drawPeel, drawSeal, sealed } from './sticker.js';
import { post, toast } from './net.js';
import { micButton, stopMic } from './voice.js';

const DAY_ENDS_AT = 4; // 4 am: a midnight workout belongs to the evening before
export const ACTIVITIES = ['Gym', 'MMA', 'Cycling', 'Push-ups', 'Tennis', 'Other'];

export const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((done) => setTimeout(done, calm ? 0 : ms));
const two = (n) => String(n).padStart(2, '0');
export const dayKey = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
export const dayOf = (d) => { const day = new Date(d); day.setHours(day.getHours() - DAY_ENDS_AT); return day; };
const clock = (d) => new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const tilt = (id) => (parseInt(id.slice(0, 4), 16) % 17) - 8;

export let stickers = [];
let shown = dayOf(new Date());
let current = null; // the sticker being made
let preset = null; // activity picked from the map
let attempt = 0;    // lets a closed or restarted cut-out stop quietly
const urls = new Map();

function animate(ms, step) {
  if (calm) { step(1); return Promise.resolve(); }
  return new Promise((done) => {
    const start = performance.now();
    const frame = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      step(t);
      t < 1 ? requestAnimationFrame(frame) : done();
    };
    requestAnimationFrame(frame);
  });
}

/* Calendar */

export function picture(sticker) {
  if (!urls.has(sticker.id)) urls.set(sticker.id, URL.createObjectURL(sticker.image));
  const img = new Image();
  img.src = urls.get(sticker.id);
  img.alt = '';
  return img;
}

const onDay = (key) => stickers.filter((s) => s.day === key).sort((a, b) => a.at - b.at);

export const isWorkout = (s) => !s.kind || s.kind === 'workout';

function render() {
  const year = shown.getFullYear(), month = shown.getMonth();
  $('month-name').textContent = shown.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const today = dayKey(dayOf(new Date()));
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const cells = [];
  for (let i = 0; i < lead; i++) {
    const blank = document.createElement('div');
    blank.className = 'cell';
    cells.push(blank);
  }
  let total = 0;
  for (let n = 1; n <= new Date(year, month + 1, 0).getDate(); n++) {
    const date = new Date(year, month, n), key = dayKey(date), list = onDay(key);
    total += list.filter((s) => isWorkout(s)).length;
    const cell = document.createElement(list.length ? 'button' : 'div');
    cell.className = 'cell';
    cell.dataset.day = key;
    if (key === today) { cell.classList.add('today'); cell.setAttribute('aria-current', 'date'); }
    const num = document.createElement('span');
    num.className = 'num';
    num.textContent = n;
    cell.append(num);
    list.forEach((sticker, i) => {
      const img = picture(sticker);
      const shift = (i - (list.length - 1) / 2) * Math.min(18, 40 / list.length);
      img.style.setProperty('--x', `${shift}%`);
      img.style.setProperty('--y', `${shift / 2}%`);
      img.style.setProperty('--r', `${tilt(sticker.id)}deg`);
      cell.append(img);
    });
    if (list.length) {
      const what = list.map((s) => s.activity).join(', ');
      cell.setAttribute('aria-label', `${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}: ${what}`);
      cell.onclick = () => openDay(key);
    }
    cells.push(cell);
  }
  $('days').replaceChildren(...cells);
  $('count').textContent = total ? `${total} ${total === 1 ? 'workout' : 'workouts'} this month` : 'No workouts this month yet.';
  document.dispatchEvent(new Event('stickers'));
}

function openDay(key) {
  const [y, m, d] = key.split('-').map(Number);
  $('day-name').textContent = new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  $('day-stickers').replaceChildren(...onDay(key).map((sticker) => {
    const figure = document.createElement('figure');
    const caption = document.createElement('figcaption');
    caption.textContent = sticker.kind === 'rest' ? 'Rest day' : `${sticker.activity}, ${clock(sticker.at)}`;
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${caption.textContent}`);
    remove.onclick = async () => {
      if (!confirm('Remove this sticker? You can’t undo this.')) return;
      await removeSticker(sticker.id);
      stickers = stickers.filter((s) => s !== sticker);
      URL.revokeObjectURL(urls.get(sticker.id));
      urls.delete(sticker.id);
      render();
      onDay(key).length ? openDay(key) : $('day').close();
    };
    figure.append(picture(sticker), caption);
    if (sticker.photo && !sticker.checked) figure.append(recheck(sticker, key));
    figure.append(remove);
    return figure;
  }));
  if (!$('day').open) $('day').showModal();
}

function recheck(sticker, key) {
  const button = document.createElement('button');
  button.textContent = 'Not on the map. Check again';
  button.onclick = async () => {
    button.disabled = true;
    button.textContent = 'Checking…';
    try {
      // The untouched photo, because the sticker has the activity written on it.
      const { match, seen } = await post('check-photo', { image: sticker.photo, activity: sticker.activity });
      if (!match) { toast(`Looks like ${seen}, not ${sticker.activity}.`); openDay(key); return; }
      sticker.checked = true;
      delete sticker.photo;
      await saveSticker(sticker);
      render();
      openDay(key);
      toast('Matched. It counts on the map now.');
    } catch (error) {
      toast(error.message);
      openDay(key);
    }
  };
  return button;
}

function turnMonth(by) {
  shown = new Date(shown.getFullYear(), shown.getMonth() + by, 1);
  render();
}

/* Making a sticker */

export async function readPhoto(file, max = 1280) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = makeCanvas(bitmap.width * scale, bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

export function asJpeg(source, max = 900) {
  const scale = Math.min(1, max / Math.max(source.width, source.height));
  const canvas = makeCanvas(source.width * scale, source.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.85);
}

function fail(message) {
  $('studio-status').textContent = message;
  $('stage').querySelector('.photo')?.classList.remove('waiting');
  $('retry').hidden = false;
}

async function startStudio(file) {
  const mine = ++attempt;
  const stale = () => mine !== attempt;
  current = null;
  $('stage').replaceChildren();
  $('details').hidden = true;
  $('retry').hidden = true;
  $('studio-status').textContent = 'Getting the scissors…';
  if (!$('studio').open) $('studio').showModal();

  let photo;
  try {
    photo = await readPhoto(file);
  } catch {
    if (!stale()) fail('That photo won’t open. Try a JPG or PNG.');
    return;
  }
  if (stale()) return;
  const frame = document.createElement('div');
  frame.className = 'photo waiting';
  frame.style.width = `min(100%, ${(46 * photo.width) / photo.height}dvh)`;
  frame.append(photo);
  $('stage').append(frame);

  try {
    await loadCutter();
  } catch (error) {
    console.error(error);
    if (!stale()) fail('The scissors didn’t load. Check your connection and try again.');
    return;
  }
  await wait(50); // let the photo paint before the heavy work
  if (stale()) return;

  let cut;
  try {
    cut = await cutOut(photo);
  } catch (error) {
    console.error(error);
    if (!stale()) fail('That cut went wrong. Try another photo.');
    return;
  }
  if (stale()) return;
  if (!cut) { fail('Couldn’t find you in this photo. Try one that shows more of you.'); return; }

  frame.classList.remove('waiting');
  $('studio-status').textContent = 'Cutting you out…';
  await snip(frame, photo, cut);
  if (stale()) return;

  const { sticker, box } = cut;
  sticker.className = 'sticker';
  Object.assign(sticker.style, {
    left: `${(box.x / photo.width) * 100}%`,
    top: `${(box.y / photo.height) * 100}%`,
    width: `${(box.w / photo.width) * 100}%`,
  });
  frame.append(sticker);
  frame.classList.add('cut');
  await wait(500);
  if (stale()) return;

  current = { frame, sticker, photo };
  $('studio-status').textContent = 'That’s a sticker.';
  const now = new Date();
  $('when').value = $('when').max = `${dayKey(now)}T${two(now.getHours())}:${two(now.getMinutes())}`;
  $('form-error').textContent = '';
  $('anyway').hidden = true;
  if (preset) pick(preset);
  $('details').hidden = false;
}

async function snip(frame, photo, { path }) {
  const unit = photo.width / (photo.getBoundingClientRect().width || photo.width);
  frame.insertAdjacentHTML('beforeend', `
    <svg viewBox="0 0 ${photo.width} ${photo.height}" aria-hidden="true">
      <path class="line" d="${path}" fill="none" stroke="#fff" stroke-width="${3 * unit}" stroke-linejoin="round"/>
      <g class="scissors">
        ${[1, -1].map((side) => `
          <g class="blade" data-side="${side}"><g transform="scale(1 ${side})">
            <path d="M-3-2 24-1Q27 0 24 1L-3 3Z" fill="#dfe7ec" stroke="#14213d" stroke-width="1.2"/>
            <path d="M-2 1-11 6" stroke="#d92b25" stroke-width="4" stroke-linecap="round"/>
            <ellipse cx="-17" cy="9" rx="7" ry="5" transform="rotate(-28 -17 9)" fill="none" stroke="#d92b25" stroke-width="3.5"/>
          </g></g>`).join('')}
        <circle r="1.8" fill="#14213d"/>
      </g>
    </svg>`);
  const svg = frame.querySelector('svg');
  const line = svg.querySelector('.line');
  const scissors = svg.querySelector('.scissors');
  const blades = svg.querySelectorAll('.blade');
  const length = line.getTotalLength();
  line.style.strokeDasharray = length;
  await animate(2600, (t) => {
    const at = length * t;
    const p = line.getPointAtLength(at);
    const a = line.getPointAtLength(Math.max(0, at - 6 * unit));
    const b = line.getPointAtLength(Math.min(length, at + 6 * unit));
    const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    const gape = 4 + 18 * Math.abs(Math.sin(t * Math.PI * 14));
    line.style.strokeDashoffset = length - at;
    scissors.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${angle}) scale(${1.5 * unit})`);
    blades.forEach((blade) => blade.setAttribute('transform', `rotate(${gape * blade.dataset.side})`));
  });
  svg.remove();
}

function pick(activity) {
  const known = ACTIVITIES.includes(activity) ? activity : 'Other';
  document.querySelector(`[name="activity"][value="${known}"]`).checked = true;
  $('other').hidden = known !== 'Other';
  if (known === 'Other') $('other').value = activity === 'Other' ? '' : activity;
}

// Saves a finished picture straight to a day, without the photo steps.
export async function addSticker({ canvas, ...rest }) {
  const image = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.9));
  const now = new Date();
  const entry = { id: crypto.randomUUID(), day: dayKey(dayOf(now)), at: now.getTime(), image, ...rest };
  await saveSticker(entry);
  stickers.push(entry);
  render();
}

export function addPhoto(activity) {
  preset = activity ?? null;
  $('file').click();
}

async function stickIt(activity, at, checked) {
  const { frame, sticker } = current;
  const label = activity.toUpperCase(), time = clock(at);
  const done = sealed(sticker, label, time);

  // Thump the seal onto the sticker before it leaves the photo.
  const ratio = sticker.getBoundingClientRect().width / sticker.width;
  const { x, y, r } = done.seal;
  const seal = makeCanvas(r * 2 + 4, r * 2 + 4);
  const s = seal.getContext('2d');
  s.translate(seal.width / 2, seal.height / 2);
  s.rotate(SEAL_ANGLE);
  drawSeal(s, r, label, time);
  seal.className = 'seal';
  Object.assign(seal.style, {
    left: `${sticker.offsetLeft + (x - seal.width / 2) * ratio}px`,
    top: `${sticker.offsetTop + (y - seal.height / 2) * ratio}px`,
    width: `${seal.width * ratio}px`,
  });
  frame.append(seal);
  await wait(200);
  navigator.vibrate?.(30);
  await wait(450);

  const blob = await new Promise((resolve) => done.canvas.toBlob(resolve, 'image/webp', 0.9));
  if (!blob) throw new Error('Could not save the image');
  const day = dayOf(at);
  const entry = { id: crypto.randomUUID(), day: dayKey(day), at: at.getTime(), activity, image: blob, kind: 'workout', checked };
  if (!checked && ACTIVITIES.slice(0, -1).includes(activity)) entry.photo = asJpeg(current.photo);
  await saveSticker(entry);

  const from = sticker.getBoundingClientRect();
  $('studio').close();
  document.dispatchEvent(new Event('show-calendar')); // the sticker lands there, even from the map
  shown = day;
  render();
  await fly(done.canvas, from, ratio, entry);
  stickers.push(entry);
  render();
  document.dispatchEvent(new Event('sticker-landed'));
}

async function fly(image, from, ratio, entry) {
  if (calm) return;
  const cell = document.querySelector(`[data-day="${entry.day}"]`);
  cell.scrollIntoView({ block: 'center', behavior: 'instant' });
  const to = cell.getBoundingClientRect();
  const w = image.width * ratio, h = image.height * ratio;
  const fit = Math.min((to.width * 1.12) / w, (to.height * 1.12) / h);
  const room = 1.5; // space around the sticker for the curling edge
  const dpr = Math.min(2, devicePixelRatio || 1);
  const canvas = makeCanvas(w * room * dpr, h * room * dpr);
  canvas.className = 'flying';
  canvas.style.width = `${w * room}px`;
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  const start = { x: from.left + w / 2, y: from.top + h / 2 };
  const end = { x: to.left + to.width / 2, y: to.top + to.height / 2 };

  await animate(1500, (t) => {
    // Peel up, travel, then roll flat onto the day.
    const fold = t < 0.35 ? ease(t / 0.35) : t < 0.7 ? 1 : 1 - ease((t - 0.7) / 0.3);
    const go = ease(Math.min(1, Math.max(0, (t - 0.25) / 0.5)));
    const scale = 1 + (fit - 1) * go;
    const x = start.x + (end.x - start.x) * go;
    const y = start.y + (end.y - start.y) * go - Math.sin(go * Math.PI) * 60;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.translate((canvas.width - w * dpr) / 2, (canvas.height - h * dpr) / 2);
    ctx.scale(ratio * dpr, ratio * dpr);
    drawPeel(ctx, image, fold * 0.45);
    canvas.style.transform = `translate(${x}px, ${y}px) rotate(${tilt(entry.id) * go}deg) scale(${scale}) translate(-50%, -50%)`;
    document.dispatchEvent(new CustomEvent('sticker-flying', { detail: { x, y } }));
  });
  navigator.vibrate?.(20);
  canvas.remove();
}

/* Wiring */

$('activities').innerHTML = ACTIVITIES.map((name) =>
  `<label><input type="radio" name="activity" value="${name}"><span>${name}</span></label>`).join('');
$('activities').onchange = (event) => {
  $('anyway').hidden = true;
  $('form-error').textContent = '';
  $('other').hidden = event.target.value !== 'Other';
  if (!$('other').hidden) $('other').focus();
};

$('details').onsubmit = (event) => { event.preventDefault(); submit(false); };
$('anyway').onclick = () => submit(true);

async function submit(skipCheck) {
  if (!current) return;
  const picked = document.querySelector('[name="activity"]:checked')?.value;
  const activity = picked === 'Other' ? $('other').value.trim() : picked;
  const at = new Date($('when').value);
  if (!activity) { $('form-error').textContent = 'Pick what you did.'; return; }
  if (at > new Date()) { $('form-error').textContent = 'That time hasn’t happened yet. Pick an earlier one.'; return; }
  $('form-error').textContent = '';
  $('anyway').hidden = true;
  const button = $('details').querySelector('[type="submit"]');
  button.disabled = true;
  try {
    const mine = attempt;
    let checked = false, note = '';
    if (!skipCheck && picked !== 'Other') {
      button.textContent = 'Checking your photo…';
      try {
        const { match, seen } = await post('check-photo', { image: asJpeg(current.photo), activity });
        if (mine !== attempt) return;
        if (!match) {
          $('form-error').textContent = `That looks like ${seen}, not ${activity}. Change it, or stick it on without map credit.`;
          $('anyway').hidden = false;
          return;
        }
        checked = true;
      } catch (error) {
        if (mine !== attempt) return;
        note = 'Photo not checked, so it’s not on the map yet. Tap the day to try again.';
      }
    }
    await stickIt(activity, at, checked);
    if (note) toast(note);
  } catch (error) {
    console.error(error);
    $('stage').querySelector('.seal')?.remove();
    $('form-error').textContent = 'Your sticker didn’t save. Try again.';
  } finally {
    button.disabled = false;
    button.textContent = 'Stick it on';
  }
}

$('add').onclick = () => addPhoto();
$('retry').onclick = () => $('file').click();
micButton($('say-log'), async (said) => {
  const now = new Date();
  const local = `${dayKey(now)}T${two(now.getHours())}:${two(now.getMinutes())}`;
  const day = now.toLocaleDateString('en-US', { weekday: 'long' });
  const { activity, when } = await post('understand', { kind: 'log', text: said, now: `${day} ${local}` });
  if (activity) pick(activity);
  if (when) $('when').value = when;
  $('anyway').hidden = true;
  $('form-error').textContent = activity || when ? '' : 'Didn’t get that. Pick it below.';
}, (message) => { $('form-error').textContent = message; });
$('rest').onclick = async () => {
  const today = dayKey(dayOf(new Date()));
  if (stickers.some((s) => s.day === today && s.kind === 'rest')) { toast('Today already has a rest sticker.'); return; }
  try {
    shown = dayOf(new Date());
    await addSticker({ canvas: drawMoon(), activity: 'Rest', kind: 'rest' });
  } catch { toast('Your sticker didn’t save. Try again.'); }
};
export const shownMonth = () => shown;
$('file').onchange = () => {
  const [file] = $('file').files;
  $('file').value = '';
  if (file) startStudio(file);
};
$('studio').onclose = () => { attempt++; stopMic(); };
$('prev').onclick = () => turnMonth(-1);
$('next').onclick = () => turnMonth(1);
document.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => b.closest('dialog').close(); });

render();
allStickers().then((saved) => { stickers = saved; render(); document.dispatchEvent(new Event('loaded')); }).catch((error) => {
  console.error(error);
  $('count').textContent = 'Your stickers didn’t load. Refresh to try again.';
});
