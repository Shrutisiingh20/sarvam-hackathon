// The boxing ring above the fight: the owl as ringmaster, and whoever is standing in the other corner.
// Every action is safe to call when 3D isn't available; the fight carries on in captions.
import { loudness } from './voice.js';

const canvas = document.getElementById('ring-owl');
let owl = null, make = null, snack = null, waiting = null, speaker = null, loading = null;

function load() {
  loading ??= Promise.all([import('./owl.js'), import('./snack3d.js'), document.fonts.load('80px "Dela Gothic One"').catch(() => {})])
    .then(([{ createOwl }, { createSnack }]) => {
      owl = createOwl(canvas, 'ring');
      make = createSnack;
      owl.talkWith(() => (speaker === 'owl' ? loudness() : 0));
      owl.onFrame((dt) => snack?.move(dt, speaker === 'snack' ? loudness() : 0));
      if (waiting) arena.enter(waiting);
    })
    .catch((error) => {
      console.error(error);
      canvas.parentElement.hidden = true;
    });
}
document.addEventListener('view', (event) => { if (event.detail === 'fight') load(); });

export const arena = {
  clear() { waiting = speaker = null; snack?.remove(); snack = null; },
  enter(who) {
    snack?.remove();
    snack = null;
    waiting = who;
    if (!owl) return;
    snack = make(owl.scene, who);
    waiting = null;
    owl.glance(0.9, 0);
  },
  // Whose mouth follows the sound: 'owl', 'snack' or nobody.
  speak(who) {
    speaker = who;
    if (who === 'snack') owl?.glance(0.9, 0);
    if (who === 'owl') owl?.glance(0, 0);
  },
  announce() { owl?.wave(); },
  hit() { snack?.hit(); },
  finish(won) { if (won) { snack?.fall(); owl?.cheer(); } else snack?.gloat(); },
};
