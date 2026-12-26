import * as THREE from 'three';

// Hand-painted surfaces, drawn once at load. Light greys, so vertex colours tint them.
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function canvas(size: number, fill: string) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d')!; g.fillStyle = fill; g.fillRect(0, 0, size, size);
  return { c, g };
}
function finish(c: HTMLCanvasElement, srgb: boolean) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// Draws at every wrapped position so the texture tiles.
function wrap(size: number, x: number, y: number, r: number, draw: (x: number, y: number) => void) {
  for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size])
    if (x + ox > -r && x + ox < size + r && y + oy > -r && y + oy < size + r) draw(x + ox, y + oy);
}
function blob(g: CanvasRenderingContext2D, r: () => number, x: number, y: number, rad: number, squash = 1) {
  g.beginPath();
  const n = 9, off = r() * 6;
  for (let i = 0; i <= n; i++) {
    const a = off + (i / n) * Math.PI * 2, q = rad * (0.75 + 0.25 * Math.sin(a * 3 + off));
    g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q * squash);
  }
  g.closePath();
}

export function plaster() {
  const S = 1024, r = rng(7);
  const a = canvas(S, '#ececec'), b = canvas(S, '#808080');
  for (let i = 0; i < 260; i++) {
    const x = r() * S, y = r() * S, rad = 30 + r() * 120, light = r() > 0.5, seed = r() * 1e6;
    wrap(S, x, y, rad, (px, py) => {
      a.g.fillStyle = light ? 'rgba(255,252,240,.09)' : 'rgba(120,80,50,.055)'; blob(a.g, rng(seed), px, py, rad, 0.7); a.g.fill();
      b.g.fillStyle = light ? 'rgba(200,200,200,.12)' : 'rgba(60,60,60,.12)'; blob(b.g, rng(seed), px, py, rad, 0.7); b.g.fill();
    });
  }
  // Patches where the plaster has worn back to stone.
  for (let i = 0; i < 9; i++) {
    const x = r() * S, y = Math.round((r() * S) / 44) * 44, n = 1 + Math.floor(r() * 3);
    for (let row = 0; row < n; row++) for (let col = 0; col < 1 + Math.floor(r() * 3); col++) {
      const bx = x + col * 96 + (row % 2) * 46, by = y + row * 44;
      wrap(S, bx, by, 110, (px, py) => {
        a.g.fillStyle = 'rgba(110,72,44,.35)'; a.g.fillRect(px - 2, py - 1, 92, 42);
        a.g.fillStyle = 'rgba(250,238,215,.92)'; a.g.fillRect(px + 1, py + 1, 85, 36);
        b.g.fillStyle = '#4a4a4a'; b.g.fillRect(px - 3, py - 3, 94, 46);
        b.g.fillStyle = '#b4b4b4'; b.g.fillRect(px + 1, py + 1, 85, 36);
      });
    }
  }
  for (let i = 0; i < 26; i++) {
    let x = r() * S, y = r() * S; a.g.strokeStyle = 'rgba(90,55,35,.28)'; a.g.lineWidth = 1.4; a.g.beginPath(); a.g.moveTo(x, y);
    for (let j = 0; j < 5; j++) { x += (r() - 0.5) * 50; y += r() * 34; a.g.lineTo(x, y); } a.g.stroke();
  }
  return { map: finish(a.c, true), bump: finish(b.c, false) };
}

export function ground() {
  const S = 2048, r = rng(21);
  const a = canvas(S, '#d9b277'), b = canvas(S, '#6a6a6a');
  const rows = 14, h = S / rows, tones = ['#dcb283', '#d6aa77', '#e0ba8c', '#d3a677', '#d9ae84', '#cfa074'];
  for (let row = 0; row < rows; row++) {
    const n = 9, w = S / n, off = (row % 2) * w * 0.5;
    for (let i = 0; i < n; i++) {
      const x = i * w + off, y = row * h, tone = tones[Math.floor(r() * tones.length)], j = () => (r() - 0.5) * 9;
      const p = [[7 + j(), 7 + j()], [w - 7 + j(), 7 + j()], [w - 7 + j(), h - 7 + j()], [7 + j(), h - 7 + j()]];
      const lift = 150 + Math.floor(r() * 60);
      for (const ox of [0, -S]) for (const [g, f] of [[a.g, tone], [b.g, `rgb(${lift},${lift},${lift})`]] as const) {
        g.fillStyle = f; g.strokeStyle = f; g.lineJoin = 'round'; g.lineWidth = 9; g.beginPath();
        p.forEach(([px, py], k) => g[k ? 'lineTo' : 'moveTo'](x + ox + px, y + py)); g.closePath(); g.fill(); g.stroke();
      }
    }
  }
  // Drifts of sand soften the joints, as in the lane reference.
  for (let i = 0; i < 230; i++) {
    const x = r() * S, y = r() * S, rad = 40 + r() * 150, seed = r() * 1e6;
    wrap(S, x, y, rad, (px, py) => {
      a.g.fillStyle = r() > 0.4 ? 'rgba(226,186,122,.16)' : 'rgba(150,98,58,.07)'; blob(a.g, rng(seed), px, py, rad, 0.5); a.g.fill();
      b.g.fillStyle = 'rgba(140,140,140,.13)'; blob(b.g, rng(seed), px, py, rad, 0.5); b.g.fill();
    });
  }
  for (let i = 0; i < 2600; i++) { a.g.fillStyle = r() > 0.5 ? 'rgba(90,58,34,.25)' : 'rgba(255,240,205,.35)'; a.g.fillRect(r() * S, r() * S, 1 + r() * 4, 1 + r() * 3); }
  return { map: finish(a.c, true), bump: finish(b.c, false) };
}

// Awning and carpet cloth: a colour with cream zigzag bands.
export function zigzag(color: string, cream = '#f3d489') {
  const S = 512, { c, g } = canvas(S, color);
  g.fillStyle = cream;
  for (const y of [0, 300]) { g.fillRect(0, y + 18, S, 20); g.fillRect(0, y + 176, S, 20); }
  g.strokeStyle = cream; g.lineWidth = 17; g.lineJoin = 'miter';
  g.beginPath();
  for (let i = -1; i <= 9; i++) g.lineTo(i * 64, i % 2 ? 50 : 164);
  g.stroke();
  for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(i * 64 + 32, 256, 9, 0, 7); g.fill(); }
  g.globalAlpha = 0.05; g.fillStyle = '#000'; for (let y = 0; y < S; y += 4) g.fillRect(0, y, S, 1.5);
  return finish(c, true);
}

export type SignOptions = { bg?: string; fg?: string; font?: string; border?: string; worn?: boolean; w?: number; h?: number; size?: number; leading?: number; skew?: boolean };
export function signTexture(lines: string[], family: string, o: SignOptions = {}) {
  const w = o.w ?? 512, h = o.h ?? 256, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, w, h); }
  if (o.border) { g.strokeStyle = o.border; g.lineWidth = h * 0.035; g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1); }
  g.fillStyle = o.fg ?? '#fff6e3'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = o.size ?? (h / lines.length) * 0.72;
  g.font = `800 ${size}px ${family}`;
  const widest = Math.max(...lines.map((l) => g.measureText(l).width));
  if (widest > w * 0.88) { size *= (w * 0.88) / widest; g.font = `800 ${size}px ${family}`; }
  const lead = o.leading ?? h / lines.length;
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * lead + size * 0.1));
  if (o.worn) {
    const r = rng(lines.join('').length * 91 + w); g.globalCompositeOperation = o.bg ? 'source-atop' : 'destination-out';
    for (let i = 0; i < 90; i++) { g.fillStyle = o.bg ? `rgba(60,35,20,${r() * 0.12})` : `rgba(0,0,0,${0.2 + r() * 0.5})`; blob(g, r, r() * w, r() * h, 1 + r() * (o.bg ? 26 : 6)); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}

// The teal swirl painted on the chai cart.
export function cartMural() {
  const w = 1024, h = 400, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
  g.fillStyle = '#eeb033'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#a5552a'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
  g.strokeStyle = '#f9dc8b'; g.lineWidth = 4; g.strokeRect(30, 30, w - 60, h - 60);
  g.lineCap = 'round';
  const wave = (col: string, lw: number, dy: number) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(130, 235 + dy); g.bezierCurveTo(240, 60 + dy, 400, 330 + dy, 560, 225 + dy); g.bezierCurveTo(690, 140 + dy, 780, 300 + dy, 890, 170 + dy); g.stroke(); };
  wave('#17786f', 84, 12); wave('#2ba79a', 64, 0); wave('#7fd6bf', 14, -20); wave('#0f6660', 8, 26);
  const curl = (x: number, y: number, r: number, d: number) => { g.strokeStyle = '#1f9186'; g.lineWidth = 17; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.21 * d, q = r * (1 - i / 44); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.stroke(); };
  curl(180, 175, 62, 1); curl(850, 130, 58, -1); curl(560, 130, 44, 1); curl(390, 300, 36, -1);
  const flower = (x: number, y: number, s: number) => { for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; g.fillStyle = '#d8502f'; g.beginPath(); g.ellipse(x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.62, s * 0.4, a, 0, 7); g.fill(); } g.fillStyle = '#fff0c4'; g.beginPath(); g.arc(x, y, s * 0.5, 0, 7); g.fill(); };
  flower(300, 105, 24); flower(700, 305, 26); flower(95, 315, 19); flower(945, 290, 20);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}

export function wood() {
  const S = 512, r = rng(33), a = canvas(S, '#e9dccb'), b = canvas(S, '#808080');
  for (let i = 0; i < 150; i++) {
    const y = r() * S, amp = 2 + r() * 7, ph = r() * 6, dark = r() > 0.45, lw = 0.8 + r() * 4;
    for (const o of [-S, 0, S]) for (const [g, c] of [[a.g, dark ? 'rgba(92,48,26,.22)' : 'rgba(255,246,226,.25)'], [b.g, dark ? 'rgba(40,40,40,.4)' : 'rgba(190,190,190,.3)']] as const) {
      g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let x = 0; x <= S; x += 16) g.lineTo(x, y + o + Math.sin((x / S) * Math.PI * 2 + ph) * amp); g.stroke();
    }
  }
  for (let i = 0; i < 5; i++) { const x = r() * S, y = r() * S; for (let q = 5; q > 0; q--) { a.g.strokeStyle = 'rgba(80,40,22,.3)'; a.g.lineWidth = 2; a.g.beginPath(); a.g.ellipse(x, y, q * 7, q * 3, 0, 0, 7); a.g.stroke(); } }
  return { map: finish(a.c, true), bump: finish(b.c, false) };
}
