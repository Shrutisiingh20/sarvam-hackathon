import { $ } from './app.js';
import './goals.js';
import './map.js';
import './poster.js';
import './home-owl.js';
import { leaveRing } from './fight.js';

const tabs = document.querySelectorAll('[data-view]');
let view = 'calendar';
export function show(next) {
  if (view === 'fight' && next !== 'fight') leaveRing();
  view = next;
  tabs.forEach((tab) => {
    const on = tab.dataset.view === next;
    $(`view-${tab.dataset.view}`).hidden = !on;
    on ? tab.setAttribute('aria-current', 'page') : tab.removeAttribute('aria-current');
  });
  $('add').hidden = next !== 'calendar';
  scrollTo(0, 0);
  document.dispatchEvent(new CustomEvent('view', { detail: next }));
}
tabs.forEach((tab) => { tab.onclick = () => show(tab.dataset.view); });
document.addEventListener('show-calendar', () => show('calendar'));
