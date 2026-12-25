// Clink: a hand-made clay piggy bank, drawn in code with no model files.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.min.js';

const { sin, cos, abs, max, min, PI, sqrt, atan2, acos } = Math;
const near = (value, goal, speed, dt) => THREE.MathUtils.damp(value, goal, speed, dt);
const RX = 1.2, RY = 1.02, RZ = 1.08; // body size
const FLOOR = -1.32;
const CLAY = '#cf6236', CLAY_DARK = '#a94722', CREAM = '#fff0d2', GOLD = '#ffc233';

// The same "random" every time, so his cracks and speckles never move.
function dice(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A ball of clay: slightly uneven, as if shaped by hand. Its texture seam is at the back.
function lump(rx, ry, rz, uneven = 0.012, detail = 64) {
  const geometry = new THREE.SphereGeometry(1, detail, Math.round(detail * 0.7)).rotateY(-PI / 2);
  const at = geometry.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), z = at.getZ(i);
    const k = 1 + uneven * (sin(x * 5.1 + y * 3.3) + sin(y * 6.7 + z * 4.1) + sin(z * 5.9 - x * 3.7));
    at.setXYZ(i, x * rx * k, y * ry * k, z * rz * k);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// An ear: a ball that narrows to a soft tip.
function leaf(rx, ry, rz) {
  const geometry = lump(rx, ry, rz, 0, 32);
  const at = geometry.attributes.position;
  for (let i = 0; i < at.count; i++) at.setX(i, at.getX(i) * (1 - 0.55 * max(0, at.getY(i) / ry)));
  geometry.computeVertexNormals();
  return geometry;
}

const sheet = (width, height) => {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  return [canvas, canvas.getContext('2d')];
};

/* ---------- His painted skin ---------- */

const W = 2048, H = 1024;

// Where a point on the body lands on the flat skin.
function onSkin(x, y) {
  const nx = x / RX, ny = y / RY, nz = sqrt(max(0, 1 - nx * nx - ny * ny));
  return [(0.5 + atan2(nx, nz) / (PI * 2)) * W, (acos(ny) / PI) * H];
}

const CRACKS = [[0.86, 0.42, 2.5], [-0.72, 0.68, -0.6], [0.2, 0.86, 1.2], [-0.95, -0.3, 0.4], [0.72, -0.62, -2.4], [0.02, 0.62, 1.9]];
const SEAMS = [[-0.9, 0.36, 0.3], [0.62, 0.74, 2.2], [0.96, -0.24, -2.9], [-0.6, -0.66, -0.5], [-0.15, 0.9, 2.4]];
function makeCracks(seed, starts) {
  const roll = dice(seed);
  return starts.map(([x, y, heading], n) => {
    const lines = [];
    const grow = (px, py, angle, steps, width) => {
      const line = { width, points: [[px, py]] };
      lines.push(line);
      for (let i = 0; i < steps; i++) {
        angle += (roll() - 0.5) * 1.5;
        const length = 16 + roll() * 30;
        px += cos(angle) * length;
        py += sin(angle) * length;
        line.points.push([px, py]);
        if (width > 3 && roll() < 0.42) grow(px, py, angle + (roll() < 0.5 ? -1 : 1) * (0.7 + roll() * 0.6), 2 + Math.floor(roll() * 3), width * 0.55);
      }
    };
    grow(...onSkin(x, y), heading, 8 + (n % 3), 6.5);
    return lines;
  });
}

function makeSkin() {
  const [paintCanvas, paint] = sheet(W, H);
  const [bumpCanvas, bump] = sheet(W, H);
  const [cleanPaint, p] = sheet(W, H);
  const [cleanBump, b] = sheet(W, H);
  const roll = dice(3);

  p.fillStyle = CLAY;
  p.fillRect(0, 0, W, H);
  b.fillStyle = '#909090';
  b.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { // uneven firing
    const x = roll() * W, y = roll() * H, r = 60 + roll() * 170;
    const glow = p.createRadialGradient(x, y, 0, x, y, r);
    const tint = roll() < 0.5 ? '150,58,26' : '236,138,86';
    glow.addColorStop(0, `rgba(${tint},.2)`);
    glow.addColorStop(1, `rgba(${tint},0)`);
    p.fillStyle = glow;
    p.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 5200; i++) { // grit
    const x = roll() * W, y = roll() * H, r = 0.6 + roll() * 1.7, dark = roll() < 0.6;
    p.fillStyle = dark ? 'rgba(98,34,14,.32)' : 'rgba(255,200,150,.3)';
    p.beginPath(); p.arc(x, y, r, 0, 7); p.fill();
    b.fillStyle = dark ? 'rgba(20,20,20,.5)' : 'rgba(240,240,240,.4)';
    b.beginPath(); b.arc(x, y, r * 1.3, 0, 7); b.fill();
  }

  const dot = (x, y, r, colour) => {
    p.fillStyle = colour;
    p.beginPath(); p.ellipse(x, y, r * (0.94 + roll() * 0.12), r, roll() * 3, 0, 7); p.fill();
    b.fillStyle = 'rgba(215,215,215,.8)'; // paint sits a little proud of the clay
    b.beginPath(); b.arc(x, y, r, 0, 7); b.fill();
  };
  const flower = (x, y, size) => {
    for (let i = 0; i < 8; i++) dot(x + cos((i * PI) / 4) * size, y + sin((i * PI) / 4) * size, size * 0.33, CREAM);
    dot(x, y, size * 0.42, GOLD);
  };

  [-1, 1].forEach((s) => { // cheeks
    const [x, y] = onSkin(s * 0.84, -0.1);
    const blush = p.createRadialGradient(x, y, 20, x, y, 92);
    blush.addColorStop(0, 'rgba(255,120,120,.75)');
    blush.addColorStop(1, 'rgba(255,120,120,0)');
    p.fillStyle = blush;
    p.fillRect(x - 95, y - 95, 190, 190);
  });
  flower(...onSkin(0, 0.79), 44);
  // His blanket: painted on the back and sides, clear of the face.
  for (let i = 0; i < 64; i++) {
    const u = i / 64;
    if (abs(u - 0.5) < 0.155) continue;
    const x = u * W;
    dot(x, 262, 10, CREAM);
    dot(x, 742, 10, CREAM);
    p.strokeStyle = CREAM;
    p.lineWidth = 9;
    p.lineCap = 'round';
    p.beginPath(); p.moveTo(x - 14, 712); p.lineTo(x, 684); p.lineTo(x + 14, 712); p.stroke();
    p.strokeStyle = GOLD;
    p.beginPath(); p.moveTo(x - 14, 292); p.lineTo(x, 320); p.lineTo(x + 14, 292); p.stroke();
  }
  for (const u of [0.05, 0.165, 0.28, 0.72, 0.835, 0.95]) flower(u * W, 500, 62);

  const cracks = makeCracks(11, CRACKS), seams = makeCracks(29, SEAMS);
  let mended = false;
  const material = new THREE.MeshStandardMaterial({
    map: new THREE.CanvasTexture(paintCanvas), bumpMap: new THREE.CanvasTexture(bumpCanvas), bumpScale: 2.2, roughness: 0.82,
  });
  material.map.colorSpace = THREE.SRGBColorSpace;
  material.map.anisotropy = 8;

  const stroke = (pen, points, share, width, colour, shift = 0) => {
    const count = max(1, Math.ceil((points.length - 1) * share));
    pen.strokeStyle = colour;
    pen.lineCap = pen.lineJoin = 'round';
    pen.lineWidth = width;
    pen.beginPath();
    points.slice(0, count + 1).forEach(([x, y], i) => (i ? pen.lineTo(x + shift, y + shift) : pen.moveTo(x + shift, y + shift)));
    pen.stroke();
  };

  // level: 0 is whole, 1 is about to fall apart.
  const crack = (level) => {
    paint.drawImage(cleanPaint, 0, 0);
    bump.drawImage(cleanBump, 0, 0);
    if (mended) { // glued back together with gold
      seams.flat().filter(({ width }) => width > 3).forEach(({ points, width }) => {
        stroke(paint, points, 1, width * 2.7, '#8f4a12');
        stroke(paint, points, 1, width * 1.9, '#ffc93f');
        stroke(bump, points, 1, width * 1.6, '#fff');
      });
    }
    cracks.forEach((lines, n) => {
      const share = min(1, max(0, level * cracks.length - n));
      if (!share) return;
      lines.forEach(({ points, width }, i) => {
        if (i && share < 0.5) return;
        stroke(paint, points, share, width * 0.6, 'rgba(255,190,140,.7)', 3);
        stroke(paint, points, share, width, '#3a1409');
        stroke(bump, points, share, width * 1.5, '#000');
      });
    });
    material.map.needsUpdate = true;
    material.bumpMap.needsUpdate = true;
  };
  crack(0);
  return { material, crack, mend(value) { mended = value; } };
}

/* ---------- Breaking him ---------- */

// Cuts the shell into thick pieces of clay. Piece 0 is his face, which stays whole.
function shatter(geometry, count) {
  const at = geometry.attributes.position, nor = geometry.attributes.normal, uv = geometry.attributes.uv, index = geometry.index;
  const roll = dice(7);
  const seeds = Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count, a = i * 2.39996 + roll() * 0.7, ring = sqrt(1 - y * y);
    return new THREE.Vector3(cos(a) * ring, y, sin(a) * ring);
  });
  const pieces = Array.from({ length: count + 1 }, () => []);
  const d = new THREE.Vector3();
  for (let i = 0; i < index.count; i += 3) {
    const t = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    d.set(0, 0, 0);
    for (const k of t) d.add(new THREE.Vector3(at.getX(k) / RX, at.getY(k) / RY, at.getZ(k) / RZ));
    d.normalize();
    const jag = 0.045 * (sin(d.x * 23 + d.y * 9) + sin(d.y * 27 - d.z * 13));
    let best = 0;
    if (d.z + jag < 0.6) {
      let nearest = 9;
      seeds.forEach((seed, n) => {
        const away = seed.distanceTo(d) + jag * sin(n * 5);
        if (away < nearest) { nearest = away; best = n + 1; }
      });
    }
    pieces[best].push(t);
  }
  const THICK = 0.9;
  // Points in the same place share a name, whichever triangle they belong to.
  const names = Array.from({ length: at.count }, (_, k) => `${at.getX(k).toFixed(3)},${at.getY(k).toFixed(3)},${at.getZ(k).toFixed(3)}`);
  return pieces.filter((p) => p.length).map((triangles, n) => {
    const outer = [], raw = [], edges = new Map(), middle = new THREE.Vector3();
    const out = (k) => new THREE.Vector3(nor.getX(k), nor.getY(k), nor.getZ(k));
    const put = (list, p, normal, u = 0, v = 0) => list.push({ p, normal, u, v });
    for (const t of triangles) {
      [[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => {
        const from = names[t[a]], to = names[t[b]];
        if (from !== to && !edges.delete(`${to}|${from}`)) edges.set(`${from}|${to}`, [t[a], t[b]]);
      });
    }
    // The cut follows the mesh in little steps, so smooth it into a clean break.
    const rimmed = new Map();
    for (const [a, b] of edges.values()) {
      for (const [k, other] of [[a, b], [b, a]]) {
        if (!rimmed.has(names[k])) rimmed.set(names[k], { p: new THREE.Vector3().fromBufferAttribute(at, k), beside: [] });
        rimmed.get(names[k]).beside.push(names[other]);
      }
    }
    for (let pass = 0; pass < 6; pass++) {
      const moved = [...rimmed.values()].map((spot) => spot.beside.reduce((sum, name) => sum.add(rimmed.get(name).p), new THREE.Vector3()).divideScalar(spot.beside.length).lerp(spot.p, 0.4));
      [...rimmed.values()].forEach((spot, i) => { spot.p = moved[i]; });
    }
    const point = (k, scale) => (rimmed.get(names[k])?.p.clone() ?? new THREE.Vector3().fromBufferAttribute(at, k)).multiplyScalar(scale);
    for (const t of triangles) {
      t.forEach((k) => { put(outer, point(k, 1), out(k), uv.getX(k), uv.getY(k)); middle.add(point(k, 1)); });
      [t[0], t[2], t[1]].forEach((k) => put(raw, point(k, THICK), out(k).negate()));
    }
    for (const [a, b] of edges.values()) { // the broken edge
      const corners = [point(a, 1), point(a, THICK), point(b, THICK), point(b, 1)];
      const normal = corners[1].clone().sub(corners[0]).cross(corners[3].clone().sub(corners[0])).normalize();
      [0, 1, 2, 0, 2, 3].forEach((c) => put(raw, corners[c].clone(), normal));
    }
    if (n) middle.divideScalar(triangles.length * 3); else middle.set(0, 0, 0);
    const all = [...outer, ...raw], shape = new THREE.BufferGeometry();
    const fill = (name, size, pick) => shape.setAttribute(name, new THREE.Float32BufferAttribute(all.flatMap(pick), size));
    fill('position', 3, ({ p }) => [p.x - middle.x, p.y - middle.y, p.z - middle.z]);
    fill('normal', 3, ({ normal }) => [normal.x, normal.y, normal.z]);
    fill('uv', 2, ({ u, v }) => [u, v]);
    shape.addGroup(0, outer.length, 0);
    shape.addGroup(outer.length, raw.length, 1);
    return { shape, middle };
  });
}

/* ---------- Building him ---------- */

export function createPig(canvas, { mouthLevel = () => 0, onBite = () => {}, onStack = () => {}, frame = null } = {}) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);

  scene.add(new THREE.HemisphereLight('#ffffff', '#8fb2cf', 2.1));
  const sun = new THREE.DirectionalLight('#fff2d8', 2.8);
  sun.position.set(-3.2, 5.5, 4.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 7;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 16 });
  scene.add(sun);
  const rim = new THREE.DirectionalLight('#bfe4ff', 1.5);
  rim.position.set(4, 2, -3);
  scene.add(rim);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-PI / 2), new THREE.ShadowMaterial({ color: '#0d3766', opacity: 0.3 }));
  floor.position.y = FLOOR;
  floor.receiveShadow = true;
  scene.add(floor);

  const group = (parent, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const solid = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const matte = (color, roughness = 0.84) => new THREE.MeshStandardMaterial({ color, roughness });
  const shiny = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.14, clearcoat: 1 });
  const clayInside = new THREE.MeshStandardMaterial({ color: '#b9532a', roughness: 1, side: THREE.DoubleSide });
  const clay = matte(CLAY), dark = matte(CLAY_DARK), hole = matte('#3a1409', 1);

  const root = group(scene, 0, FLOOR, 0); // turns and squashes from his feet
  const body = group(root, 0, -FLOOR, 0);
  const skin = makeSkin();
  const shell = solid(body, lump(RX, RY, RZ, 0.006, 128), skin.material);

  const mask = group(body); // everything on his face

  // The coin slot
  const slot = group(body, 0, RY - 0.012, 0.02);
  solid(slot, new THREE.CapsuleGeometry(0.085, 0.5, 8, 16).rotateZ(PI / 2).scale(1, 0.4, 1), dark);
  solid(slot, new THREE.CapsuleGeometry(0.036, 0.46, 6, 12).rotateZ(PI / 2).scale(1, 0.5, 1), hole, 0, 0.026, 0);

  const ears = [-1, 1].map((s) => {
    const ear = group(body, s * 0.66, 0.72, 0.3);
    solid(ear, leaf(0.27, 0.36, 0.11), clay, 0, 0.2, 0);
    solid(ear, leaf(0.16, 0.24, 0.05), dark, 0, 0.17, 0.085);
    ear.rotation.set(0.42, s * 0.25, -s * 0.5);
    return { s, ear };
  });

  const snout = group(mask, 0, 0.03, 1.0);
  const profile = [[0, -0.2], [0.3, -0.2], [0.34, -0.05], [0.335, 0.12], [0.305, 0.21], [0.24, 0.245], [0, 0.25]].map(([x, y]) => new THREE.Vector2(x, y));
  solid(snout, new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(40), 48).rotateX(PI / 2).scale(1.2, 0.86, 1), clay);
  [-1, 1].forEach((s) => solid(snout, lump(0.055, 0.085, 0.03, 0, 20), hole, s * 0.13, 0.01, 0.245));

  const white = shiny('#ffffff'), black = shiny('#1c0d0a');
  const eyes = [-1, 1].map((s) => {
    const socket = group(mask, s * 0.42, 0.4, 0.84);
    const ball = group(socket);
    solid(ball, new THREE.SphereGeometry(0.23, 32, 24), white);
    const pupil = solid(ball, new THREE.SphereGeometry(0.234, 32, 16, 0, PI * 2, 0, 0.62).rotateX(PI / 2), black);
    solid(ball, new THREE.SphereGeometry(0.03, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' }), -0.06, 0.08, 0.2).castShadow = false;
    const lid = solid(socket, new THREE.SphereGeometry(0.262, 32, 16, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: '#b9522b', roughness: 0.84, side: THREE.DoubleSide }));
    const brow = solid(mask, new THREE.CapsuleGeometry(0.055, 0.25, 8, 12).rotateZ(PI / 2), dark, s * 0.44, 0.71, 0.73);
    brow.rotation.y = s * 0.4;
    return { s, ball, pupil, lid, brow };
  });

  const mouth = group(mask, 0, -0.45, 0.89);
  mouth.rotation.x = 0.48;
  const gap = solid(mouth, lump(0.31, 1, 0.1, 0, 32), matte('#4a1016', 1));
  const tongue = solid(mouth, lump(0.17, 1, 0.07, 0, 24), matte('#f2787a', 0.5), 0, -0.05, 0.05);
  const smile = solid(mouth, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.36, 0.1, -0.02), new THREE.Vector3(0, -0.1, 0.14), new THREE.Vector3(0.36, 0.1, -0.02)), 30, 0.024, 10), hole);
  gap.castShadow = tongue.castShadow = smile.castShadow = false;

  const legs = [[-0.56, 0.42], [0.56, 0.42], [-0.56, -0.46], [0.56, -0.46]].map(([x, z]) => {
    const leg = group(body, x, FLOOR + 0.31, z);
    solid(leg, new THREE.CylinderGeometry(0.23, 0.26, 0.62, 28), clay);
    solid(leg, new THREE.CylinderGeometry(0.265, 0.27, 0.14, 28), dark, 0, -0.24, 0);
    return leg;
  });

  const curl = new THREE.CatmullRomCurve3(Array.from({ length: 26 }, (_, i) => {
    const a = i * 0.42;
    return new THREE.Vector3(cos(a) * 0.13, sin(a) * 0.13 + 0.1, -RZ + 0.05 - i * 0.017);
  }));
  const tail = solid(body, new THREE.TubeGeometry(curl, 70, 0.045, 10).translate(0, -0.1, RZ), clay, 0, 0.1, -RZ);

  /* ---------- Food ---------- */

  const coinShape = new THREE.CylinderGeometry(0.17, 0.17, 0.045, 32).rotateX(PI / 2);
  const coinFace = new THREE.CylinderGeometry(0.12, 0.12, 0.055, 32).rotateX(PI / 2);
  const coinGold = new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.28, metalness: 0.35 });
  const coinPale = new THREE.MeshStandardMaterial({ color: '#ffdb7a', roughness: 0.3, metalness: 0.25 });
  let food = [];

  function toss(object, delay, last, spin = (Math.random() - 0.5) * 9) {
    object.visible = false;
    scene.add(object);
    return new Promise((done) => {
      food.push({
        object, last, done, age: -delay, from: new THREE.Vector3((Math.random() - 0.5) * 1.6, -2.9, 3.2),
        spin, size: object.scale.x,
      });
    });
  }

  /* ---------- The hammer ---------- */

  const hammer = group(scene, 1.85, 1.34, 0.25);
  solid(hammer, new THREE.CylinderGeometry(0.06, 0.075, 1.7, 16).rotateZ(PI / 2), matte('#ffe0a3', 0.6), -0.62, 0, 0);
  solid(hammer, new THREE.CylinderGeometry(0.25, 0.25, 0.5, 32), matte('#d92b4b', 0.45), -1.42, 0, 0);
  [-1, 1].forEach((s) => solid(hammer, new THREE.CylinderGeometry(0.285, 0.285, 0.1, 32), matte(CREAM, 0.5), -1.42, s * 0.26, 0));
  hammer.visible = false;
  const RAISED = -0.6;
  let swing = null; // { age, hit, done }

  /* ---------- In pieces ---------- */

  let state = 'whole', broken = 0, shards = null, pieces = [], coins = [], stacks = [], settled = null;
  const FACE_REST = new THREE.Vector3(0, -0.52, -1.35);
  const turnBy = new THREE.Quaternion(), axis = new THREE.Vector3();
  const spread = (size) => (Math.random() - 0.5) * size;

  function loose(object, push) {
    pieces.push({
      object, home: object.position.clone(), homeTurn: object.quaternion.clone(),
      speed: push, axis: new THREE.Vector3(spread(1), spread(1), spread(1)).normalize(), spin: 4 + Math.random() * 9,
    });
  }

  // Cut ahead of time, so the last hit doesn't stutter.
  function prepare() {
    shards ??= shatter(shell.geometry, 24).map(({ shape, middle }, n) => {
      const mesh = solid(n ? body : mask, shape, [skin.material, clayInside]);
      mesh.position.copy(middle);
      mesh.visible = false;
      return mesh;
    });
  }

  function burst(heights, done) {
    prepare();
    state = 'broken';
    broken = 0;
    settled = done;
    shell.visible = false;
    hammer.visible = false;
    root.scale.set(1, 1, 1);
    root.rotation.set(0, 0, 0);
    turn = goalTurn = tilt = goalTilt = bounce = bounceSpeed = 0;
    shards.forEach((mesh) => { mesh.visible = true; });
    // Pieces fly up and back, to leave the floor in front clear for the coins.
    const parts = [...shards.slice(1), ...legs, ...ears.map((e) => e.ear), slot, tail];
    pieces = [];
    for (const part of parts) {
      const { x, y } = part.position;
      loose(part, new THREE.Vector3(x * 2.3 + spread(1.6), 2.2 + y * 2 + Math.random() * 2.2, -1.6 - Math.random() * 2.2));
    }
    const wide = 0.72;
    stacks = heights.map((_, i) => new THREE.Vector3((i - (heights.length - 1) / 2) * wide, FLOOR, 1.35));
    coins = heights.flatMap((height, stack) => Array.from({ length: height }, (_, level) => {
      const coin = new THREE.Group();
      solid(coin, coinShape, coinGold);
      solid(coin, coinFace, coinPale);
      coin.scale.setScalar(1.4);
      coin.position.set(spread(0.8), spread(0.6), spread(0.5));
      scene.add(coin);
      return {
        object: coin, stack, level, wait: 1.15 + level * 0.09 + stack * 0.05, speed: new THREE.Vector3(spread(3.4), 2.5 + Math.random() * 3.5, 0.4 + Math.random() * 1.5),
        axis: new THREE.Vector3(spread(1), spread(1), spread(1)).normalize(), spin: 6 + Math.random() * 10,
        goal: stacks[stack].clone().add(new THREE.Vector3(spread(0.035), 0.04 + level * 0.078, spread(0.035))),
      };
    }));
  }

  function fall(piece, dt, floorAt, back, front) {
    const { object, speed } = piece;
    speed.y -= 13 * dt;
    object.position.addScaledVector(speed, dt);
    object.quaternion.premultiply(turnBy.setFromAxisAngle(piece.axis, piece.spin * dt));
    if (object.position.y < floorAt) {
      object.position.y = floorAt;
      speed.y *= -0.34;
      if (abs(speed.y) < 0.4) speed.y = 0;
      speed.x *= 0.62; speed.z *= 0.62; piece.spin *= speed.y ? 0.5 : 0.1;
    }
    if (abs(object.position.x) > 1.7) { object.position.x = Math.sign(object.position.x) * 1.7; speed.x *= -0.4; }
    object.position.z = THREE.MathUtils.clamp(object.position.z, back, front);
  }

  const FLAT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), PI / 2);
  const glide = (x) => x * x * (3 - 2 * x);

  function moveBroken(dt) {
    broken += dt;
    for (const piece of pieces) fall(piece, dt, FLOOR + 0.12, -2.9, -0.1);
    const t = min(1, broken / 0.85), land = 1 - (1 - t) ** 2;
    mask.position.copy(FACE_REST).multiplyScalar(land);
    mask.position.y += sin(t * PI) * 0.75 + abs(sin(min(1, max(0, (broken - 0.85) / 0.35)) * PI)) * 0.1;
    mask.rotation.set(-0.2 * land + sin(t * PI) * 0.35, 0, 0.07 * land);

    let done = true;
    for (const coin of coins) {
      if (broken < coin.wait) { fall(coin, dt, FLOOR + 0.06, -0.8, 2); done = false; continue; }
      if (!coin.from) { coin.from = coin.object.position.clone(); coin.turn = coin.object.quaternion.clone(); }
      const k = min(1, (broken - coin.wait) / 0.34);
      if (k < 1) done = false;
      coin.object.position.lerpVectors(coin.from, coin.goal, glide(k));
      coin.object.position.y += sin(k * PI) * 0.45;
      coin.object.quaternion.slerpQuaternions(coin.turn, FLAT, glide(k));
      if (k === 1 && !coin.landed) { coin.landed = true; onStack(coin.level); }
    }
    if (done && settled) { settled(); settled = null; }
  }

  function moveMending(dt) {
    broken += dt;
    const k = glide(min(1, broken / 0.9));
    for (const piece of pieces) {
      piece.object.position.lerpVectors(piece.from, piece.home, k);
      piece.object.position.y += sin(k * PI) * 0.5;
      piece.object.quaternion.slerpQuaternions(piece.turn, piece.homeTurn, k);
    }
    mask.position.copy(FACE_REST).multiplyScalar(1 - k);
    mask.rotation.set(-0.2 * (1 - k), 0, 0.07 * (1 - k));
    for (const coin of coins) {
      coin.object.position.lerpVectors(coin.goal, body.position.clone().add(root.position), k);
      coin.object.scale.setScalar(1.4 * max(0.001, 1 - k * 1.1));
    }
    if (broken < 0.9) return;
    state = 'whole';
    mask.position.set(0, 0, 0);
    mask.rotation.set(0, 0, 0);
    shell.visible = true;
    shards.forEach((mesh) => { mesh.visible = false; });
    coins.forEach((coin) => scene.remove(coin.object));
    coins = []; pieces = []; stacks = [];
    skin.mend(true);
    shown = drawn = wanted = 0;
    skin.crack(0);
    kick(5);
    settled?.();
    settled = null;
  }

  function moveHammer(dt) {
    if (!hammer.visible) return;
    if (!swing) { hammer.rotation.z = near(hammer.rotation.z, RAISED + sin(time * 3) * 0.04, 9, dt); return; }
    swing.age += dt;
    const t = swing.age;
    hammer.rotation.z = t < 0.14 ? RAISED - 0.3 * glide(t / 0.14) : (RAISED - 0.3) * (1 - min(1, (t - 0.14) / 0.075) ** 2);
    if (t >= 0.215) { const { hit } = swing; swing = null; kick(7); hit(); }
  }

  /* ---------- Moving ---------- */

  const FACES = { // lid: higher is sleepier; brow: slant
    idle: { lid: -1, brow: 0.1, smile: 1 }, happy: { lid: -1.2, brow: 0.22, smile: 1.4 }, worried: { lid: -1.3, brow: 0.5, smile: -0.8 },
    smug: { lid: -0.35, brow: -0.18, smile: 1.2 },
  };
  let face = FACES.idle;
  let time = 0, lids = face.lid, slant = face.brow, gape = 0, hungry = false, chewing = false, nextBlink = 2, blinkAt = -9;
  let view = 0;
  let turn = 0, goalTurn = 0, tilt = 0, goalTilt = 0, held = false;
  let bounce = 0, bounceSpeed = 0, shown = 0, wanted = 0, drawn = 0;
  const look = { x: 0, y: 0, goalX: 0, goalY: 0 };
  const target = new THREE.Vector3();

  const kick = (force) => { bounceSpeed += force; };

  function move(dt) {
    time += dt;
    const idle = calm ? 0 : 1;

    for (const f of food) {
      f.age += dt;
      const t = min(1, f.age / 0.72);
      if (t < 0) continue;
      f.object.visible = true;
      mouth.getWorldPosition(target);
      f.object.position.lerpVectors(f.from, target, t);
      f.object.position.y += sin(t * PI) * 1.15;
      f.object.position.z += sin(t * PI) * 0.7 + (1 - t) * 0.2;
      f.object.rotation.set(sin(f.age * 4) * 0.4, f.spin * f.age, f.spin * 0.3 * f.age);
      f.object.scale.setScalar(f.size * (1 - max(0, t - 0.78) * 3.4));
      if (t >= 1) {
        f.gone = true;
        scene.remove(f.object);
        kick(2.4);
        onBite(f.last);
        f.done();
      }
    }
    if (food.some((f) => f.gone)) food = food.filter((f) => !f.gone);

    moveHammer(dt);
    if (state === 'broken') moveBroken(dt);
    if (state === 'mending') moveMending(dt);
    const whole = state === 'whole';
    view = near(view, state === 'broken' ? 1 : 0, 4, dt);
    placeCamera();

    // A spring, so every bite and poke makes him wobble.
    bounceSpeed += (-190 * bounce - 11 * bounceSpeed) * dt;
    bounce += bounceSpeed * dt;
    const chew = chewing ? sin(time * 15) : 0;
    const squash = THREE.MathUtils.clamp(bounce, -0.25, 0.25) + sin(time * 2.1) * 0.008 * idle + chew * 0.022;
    if (whole) root.scale.set(1 + squash * 0.55, 1 - squash, 1 + squash * 0.55);

    if (!held) { goalTurn = near(goalTurn, hammer.visible ? 0 : calm ? 0.2 : sin(time * 0.4) * 0.34, 2.2, dt); // sways, to show off his paint
      goalTilt = near(goalTilt, 0, 3, dt); }
    turn = near(turn, goalTurn, 14, dt);
    tilt = near(tilt, goalTilt, 14, dt);
    if (whole) root.rotation.set(tilt * 0.35, turn + look.x * 0.12, sin(time * 1.3) * 0.012 * idle + chew * 0.012);

    look.x = near(look.x, look.goalX, 7, dt);
    look.y = near(look.y, look.goalY, 7, dt);
    if (time > nextBlink) { blinkAt = time; nextBlink = time + 1.8 + Math.random() * 3.4; }
    const blink = max(0, 1 - abs(time - blinkAt - 0.09) / 0.09);
    lids = near(lids, chewing ? -0.15 : hungry ? -1.45 : face.lid, 10, dt);
    slant = near(slant, hungry ? 0.35 : face.brow, 10, dt);
    const level = mouthLevel();
    eyes.forEach(({ s, ball, lid, brow }) => {
      ball.rotation.set((hungry ? 0.45 : look.y * 0.4), look.x * 0.5 - s * 0.05, 0);
      lid.rotation.x = lids + (1.5 - lids) * blink;
      brow.rotation.z = -s * slant;
      brow.position.y = 0.71 + level * 0.05 + (hungry ? 0.05 : 0) - (chewing ? 0.05 : 0);
    });

    gape = near(gape, max(hungry ? 0.95 : 0, chewing ? 0.18 + chew * 0.16 : 0, level * 0.8), 24, dt);
    gap.scale.y = 0.02 + gape * 0.2;
    gap.position.y = -gape * 0.08;
    tongue.scale.y = 0.004 + gape * 0.09;
    tongue.position.y = -0.02 - gape * 0.16;
    const shut = gape < 0.1;
    smile.visible = shut;
    gap.visible = tongue.visible = !shut;
    smile.scale.y = near(smile.scale.y, face.smile, 8, dt);
    snout.position.y = 0.03 + gape * 0.05 + chew * 0.02;
    snout.rotation.z = chew * 0.06;
    if (whole) ears.forEach(({ s, ear }) => { ear.rotation.z = -s * (0.5 + sin(time * 1.7 + s) * 0.03 * idle - THREE.MathUtils.clamp(bounceSpeed * 0.05, -0.3, 0.3)); });
    if (whole) tail.rotation.z = sin(time * 6) * 0.12 * idle;

    shown = near(shown, wanted, 3, dt);
    if (abs(shown - wanted) < 0.004) shown = wanted;
    if (abs(shown - drawn) > 0.025 || (shown === wanted && drawn !== wanted)) { drawn = shown; skin.crack(drawn); }
  }

  // Tilts down when he's in pieces, so the coins and his face both show.
  function placeCamera() {
    const half = Math.tan((camera.fov * PI) / 360);
    const mix = (a, b) => a + (b - a) * view;
    const away = max(mix(1.55, 1.6) / half, mix(1.42, 1.5) / (half * camera.aspect)) + mix(1, 1.4);
    const lean = mix(0.24, 0.5);
    const middle = mix(0.02, -0.58);
    camera.position.set(0, middle + away * lean, away * cos(lean));
    camera.lookAt(0, middle, mix(0, 0.35));
  }

  const watch = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    // He's sized to fit `frame`, but coins and pieces can fly across the whole canvas.
    const room = frame?.getBoundingClientRect(), top = room ? room.top - canvas.getBoundingClientRect().top : 0;
    const tall = max(80, room?.height ?? h);
    camera.aspect = w / tall;
    camera.setViewOffset(w, tall, 0, -top, w, h);
    placeCamera();
  });
  watch.observe(canvas);
  if (frame) watch.observe(frame);

  let last = 0;
  renderer.setAnimationLoop((now) => {
    const dt = min(0.05, (now - last) / 1000);
    last = now;
    // Small steps keep the spring steady on slow phones.
    for (let left = dt; left > 0; left -= 0.02) move(min(left, 0.02));
    renderer.render(scene, camera);
  });

  return {
    face(name) { face = FACES[name] ?? FACES.idle; },
    open(value) { hungry = value; },
    chew(value) { chewing = value; },
    kick,
    crack(level) { wanted = min(1, max(0, level)); },
    look(x, y) { look.goalX = x; look.goalY = y; },
    hold(value) { held = value && state === 'whole'; },
    hammer(value) { if (value) prepare(); hammer.visible = value; hammer.rotation.z = -1.6; swing = null; },
    // Resolves when the hammer lands.
    hit(level) {
      return new Promise((done) => {
        swing = { age: 0, hit() { wanted = shown = drawn = max(wanted, level); skin.crack(shown); done(); } };
      });
    },
    // heights: how many coins go in each stack. Resolves when they're all stacked.
    smash: (heights) => new Promise((done) => burst(heights, done)),
    glue() {
      return new Promise((done) => {
        for (const piece of pieces) { piece.from = piece.object.position.clone(); piece.turn = piece.object.quaternion.clone(); }
        state = 'mending'; broken = 0; settled = done;
      });
    },
    mended(value) { skin.mend(value); skin.crack(drawn); },
    // Where each stack stands, in the canvas's own pixels.
    spots() {
      camera.updateMatrixWorld();
      return stacks.map((stack) => {
        const p = stack.clone().add(new THREE.Vector3(0, 0, 0.3)).project(camera);
        return { x: ((p.x + 1) / 2) * canvas.clientWidth, y: ((1 - p.y) / 2) * canvas.clientHeight };
      });
    },
    drag(dx, dy) { goalTurn += dx * 0.011; goalTilt = THREE.MathUtils.clamp(goalTilt + dy * 0.006, -0.7, 0.7); },
    feedCoins(count) {
      return Promise.all(Array.from({ length: count }, (_, i) => {
        const coin = new THREE.Group();
        solid(coin, coinShape, coinGold);
        solid(coin, coinFace, coinPale);
        return toss(coin, i * 0.13, i === count - 1);
      }));
    },
    async feedBill(photo) {
      const map = new THREE.CanvasTexture(photo);
      map.colorSpace = THREE.SRGBColorSpace;
      const shape = new THREE.PlaneGeometry(1, 1, 10, 14);
      const at = shape.attributes.position;
      for (let i = 0; i < at.count; i++) at.setZ(i, sin(at.getY(i) * 7) * 0.05 + sin(at.getX(i) * 9) * 0.025);
      const ratio = THREE.MathUtils.clamp(photo.width / photo.height, 0.4, 1.6);
      shape.scale(min(0.9, 0.95 * ratio), min(0.95, 0.9 / ratio), 1);
      shape.computeVertexNormals();
      const paper = new THREE.Group();
      const page = solid(paper, shape, new THREE.MeshStandardMaterial({ map, roughness: 0.9, side: THREE.DoubleSide }));
      await toss(paper, 0, true, 0.6); // barely turns, so you can see it's your bill
      shape.dispose(); map.dispose(); page.material.dispose();
    },
  };
}
