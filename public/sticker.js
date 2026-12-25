import { makeCanvas } from './cutout.js';

const RED = '#d92b25';
export const SEAL_ANGLE = -0.2;

// A round ink seal with the activity and time, centred on 0,0.
export function drawSeal(ctx, r, label, time, ink = RED) {
  ctx.fillStyle = ink;
  ctx.beginPath();
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2, d = i % 2 ? r : r * 0.94;
    ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  ctx.fill();
  ctx.strokeStyle = ctx.fillStyle = '#fff';
  ctx.lineWidth = r * 0.035;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fit = (text, size, y) => {
    const font = (px) => { ctx.font = `${px}px "Dela Gothic One", sans-serif`; };
    font(size);
    const width = ctx.measureText(text).width;
    if (width > r * 1.4) font((size * r * 1.4) / width);
    ctx.fillText(text, 0, y);
  };
  fit(label, r * 0.46, -r * 0.2);
  fit(time, r * 0.32, r * 0.28);
}

// The sticker with its seal on the lower right, as one image.
export function sealed(sticker, label, time) {
  const r = Math.max(sticker.width, sticker.height) * 0.16;
  const x = Math.max(r + 2, sticker.width - r * 0.7);
  const y = Math.max(r + 2, sticker.height - r * 1.5);
  const canvas = makeCanvas(Math.max(sticker.width, x + r + 2), Math.max(sticker.height, y + r + 2));
  const ctx = canvas.getContext('2d');
  ctx.drawImage(sticker, 0, 0);
  ctx.translate(x, y);
  ctx.rotate(SEAL_ANGLE);
  drawSeal(ctx, r, label, time);
  return { canvas, seal: { x, y, r } };
}

// Draws the image with its lower-right corner folded over by `amount` (0 is flat).
export function drawPeel(ctx, image, amount) {
  const w = image.width, h = image.height;
  if (amount < 0.005) { ctx.drawImage(image, 0, 0); return; }
  const nx = 0.6, ny = 0.8, reach = w * nx + h * ny;
  const c = reach * (1 - amount);
  const far = reach * 2;
  const keepFlatSide = (g) => {
    g.beginPath();
    g.moveTo(nx * c - ny * far, ny * c + nx * far);
    g.lineTo(nx * c + ny * far, ny * c - nx * far);
    g.lineTo(nx * (c - far) + ny * far, ny * (c - far) - nx * far);
    g.lineTo(nx * (c - far) - ny * far, ny * (c - far) + nx * far);
    g.closePath();
    g.clip();
  };

  ctx.save();
  keepFlatSide(ctx);
  ctx.drawImage(image, 0, 0);
  ctx.restore();

  // The folded part is the sticker's outline mirrored across the fold, shown as its paper back.
  const mx = w * 0.5, my = h * 0.5;
  const flap = makeCanvas(w + mx * 2, h + my * 2);
  const f = flap.getContext('2d');
  f.translate(mx, my);
  f.save();
  keepFlatSide(f);
  f.transform(1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * c * nx, 2 * c * ny);
  f.drawImage(image, 0, 0);
  f.restore();
  f.globalCompositeOperation = 'source-in';
  const depth = reach * amount;
  const shade = f.createLinearGradient(nx * c, ny * c, nx * (c - depth), ny * (c - depth));
  shade.addColorStop(0, '#b9c7d0');
  shade.addColorStop(0.25, '#ffffff');
  shade.addColorStop(1, '#dbe4e9');
  f.fillStyle = shade;
  f.fillRect(-mx, -my, flap.width, flap.height);

  ctx.save();
  ctx.shadowColor = '#14213d66';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = -4;
  ctx.drawImage(flap, -mx, -my);
  ctx.restore();
}

export function drawMoon() {
  const canvas = makeCanvas(320, 320);
  const ctx = canvas.getContext('2d');
  const moon = new Path2D('M190 40A122 122 0 1 0 282 216A104 104 0 0 1 190 40Z');
  ctx.lineJoin = 'round';
  ctx.lineWidth = 34;
  ctx.strokeStyle = '#fff';
  ctx.stroke(moon);
  ctx.fillStyle = '#ffd23f';
  ctx.fill(moon);
  ctx.strokeStyle = '#14213d';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.stroke(new Path2D('M88 170q14 14 28 0M138 190q14 14 28 0M112 222q12 8 24 2'));
  return canvas;
}

// A beaten snack's badge, or the smug one it leaves behind.
export function drawBadge(name, won) {
  const canvas = makeCanvas(320, 320);
  const ctx = canvas.getContext('2d');
  ctx.translate(160, 160);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(0, 0, 156, 0, Math.PI * 2);
  ctx.fill();
  drawSeal(ctx, 142, name.toUpperCase(), won ? 'CONFESSED' : 'GOT AWAY', won ? '#1c6d5b' : '#14213d');
  return canvas;
}
