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

function makeCracks() {
  const roll = dice(11);
  const starts = [[0.86, 0.42, 2.5], [-0.72, 0.68, -0.6], [0.2, 0.86, 1.2], [-0.95, -0.3, 0.4], [0.72, -0.62, -2.4], [0.02, 0.62, 1.9]];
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

  const cracks = makeCracks();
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
  return { material, crack };
}

/* ---------- Building him ---------- */

export function createPig(canvas, { mouthLevel = () => 0, onBite = () => {} } = {}) {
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
  const clay = matte(CLAY), dark = matte(CLAY_DARK), hole = matte('#3a1409', 1);

  const root = group(scene, 0, FLOOR, 0); // turns and squashes from his feet
  const body = group(root, 0, -FLOOR, 0);
  const skin = makeSkin();
  const shell = solid(body, lump(RX, RY, RZ, 0.006, 128), skin.material);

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

  const snout = group(body, 0, 0.03, 1.0);
  const profile = [[0, -0.2], [0.3, -0.2], [0.34, -0.05], [0.335, 0.12], [0.305, 0.21], [0.24, 0.245], [0, 0.25]].map(([x, y]) => new THREE.Vector2(x, y));
  solid(snout, new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(40), 48).rotateX(PI / 2).scale(1.2, 0.86, 1), clay);
  [-1, 1].forEach((s) => solid(snout, lump(0.055, 0.085, 0.03, 0, 20), hole, s * 0.13, 0.01, 0.245));

  const white = shiny('#ffffff'), black = shiny('#1c0d0a');
  const eyes = [-1, 1].map((s) => {
    const socket = group(body, s * 0.42, 0.4, 0.84);
    const ball = group(socket);
    solid(ball, new THREE.SphereGeometry(0.23, 32, 24), white);
    const pupil = solid(ball, new THREE.SphereGeometry(0.234, 32, 16, 0, PI * 2, 0, 0.62).rotateX(PI / 2), black);
    solid(ball, new THREE.SphereGeometry(0.03, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' }), -0.06, 0.08, 0.2).castShadow = false;
    const lid = solid(socket, new THREE.SphereGeometry(0.262, 32, 16, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: '#b9522b', roughness: 0.84, side: THREE.DoubleSide }));
    const brow = solid(body, new THREE.CapsuleGeometry(0.055, 0.25, 8, 12).rotateZ(PI / 2), dark, s * 0.44, 0.71, 0.73);
    brow.rotation.y = s * 0.4;
    return { s, ball, pupil, lid, brow };
  });

  const mouth = group(body, 0, -0.45, 0.89);
  mouth.rotation.x = 0.48;
  const gap = solid(mouth, lump(0.31, 1, 0.1, 0, 32), matte('#4a1016', 1));
  const tongue = solid(mouth, lump(0.17, 1, 0.07, 0, 24), matte('#f2787a', 0.5), 0, -0.05, 0.05);
  const smile = solid(mouth, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.36, 0.1, -0.02), new THREE.Vector3(0, -0.1, 0.14), new THREE.Vector3(0.36, 0.1, -0.02)), 30, 0.024, 10), hole);
  gap.castShadow = tongue.castShadow = smile.castShadow = false;

  [[-0.56, 0.42], [0.56, 0.42], [-0.56, -0.46], [0.56, -0.46]].forEach(([x, z]) => {
    solid(root, new THREE.CylinderGeometry(0.23, 0.26, 0.62, 28), clay, x, 0.31, z);
    solid(root, new THREE.CylinderGeometry(0.265, 0.27, 0.14, 28), dark, x, 0.07, z);
  });

  const curl = new THREE.CatmullRomCurve3(Array.from({ length: 26 }, (_, i) => {
    const a = i * 0.42;
    return new THREE.Vector3(cos(a) * 0.13, sin(a) * 0.13 + 0.1, -RZ + 0.05 - i * 0.017);
  }));
  const tail = solid(body, new THREE.TubeGeometry(curl, 70, 0.045, 10), clay);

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

  /* ---------- Moving ---------- */

  const FACES = { // lid: higher is sleepier; brow: slant
    idle: { lid: -1, brow: 0.1, smile: 1 }, happy: { lid: -1.2, brow: 0.22, smile: 1.4 }, worried: { lid: -1.3, brow: 0.5, smile: -0.8 },
    smug: { lid: -0.35, brow: -0.18, smile: 1.2 },
  };
  let face = FACES.idle;
  let time = 0, lids = face.lid, slant = face.brow, gape = 0, hungry = false, chewing = false, nextBlink = 2, blinkAt = -9;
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

    // A spring, so every bite and poke makes him wobble.
    bounceSpeed += (-190 * bounce - 11 * bounceSpeed) * dt;
    bounce += bounceSpeed * dt;
    const chew = chewing ? sin(time * 15) : 0;
    const squash = THREE.MathUtils.clamp(bounce, -0.25, 0.25) + sin(time * 2.1) * 0.008 * idle + chew * 0.022;
    root.scale.set(1 + squash * 0.55, 1 - squash, 1 + squash * 0.55);

    if (!held) { goalTurn = near(goalTurn, calm ? 0.2 : sin(time * 0.4) * 0.34, 2.2, dt); // sways, to show off his paint
      goalTilt = near(goalTilt, 0, 3, dt); }
    turn = near(turn, goalTurn, 14, dt);
    tilt = near(tilt, goalTilt, 14, dt);
    root.rotation.set(tilt * 0.35, turn + look.x * 0.12, sin(time * 1.3) * 0.012 * idle + chew * 0.012);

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
    ears.forEach(({ s, ear }) => { ear.rotation.z = -s * (0.5 + sin(time * 1.7 + s) * 0.03 * idle - THREE.MathUtils.clamp(bounceSpeed * 0.05, -0.3, 0.3)); });
    tail.rotation.z = sin(time * 6) * 0.12 * idle;

    shown = near(shown, wanted, 3, dt);
    if (abs(shown - wanted) < 0.004) shown = wanted;
    if (abs(shown - drawn) > 0.025 || (shown === wanted && drawn !== wanted)) { drawn = shown; skin.crack(drawn); }
  }

  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const half = Math.tan((camera.fov * PI) / 360);
    const away = max(1.55 / half, 1.42 / (half * camera.aspect)) + 1;
    camera.position.set(0, away * 0.24, away * 0.97);
    camera.lookAt(0, 0.02, 0);
    camera.updateProjectionMatrix();
  }).observe(canvas);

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
    hold(value) { held = value; },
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
