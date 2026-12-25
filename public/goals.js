import { $, ACTIVITIES, dayKey, dayOf, isWorkout, picture, stickers } from './app.js';
import { post } from './net.js';
import { micButton, stopMic } from './voice.js';

const read = () => { try { return JSON.parse(localStorage.getItem('goals')) || []; } catch { return []; } };
let draft = [];

function thisWeek() {
  const monday = dayOf(new Date());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday);
    day.setDate(day.getDate() + i);
    return dayKey(day);
  });
}

function render() {
  const goals = read(), week = thisWeek();
  $('goal-edit').textContent = goals.length ? 'Change' : 'Set your week';
  $('goal-slots').replaceChildren(...goals.flatMap(({ activity, times }) => {
    // One slot is one day, so two gym stickers on the same day fill one slot.
    const days = new Map();
    for (const s of stickers) {
      if (isWorkout(s) && s.activity.toLowerCase() === activity.toLowerCase() && week.includes(s.day)) days.set(s.day, s);
    }
    const done = [...days.values()];
    return Array.from({ length: Math.max(times, done.length) }, (_, i) => {
      const slot = document.createElement('div');
      slot.className = 'slot';
      slot.setAttribute('role', 'img');
      slot.setAttribute('aria-label', `${activity}, ${done[i] ? 'done' : 'to do'}`);
      if (done[i]) { slot.classList.add('done'); slot.append(picture(done[i])); } else slot.textContent = activity;
      return slot;
    });
  }));
}

function renderRows() {
  const names = [...new Set([...ACTIVITIES.slice(0, -1), ...draft.map((g) => g.activity)])];
  $('goal-rows').replaceChildren(...names.map((name) => {
    const times = draft.find((g) => g.activity === name)?.times || 0;
    const row = document.createElement('div');
    row.className = 'goal-row';
    const label = document.createElement('span');
    label.textContent = name;
    const value = document.createElement('output');
    value.textContent = times;
    const step = (by, sign, word) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'step';
      button.textContent = sign;
      button.setAttribute('aria-label', `${word} ${name} days`);
      button.disabled = times + by < 0 || times + by > 7;
      button.onclick = () => {
        draft = draft.filter((g) => g.activity !== name);
        if (times + by) draft.push({ activity: name, times: times + by });
        renderRows();
      };
      return button;
    };
    row.append(label, step(-1, '−', 'Fewer'), value, step(1, '+', 'More'));
    return row;
  }));
}

$('goal-edit').onclick = () => { draft = read(); $('goal-status').textContent = ''; renderRows(); $('goals').showModal(); };
$('goal-save').onclick = () => { localStorage.setItem('goals', JSON.stringify(draft)); $('goals').close(); render(); };
micButton($('say-goal'), async (said) => {
  const { goals } = await post('understand', { kind: 'goal', text: said });
  if (!goals.length) throw new Error('Didn’t get that. Try “three days gym”.');
  draft = goals;
  renderRows();
}, (message) => { $('goal-status').textContent = message; });
$('goals').onclose = stopMic;
document.addEventListener('stickers', render);
render();
