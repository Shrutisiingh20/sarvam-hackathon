import { $, dayKey, shownMonth, stickers } from './app.js';
import { makeCanvas } from './cutout.js';
import { toast } from './net.js';

async function draw() {
  const month = shownMonth();
  const year = month.getFullYear(), m = month.getMonth();
  const lead = (new Date(year, m, 1).getDay() + 6) % 7;
  const days = new Date(year, m + 1, 0).getDate();
  const cw = 140, ch = 168, left = 50, top = 210;
  const rows = Math.ceil((lead + days) / 7);
  const canvas = makeCanvas(1080, top + rows * ch + 60);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#eef3f6';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#14213d';
  ctx.textAlign = 'center';
  ctx.font = '72px "Dela Gothic One", sans-serif';
  ctx.fillText(month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }), 540, 130, 980);
  ctx.strokeStyle = '#c9d5dc';
  ctx.lineWidth = 2;
  ctx.font = '600 24px "Familjen Grotesk", sans-serif';
  ctx.textAlign = 'left';
  const place = (n) => { const i = lead + n - 1; return [left + (i % 7) * cw, top + Math.floor(i / 7) * ch]; };
  for (let n = 1; n <= days; n++) {
    const [x, y] = place(n);
    ctx.strokeRect(x, y, cw, ch);
    ctx.fillText(n, x + 10, y + 30);
  }
  for (let n = 1; n <= days; n++) {
    const [x, y] = place(n);
    const list = stickers.filter((s) => s.day === dayKey(new Date(year, m, n))).sort((a, b) => a.at - b.at);
    for (const [i, s] of list.entries()) {
      const image = await createImageBitmap(s.image);
      const fit = Math.min((cw * 1.12) / image.width, (ch * 1.12) / image.height);
      const shift = (i - (list.length - 1) / 2) * 24;
      ctx.save();
      ctx.translate(x + cw / 2 + shift, y + ch / 2 + shift / 2);
      ctx.rotate((((parseInt(s.id.slice(0, 4), 16) % 17) - 8) * Math.PI) / 180);
      ctx.shadowColor = '#14213d55';
      ctx.shadowBlur = 8;
      ctx.drawImage(image, (-image.width * fit) / 2, (-image.height * fit) / 2, image.width * fit, image.height * fit);
      ctx.restore();
      image.close();
    }
  }
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No image'))), 'image/png'));
}

$('poster').onclick = async () => {
  $('poster').disabled = true;
  try {
    const file = new File([await draw()], 'my-month.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
    } else {
      const url = URL.createObjectURL(file);
      const link = Object.assign(document.createElement('a'), { href: url, download: file.name });
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    }
  } catch (error) {
    if (error.name !== 'AbortError') { console.error(error); toast('That didn’t save. Try again.'); }
  } finally {
    $('poster').disabled = false;
  }
};
