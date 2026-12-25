import { $, addSticker, asJpeg, readPhoto } from './app.js';
import { arena } from './arena.js';
import { post, request, toast } from './net.js';
import { SNACKS } from './snacks.js';
import { RINGMASTER } from './ringmaster.js';
import { drawBadge } from './sticker.js';
import { hush, micButton, playBase64, playFile, stopMic, wakeSound } from './voice.js';

const ROUNDS = 3, TO_WIN = 2;
const STYLES = ['smooth', 'drama', 'bully'];
const read = () => { try { return JSON.parse(localStorage.getItem('fights')) || []; } catch { return []; } };
let bout = 0; // lets a fight you leave stop quietly

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function record(id) {
  const fights = read().filter((f) => f.id === id);
  if (!fights.length) return 'Never fought';
  const won = fights.filter((f) => f.won).length;
  return `You ${won}, snack ${fights.length - won}`;
}

function choose() {
  bout++;
  hush();
  stopMic();
  arena.clear();
  const file = el('input', { type: 'file', accept: 'image/*', hidden: true });
  file.onchange = () => { if (file.files[0]) scan(file.files[0]); };
  $('ring').replaceChildren(
    el('p', { textContent: 'Ask three questions. Get two confessions to win.' }),
    el('button', { className: 'secondary', textContent: 'Scan a packet', onclick: () => { wakeSound(); file.click(); } }),
    file,
    el('p', { className: 'note', textContent: 'Snap the ingredients and nutrition table, flat and close up. The photo goes to Sarvam to be read.' }),
    el('h2', { textContent: 'Or pick an opponent' }),
    el('div', { className: 'snacks' }, ...SNACKS.map((snack) => el('button', { className: 'snack', onclick: () => { wakeSound(); fight(snack); } },
      el('strong', { textContent: snack.name }), el('span', { textContent: record(snack.id) })))),
  );
}

async function scan(file) {
  const mine = ++bout;
  const status = el('p', { className: 'caption', textContent: 'Reading the label…' });
  status.setAttribute('role', 'status');
  $('ring').replaceChildren(status, el('button', { className: 'secondary', textContent: 'Cancel', onclick: choose }));
  try {
    let photo;
    try { photo = await readPhoto(file, 2000); } catch { throw new Error('That photo won’t open. Try a JPG or PNG.'); }
    const { job } = await post('scan', { image: asJpeg(photo, 2000) });
    const until = Date.now() + 60000;
    while (mine === bout) {
      await new Promise((done) => setTimeout(done, 1500));
      const result = await request(`scan?job=${encodeURIComponent(job)}`);
      if (mine !== bout) return;
      if (result.status === 'done') {
        const name = (result.label.product_name || 'Mystery snack').slice(0, 60);
        const id = `scan:${name.toLowerCase()}`;
        const sum = [...id].reduce((n, c) => n + c.charCodeAt(0), 0);
        fight({ id, name, style: STYLES[sum % STYLES.length], label: result.label, photo });
        return;
      }
      if (Date.now() > until) throw new Error('That took too long. Try the photo again.');
    }
  } catch (error) {
    if (mine !== bout) return;
    choose();
    toast(error.message);
  }
}

async function fight(snack) {
  const mine = ++bout;
  const gone = () => mine !== bout;
  const { name, label, style } = snack;
  const past = read().filter((f) => f.id === snack.id);

  const title = el('h2', { textContent: snack.name });
  const score = el('p', { className: 'score' });
  const speaker = el('strong');
  const line = el('p');
  const caption = el('div', { className: 'caption' }, speaker, line);
  caption.setAttribute('aria-live', 'polite');
  const input = el('input', { type: 'text', maxLength: 240, placeholder: 'Type your question', autocomplete: 'off' });
  input.setAttribute('aria-label', 'Your question');
  const send = el('button', { className: 'primary', type: 'submit', textContent: 'Ask' });
  const mic = el('button', { className: 'secondary mic', type: 'button', textContent: 'Ask out loud' });
  const problem = el('p', { className: 'error' });
  problem.setAttribute('role', 'alert');
  const form = el('form', { hidden: true }, mic, input, problem, send);
  $('ring').replaceChildren(title, score, caption, form,
    el('button', { className: 'link', textContent: 'Leave the ring', onclick: choose }));

  const says = (who, words) => { speaker.textContent = who; line.textContent = words; };
  const ringmaster = async (id) => {
    says('Ringmaster', RINGMASTER[id]);
    arena.speak('owl');
    if (id !== 'win' && id !== 'lose') arena.announce();
    await playFile(`audio/${id}.mp3`);
    if (!gone()) arena.speak(null);
  };
  const snackSays = async (words, audio) => {
    says(title.textContent, words);
    arena.speak('snack');
    await playBase64(audio);
    if (!audio) await new Promise((done) => setTimeout(done, 3000)); // time to read it
    if (!gone()) arena.speak(null);
  };

  let entrance;
  try {
    [entrance] = await Promise.all([
      post('fight', { action: 'walkout', name, label, style, past: { count: past.length, won: past.at(-1)?.won } }),
      ringmaster('intro'),
    ]);
  } catch (error) {
    if (!gone()) { choose(); toast(error.message); }
    return;
  }
  if (gone()) return;
  const { nickname, secrets } = entrance;
  title.textContent = nickname;
  arena.enter(snack);
  await snackSays(entrance.line, entrance.audio);

  let confessed = [];
  const history = [];
  const showScore = (round) => { score.textContent = `Round ${round} of ${ROUNDS}. Confessions: ${confessed.length} of ${TO_WIN}`; };

  // Waits for one question that gets an answer. Errors don't use up a round.
  const ask = () => new Promise((resolve) => {
    let busy = false;
    const put = async (question) => {
      if (busy || gone() || !question.trim()) return;
      busy = true;
      send.disabled = mic.disabled = true;
      problem.textContent = '';
      says('You', question);
      try {
        const answer = await post('fight', { action: 'answer', name, label, style, question, history, confessed });
        input.value = '';
        resolve({ question, ...answer });
      } catch (error) {
        problem.textContent = error.message;
        input.value = question;
      }
      busy = false;
      send.disabled = mic.disabled = false;
    };
    form.onsubmit = (event) => { event.preventDefault(); wakeSound(); put(input.value); };
    hear = put;
  });
  let hear = () => {};
  micButton(mic, async (said) => { await hear(said); }, (message) => { problem.textContent = message; });
  mic.addEventListener('click', () => { hush(); wakeSound(); });

  for (let round = 1; round <= ROUNDS; round++) {
    if (gone()) return;
    showScore(round);
    await ringmaster(`round${round}`);
    if (gone()) return;
    form.hidden = false;
    const answer = await ask();
    if (gone()) return;
    form.hidden = true;
    if (answer.confessed.length > confessed.length) arena.hit();
    confessed = answer.confessed;
    history.push({ question: answer.question, line: answer.line });
    showScore(round);
    await snackSays(answer.line, answer.audio);
    if (gone()) return;
    if (confessed.length >= TO_WIN) break;
  }
  if (gone()) return;

  const won = confessed.length >= TO_WIN;
  const decide = async (decision) => {
    if (gone()) return;
    localStorage.setItem('fights', JSON.stringify([...read(), { id: snack.id, name, won, decision, at: Date.now() }]));
    choose();
    try {
      await addSticker({ canvas: drawBadge(nickname, won), activity: nickname, kind: 'snack' });
      toast(won ? 'Beaten. Its sticker is on your calendar.' : 'It left its own sticker on your calendar.');
    } catch { toast('The sticker didn’t save.'); }
  };
  const report = el('div', { className: 'report' },
    el('h2', { textContent: 'What’s on the label' }),
    el('ul', {}, ...secrets.map((s) => el('li', {},
      el('strong', { textContent: confessed.includes(s.id) ? 'Confessed: ' : 'Kept quiet: ' }), s.fact.replace(/^(My|I have) /, (m) => (m === 'My ' ? 'Its ' : 'It has ')).replace(' my label', ' its label')))));
  if (snack.source) {
    report.append(el('p', { className: 'note' }, `${snack.product} label from `,
      el('a', { href: snack.source, target: '_blank', rel: 'noopener', textContent: 'Open Food Facts' }), '. Your packet may differ.'));
  }
  report.append(el('h2', { textContent: 'So, what now?' }), el('div', { className: 'extras' },
    ...['Eat it', 'Share it', 'Walk away'].map((d) => el('button', { className: 'secondary', textContent: d, onclick: () => decide(d) }))));
  form.replaceWith(report);
  arena.finish(won);
  await ringmaster(won ? 'win' : 'lose');
}

choose();
export const leaveRing = choose;
