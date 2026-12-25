// The drawn part of the map: the road, the places beside it, and the maths for walking along it.
// Everything sits on a 360 x 1030 board that stretches to fit the screen.
export const BOARD = { width: 360, height: 1030 };

// Where the owl stands at each stop, and where the stop's marker goes beside it.
export const PLACES = {
  start: { at: [200, 100] },
  first: { at: [120, 235], mark: [240, 215] },
  gym: { at: [240, 410], mark: [112, 385] },
  road: { at: [80, 590], mark: [180, 555] },
  cage: { at: [290, 700], mark: [180, 685] },
  treasure: { at: [180, 870], mark: [180, 935] },
};

const ROADS = [
  ['start', 'first', [200, 160], [120, 150]],
  ['first', 'gym', [120, 325], [240, 315]],
  ['gym', 'road', [240, 490], [80, 480]],
  ['gym', 'cage', [250, 510], [290, 570]],
  ['road', 'treasure', [80, 720], [80, 800]],
  ['cage', 'treasure', [290, 790], [270, 840]],
].map(([from, to, c1, c2]) => {
  const points = [PLACES[from].at, c1, c2, PLACES[to].at];
  const on = (t) => [0, 1].map((k) => {
    const u = 1 - t;
    return u ** 3 * points[0][k] + 3 * u * u * t * points[1][k] + 3 * u * t * t * points[2][k] + t ** 3 * points[3][k];
  });
  // Distances along the curve, so the owl keeps an even pace.
  const steps = [0];
  for (let i = 1; i <= 60; i++) {
    const [x, y] = on(i / 60), [a, b] = on((i - 1) / 60);
    steps.push(steps[i - 1] + Math.hypot(x - a, y - b));
  }
  const length = steps[60];
  return {
    id: `${from}-${to}`, from, to, length,
    line: `M${points[0]} C${points[1]} ${points[2]} ${points[3]}`,
    point(part) {
      const goal = Math.min(1, Math.max(0, part)) * length;
      const i = Math.max(1, steps.findIndex((s) => s >= goal));
      return on((i - 1 + (goal - steps[i - 1]) / (steps[i] - steps[i - 1])) / 60);
    },
  };
});

// The next piece of road on the shortest way there, using only places that are open.
export function nextRoad(from, goal, isOpen) {
  const queue = [[from, null]], seen = new Set([from]);
  while (queue.length) {
    const [here, first] = queue.shift();
    if (here === goal) return first;
    for (const road of ROADS) {
      if (road.from !== here && road.to !== here) continue;
      const back = road.to === here, there = back ? road.from : road.to;
      if (seen.has(there) || (there !== 'start' && !isOpen(there))) continue;
      seen.add(there);
      queue.push([there, first ?? { road, back, there }]);
    }
  }
  return null;
}

const tree = (x, y, size, leaf = '#4f9a5b') => `
  <g transform="translate(${x} ${y}) scale(${size})">
    <ellipse cx="0" cy="1" rx="15" ry="4" fill="#0b2b2a" opacity=".18"/>
    <path d="M-2.5 0V-14h5V0Z" fill="#7a4a2c"/>
    <circle cy="-25" r="15" fill="${leaf}"/><circle cx="-5" cy="-30" r="6" fill="#fff" opacity=".16"/>
  </g>`;
const star = (x, y, r = 1.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6d8"/>`;

export function drawTrail() {
  const roads = (attributes) => ROADS.map((r) => `<path d="${r.line}" ${attributes}/>`).join('');
  return `<svg viewBox="0 0 ${BOARD.width} ${BOARD.height}" aria-hidden="true" fill="none" stroke-linecap="round">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d8efc6"/><stop offset=".2" stop-color="#a9d8ae"/>
      <stop offset=".34" stop-color="#1b4a5e"/><stop offset=".44" stop-color="#173c55"/>
      <stop offset=".58" stop-color="#5a6f94"/><stop offset=".72" stop-color="#e79f86"/>
      <stop offset="1" stop-color="#ffd98a"/>
    </linearGradient></defs>
    <rect width="360" height="1030" fill="url(#sky)"/>

    <ellipse cx="60" cy="112" rx="42" ry="17" fill="#8ccbe6"/><path d="M38 108q9-5 18 0M62 116q8-4 16 0" stroke="#fff" stroke-width="2" opacity=".8"/>
    ${tree(305, 90, 1.1)}${tree(334, 112, 0.8)}${tree(32, 190, 0.9)}${tree(322, 275, 0.8, '#3d8058')}

    <path d="M62 297A21 21 0 1 0 79 325 18 18 0 0 1 62 297Z" fill="#ffeeb8"/>
    ${star(112, 316)}${star(20, 372, 1.3)}${star(150, 338, 1.2)}${star(338, 352)}${star(300, 372, 1.2)}${star(26, 446)}${star(330, 455, 1.8)}${star(150, 470, 1.3)}
    <g transform="translate(318 415) rotate(-12)">
      <path d="M-28 0H28" stroke="#dfe7ec" stroke-width="4"/>
      <path d="M-20-12V12M20-12V12" stroke="#d92b25" stroke-width="8"/><path d="M-28-7V7M28-7V7" stroke="#ff7a62" stroke-width="6"/>
    </g>

    <g transform="translate(38 500)" stroke="#fff0d2" stroke-width="3" stroke-linejoin="round">
      <circle cx="-14" cy="8" r="11"/><circle cx="17" cy="8" r="11"/>
      <path d="M-14 8-6-9H11L17 8M-6-9 2 8H-14M2 8 11-9M8-15H15L11-9M-10-14H-2"/>
    </g>
    <g transform="translate(328 545)">
      <ellipse cy="21" rx="30" ry="5" fill="#0b2b2a" opacity=".25"/>
      <path d="M-11-2H11L26 6V12L11 20H-11L-26 12V6Z" fill="#fff0d2"/><path d="M-26 12-11 20H11L26 12V17L11 25H-11L-26 17Z" fill="#d92b25"/>
      <path d="M-26-16-11-24H11L26-16M-26-5-11-13H11L26-5" stroke="#fff0d2" stroke-width="2"/>
      <path d="M-26 8V-18M-11-1V-26M11-1V-26M26 8V-18" stroke="#d92b25" stroke-width="4"/>
    </g>
    ${tree(30, 700, 0.9, '#5d7f5c')}${tree(336, 800, 1, '#b0813f')}${tree(28, 850, 1.1, '#b0813f')}${tree(326, 965, 0.9, '#8d9a45')}
    <g transform="translate(66 960)">
      <ellipse cy="17" rx="32" ry="5" fill="#0b2b2a" opacity=".18"/>
      <path d="M-26-4H26V17H-26Z" fill="#a9551c"/><path d="M-26-4q0-18 16-18H10q16 0 16 18Z" fill="#dd8a2c"/>
      <path d="M-26-4H26" stroke="#7a3a12" stroke-width="3"/><rect x="-6" y="-9" width="12" height="13" rx="3" fill="#ffe27a"/>
    </g>

    ${roads('stroke="#0b2b2a" stroke-opacity=".16" stroke-width="32" transform="translate(0 4)"')}
    ${roads('stroke="#fff6e2" stroke-width="28"')}
    ${roads('stroke="#d8c49a" stroke-width="2.5" stroke-dasharray="1 9"')}
    ${ROADS.map((r) => `<path data-road="${r.id}" d="${r.line}" pathLength="1" stroke="#14213d" stroke-width="14" visibility="hidden"/>`).join('')}
  </svg>`;
}

// Colours in the part of a road that has been walked. `back` means it was walked from the far end.
export function paintRoad(trail, id, part, back = false) {
  const line = trail.querySelector(`[data-road="${id}"]`);
  line.setAttribute('visibility', part > 0 ? 'visible' : 'hidden');
  line.setAttribute('stroke-dasharray', part >= 1 ? 'none' : `${part} 2`);
  line.setAttribute('stroke-dashoffset', back && part < 1 ? part - 1 : 0);
}
