// Finds the person in a photo and returns a die-cut sticker. Runs entirely in the browser.
const LIB = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite';

const GRID = 220;   // working size for the outline
const PAD = 14;     // empty cells around it, so the white edge can pass the photo's border
const EDGE = 5;     // width of the white edge, in cells

let loading;
export function loadCutter() {
  loading ??= (async () => {
    const { FilesetResolver, ImageSegmenter } = await import(`${LIB}/vision_bundle.mjs`);
    const files = await FilesetResolver.forVisionTasks(`${LIB}/wasm`);
    return ImageSegmenter.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODEL },
      runningMode: 'IMAGE',
      outputConfidenceMasks: true,
      outputCategoryMask: false,
    });
  })().catch((error) => { loading = undefined; throw error; });
  return loading;
}

export function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  return canvas;
}

function findPerson(segmenter, canvas) {
  let person;
  segmenter.segment(canvas, (result) => {
    const background = result.confidenceMasks[0];
    person = { w: background.width, h: background.height, data: background.getAsFloat32Array().map((v) => 1 - v) };
  });
  return person;
}

function bounds({ w, h, data }) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1, count = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (data[y * w + x] < 0.5) continue;
    count++;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return count / (w * h) > 0.004 ? { x0, y0, x1, y1 } : null;
}

// Labels 4-connected cells matching `value`, returning the biggest group as a mask.
function biggestGroup(cells, w, h) {
  const seen = new Uint8Array(w * h);
  let best = [];
  for (let start = 0; start < cells.length; start++) {
    if (!cells[start] || seen[start]) continue;
    const group = [start];
    seen[start] = 1;
    for (let i = 0; i < group.length; i++) {
      const c = group[i], x = c % w;
      for (const n of [x > 0 ? c - 1 : -1, x < w - 1 ? c + 1 : -1, c - w, c + w]) {
        if (n >= 0 && n < cells.length && cells[n] && !seen[n]) { seen[n] = 1; group.push(n); }
      }
    }
    if (group.length > best.length) best = group;
  }
  const out = new Uint8Array(w * h);
  for (const c of best) out[c] = 1;
  return out;
}

function outline(person, cw, ch) {
  const g = GRID / Math.max(cw, ch);
  const w = Math.ceil(cw * g) + PAD * 2, h = Math.ceil(ch * g) + PAD * 2;
  const grown = new Uint8Array(w * h);
  for (let y = PAD; y < h - PAD; y++) for (let x = PAD; x < w - PAD; x++) {
    const mx = Math.min(person.w - 1, Math.floor(((x - PAD + 0.5) / g / cw) * person.w));
    const my = Math.min(person.h - 1, Math.floor(((y - PAD + 0.5) / g / ch) * person.h));
    if (person.data[my * person.w + mx] < 0.5) continue;
    for (let dy = -EDGE; dy <= EDGE; dy++) for (let dx = -EDGE; dx <= EDGE; dx++) {
      if (dx * dx + dy * dy <= EDGE * EDGE) grown[(y + dy) * w + x + dx] = 1;
    }
  }
  const body = biggestGroup(grown, w, h);
  // Everything that isn't connected to the outside is part of the sticker, so holes are filled.
  const outside = biggestGroup(body.map((v) => 1 - v), w, h);
  const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h && !outside[y * w + x];

  // Walk the borders of the filled cells into closed loops and keep the longest.
  const next = new Map();
  const edge = (ax, ay, bx, by) => {
    const key = ay * (w + 1) + ax;
    if (!next.has(key)) next.set(key, []);
    next.get(key).push([bx, by]);
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!inside(x, y)) continue;
    if (!inside(x, y - 1)) edge(x, y, x + 1, y);
    if (!inside(x + 1, y)) edge(x + 1, y, x + 1, y + 1);
    if (!inside(x, y + 1)) edge(x + 1, y + 1, x, y + 1);
    if (!inside(x - 1, y)) edge(x, y + 1, x, y);
  }
  let loop = [];
  for (const key of next.keys()) {
    const points = [];
    let at = key;
    while (next.get(at)?.length) {
      const [x, y] = next.get(at).pop();
      points.push([x, y]);
      at = y * (w + 1) + x;
    }
    if (points.length > loop.length) loop = points;
  }

  const smooth = (points, reach) => points.map((_, i) => {
    let x = 0, y = 0;
    for (let k = -reach; k <= reach; k++) {
      const p = points[(i + k + points.length) % points.length];
      x += p[0]; y += p[1];
    }
    return [x / (reach * 2 + 1), y / (reach * 2 + 1)];
  });
  return smooth(smooth(loop, 4), 4)
    .filter((_, i) => i % 3 === 0)
    .map(([x, y]) => [(x - PAD) / g, (y - PAD) / g]);
}

function toPath(points) {
  const mid = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  const last = points[points.length - 1];
  let d = `M${mid(last, points[0])}`;
  points.forEach((p, i) => {
    d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p, points[(i + 1) % points.length])}`;
  });
  return `${d}Z`;
}

// Returns { path, box, sticker }: path and box use the photo's own pixels. Null if nobody is found.
export async function cutOut(photo) {
  const segmenter = await loadCutter();
  let person = findPerson(segmenter, photo);
  const found = bounds(person);
  if (!found) return null;

  // A small figure gets a second, closer look for a cleaner edge.
  let crop = { x: 0, y: 0, w: photo.width, h: photo.height };
  const sx = photo.width / person.w, sy = photo.height / person.h;
  const margin = 0.12 * Math.max((found.x1 - found.x0) * sx, (found.y1 - found.y0) * sy);
  const x = Math.max(0, Math.floor(found.x0 * sx - margin));
  const y = Math.max(0, Math.floor(found.y0 * sy - margin));
  const w = Math.min(photo.width, Math.ceil((found.x1 + 1) * sx + margin)) - x;
  const h = Math.min(photo.height, Math.ceil((found.y1 + 1) * sy + margin)) - y;
  if (w * h < 0.7 * photo.width * photo.height) {
    const closer = makeCanvas(w, h);
    closer.getContext('2d').drawImage(photo, -x, -y);
    const second = findPerson(segmenter, closer);
    if (bounds(second)) { person = second; crop = { x, y, w, h }; }
  }

  const points = outline(person, crop.w, crop.h).map(([px, py]) => [px + crop.x, py + crop.y]);
  if (points.length < 8) return null;
  const path = toPath(points);
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const box = { x: Math.min(...xs), y: Math.min(...ys) };
  box.w = Math.max(...xs) - box.x;
  box.h = Math.max(...ys) - box.y;

  const mask = makeCanvas(person.w, person.h);
  const pixels = new ImageData(person.w, person.h);
  person.data.forEach((v, i) => {
    const t = Math.min(1, Math.max(0, (v - 0.35) / 0.3));
    pixels.data[i * 4 + 3] = 255 * t * t * (3 - 2 * t);
  });
  mask.getContext('2d').putImageData(pixels, 0, 0);

  const figure = makeCanvas(crop.w, crop.h);
  const f = figure.getContext('2d');
  f.drawImage(photo, -crop.x, -crop.y);
  f.globalCompositeOperation = 'destination-in';
  f.drawImage(mask, 0, 0, crop.w, crop.h);

  const scale = Math.min(1, 640 / Math.max(box.w, box.h));
  const sticker = makeCanvas(box.w * scale, box.h * scale);
  const s = sticker.getContext('2d');
  s.scale(scale, scale);
  s.translate(-box.x, -box.y);
  const shape = new Path2D(path);
  s.fillStyle = '#fff';
  s.fill(shape);
  s.clip(shape);
  s.drawImage(figure, crop.x, crop.y);
  return { path, box, sticker };
}
