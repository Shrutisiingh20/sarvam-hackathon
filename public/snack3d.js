// The snack: a shiny 3D packet with a face, standing in the same scene as the owl.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.min.js';
import { blob } from './owl.js';

const { sin, abs, max, min, PI } = Math;
const near = (value, goal, speed, dt) => THREE.MathUtils.damp(value, goal, speed, dt);
const COLOURS = { noodles: '#ff7a4d', biscuits: '#5aa9e6', chips: '#4fb068', scan: '#c9509a' };
// How each character holds its face: resting eyelids (higher is sleepier) and brow slant.
const FACES = { smooth: { lid: -0.25, brow: -0.1 }, drama: { lid: -1.1, brow: 0.45 }, bully: { lid: -0.6, brow: -0.5 } };
const WIDE = 0.72, TALL = 0.95, DEEP = 0.38, FLOOR = -1.05, SPOT = 1.25;

const edge = (x, y) => (abs(x / WIDE) ** 6 + abs(y / TALL) ** 6) ** 0.4;
const front = (x, y) => DEEP * max(0, 1 - edge(x, y)) ** (1 / 2.4);

// What is printed on its belly: the scanned photo, or its name.
function belly({ name, photo }) {
  const canvas = Object.assign(document.createElement('canvas'), { width: 512, height: 320 });
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff6e2';
  ctx.fillRect(0, 0, 512, 320);
  if (photo) {
    const scale = max(512 / photo.width, 320 / photo.height);
    ctx.drawImage(photo, (512 - photo.width * scale) / 2, (320 - photo.height * scale) / 2, photo.width * scale, photo.height * scale);
  } else {
    ctx.fillStyle = '#14213d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const words = name.toUpperCase().split(' ');
    ctx.font = '80px "Dela Gothic One", sans-serif';
    const widest = max(...words.map((w) => ctx.measureText(w).width));
    const size = min(80, (80 * 460) / widest, 280 / words.length);
    ctx.font = `${size}px "Dela Gothic One", sans-serif`;
    words.forEach((w, i) => ctx.fillText(w, 256, 160 + (i - (words.length - 1) / 2) * size * 1.15));
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSnack(scene, snack) {
  const face = FACES[snack.style] ?? FACES.bully;
  const colour = new THREE.Color(COLOURS[snack.id] ?? COLOURS.scan);
  const foil = new THREE.MeshPhysicalMaterial({ color: colour, roughness: 0.32, metalness: 0.15, clearcoat: 0.9, clearcoatRoughness: 0.18 });
  const seam = new THREE.MeshPhysicalMaterial({ color: colour.clone().multiplyScalar(0.72), roughness: 0.4, clearcoat: 0.6 });
  const paint = (color, roughness = 0.3) => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.6 });
  const white = paint('#ffffff', 0.12), black = paint('#17101c', 0.1), ink = paint('#2b1b33', 0.7), glove = paint('#fff6e6', 0.5);

  const group = (parent, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const solid = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const ball = (rx, ry = rx, rz = rx) => new THREE.SphereGeometry(1, 28, 20).scale(rx, ry, rz);

  const root = group(scene, 5, FLOOR, 0.1); // stands on the floor, so it tips over from its feet
  const packet = group(root, 0, 0.36 + TALL, 0);
  solid(packet, blob((d) => {
    const size = (edge(d.x, d.y) + abs(d.z / DEEP) ** 2.4) ** (-1 / 2.4);
    return new THREE.Vector3(d.x * size, d.y * size, d.z * size);
  }), foil);
  [-1, 1].forEach((s) => {
    solid(packet, new THREE.BoxGeometry(WIDE * 1.84, 0.17, 0.05), seam, 0, s * (TALL + 0.03), 0);
    for (let i = 0; i < 12; i++) { // the zigzag edge
      const tooth = solid(packet, new THREE.BoxGeometry(0.08, 0.08, 0.05), seam, (i - 5.5) * 0.11, s * (TALL + 0.115), 0);
      tooth.rotation.z = PI / 4;
    }
  });

  const print = new THREE.PlaneGeometry(0.88, 0.55, 16, 12);
  const at = print.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i) - 0.42;
    at.setXYZ(i, x, y, front(x, y) + 0.015);
  }
  print.computeVertexNormals();
  solid(packet, print, new THREE.MeshStandardMaterial({ map: belly(snack), roughness: 0.6 }));

  const eyes = [-1, 1].map((s) => {
    const socket = group(packet, s * 0.2, 0.42, 0.33);
    const eyeball = group(socket);
    solid(eyeball, ball(0.185), white);
    solid(eyeball, new THREE.SphereGeometry(0.189, 28, 16, 0, PI * 2, 0, 0.6).rotateX(PI / 2), black);
    solid(eyeball, ball(0.03), new THREE.MeshBasicMaterial({ color: '#ffffff' }), -0.04, 0.06, 0.176);
    const lid = solid(socket, new THREE.SphereGeometry(0.21, 28, 14, 0, PI * 2, 0, PI / 2),
      new THREE.MeshStandardMaterial({ color: colour.clone().multiplyScalar(0.8), roughness: 0.6, side: THREE.DoubleSide }));
    const brow = solid(packet, new THREE.CapsuleGeometry(0.03, 0.2, 6, 10).rotateZ(PI / 2), ink, s * 0.22, 0.69, 0.42);
    return { s, eyeball, lid, brow };
  });
  const mouth = solid(packet, ball(0.19, 1, 0.06), paint('#5b1626', 0.7), 0, 0.1, 0.37);
  const tongue = solid(packet, ball(0.11, 1, 0.04), paint('#f0766f', 0.5), 0, 0.05, 0.4);

  const arms = [-1, 1].map((s) => {
    const arm = group(packet, s * 0.68, 0.02, 0.05);
    solid(arm, new THREE.CapsuleGeometry(0.045, 0.4, 6, 10), ink, 0, -0.22, 0);
    solid(arm, ball(0.13, 0.13, 0.12), glove, 0, -0.5, 0);
    return { s, arm };
  });
  [-1, 1].forEach((s) => {
    solid(root, new THREE.CapsuleGeometry(0.05, 0.3, 6, 10), ink, s * 0.28, 0.24, 0);
    solid(root, ball(0.15, 0.09, 0.22), ink, s * 0.29, 0.08, 0.08);
  });

  const shade = document.createElement('canvas');
  shade.width = shade.height = 64;
  const pen = shade.getContext('2d');
  const soft = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
  soft.addColorStop(0, 'rgba(3,18,18,.6)');
  soft.addColorStop(1, 'rgba(3,18,18,0)');
  pen.fillStyle = soft;
  pen.fillRect(0, 0, 64, 64);
  const shadow = solid(scene, new THREE.PlaneGeometry(2.1, 1.1).rotateX(-PI / 2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shade), transparent: true, depthWrite: false }), 5, FLOOR, 0.15);

  const ENTER = 1.5;
  let time = 0, hitAt = -9, mood = 'fight', gape = 0, tip = 0, lids = face.lid, raise = 0.5, nextBlink = 2, blinkAt = -9;

  return {
    hit() { hitAt = time; },
    fall() { mood = 'beaten'; },
    gloat() { mood = 'won'; },
    move(dt, level) {
      time += dt;
      const arrive = min(1, time / ENTER), ease = 1 - (1 - arrive) ** 3;
      const walking = arrive < 1;
      const pain = max(0, 1 - (time - hitAt) / 0.9);
      const beaten = mood === 'beaten', won = mood === 'won';

      root.position.x = 5 + (SPOT - 5) * ease + sin(time * 45) * 0.09 * pain;
      root.position.y = FLOOR + (walking ? abs(sin(time * 10)) * 0.14 : won ? abs(sin(time * 7)) * 0.2 : 0);
      tip = near(tip, beaten ? -1.3 : 0, beaten ? 5 : 8, dt);
      root.rotation.set(tip - 0.14 * pain, -0.32, walking ? sin(time * 10) * 0.12 : sin(time * 2.1) * 0.025);
      const squash = level * 0.04 - pain * 0.1;
      packet.scale.set(1 - squash * 0.6, 1 + squash, 1);
      shadow.position.x = root.position.x;

      if (time > nextBlink) { blinkAt = time; nextBlink = time + 1.8 + Math.random() * 3; }
      const blink = max(0, 1 - abs(time - blinkAt - 0.09) / 0.09);
      lids = near(lids, beaten ? 1.62 : pain > 0 ? -1.3 : face.lid, 12, dt);
      eyes.forEach(({ s, eyeball, lid, brow }) => {
        // Glances at the owl now and then, otherwise stares you down.
        eyeball.rotation.y = pain > 0 ? sin(time * 30) * 0.3 : 0.15 - 0.5 * max(0, sin(time * 0.9)) ** 6;
        lid.rotation.x = lids + (1.62 - lids) * blink;
        brow.rotation.z = -s * (pain > 0 || beaten ? 0.5 : face.brow);
        brow.position.y = 0.69 + level * 0.05 + pain * 0.07;
      });

      gape = near(gape, max(level, pain * 0.8, won ? 0.6 : 0), 26, dt);
      mouth.scale.y = 0.014 + gape * 0.13;
      mouth.position.y = 0.12 - gape * 0.06;
      tongue.scale.y = 0.005 + gape * 0.055;
      tongue.position.y = 0.1 - gape * 0.12;

      raise = near(raise, won ? 2.6 : pain > 0 ? 1.9 : beaten ? 1.5 : 0.5 + level * 1.1, 11, dt);
      arms.forEach(({ s, arm }) => { arm.rotation.z = s * (raise + sin(time * 6 + s) * (won ? 0.2 : 0.06)); });
    },
    remove() {
      for (const part of [root, shadow]) {
        scene.remove(part);
        part.traverse(({ geometry, material }) => { geometry?.dispose(); material?.map?.dispose(); material?.dispose(); });
      }
    },
  };
}
