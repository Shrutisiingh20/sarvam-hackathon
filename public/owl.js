// The owl: a live 3D character drawn in code, with no model files.
// Its fur is made of thin layers stacked on each shape, with a hair pattern cut out of every layer.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.min.js';

export const COLOURS = {
  fur: '#dd8a2c', furDark: '#a9551c', cream: '#fff6e0', lid: '#eebf84', blush: '#f58f74',
  glove: '#d92b25', cuff: '#fff6e6', beak: '#33263a', mouth: '#5b1626', tongue: '#f0766f',
  feet: '#33263a', iris: '#ffbe2e', light: '#fff1d6', shade: '#6d5c9c', moon: '#cfe6ff',
};

const { sin, cos, abs, max, min, PI } = Math;
const vec = (x, y, z) => new THREE.Vector3(x, y, z);
const near = (value, goal, speed, dt) => THREE.MathUtils.damp(value, goal, speed, dt);
const smooth = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
// What the camera shows: the middle, half the height and half the width, and where the eyes sit (0 top, 1 bottom).
const VIEWS = {
  full: { middle: 0.5, tall: 1.85, wide: 1.72, eyes: 0.36, hair: 1 },
  peek: { middle: 1.35, tall: 1.15, wide: 1.7, eyes: 0.62, hair: 1 },
  walk: { middle: 0.6, tall: 1.8, wide: 1.6, eyes: 0.4, hair: 0.5, fur: 0.65 }, // small on screen, so fewer, thicker hairs
  ring: { middle: 0.62, tall: 1.9, wide: 2.78, eyes: 0.42, hair: 0.7, home: -1.05, hat: true }, // leaves room for a snack
};
const EYE = vec(0.343, 0.103, 0.934).normalize();

/* ---------- Shapes ---------- */

// A ball pushed into another shape. `shape` says where each direction from the centre ends up.
export function blob(shape, furLength = () => 0, across = 72, down = 48) {
  const position = [], normal = [], direction = [], fur = [], index = [];
  for (let i = 0; i <= down; i++) {
    for (let j = 0; j <= across; j++) {
      const a = (i / down) * PI, b = (j / across) * PI * 2;
      const d = vec(sin(a) * sin(b), cos(a), sin(a) * cos(b));
      const side = vec(0, 0, 0).crossVectors(abs(d.y) > 0.9 ? vec(1, 0, 0) : vec(0, 1, 0), d).normalize();
      const up = vec(0, 0, 0).crossVectors(d, side);
      const here = shape(d);
      const p = shape(d.clone().addScaledVector(side, 0.01).normalize()).sub(here);
      const q = shape(d.clone().addScaledVector(up, 0.01).normalize()).sub(here);
      position.push(here.x, here.y, here.z);
      normal.push(...p.cross(q).normalize().toArray());
      direction.push(d.x, d.y, d.z);
      fur.push(furLength(d));
      if (i < down && j < across) {
        const k = i * (across + 1) + j, below = k + across + 1;
        index.push(k, below, below + 1, k, below + 1, k + 1);
      }
    }
  }
  const geometry = new THREE.InstancedBufferGeometry();
  const add = (name, list, size) => geometry.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
  add('position', position, 3);
  add('normal', normal, 3);
  add('aDirection', direction, 3);
  add('aFur', fur, 1);
  geometry.setIndex(index);
  geometry.instanceCount = 1;
  return geometry;
}

const furVertex = /* glsl */ `
  attribute vec3 aDirection;
  attribute float aFur;
  attribute float aLayer;
  uniform float uTime;
  uniform vec3 uPush;
  varying vec3 vDirection;
  varying vec3 vNormalWorld;
  varying vec3 vWorld;
  varying float vLayer;
  varying float vFur;
  void main() {
    vFur = aFur;
    vDirection = aDirection;
    vLayer = aLayer;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vec3 world = (modelMatrix * vec4(position, 1.0)).xyz;
    vec3 bend = vec3(0.0, -0.45, 0.0) + uPush;
    bend.x += 0.22 * sin(world.y * 5.0 + uTime * 1.3) + 0.2 * sin(aDirection.y * 11.0 + aDirection.z * 7.0);
    bend.z += 0.2 * sin(aDirection.x * 9.0 + aDirection.y * 6.0);
    world += aFur * (vNormalWorld * aLayer + bend * aLayer * aLayer);
    vWorld = world;
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }
`;

const furFragment = /* glsl */ `
  uniform vec3 uFur, uFurDark, uCream, uBlush, uLight, uShade, uMoon, uEye;
  uniform float uDensity;
  uniform int uPart;
  varying vec3 vDirection;
  varying vec3 vNormalWorld;
  varying vec3 vWorld;
  varying float vLayer;
  varying float vFur;

  vec3 random3(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
  }

  vec3 pattern(vec3 d) {
    vec3 colour = mix(uFur, uFurDark, (1.0 - smoothstep(-0.9, 0.35, d.z)) * 0.55);
    if (uPart == 1) { // head: cream around both eyes, dark rim, pink cheeks
      vec3 mirrored = vec3(abs(d.x), d.yz);
      float away = distance(mirrored, uEye);
      colour = mix(colour, uFurDark, 1.0 - smoothstep(0.0, 0.09, abs(away - 0.56)));
      colour = mix(colour, uCream, 1.0 - smoothstep(0.48, 0.53, away));
      colour = mix(colour, uBlush, 0.75 * (1.0 - smoothstep(0.05, 0.2, distance(mirrored, normalize(vec3(0.6, -0.27, 0.76))))));
    } else if (uPart == 2) { // body: cream belly with rows of feather marks
      float belly = 1.0 - smoothstep(0.9, 1.0, length(vec2(d.x / 0.66, (d.y + 0.12) / 0.86)));
      belly *= step(0.0, d.z);
      vec2 grid = vec2(d.x * 5.0, d.y * 6.5);
      grid.x += 0.5 * mod(floor(grid.y), 2.0);
      vec2 tile = fract(grid) - 0.5;
      float mark = 1.0 - smoothstep(0.05, 0.11, abs(tile.y + 0.12 - tile.x * tile.x * 2.2));
      mark *= 1.0 - smoothstep(0.24, 0.32, abs(tile.x));
      colour = mix(colour, mix(uCream, uFur, mark * 0.8), belly);
      colour *= mix(1.0, 0.6, smoothstep(0.3, 0.75, d.y)); // shadow under the chin
    } else if (uPart == 3) { // wings: darker towards the glove
      colour = mix(uFur, uFurDark, (1.0 - smoothstep(-0.8, 0.3, d.y)) * 0.7);
    }
    return colour;
  }

  void main() {
    vec3 d = normalize(vDirection);
    vec3 a = abs(d);
    vec2 uv;
    float side;
    if (a.x >= a.y && a.x >= a.z) { uv = d.yz / a.x; side = d.x > 0.0 ? 1.0 : 2.0; }
    else if (a.y >= a.z) { uv = d.xz / a.y; side = d.y > 0.0 ? 3.0 : 4.0; }
    else { uv = d.xy / a.z; side = d.z > 0.0 ? 5.0 : 6.0; }
    uv = (uv + 1.0) * uDensity;
    vec3 chance = random3(vec3(floor(uv), side * 37.0));

    // Each square holds one hair: wide at the root, thin at the tip.
    if (vLayer > 0.0) {
      float tall = mix(0.45, 1.0, chance.x);
      float fromHair = 2.0 * length(fract(uv) - 0.5 - (chance.yz - 0.5) * 0.35);
      if (vLayer > tall || fromHair > 1.25 * (1.0 - pow(vLayer / tall, 1.5))) discard;
    }

    vec3 n = normalize(vNormalWorld);
    vec3 toEye = normalize(cameraPosition - vWorld);
    float lit = pow(max(0.0, dot(n, normalize(vec3(-0.45, 0.75, 0.65))) * 0.5 + 0.5), 1.4);
    // Short fur has light roots and even colour, or the skin under it looks woven.
    float deep = smoothstep(0.05, 0.12, vFur);
    float vary = mix(0.05, 0.12, deep) * step(0.001, vLayer);
    vec3 colour = pattern(d) * mix(mix(0.9, 0.45, deep), 1.12, vLayer) * (1.0 + vary * (chance.z * 2.0 - 1.0));
    colour *= mix(uShade, uLight * 1.15, lit);
    colour += uMoon * 0.35 * vLayer * pow(1.0 - max(dot(n, toEye), 0.0), 3.0) * smoothstep(-0.4, 0.6, n.x + n.y);
    gl_FragColor = vec4(colour, 1.0);
    #include <colorspace_fragment>
  }
`;

/* ---------- The owl ---------- */

export function createOwl(canvas, viewName = 'full') {
  const view = VIEWS[viewName], home = view.home ?? 0;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  const small = matchMedia('(pointer: coarse)').matches;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const layers = Math.round((small ? 16 : 22) * (view.fur ?? 1));

  scene.add(new THREE.HemisphereLight('#fff3dc', '#5a4a86', 1.7));
  const key = new THREE.DirectionalLight('#fff1d6', 2.4);
  key.position.set(-3, 5, 5);
  const moonlight = new THREE.DirectionalLight('#cfe6ff', 1.6);
  moonlight.position.set(4, 3, -3);
  scene.add(key, moonlight);

  const colour = (name) => ({ value: new THREE.Color(COLOURS[name]) });
  const shared = {
    uTime: { value: 0 }, uPush: { value: vec(0, 0, 0) }, uEye: { value: EYE },
    uFur: colour('fur'), uFurDark: colour('furDark'), uCream: colour('cream'), uBlush: colour('blush'),
    uLight: colour('light'), uShade: colour('shade'), uMoon: colour('moon'),
  };

  const group = (parent, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const furry = (parent, part, density, shape, furLength) => {
    const big = density > 30; // the head and body; ears and wings need less detail
    const geometry = blob(shape, furLength, big ? 48 : 24, big ? 32 : 18);
    geometry.setAttribute('aLayer', new THREE.InstancedBufferAttribute(
      Float32Array.from({ length: layers }, (_, i) => i / (layers - 1)), 1));
    geometry.instanceCount = layers;
    const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
      vertexShader: furVertex, fragmentShader: furFragment,
      uniforms: { ...shared, uPart: { value: part }, uDensity: { value: density * view.hair } },
    }));
    mesh.frustumCulled = false;
    parent.add(mesh);
    return mesh;
  };
  const shiny = (name, roughness = 0.35) => new THREE.MeshPhysicalMaterial({
    color: COLOURS[name] ?? name, roughness, clearcoat: 0.7, clearcoatRoughness: 0.2,
  });
  const solid = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const ball = (rx, ry = rx, rz = rx) => new THREE.SphereGeometry(1, 32, 24).scale(rx, ry, rz);

  const root = group(scene, home); // moves around
  const torso = group(root);      // breathes and waddles
  const body = furry(torso, 2, 38, (d) => {
    const w = 1 - 0.12 * d.y;
    return vec(d.x * 0.92 * w, d.y * 0.88, d.z * 0.84 * w);
  }, () => 0.13);

  const neck = group(torso, 0, 0.55, 0);
  const head = group(neck, 0, 0.45, 0);
  const skull = furry(head, 1, 40, (d) => vec(d.x * 1.02 * (1 - 0.06 * d.y), d.y * 0.78, d.z * 0.86), (d) => {
    const away = vec(abs(d.x), d.y, d.z).distanceTo(EYE);
    return 0.025 + 0.045 * smooth(0.25, 0.4, away) + 0.06 * smooth(0.45, 0.75, away);
  });

  const ears = [-1, 1].map((s) => {
    const ear = group(head, s * 0.64, 0.66, 0);
    ear.rotation.z = -s * 0.5;
    furry(ear, 0, 11, (d) => {
      const t = 1 - 0.5 * d.y;
      return vec(d.x * 0.2 * t, d.y * 0.38, d.z * 0.14 * t);
    }, () => 0.09);
    return ear;
  });

  const white = shiny('#ffffff', 0.12), black = shiny('#17101c', 0.1);
  const lidPaint = new THREE.MeshStandardMaterial({ color: COLOURS.lid, roughness: 0.9, side: THREE.DoubleSide });
  const cap = (r, angle) => new THREE.SphereGeometry(r, 40, 20, 0, PI * 2, 0, angle).rotateX(PI / 2);
  const eyes = [-1, 1].map((s) => {
    const socket = group(head, s * 0.35, 0.08, 0.68);
    const eyeball = group(socket);
    solid(eyeball, ball(0.27), white);
    solid(eyeball, cap(0.273, 0.82), shiny('iris', 0.2));
    solid(eyeball, cap(0.276, 0.64), black);
    const glint = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const shine = group(socket);
    solid(shine, ball(0.05), glint, -0.07, 0.11, 0.245);
    solid(shine, ball(0.022), glint, 0.08, -0.07, 0.258);
    const lid = solid(socket, new THREE.SphereGeometry(0.292, 32, 16, 0, PI * 2, 0, PI / 2), lidPaint);
    // A curved line of lashes, shown when the eye is shut.
    const curve = new THREE.CatmullRomCurve3([-0.9, -0.45, 0, 0.45, 0.9].map((a) => {
      const drop = -0.1 - 0.32 * cos(a * 1.5);
      return vec(sin(a) * cos(drop), sin(drop), cos(a) * cos(drop)).multiplyScalar(0.296);
    }));
    const lashes = solid(socket, new THREE.TubeGeometry(curve, 24, 0.014, 8), black);
    const brow = solid(head, new THREE.CapsuleGeometry(0.036, 0.17, 6, 12).rotateZ(PI / 2), shiny('beak', 0.8), s * 0.37, 0.45, 0.76);
    return { s, eyeball, shine, lid, lashes, brow };
  });

  solid(head, blob((d) => {
    const t = 0.65 + 0.5 * d.y;
    return vec(d.x * 0.13 * t, d.y * 0.15, d.z * 0.12 * t);
  }), shiny('beak'), 0, -0.12, 0.88);
  const mouth = solid(head, ball(0.14, 1, 0.08), shiny('mouth', 0.7), 0, -0.22, 0.82);
  const tongue = solid(head, ball(0.08, 1, 0.05), shiny('tongue', 0.5), 0, -0.3, 0.87);
  const jaw = solid(head, ball(0.085, 0.045, 0.08), shiny('beak'), 0, -0.24, 0.86);

  if (view.hat) { // dressed as the ringmaster
    const felt = shiny('#1b1524', 0.6), band = shiny('glove', 0.4);
    const hat = group(head, 0.05, 0.76, 0.02);
    hat.rotation.z = -0.12;
    solid(hat, new THREE.CylinderGeometry(0.44, 0.44, 0.05, 40), felt);
    solid(hat, new THREE.CylinderGeometry(0.31, 0.27, 0.46, 40), felt, 0, 0.24, 0);
    solid(hat, new THREE.CylinderGeometry(0.283, 0.278, 0.1, 40), band, 0, 0.08, 0);
    const tie = group(torso, 0, 0.36, 0.93);
    [-1, 1].forEach((s) => {
      const loop = solid(tie, new THREE.ConeGeometry(0.13, 0.25, 24), band, s * 0.13, 0, 0);
      loop.rotation.z = s * PI / 2;
    });
    solid(tie, ball(0.065), band, 0, 0, 0.02);
  }

  const red = shiny('glove', 0.28), cuffPaint = shiny('cuff', 0.6);
  const arms = [-1, 1].map((s) => {
    const arm = group(torso, s * 0.84, 0.42, 0.08);
    furry(arm, 3, 20, (d) => vec(d.x * 0.17, d.y * 0.46 - 0.36, d.z * 0.28), () => 0.09);
    const glove = group(arm, 0, -0.92, 0);
    solid(glove, ball(0.25, 0.27, 0.27), red, 0, -0.06, 0);
    solid(glove, ball(0.1, 0.16, 0.11), red, -s * 0.12, 0.0, 0.22);
    solid(glove, new THREE.CylinderGeometry(0.19, 0.2, 0.15, 32), cuffPaint, 0, 0.18, 0);
    return { s, arm };
  });

  const feet = [-1, 1].map((s) => {
    const foot = group(root, s * 0.4, -0.96, 0.18);
    const paint = shiny('feet', 0.5);
    [-1, 0, 1].forEach((toe) => {
      const t = solid(foot, ball(0.085, 0.08, 0.2), paint, toe * 0.13, 0, 0.12 - abs(toe) * 0.03);
      t.rotation.y = toe * 0.35;
    });
    solid(foot, ball(0.13, 0.12, 0.14), paint, 0, 0.04, 0);
    return { s, foot };
  });

  const shadow = solid(scene, new THREE.PlaneGeometry(3.2, 1.7), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vAt; void main() { vAt = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vAt; void main() { gl_FragColor = vec4(0.01, 0.05, 0.05, 0.6 * pow(max(0.0, 1.0 - length(vAt)), 1.5)); }',
  }), 0, -1.05, 0.1);
  shadow.rotation.x = -PI / 2;

  /* ---------- Movement ---------- */

  const WALK = 7, WAVE = 2.4, SPIN = 1.1, CHEER = 2.2; // seconds
  const pose = { lookX: 0, lookY: 0, lid: -1, mouth: 0, sleep: 0, push: 0, armL: 0.35, armR: 0.35, stride: 0, turn: 0 };
  const started = { wave: -99, walk: -99, spin: -99, cheer: -99 };
  let heading = null; // which way it faces while walking the map
  let time = 0, asleep = false, voice = () => 0;
  let lookX = 0, lookY = 0, lastLook = -99, nextGlance = 3, nextBlink = 2, blinkAt = -9;
  let room = 0.4, lastX = home, lastY = 0;

  function move(dt) {
    time += dt;
    const since = (name) => time - started[name];
    const waving = since('wave') < WAVE, walking = since('walk') < WALK, cheering = since('cheer') < CHEER;

    // Look at the finger. When it has been still for a while, look around.
    if (time - lastLook > 4 && time > nextGlance) {
      lookX = (Math.random() - 0.5) * 1.4;
      lookY = (Math.random() - 0.5) * 0.7;
      nextGlance = time + 1.5 + Math.random() * 3;
    }
    pose.sleep = near(pose.sleep, asleep ? 1 : 0, asleep ? 4 : 14, dt);
    const awake = 1 - pose.sleep;
    pose.lookX = near(pose.lookX, lookX * awake, 9, dt);
    pose.lookY = near(pose.lookY, lookY * awake, 9, dt);

    if (time > nextBlink) { blinkAt = time; nextBlink = time + 2 + Math.random() * 3.5; }
    const blink = max(0, 1 - abs(time - blinkAt - 0.09) / 0.09);
    const open = -1.05 + 0.25 * max(0, -pose.lookY);
    const lid = open + (1.62 - open) * max(blink, pose.sleep);

    const level = min(1, voice());
    pose.mouth = near(pose.mouth, level, 26, dt);

    // Walk to one side, turn, cross over, and come back to the middle.
    const w = min(1, max(0, since('walk') / WALK));
    pose.stride = near(pose.stride, walking || heading !== null ? 1 : 0, 8, dt);
    pose.turn = near(pose.turn, walking && since('walk') < WALK - 0.5 ? (cos(w * PI * 2) > 0 ? 1 : -1) : (heading ?? 0) / 0.95, 7, dt);
    root.position.x = walking ? home + sin(w * PI * 2) * room : near(root.position.x, home, 8, dt);
    root.rotation.y = pose.turn * 0.95;
    const jump = cheering && !calm ? abs(sin((since('cheer') / CHEER) * PI * 4)) * 0.2 : 0;
    root.position.y = near(root.position.y, jump, 30, dt);
    const step = time * 9;
    const hop = abs(sin(step)) * 0.07 * pose.stride;

    const breath = sin(time * (asleep ? 1.4 : 2.2)) * (calm ? 0 : 1);
    torso.position.y = hop + breath * 0.012 - pose.sleep * 0.05;
    torso.scale.set(1 - breath * 0.006, 1 + breath * 0.01, 1 - breath * 0.006);
    torso.rotation.z = sin(step) * 0.1 * pose.stride;

    // Head: follows the look, nods while talking, and spins all the way round when tapped.
    const s = min(1, max(0, since('spin') / SPIN));
    const spin = s < 1 ? (1 - cos(s * PI)) * PI : 0;
    neck.rotation.set(
      -pose.lookY * 0.18 + pose.sleep * 0.2 - pose.mouth * 0.07,
      pose.lookX * 0.4 + spin,
      -pose.lookX * 0.07 + (waving ? 0.12 * sin(since('wave') / WAVE * PI) : 0) + pose.sleep * 0.1,
    );
    ears.forEach((ear, i) => {
      const side = i ? 1 : -1;
      ear.rotation.z = -side * (0.5 + pose.sleep * 0.35 - pose.mouth * 0.12 + hop * 2);
    });

    eyes.forEach(({ s: side, eyeball, shine, lid: cover, lashes, brow }) => {
      eyeball.rotation.set(-pose.lookY * 0.32, pose.lookX * 0.4, 0);
      cover.rotation.x = lid;
      lashes.visible = lid > 0.95;
      shine.visible = lid < -0.45; // the lid would cover it
      brow.position.y = 0.45 + pose.mouth * 0.05 + (waving || cheering || s < 1 ? 0.05 : 0) - pose.sleep * 0.03;
      brow.rotation.z = -side * (0.16 + pose.sleep * 0.15);
    });

    const gape = 0.012 + pose.mouth * 0.13 + (cheering ? 0.1 : waving ? 0.06 : 0);
    mouth.scale.y = gape;
    mouth.position.y = -0.2 - gape * 0.8;
    tongue.scale.y = gape * 0.45;
    tongue.position.y = -0.2 - gape * 1.25;
    jaw.position.y = -0.21 - gape * 1.75;

    // Arms: hang by the sides, swing while walking, and the right one waves.
    const hello = 2.45 + sin(since('wave') * 13) * 0.24;
    const punch = 2.5 + sin(since('cheer') * 16) * 0.2;
    const rest = 0.35 + pose.mouth * 0.35;
    pose.armL = near(pose.armL, cheering ? punch : rest, cheering ? 14 : 8, dt);
    pose.armR = near(pose.armR, cheering ? punch : waving ? hello : rest, cheering || waving ? 14 : 8, dt);
    arms.forEach(({ s: side, arm }) => {
      arm.rotation.z = side * (side < 0 ? pose.armL : pose.armR);
      arm.rotation.x = -0.25 * (cheering || (side > 0 && waving) ? 0 : 1) + side * sin(step) * 0.5 * pose.stride;
    });
    feet.forEach(({ s: side, foot }) => {
      foot.position.y = -0.96 + max(0, side * sin(step)) * 0.16 * pose.stride;
      foot.position.z = 0.18 + side * cos(step) * 0.16 * pose.stride;
    });

    // Fur trails behind the movement.
    const speedX = (root.position.x - lastX) / max(dt, 0.001), speedY = (torso.position.y + root.position.y - lastY) / max(dt, 0.001);
    lastX = root.position.x; lastY = torso.position.y + root.position.y;
    const push = shared.uPush.value;
    push.x = near(push.x, max(-0.7, min(0.7, -speedX * 0.35)), 8, dt);
    push.y = near(push.y, max(-0.5, min(0.5, -speedY * 0.5)), 8, dt);
    shared.uTime.value = calm ? 0 : time;
    shadow.position.x = root.position.x;
    shadow.scale.setScalar(1 - (hop + root.position.y) * 1.5);
  }

  /* ---------- Screen size, touch and drawing ---------- */

  let sharpness = min(devicePixelRatio || 1, 2);
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(sharpness);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const distance = max(view.tall, view.wide / camera.aspect) / Math.tan((14 * PI) / 180);
    camera.position.set(0, view.middle + distance * 0.06, distance);
    camera.lookAt(0, view.middle, 0);
    camera.updateProjectionMatrix();
    room = max(0.25, min(1.6, Math.tan((14 * PI) / 180) * distance * camera.aspect - 1.45));
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  function lookTo(x, y) {
    const box = canvas.getBoundingClientRect();
    const reach = max(160, min(box.width, box.height) * 0.6);
    lookX = max(-1, min(1, (x - box.left - box.width / 2) / reach));
    lookY = max(-1, min(1, (box.top + box.height * view.eyes - y) / reach));
    lastLook = time;
  }
  const lookAt = (event) => lookTo(event.clientX, event.clientY);
  addEventListener('pointermove', lookAt, { passive: true });
  addEventListener('pointerdown', lookAt, { passive: true });

  const ray = new THREE.Raycaster();
  canvas.addEventListener('click', (event) => {
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(
      ((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2), camera);
    if (!ray.intersectObjects([skull, body], false).length) return;
    if (asleep) asleep = false;
    else if (time - started.spin > SPIN) started.spin = time;
  });

  // Rest the phone while the owl is off screen or behind a dialog.
  let onScreen = true;
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; }).observe(canvas);

  let last = 0, slow = 0, extra = null;
  renderer.setAnimationLoop((now) => {
    const gap = (now - last) / 1000;
    last = now;
    if (!onScreen || document.querySelector('dialog[open]')) return;
    // If the phone can't keep up, draw a little less sharply.
    slow = gap > 0.028 && gap < 0.25 ? slow + 1 : max(0, slow - 1);
    if (slow > 40 && sharpness > 1) { sharpness = max(1, sharpness - 0.35); slow = 0; resize(); }
    move(min(gap, 0.05));
    extra?.(min(gap, 0.05));
    renderer.render(scene, camera);
  });

  const wake = () => { asleep = false; };
  return {
    wave() { wake(); started.wave = time; },
    walk() { wake(); if (time - started.walk > WALK) started.walk = time; },
    // Walks on the spot while the page moves it. 0 faces us, plus is right, null stops.
    stroll(angle) { if (angle !== null) wake(); heading = angle === null ? null : max(-1.9, min(1.9, angle)); },
    cheer() { wake(); started.cheer = time; },
    lookTo,
    glance(x, y) { lookX = x; lookY = y; lastLook = time; },
    // For others sharing the scene, like the snack in the ring.
    scene,
    onFrame(step) { extra = step; },
    setAsleep(value) { asleep = value; },
    sleep() { asleep = !asleep; return asleep; },
    // `loudness` returns 0 to 1, so the beak can follow whatever is playing.
    talkWith(loudness) { wake(); voice = loudness; },
  };
}
