import { post, request } from './net.js';
import { hush, loudness, micButton, playBase64, stopMic, wakeSound } from './voice.js';
import { createPig } from './pig.js';
import { sounds } from './clink-sounds.js';

const $ = (id) => document.getElementById(id);
const money = (n) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const add = (list) => Math.round(list.reduce((sum, m) => sum + m.amount, 0) * 100) / 100;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const SQUEAK = 1.16;
const KINDS = {
  coffee: 'Coffee and drinks', delivery: 'Food delivery', eating: 'Eating out', groceries: 'Groceries', travel: 'Travel',
  shopping: 'Shopping', bills: 'Bills', fun: 'Fun', health: 'Health', other: 'Everything else',
};

/* ---------- What he's eaten, kept in this browser ---------- */

let saved = { limit: null, meals: [] };
try { saved = { ...saved, ...JSON.parse(localStorage.getItem('clink')) }; } catch { /* start fresh */ }
const save = () => {
  try { localStorage.setItem('clink', JSON.stringify(saved)); } catch { problem('This browser won’t save meals. Check its storage settings.'); }
};

function thisWeek() {
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return saved.meals.filter((m) => new Date(m.at) >= monday);
}

function byKind(meals) {
  const kinds = {};
  for (const m of meals) {
    kinds[m.category] ??= { times: 0, total: 0 };
    kinds[m.category].times += 1;
    kinds[m.category].total = Math.round((kinds[m.category].total + m.amount) * 100) / 100;
  }
  return kinds;
}

/* ---------- The screen ---------- */

const pig = createPig($('pig'), {
  mouthLevel: loudness,
  onBite: () => sounds.bite(),
});

const problem = (message) => { $('error').textContent = message; };

function speakBubble(line) {
  const bubble = $('bubble');
  bubble.textContent = line;
  bubble.classList.remove('pop');
  void bubble.offsetWidth; // restarts the pop
  bubble.classList.add('pop');
}

let lastCrack = 0;
function refresh({ loud = false } = {}) {
  const total = add(thisWeek());
  $('total').textContent = money(total);
  $('limit').textContent = saved.limit ? `of ${money(saved.limit)}` : 'Set a weekly limit';
  // Hairline cracks from 75% of the limit, nearly in pieces at 150%.
  const ratio = saved.limit ? total / saved.limit : 0;
  const level = Math.min(1, Math.max(0, (ratio - 0.75) / 0.75));
  if (loud && level > lastCrack + 0.01) { sounds.crack(); pig.kick(4); }
  lastCrack = level;
  pig.crack(level);
  pig.face(ratio > 1 ? 'worried' : 'idle');
}

/* ---------- Feeding ---------- */

let busy = false, pending = '';
function setBusy(value) {
  busy = value;
  for (const id of ['talk', 'bill', 'limit', 'belly']) $(id).disabled = value;
  $('type').querySelector('button').disabled = value;
}

async function chewUntil(promise) {
  pig.open(false);
  pig.chew(true);
  sounds.crunch();
  const noise = setInterval(sounds.crunch, 420);
  try {
    const [result] = await Promise.all([promise, wait(900)]);
    return result;
  } finally {
    clearInterval(noise);
    pig.chew(false);
  }
}

// He starts thinking while the food is still in the air, so there's less waiting.
async function feed(answer, toss) {
  if (toss) {
    pig.open(true);
    await toss();
  }
  const result = await chewUntil(answer);
  if (result.kind === 'meal') {
    const at = new Date().toISOString();
    saved.meals.push(...result.meals.map((m) => ({ id: crypto.randomUUID(), at, ...m })));
    save();
    sounds.gulp();
    pig.kick(3);
    refresh({ loud: true });
    if (lastCrack === 0) pig.face(result.meals.some((m) => m.treat) ? 'happy' : 'smug');
  }
  speakBubble(result.line);
  return result;
}

const week = () => ({ eaten: byKind(thisWeek()), limit: saved.limit });

async function run(task) {
  if (busy) return;
  setBusy(true);
  problem('');
  hush();
  let result;
  try { result = await task(); } catch (error) {
    pig.open(false);
    problem(error.message);
  }
  setBusy(false);
  if (result?.audio) await playBase64(result.audio, SQUEAK);
  if (!busy) refresh();
}

const tell = (words) => run(async () => {
  const text = pending ? `${pending}. It cost ${words}` : words;
  pig.look(0, 0);
  const answer = post('feed', { text, week: week() });
  answer.catch(() => {}); // reported once he's finished chewing
  const heardAmount = /\d/.test(text);
  const result = await feed(answer, heardAmount ? () => pig.feedCoins(4) : null);
  pending = result.kind === 'ask' ? text : '';
  if (result.kind === 'ask') $('words').placeholder = 'How much?';
  else $('words').placeholder = 'Coffee, 180';
  $('words').value = '';
  return result;
});

async function shrink(file) {
  let photo;
  try { photo = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw new Error('That photo won’t open. Try another.'); }
  const scale = Math.min(1, 1800 / Math.max(photo.width, photo.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(photo.width * scale), height: Math.round(photo.height * scale) });
  canvas.getContext('2d').drawImage(photo, 0, 0, canvas.width, canvas.height);
  photo.close();
  return canvas;
}

async function readBill(image) {
  const { job } = await post('bill', { image });
  for (let i = 0; i < 40; i++) {
    await wait(1000);
    const result = await request(`bill?job=${encodeURIComponent(job)}`);
    if (result.status === 'done') return result.bill;
  }
  throw new Error('That bill took too long. Try again, or tell him the amount.');
}

const giveBill = (file) => run(async () => {
  const photo = await shrink(file);
  pending = '';
  $('words').placeholder = 'Coffee, 180';
  const answer = readBill(photo.toDataURL('image/jpeg', 0.85)).then((bill) => post('feed', { bill, week: week() }));
  answer.catch(() => {});
  speakBubble('Ooh. Paper.');
  return feed(answer, () => pig.feedBill(photo));
});

/* ---------- Buttons ---------- */

document.addEventListener('pointerdown', (event) => {
  wakeSound();
  if (event.target.closest('button')) sounds.press();
});

// The mic button re-enables itself, so put it back to sleep while he eats.
micButton($('talk'), (text) => { tell(text); setTimeout(() => setBusy(busy)); }, problem);
$('talk').addEventListener('click', () => hush());
$('bill').onclick = () => { stopMic(); $('file').click(); };
$('file').onchange = () => {
  const [file] = $('file').files;
  $('file').value = '';
  if (file) giveBill(file);
};
$('type').onsubmit = (event) => {
  event.preventDefault();
  wakeSound();
  const words = $('words').value.trim();
  if (words) tell(words); else problem('Type what you spent, like “coffee, 180”.');
};

$('limit').onclick = () => {
  $('limit-value').value = saved.limit ?? '';
  $('limit-box').returnValue = '';
  $('limit-box').showModal();
};
$('limit-box').onclose = () => {
  const value = Math.round(Number($('limit-value').value));
  if ($('limit-box').returnValue !== 'save' || !(value > 0)) return;
  saved.limit = value;
  save();
  refresh({ loud: true });
};

function showBelly() {
  const meals = thisWeek();
  const kinds = Object.entries(byKind(meals)).sort((a, b) => b[1].total - a[1].total);
  const most = kinds[0]?.[1].total;
  $('kinds').replaceChildren(...kinds.map(([id, { total }]) => {
    const row = document.createElement('li'), bar = document.createElement('i');
    bar.style.width = `${(total / most) * 100}%`;
    row.append(Object.assign(document.createElement('span'), { textContent: KINDS[id] ?? KINDS.other }), Object.assign(document.createElement('span'), { textContent: money(total) }), bar);
    return row;
  }));
  $('meals').replaceChildren(...meals.toReversed().map((m) => {
    const row = document.createElement('li'), name = document.createElement('span');
    const when = new Date(m.at).toLocaleString('en-IN', { weekday: 'short', hour: 'numeric', minute: '2-digit' });
    name.append(m.what, Object.assign(document.createElement('small'), { textContent: when }));
    const remove = Object.assign(document.createElement('button'), { type: 'button', className: 'link', textContent: 'Remove' });
    remove.setAttribute('aria-label', `Remove ${m.what}, ${money(m.amount)}`);
    remove.onclick = () => {
      saved.meals = saved.meals.filter((other) => other.id !== m.id);
      save();
      refresh();
      showBelly();
    };
    row.append(name, Object.assign(document.createElement('b'), { textContent: money(m.amount) }), remove);
    return row;
  }));
  if (!meals.length) $('meals').replaceChildren(Object.assign(document.createElement('li'), { textContent: 'Nothing yet. Feed him a bill.' }));
}
$('belly').onclick = () => { showBelly(); $('belly-box').showModal(); };

/* ---------- Playing with him ---------- */

const canvas = $('pig');
let grab = null, lastRattle = 0;
canvas.onpointerdown = (event) => {
  canvas.setPointerCapture(event.pointerId);
  grab = { x: event.clientX, y: event.clientY, moved: 0 };
  pig.hold(true);
};
canvas.onpointermove = (event) => {
  if (!grab) return;
  const dx = event.clientX - grab.x, dy = event.clientY - grab.y;
  grab = { x: event.clientX, y: event.clientY, moved: grab.moved + Math.abs(dx) + Math.abs(dy) };
  pig.drag(dx, dy);
  // Shake him to hear how full he is.
  if (Math.abs(dx) > 14 && event.timeStamp - lastRattle > 170) { lastRattle = event.timeStamp; sounds.rattle(Math.min(8, thisWeek().length)); }
};
const letGo = () => {
  if (!grab) return;
  if (grab.moved < 8) { pig.kick(5); sounds.rattle(Math.min(8, thisWeek().length)); }
  grab = null;
  pig.hold(false);
};
canvas.onpointerup = canvas.onpointercancel = letGo;
addEventListener('pointermove', (event) => {
  if (event.pointerType === 'mouse') pig.look((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1);
});

refresh();
speakBubble(saved.meals.length ? 'You’re back. What’s for dinner?' : 'I’m Clink. I eat bills. Got any?');
