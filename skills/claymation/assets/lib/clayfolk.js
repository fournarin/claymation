// clayfolk.js: people made of clay, who can act. kit.person() models a small, chunky figure with a face, hair and
// clothes, and gives it bones under the clay: arms that reach, feet that stay put, a face that changes the way a
// stop-motion puppet's does, by swapping mouths and moving brows and lids.
//
//   const ana = kit.person({ hair: 'bun', top: { color: 0xd8574a }, bottom: { color: 0x3f5573 } });
//   scene.add(ana.group);
//   // in update(t):
//   ana.act(t, [[0, 'stand'], [0.8, 'wave'], [2.6, { ...kit.POSES.akimbo, mood: 'proud' }]], { loop: meta.seconds });

import * as THREE from 'three';
import { sd, op, piece, clay, bead } from './claykit.js';
import { rig, gait, touch, sure, act as acting } from './claypose.js';

const R90 = Math.PI / 2;
const A = (n, f) => Array.from({ length: n }, (_, i) => f(i)), TAU = Math.PI * 2;

// What a face does in each mood: which mouth, how far the lids are down (0 to 1), and the brows: [up, inner end up].
export const MOODS = {
  neutral: { mouth: 'flat', lids: 0.08, brows: [0, 0] },
  happy: { mouth: 'smile', lids: 0.05, brows: [0.35, 0.1] },
  joy: { mouth: 'grin', lids: 0.1, brows: [0.9, 0.15] },
  laugh: { mouth: 'laugh', lids: 0, brows: [1, 0.25], eyes: 'happy' },
  content: { mouth: 'smile', lids: 0, brows: [0.4, 0.2], eyes: 'happy' },
  sad: { mouth: 'frown', lids: 0.26, brows: [0.1, 0.8] },
  ouch: { mouth: 'wobble', lids: 0, brows: [-0.3, -0.7], eyes: 'squeeze' },
  angry: { mouth: 'frown', lids: 0.3, brows: [-0.7, -0.9] },
  surprised: { mouth: 'oh', lids: 0, brows: [1, 0.1] },
  scared: { mouth: 'wobble', lids: 0, brows: [0.8, 0.9] },
  sleepy: { mouth: 'flat', lids: 0.65, brows: [-0.1, 0.2] },
  asleep: { mouth: 'flat', lids: 1, brows: [-0.1, 0.2], eyes: 'shut' },
  proud: { mouth: 'smile', lids: 0.4, brows: [0.5, -0.1] },
  sly: { mouth: 'smirk', lids: 0.42, brows: [-0.1, -0.55] },
  thinking: { mouth: 'smirk', lids: 0.15, brows: [0.5, 0.2] },
};

// A pose. handL and handR are where the hands go, for either side alike: [out from the middle of the body, up from the
// shoulders, forward]. footL and footR are [out, up, forward] on the floor. Left is the figure's own left. Lengths
// are for a figure 1.2 tall; angles are in radians. Poses that go on are functions of the seconds since they began.
const STAND = { handL: [0.225, -0.335, 0.045], handR: [0.225, -0.335, 0.045], footL: [0.085, 0, 0], footR: [0.085, 0, 0], hips: [0, 0, 0], lean: 0, sway: 0, twist: 0, nod: 0, turn: 0, tilt: 0, shrug: 0, lift: 0, squash: 1, toeL: 0, toeR: 0, look: [0, 0], palmL: [-1, 0, 0], palmR: [-1, 0, 0] };
const UP = [0, 0.2, 1], beat = (s, hz) => Math.sin(s * TAU * hz);
export const POSES = {
  stand: STAND,
  wave: (s) => ({ handR: [0.3 + 0.07 * beat(s, 2), 0.2, 0.08], palmR: UP, fingersR: [0.35 * beat(s, 2), 1, 0], gripR: 'open', sway: -0.05, tilt: -0.1, mood: 'happy' }),
  cheer: (s) => ({ handL: [0.32, 0.25 + 0.02 * beat(s, 2), 0.04], handR: [0.32, 0.25 - 0.02 * beat(s, 2), 0.04], palmL: UP, palmR: UP, gripL: 'open', gripR: 'open', nod: -0.15, mood: 'joy' }),
  akimbo: { handL: [0.18, -0.25, 0.05], handR: [0.18, -0.25, 0.05], gripL: 'fist', gripR: 'fist', elbows: 1, footL: [0.11, 0, 0], footR: [0.11, 0, 0], lean: -0.05, mood: 'proud' },
  point: { handR: [0.2, 0.01, 0.34], fingersR: [0, 0, 1], palmR: [-1, 0, 0], gripR: 'point', lean: 0.06, twist: 0.2, turn: -0.2, mood: 'happy' },
  think: { handR: [0.045, 0.015, 0.2], fingersR: [-0.4, 1, 0], palmR: [-0.6, 0, -1], gripR: 'fist', handL: [-0.03, -0.17, 0.19], fingersL: [-1, 0, 0.1], palmL: [0, 0, -1], tilt: 0.14, nod: -0.05, look: [0.5, 0.6], mood: 'thinking' },
  shrug: { handL: [0.33, -0.12, 0.13], handR: [0.33, -0.12, 0.13], palmL: [0, 1, 0.3], palmR: [0, 1, 0.3], fingersL: [1, 0.1, 0.5], fingersR: [1, 0.1, 0.5], gripL: 'open', gripR: 'open', shrug: 1, tilt: 0.16, mood: 'neutral', brows: [0.9, 0.3] },
  bow: { lean: 0.75, nod: 0.25, hips: [0, -0.01, -0.07], handL: [0.2, -0.3, 0.08], handR: [0.05, -0.2, 0.19], palmR: [0, 0, -1], fingersR: [-1, 0, 0], mood: 'happy', eyes: 'shut' },
  scared: (s) => ({ handL: [0.08, 0.0, 0.19], handR: [0.08, 0.0, 0.19], palmL: [0, 0, 1], palmR: [0, 0, 1], fingersL: [0, 1, 0.1], fingersR: [0, 1, 0.1], gripL: 'open', gripR: 'open', hips: [0.008 * beat(s, 5), -0.05, -0.03], lean: -0.12, shrug: 0.8, mood: 'scared' }),
  knock: (s) => {
    // Match the three taps in the knock sound, then leave the hand poised for an answer.
    const t = Math.min(Math.max(s, 0), 2.5 * 0.19);
    const pull = Math.abs(Math.sin((Math.PI * t) / 0.19));
    return { handR: [0.15, 0.04, 0.31 - 0.12 * pull], gripR: 'fist', fingersR: [0, 1, 0], palmR: [-1, 0, 0] };
  },
  clap: (s) => { const o = 0.05 + 0.09 * Math.abs(beat(s, 1.5)); return { handL: [o, -0.1, 0.25], handR: [o, -0.1, 0.25], fingersL: [0, 0.6, 1], fingersR: [0, 0.6, 1], gripL: 'open', gripR: 'open', mood: 'joy' }; },
  dance: (s) => { const b = beat(s, 1), u = Math.abs(b); return { hips: [0.05 * b, -0.05 * u, 0], sway: 0.16 * b, twist: 0.2 * b, tilt: -0.15 * b, handL: [0.28, -0.08 + 0.2 * b, 0.14], handR: [0.28, -0.08 - 0.2 * b, 0.14], palmL: UP, palmR: UP, footL: [0.11, 0.05 * Math.max(0, -b), 0], footR: [0.11, 0.05 * Math.max(0, b), 0], mood: 'joy' }; },
  jump: (s) => { const p = (s % 1) / 1, a = p < 0.25 ? Math.sin((p / 0.25) * R90) : p < 0.75 ? 0 : Math.sin(((p - 0.75) / 0.25) * Math.PI), q = p >= 0.25 && p < 0.75 ? (p - 0.25) / 0.5 : 0, y = 4 * q * (1 - q);
    return { hips: [0, -0.1 * a, -0.02 * a], lean: 0.25 * a, lift: 0.34 * y, squash: 1 + 0.05 * y - 0.05 * a, handL: [0.25, -0.27 + 0.5 * y, 0.05 - 0.1 * a], handR: [0.25, -0.27 + 0.5 * y, 0.05 - 0.1 * a], toeL: 0.5 * y, toeR: 0.5 * y, gripL: 'open', gripR: 'open', mood: 'joy' }; },
  laugh: (s) => { const b = Math.abs(beat(s, 1.6)); return { handR: [0.02, -0.17, 0.17], palmR: [0, 0, -1], fingersR: [-1, 0, 0.1], gripR: 'open', handL: [0.26, -0.12 + 0.04 * b, 0.12], gripL: 'open', hips: [0, -0.02 - 0.02 * b, 0], lean: -0.1 + 0.12 * b, nod: -0.18 + 0.1 * b, shrug: 0.5 * b, squash: 1 - 0.03 * b, mood: 'laugh' }; },
  sneeze: (s) => (s < 0.5 ? { lean: -0.22, nod: -0.3, shrug: 0.9, handL: [0.2, -0.08, 0.12], handR: [0.2, -0.08, 0.12], gripL: 'open', gripR: 'open', mood: 'ouch', mouth: 'ah' } : { lean: 0.42, nod: 0.42, hips: [0, -0.03, -0.05], handL: [0.2, -0.26, -0.12], handR: [0.2, -0.26, -0.12], mood: 'ouch', mouth: 'oh' }),
  nod: (s) => ({ nod: 0.1 + 0.16 * beat(s, 1.5), mood: 'happy' }),
  no: (s) => ({ turn: 0.38 * beat(s, 1.25), mood: 'neutral', lids: 0.5 }),
  carry: { handL: [0.13, -0.19, 0.25], handR: [0.13, -0.19, 0.25], palmL: [-0.6, 1, 0], palmR: [-0.6, 1, 0], fingersL: [0, 0, 1], fingersR: [0, 0, 1], gripL: 'open', gripR: 'open', lean: -0.06 },
  crouch: { hips: [0, -0.17, -0.05], lean: 0.35, handL: [0.15, -0.28, 0.16], handR: [0.15, -0.28, 0.16], footL: [0.12, 0, 0.02], footR: [0.12, 0, 0.02] },
  sleep: (s) => ({ nod: 0.38 + 0.03 * beat(s, 0.5), tilt: 0.12, lean: 0.1, hips: [0, -0.01, 0], mood: 'asleep', mouth: 'flat' }),
  facepalm: { handR: [0.03, 0.17, 0.215], fingersR: [-0.5, 1, 0], palmR: [0, 0, -1], gripR: 'open', nod: 0.28, lean: 0.08, mood: 'sad', eyes: 'shut' },
};

// Sitting on something `height` high (a chair, a wall, the floor at 0), in the figure's own units.
export const sitting = (height = 0.22) => ({ seat: height, handL: [0.16, -0.27, 0.16], handR: [0.16, -0.27, 0.16], palmL: [0, -1, 0], palmR: [0, -1, 0], fingersL: [-0.2, 0, 1], fingersR: [-0.2, 0, 1] });

// Which mouth each sound asks for. Spoken on twos, a mouth never holds for less than a frame.
const SOUNDS = { a: 'ah', e: 'ee', i: 'ee', o: 'oh', u: 'oo', y: 'ee', w: 'oo', m: 'flat', b: 'flat', p: 'flat', f: 'ee', v: 'ee' };
// The mouth at t seconds into saying `text`, in `seconds` (by default as long as it takes to say). null when done.
export function mouthing(text, t, seconds = Math.max(0.5, text.length * 0.075)) {
  if (t < 0 || t >= seconds) return null;
  const said = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), known = /[a-z]/.test(said), at = Math.min(said.length - 1, Math.floor((t / seconds) * said.length));
  if (!known) return ['ah', 'flat', 'oh', 'ee', 'oo', 'flat'][Math.floor(t * 8) % 6];        // a script it cannot read still moves the mouth
  const c = said[at];
  if (/[\s.,!?;:]/.test(c)) return 'flat';
  for (const k of [0, 1, -1]) if (SOUNDS[said[at + k]]) return SOUNDS[said[at + k]];
  return 'ee';
}

const dark = (c, k) => new THREE.Color(c).multiplyScalar(k);

// The shape of the head: the skull, then the cheeks and jaw, each [y, half width, half height, half depth], and where
// the eyes sit: [out, up].
const FACES = {
  round: { skull: [0.02, 0.19, 0.185, 0.175], jaw: [-0.075, 0.158, 0.11, 0.15], eyes: [0.07, 0.035] },
  oval: { skull: [0.03, 0.172, 0.19, 0.172], jaw: [-0.095, 0.13, 0.118, 0.145], eyes: [0.064, 0.04] },
  square: { skull: [0.03, 0.18, 0.175, 0.17], jaw: [-0.085, 0.178, 0.115, 0.152], eyes: [0.074, 0.045] },
  pear: { skull: [0.035, 0.166, 0.17, 0.165], jaw: [-0.07, 0.192, 0.13, 0.168], eyes: [0.062, 0.052] },
  heart: { skull: [0.025, 0.196, 0.18, 0.175], jaw: [-0.09, 0.118, 0.115, 0.142], eyes: [0.078, 0.022] },
};

// Animals that stand and act like people. coat, belly and points (paws, mask, ear tips) are their usual colours.
const ANIMALS = {
  cat: { coat: 0xd98a45, belly: 0xf6e6cf, points: 0xf6e6cf, ears: 'cone', size: 1, muzzle: [0.07, 0.048, 0.035], tail: [0.034, 0.03] },
  dog: { coat: 0xb98250, belly: 0xf3e4c8, points: 0x8a5a36, ears: 'flap', size: 1, muzzle: [0.076, 0.06, 0.07], tail: [0.036, 0.02] },
  fox: { coat: 0xd2692f, belly: 0xf7ecd9, points: 0x3d2c25, ears: 'cone', size: 1.3, muzzle: [0.066, 0.05, 0.085], tail: [0.05, 0.075] },
  raccoon: { coat: 0x8d8a88, belly: 0xe9e2d6, points: 0x4b423f, ears: 'round', size: 0.85, muzzle: [0.07, 0.05, 0.06], tail: [0.05, 0.06] },
  bear: { coat: 0x8a5d3d, belly: 0xd9b488, points: 0x6b4630, ears: 'round', size: 1, muzzle: [0.08, 0.06, 0.055], tail: null },
  mouse: { coat: 0xa79c94, belly: 0xf0e4d8, points: 0xe2b3a4, ears: 'round', size: 1.7, muzzle: [0.06, 0.045, 0.055], tail: [0.016, 0.01] },
  rabbit: { coat: 0xd9cbb8, belly: 0xfbf5ea, points: 0xd9cbb8, ears: 'long', size: 1, muzzle: [0.068, 0.046, 0.03], tail: 'puff' },
  pig: { coat: 0xeaa79c, belly: 0xf1beb2, points: 0xc77d74, ears: 'tip', size: 1, muzzle: [0.055, 0.042, 0.065], tail: [0.014, 0.012] },
};

export function person({ build = null, legs = null, skin = 0xe8b08a, hair = 'short', hairColor = 0x5a3826, top = {}, bottom = {}, shoes = null, nose = null, face = null, headSize = 1, animal = null, coat = null, belly = null, points = null,
  eyes = {}, hat = null, beard = null, glasses = null, apron = null, scarf = null, cheeks = true, seed = 1, detail = 80, material = {}, ...odd } = {}) {
  sure('person', odd);
  const K = animal ? ANIMALS[animal] : null; if (animal && !K) throw new Error(`person: no animal called "${animal}". There is ${Object.keys(ANIMALS).join(', ')}`);
  const fur = K && { coat: coat ?? K.coat, belly: belly ?? K.belly, points: points ?? K.points }, bareBody = K && top.color == null;
  headSize *= 1.1;
  if (K) { skin = fur.coat; face ??= 'round'; hair = hair === 'short' ? 'bald' : hair; cheeks = false; shoes ??= fur.points; headSize *= 1.03; if (bareBody) { top = { color: fur.coat, ...top }; if (bottom.color == null) bottom = { color: fur.coat }; } }
  shoes ??= 0x5b3b2a; const paw = K ? fur.points : skin;
  const own = (k) => { const x = Math.sin((seed + 1) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  const wear = [0xd8574a, 0x4f8a8b, 0xe2a53c, 0x6f8f4e, 0x7d6aa5, 0xd97f5a, 0x4d7bb0, 0xe8dcc4, 0xc76b86], lower = [0x46587a, 0x6b5140, 0x59606b, 0x8a7a5a, 0x3f4f45];      // what somebody wears when nobody said
  const T = { color: wear[Math.floor(own(9) * wear.length)], kind: 'shirt', sleeves: 'long', stripes: null, ...top }, B = { color: lower[Math.floor(own(10) * lower.length)], ...bottom }, E = { white: 0xf7f2e8, pupil: 0x17110d, size: 1, iris: null, ...eyes };
  // What nobody asked for differs from one seed to the next, so a crowd is not one mould in many coats.
  face ??= Object.keys(FACES)[Math.floor(own(1) * Object.keys(FACES).length)]; nose ??= ['button', 'round', 'button', 'long', 'button'][Math.floor(own(2) * 5)];
  const F = FACES[face]; if (!F) throw new Error(`person: no face called "${face}". There is ${Object.keys(FACES).join(', ')}`);
  build ??= 0.93 + 0.17 * own(6); legs ??= 0.92 + 0.18 * own(7);
  const w = Math.min(1.5, Math.max(0.8, build)), leg = 0.34 * Math.min(1.5, Math.max(0.55, legs));
  const ankle = 0.06, hipY = ankle + leg, knee = ankle + leg * 0.5, hx = 0.082 + 0.02 * (w - 1), chestY = hipY + 0.13, shY = hipY + 0.28, sx = 0.135 + 0.05 * (w - 1), neckY = shY + 0.05;
  const arm = 0.17, slope = [0.82, -0.572], elbow = [sx + slope[0] * arm, shY + slope[1] * arm, 0], wrist = [elbow[0] + slope[0] * arm * 0.92, elbow[1] + slope[1] * arm * 0.92, 0.01];
  const mir = (p, s) => [p[0] * s, p[1], p[2]];
  const mat = { scale: 6, prints: 0.6, rest: true, ...material };
  const group = new THREE.Group(); group.name = 'person'; group.userData.figure = true;
  const LR = [['L', 1], ['R', -1]];

  // The clay.
  const tum = w > 1.08 ? [sd.ellipsoid(0, hipY + 0.1, 0.02 * w, 0.15 * w, 0.15, 0.135 * w)] : [];
  const skirt = T.kind === 'dress' ? [sd.cone(0, hipY - leg * 0.48, 0, 0.215 * w, 0.1, leg * 0.48 + 0.16, 0.03)] : T.kind === 'coat' ? [sd.cone(0, hipY - leg * 0.3, 0, 0.185 * w, 0.12, leg * 0.3 + 0.16, 0.03)] : [];
  const torso = op.blend(0.06, sd.ellipsoid(0, hipY + 0.03, 0, 0.14 * w, 0.085, 0.115 * w), sd.ellipsoid(0, chestY + 0.06, 0, 0.145 * Math.sqrt(w), 0.15, 0.115 * Math.sqrt(w)), ...tum, ...skirt);
  const long = T.sleeves !== 'short', cuffs = [], sleeve = LR.flatMap(([, s]) => {
    const a = [sx, shY, 0], e = long ? wrist : [elbow[0] - 0.01, elbow[1] + 0.012, 0], n = [slope[0], slope[1]];
    cuffs.push(sd.capsule(mir([e[0] - n[0] * 0.022, e[1] - n[1] * 0.022, e[2]], s), mir([e[0] - n[0] * 0.004, e[1] - n[1] * 0.004, e[2]], s), long ? 0.05 : 0.064));
    return long ? [sd.capsule(mir(a, s), mir(elbow, s), 0.058, 0.05), sd.capsule(mir(elbow, s), mir(e, s), 0.05, 0.043)] : [sd.capsule(mir(a, s), mir(e, s), 0.062, 0.058)];
  });
  const collar = sd.torus(0, neckY - 0.022, 0, 0.066, 0.024);
  const topF = op.blend(0.012, op.blend(0.045, torso, ...sleeve), ...cuffs, collar);
  const low = Math.min(hipY - 0.1, ...(T.kind === 'dress' ? [hipY - leg * 0.5] : T.kind === 'coat' ? [hipY - leg * 0.32] : [hipY - 0.1])), out = wrist[0] + 0.1, deep = Math.max(0.2 * w, T.kind === 'dress' ? 0.26 * w : 0) + 0.04;
  // Buttons, stripes and the front of a coat are in the paint or pressed on, never a second shape of the same body.
  const tc = new THREE.Color(T.color), stripe = T.stripes != null ? new THREE.Color(T.stripes) : null, c = new THREE.Color(), st = THREE.MathUtils.smoothstep;
  const bellyC = bareBody ? new THREE.Color(fur.belly) : null, topPaint = (x, y, z) => { c.copy(tc); if (bellyC && z > 0) c.lerp(bellyC, 1 - st(Math.hypot(x / 0.095, (y - hipY - 0.1) / 0.16), 0.9, 1.02)); if (stripe && Math.abs(x) < 9) { const v = Math.abs((((y * 15) % 1) + 1) % 1 - 0.5); c.lerp(stripe, st(v, 0.2, 0.3)); } return c; };
  const topM = piece(topF, [-out, low, -deep, out, neckY + 0.03, deep], T.color, { seed, detail: stripe || bellyC ? detail * 1.4 : detail, floor: null, lumps: 0.7, dents: 3, material: mat, ...(stripe || bellyC ? { paint: topPaint } : {}) });
  const bottomF = op.blend(0.03, sd.ellipsoid(0, hipY + 0.005, 0, 0.128 * w, 0.085, 0.105 * w), ...LR.flatMap(([, s]) => [sd.capsule([s * hx, hipY - 0.01, 0], [s * hx, knee, 0], 0.07 + 0.01 * (w - 1), 0.06), sd.capsule([s * hx, knee, 0], [s * hx, ankle + 0.012, 0], 0.06, 0.054)]));
  const bare = T.kind === 'dress' && bottom.color === undefined;
  const bottomM = piece(bottomF, [-0.2 * w - 0.03, 0.01, -0.18 * w, 0.2 * w + 0.03, hipY + 0.11, 0.18 * w], bare ? skin : B.color, { seed: seed + 1, detail, floor: null, lumps: 0.6, material: mat });
  const skins = [topM, bottomM];
  if (!long) skins.push(piece(op.union(...LR.map(([, s]) => op.union(sd.capsule(mir(elbow, s), mir(wrist, s), 0.043, 0.037), sd.capsule(mir([sx + 0.03, shY - 0.04, 0], s), mir(elbow, s), 0.045, 0.043)))), [-out, elbow[1] - 0.25, -0.1, out, shY + 0.03, 0.1], skin, { seed: seed + 2, detail, floor: null, lumps: 0.4, dents: 0, material: mat }));
  if (apron != null) {
    const bib = op.union(sd.box(0, hipY + 0.19, 0.2, 0.085, 0.075, 0.25, 0.02), sd.box(0, hipY - 0.01, 0.2, 0.125 * w, 0.16, 0.25, 0.03), sd.box(0, hipY + 0.085, 0.2, 0.4, 0.016, 0.25, 0.005), ...LR.map(([, s]) => sd.capsule([s * 0.068, hipY + 0.24, 0.1], [s * 0.05, shY + 0.03, 0.1], 0.013)).map((f) => op.scale(f, 1, 1, 3)));
    const over = T.kind === 'shirt' ? op.blend(0.05, torso, sd.ellipsoid(0, hipY - 0.06, 0.03, 0.13 * w, 0.16, 0.1 * w)) : torso;
    skins.push([piece(op.intersect(op.skin(over, bib, 0.022, 0.012), sd.box(0, hipY, 0.25, 0.4, 0.6, 0.235, 0.01)), [-0.2 * w, hipY - 0.24, 0, 0.2 * w, shY + 0.03, 0.26 * w], apron, { seed: seed + 3, detail: detail * 1.3, floor: null, lumps: 0.4, dents: 1, material: mat }), ['hips', 'chest']]);
  }

  // The bones, and which clay goes with which.
  const spec = { hips: { at: [0, hipY, 0], flesh: [[[-0.05 * w, hipY + 0.01, 0], [0.05 * w, hipY + 0.01, 0], 0.1 * w], ...(tum.length ? [[[0, hipY + 0.06, 0], [0, hipY + 0.1, 0], 0.15 * w]] : []), ...(skirt.length ? [[[0, hipY - 0.06, 0], [0, hipY, 0], 0.14 * w]] : [])] },
    chest: { at: [0, hipY + 0.07, 0], parent: 'hips', flesh: [[[0, hipY + 0.14, 0], [0, shY - 0.02, 0], 0.15 * Math.sqrt(w)], [[-sx * 0.8, shY - 0.01, 0], [sx * 0.8, shY - 0.01, 0], 0.07]] }, neck: { at: [0, neckY, 0], parent: 'chest', flesh: [] } };
  for (const [n, s] of LR) {
    spec['arm' + n] = { at: [s * sx, shY, 0], parent: 'chest', flesh: [[mir([sx + 0.03, shY - 0.04, 0], s), mir(elbow, s), 0.055]] };
    spec['fore' + n] = { at: mir(elbow, s), parent: 'arm' + n, flesh: [[mir(elbow, s), mir(wrist, s), 0.05]] };
    spec['hand' + n] = { at: mir(wrist, s), parent: 'fore' + n };
    spec['leg' + n] = { at: [s * hx, hipY - 0.01, 0], parent: 'hips', flesh: [[[s * hx, hipY - 0.06, 0], [s * hx, knee, 0], 0.062]] };
    spec['shin' + n] = { at: [s * hx, knee, 0.004], parent: 'leg' + n, flesh: [[[s * hx, knee, 0], [s * hx, ankle, 0], 0.056]] };
    spec['foot' + n] = { at: [s * hx, ankle, 0], parent: 'shin' + n };
  }
  const r = rig(group, spec, skins, T.kind === 'dress' ? { soft: 0.1, even: 14 } : { soft: 0.05 });

  // Hands: one sculpt for each grip, mirrored for the other side. They hang fingers down, palm in, thumb forward.
  const finger = (x, z, len, sp) => sd.capsule([x, -0.05, z], [x, -0.05 - len, z + sp], 0.019, 0.017);
  const palm = sd.ellipsoid(0, -0.032, 0, 0.03, 0.042, 0.042), thumb = (a) => sd.capsule([0, -0.022, 0.03], a, 0.019, 0.017);
  const GRIPS = {
    relaxed: () => op.blend(0.012, palm, op.move(op.rotateZ(op.union(finger(0, -0.025, 0.04, -0.004), finger(0, 0, 0.05, 0), finger(0, 0.025, 0.045, 0.004)), -0.25), -0.012, 0, 0), thumb([-0.012, -0.06, 0.05])),
    open: () => op.blend(0.012, palm, finger(0, -0.026, 0.045, -0.022), finger(0, 0, 0.055, 0), finger(0, 0.026, 0.048, 0.022), thumb([0, -0.045, 0.075])),
    fist: () => op.blend(0.012, sd.ellipsoid(0, -0.042, 0, 0.04, 0.042, 0.046), sd.capsule([-0.03, -0.055, -0.022], [-0.03, -0.055, 0.022], 0.02, 0.02), thumb([-0.035, -0.045, 0.03])),
    point: () => op.blend(0.012, sd.ellipsoid(0, -0.038, 0, 0.037, 0.04, 0.044), finger(0, 0.022, 0.07, 0), sd.capsule([-0.03, -0.055, -0.02], [-0.03, -0.055, 0.0], 0.019, 0.019), thumb([-0.035, -0.045, 0.03])),
  };
  const grips = {}, handMat = clay(paw, { scale: 7, prints: 0.5, offset: seed, vertexColors: true });
  const showGrip = (n, name) => {
    if (!GRIPS[name]) throw new Error(`person: no hand called "${name}". There is ${Object.keys(GRIPS).join(', ')}`);
    for (const k of Object.keys(grips)) if (k[0] === n) grips[k].visible = false;
    const key = n + name;
    if (!grips[key]) {
      const twin = grips[(n === 'L' ? 'R' : 'L') + name];
      const m = twin ? new THREE.Mesh(twin.geometry, handMat) : piece(GRIPS[name](), [-0.075, -0.145, -0.085, 0.06, 0.03, 0.11], handMat, { seed: seed + 9, detail: 190, lumps: 0.15, dents: 0, floor: null });
      m.castShadow = m.receiveShadow = true; m.scale.x = n === 'L' ? 1 : -1; grips[key] = m; r.bones['hand' + n].add(m);
    }
    grips[key].visible = true;
  };
  for (const g of Object.keys(GRIPS)) for (const [n] of LR) showGrip(n, g);      // sculpted now, not in the middle of a film
  const shoeF = op.blend(0.02, sd.ellipsoid(0, -0.018, 0.045, 0.06, 0.045, 0.088), sd.ellipsoid(0, 0.0, -0.01, 0.055, 0.055, 0.058)), sole = dark(shoes, 0.5), shoeC = new THREE.Color(shoes);
  const shoe = piece(shoeF, [-0.08, -ankle, -0.09, 0.08, 0.075, 0.16], shoes, { seed: seed + 4, detail: 110, lumps: 0.5, dents: 1, floor: -ankle, paint: (x, y) => c.copy(shoeC).lerp(sole, 1 - st(y, -ankle + 0.014, -ankle + 0.022)) });
  for (const [n, s] of LR) { const m = s > 0 ? shoe : new THREE.Mesh(shoe.geometry, shoe.material); m.castShadow = m.receiveShadow = true; m.scale.x = s; r.bones['foot' + n].add(m); }

  // The head, about its own middle.
  let tail = null;
  const head = new THREE.Group(); head.position.y = 0.175 * headSize; head.scale.setScalar(headSize); r.bones.neck.add(head);
  const solid = (f, b, col, o = {}) => { const m = piece(f, b, col, { floor: null, lumps: 0.3, dents: 0, detail: 110, material: { scale: 6, prints: 0.5, ...material }, seed: seed + 20, ...o }); head.add(m); return m; };
  const skull = op.blend(0.06, sd.ellipsoid(0, F.skull[0], 0, ...F.skull.slice(1)), sd.ellipsoid(0, F.jaw[0], 0.015, ...F.jaw.slice(1)));
  const surf = (x, y) => { let z = 0.3; for (let k = 0; k < 40; k++) { const d = skull(x, y, z); if (d < 1e-4) break; z -= d * 0.9; } return z; };       // how far forward the face is at a point on it
  const nz = surf(0, -0.03), noses = { button: [sd.sphere(0, -0.03, nz + 0.01, 0.024)], round: [sd.sphere(0, -0.032, nz + 0.014, 0.031)], big: [sd.ellipsoid(0, -0.033, nz + 0.018, 0.041, 0.037, 0.04)], long: [sd.capsule([0, 0.0, nz - 0.01], [0, -0.04, nz + 0.05], 0.02, 0.028)], none: [] };
  if (!noses[nose]) throw new Error(`person: no nose called "${nose}". There is ${Object.keys(noses).join(', ')}`);
  const earS = 0.85 + 0.45 * own(3), side = Math.max(F.skull[1], F.jaw[1]) - 0.005;
  const skinC = new THREE.Color(skin), blush = new THREE.Color(0xd9574a);
  let faceF = skull;                                       // what a mouth is pressed on
  if (!K) {
    const ears = LR.map(([, s]) => sd.ellipsoid(s * side, -0.015, -0.005, 0.028 * earS, 0.045 * earS, 0.034 * earS));
    const headPaint = (x, y, z) => { c.copy(skinC); if (cheeks && z > 0) { const d = Math.hypot(Math.abs(x) - 0.112, (y + 0.06) * 1.15); c.lerp(blush, 0.34 * (1 - st(d, 0.012, 0.05))); } if (z > nz + 0.005 && nose !== 'none') c.lerp(blush, 0.16); return c; };
    solid(op.blend(0.018, skull, ...ears, ...noses[nose]), [-0.24, -0.215, -0.2, 0.24, 0.235, 0.27], skin, { paint: headPaint, detail: 100, lumps: 0.35, dents: 1 });
  } else {
    const [mx, mh, ml] = K.muzzle, z0 = surf(0, -0.07), q = K.size, my0 = -0.072;
    faceF = op.blend(0.03, skull, sd.ellipsoid(0, my0, z0 - 0.03, mx, mh, 0.03 + ml));
    const ear = { cone: (s) => op.move(op.rotateZ(sd.cone(0, 0, 0, 0.07 * q, 0.014, 0.12 * q), -s * 0.32), s * 0.12, 0.14, -0.01), round: (s) => sd.ellipsoid(s * (0.135 + 0.02 * q), 0.15 + 0.025 * q, -0.02, 0.06 * q, 0.062 * q, 0.026), long: (s) => op.move(op.rotateZ(sd.ellipsoid(0, 0.13, 0, 0.042, 0.15, 0.026), -s * 0.16), s * 0.075, 0.16, -0.02), tip: (s) => op.move(op.rotateX(op.rotateZ(sd.cone(0, 0, 0, 0.055, 0.012, 0.09), -s * 0.5), 0.5), s * 0.12, 0.15, 0.03), flap: (s) => op.union(sd.capsule([s * 0.15, 0.13, -0.01], [s * 0.215, 0.02, 0.0], 0.036, 0.045), sd.ellipsoid(s * 0.215, -0.02, 0, 0.03, 0.06, 0.05)) }[K.ears];
    const coatC = new THREE.Color(fur.coat), bellyH = new THREE.Color(fur.belly), pointC = new THREE.Color(fur.points), pink = new THREE.Color(0xe0a090), flap = K.ears === 'flap';
    const paint = (x, y, z, n) => {
      c.copy(coatC); const a = Math.abs(x);
      if (animal === 'raccoon' && z > 0) { c.lerp(bellyH, 1 - st(Math.hypot((a - 0.07) / 0.1, (y - 0.03) / 0.085), 0.9, 1.1)); c.lerp(pointC, 1 - st(Math.hypot((a - 0.085) / 0.075, (y - 0.012 + 0.35 * (a - 0.07)) / 0.05), 0.9, 1.08)); }
      if (animal === 'fox' && z > -0.02) c.lerp(bellyH, 1 - st(y + 0.045 - 0.5 * (a - 0.06), -0.01, 0.01));
      if (z > 0.05) c.lerp(bellyH, animal === 'pig' ? 0 : 1 - st(Math.hypot(x / (mx * 1.12), (y - my0) / (mh * 1.12)), 0.92, 1.06));
      if (!flap && y > 0.165 && n && n.z > 0.45) c.lerp(pink, 0.75 * st(y, 0.165, 0.19)); else if (animal === 'fox' && y > 0.2) c.lerp(pointC, st(y, 0.215, 0.235));
      if (flap && a > 0.185 + 0.03 * st(y, 0, 0.1) && y > -0.1) c.lerp(pointC, st(a, 0.19, 0.2));
      return c;
    };
    solid(op.blend(0.02, faceF, ...LR.map(([, s]) => ear(s))), [-0.3, -0.215, -0.2, 0.3, 0.46, 0.34], skin, { paint, detail: 115, lumps: 0.35, dents: 1 });
    let tip = 0.4; for (let k = 0; k < 40; k++) tip -= faceF(0, my0 + mh * 0.62, tip) * 0.9;
    if (animal === 'pig') for (const s of [-1, 1]) solid(sd.ellipsoid(s * 0.02, my0 + 0.016, z0 + ml - 0.002, 0.009, 0.014, 0.008), [s * 0.02 - 0.03, my0 - 0.03, z0 + ml - 0.04, s * 0.02 + 0.03, my0 + 0.06, z0 + ml + 0.03], fur.points, { detail: 240, lumps: 0 });
    else { const m = new THREE.Mesh(new THREE.SphereGeometry(0.021, 20, 14), bead(animal === 'mouse' || animal === 'rabbit' ? 0xd98078 : 0x2a1f1d)); m.scale.set(1.15, 0.8, 0.75); m.position.set(0, my0 + mh * 0.62, tip + 0.004); m.castShadow = true; head.add(m); }
    if (K.tail) {
      const puff = K.tail === 'puff', pts = puff ? null : [[0, 0, 0], [0, -0.05, -0.1], [0.01, -0.03, -0.22], [0.02, 0.08, -0.3], [0.02, 0.19, -0.31]], tc2 = new THREE.Color();
      const shape = puff ? sd.sphere(0, 0, -0.04, 0.055) : op.union(...A(4, (i) => { const w = (u) => K.tail[0] + (K.tail[1] - K.tail[0]) * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.72); return sd.capsule(pts[i], pts[i + 1], w(i / 4), w((i + 1) / 4)); }));
      tail = new THREE.Group(); tail.position.set(0, puff ? 0.02 : 0, -0.09 * w); r.bones.hips.add(tail);
      tail.add(piece(puff ? shape : op.blend(0.02, shape), [-0.12, -0.16, -0.42, 0.14, 0.3, 0.1], fur.coat, { floor: null, seed: seed + 15, detail: 95, lumps: 0.6, paint: (x, y, z) => { tc2.copy(coatC); const along = y - z * 1.0; if (animal === 'raccoon') tc2.lerp(pointC, st(Math.abs((((along * 9) % 1) + 1) % 1 - 0.5), 0.2, 0.3)); if (animal === 'fox') tc2.lerp(bellyH, st(y, 0.13, 0.15)); if (puff) tc2.copy(bellyH); return tc2; } }));
    }
  }
  const neck = piece(sd.capsule([0, -0.06, 0], [0, 0.06, 0], 0.056, 0.056), [-0.08, -0.12, -0.08, 0.08, 0.12, 0.08], skin, { floor: null, lumps: 0.2, dents: 0, detail: 70 }); r.bones.neck.add(neck);

  // Eyes: a white ball, a pupil that slides round on it, and a lid of skin that closes over the top.
  const er = 0.049 * E.size * (0.92 + 0.16 * own(4)), ex = F.eyes[0] + 0.006 * (own(5) - 0.5), ey = F.eyes[1] + (K ? 0.012 : 0), lidG = new THREE.SphereGeometry(er * 1.19, 28, 14, 0, TAU, 0, R90 * 1.06), ballG = new THREE.SphereGeometry(er, 28, 20), pupG = new THREE.SphereGeometry(er * 0.56, 22, 14), lashG = new THREE.TorusGeometry(er * 1.18, er * 0.1, 8, 40).rotateX(R90).translate(0, -er * 0.1, 0);
  const sparkG = new THREE.SphereGeometry(er * 0.12, 12, 8), sparkM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lineC = animal === 'raccoon' ? 0xf2e9da : K ? 0x2a1f1d : dark(skin, 0.2).lerp(new THREE.Color(0x2a1a16), 0.5), white = clay(E.white, { detail: 0.3, prints: 0, boil: 0.001, shine: 0.8 }), lidM = clay(animal === 'raccoon' ? fur.points : dark(skin, 0.97), { scale: 7, detail: 0.6, side: THREE.DoubleSide }), lashM = clay(dark(skin, 0.28), { detail: 0.3, prints: 0 }), sight = {};
  for (const [n, s] of LR) {
    const e = new THREE.Group(); e.position.set(s * ex, ey, surf(s * ex, ey) - er * 0.42); e.rotation.y = s * 0.12; head.add(e);
    const ball = new THREE.Mesh(ballG, white), turn = new THREE.Group(), pup = new THREE.Mesh(pupG, bead(E.iris ?? E.pupil)), lid = new THREE.Mesh(lidG, lidM);
    pup.position.z = er * 0.84; pup.scale.z = 0.36; lid.add(new THREE.Mesh(lashG, lashM));     // the edge of the lid, so that a shut eye reads as one
    if (E.iris != null) { const q = new THREE.Mesh(pupG, bead(E.pupil)); q.scale.set(0.55, 0.55, 0.9); q.position.z = er * 0.2; pup.add(q); }
    { const spark = new THREE.Mesh(sparkG, sparkM); spark.position.set(er * -0.17, er * 0.2, er * 0.5); spark.scale.z = 0.5 / 0.36; spark.userData.eye = true; pup.add(spark); }       // the light in the eye
    pup.userData.eye = true; turn.add(pup); e.add(ball, turn, lid); for (const m of [ball, pup, lid]) m.castShadow = m.receiveShadow = true;
    // Shut, laughing and screwed-up eyes are rolled lines pressed on in their place.
    const k = er * 1.02, mine = { e, turn, lid, ball, lines: {} }, curves = { shut: [[-0.9, -0.02], [-0.45, -0.4], [0.45, -0.4], [0.9, -0.02]], happy: [[-1, -0.38], [-0.55, 0.22], [0, 0.42], [0.55, 0.22], [1, -0.38]], squeeze: [[s, 0.62], [0, 0.3], [-s * 0.95, 0], [0, -0.3], [s, -0.62]] };
    for (const [name, pts] of Object.entries(curves)) { const L = piece(sd.coil(pts.map(([a, b]) => { const x = s * ex + a * k, y = ey - 0.004 + b * k; return [x, y, surf(x, y) + 0.003]; }), 0.0105), [s * ex - 0.075, ey - 0.06, 0.02, s * ex + 0.075, ey + 0.06, 0.24], lineC, { floor: null, seed: 3, detail: 210, lumps: 0.15, dents: 0, material: { prints: 0, detail: 0.5, boil: 0.001 } }); L.visible = false; L.castShadow = false; L.userData.eye = true; head.add(L); mine.lines[name] = L; }
    sight[n] = mine;
  }
  const browF = sd.coil([[-0.036, -0.006, 0], [0, 0.007, 0.007], [0.036, -0.004, 0]], 0.0125, 0.011), brow = {};
  const browC = hair === 'bald' && beard == null ? dark(skin, 0.6) : dark(hairColor, 0.85);
  for (const [n, s] of LR) { const m = solid(browF, [-0.06, -0.03, -0.03, 0.06, 0.03, 0.03], browC, { detail: 200, lumps: 0.2, seed: seed + 30 + s }); m.scale.x = s; brow[n] = m; }

  // Mouths: a puppet has a box of them, and one is pressed on for each frame. Flat shapes on the curve of the face.
  const my = K ? -0.1 : beard === 'full' || beard === 'moustache' ? -0.108 : -0.1, lip = dark(K ? 0x6b4a40 : skin, K ? 0.6 : 0.36), gum = new THREE.Color(0x5c1f1f), teeth = new THREE.Color(0xf6efe2), tongue = new THREE.Color(0xd0685f);
  const arc = (k, hw, r0 = 0.0085, skew = 0) => (x, y) => { const u = Math.max(-hw, Math.min(hw, x)), q = (u / hw) ** 2, v = k * (q - 0.5) + skew * u; return Math.hypot(x - u, (y - v) / Math.sqrt(1 + (2 * k * u / hw / hw + skew) ** 2)) - r0; };
  const oval = (a, b, y0 = 0) => (x, y) => { const k = Math.hypot(x / a, (y - y0) / b), g = Math.hypot(x / a / a, (y - y0) / b / b); return k < 1e-6 ? -Math.min(a, b) : (k * (k - 1)) / g; };
  const bowl = (a, b) => { const o = oval(a, b, 0.012); return (x, y) => Math.max(o(x, y), y - 0.012 - 6 * x * x * 0.5); };
  const MOUTHS = { flat: arc(0.009, 0.036), smile: arc(0.034, 0.058), frown: arc(-0.03, 0.045), smirk: arc(0.014, 0.042, 0.0085, 0.22), wobble: (x, y) => { const u = Math.max(-0.048, Math.min(0.048, x)); return Math.hypot(x - u, (y - 0.008 * Math.sin(u * 150)) * 0.72) - 0.008; },
    grin: bowl(0.076, 0.062), laugh: bowl(0.092, 0.084), ah: oval(0.046, 0.046), oh: oval(0.03, 0.038), oo: oval(0.017, 0.02), ee: oval(0.054, 0.022) }, mouths = {};
  for (const [name, flat] of Object.entries(MOUTHS)) {
    const line = ['flat', 'smile', 'frown', 'smirk', 'wobble'].includes(name);
    const shape = op.intersect(op.inflate(faceF, 0.006), (x, y, z) => z < 0 ? 0.1 : flat(x, y - my));
    const m = solid(shape, [-0.11, my - 0.085, K ? 0.02 : 0.05, 0.11, my + 0.06, K ? 0.3 : 0.2], skin, { lumps: 0, detail: 210, seed: seed + 40, material: { scale: 6, prints: 0, detail: 0.5, boil: 0.001, shine: line ? 0.3 : 0.6 }, ao: 0, paint: (x, y) => {
      if (line) return lip; const v = y - my, d = flat(x, v); c.copy(gum);
      const up = { grin: -0.008, laugh: -0.012, ah: 0.02, ee: 0 }[name], low = { grin: [0.046, 0.02], laugh: [0.062, 0.03], ah: [0.042, 0.02] }[name]; if (up !== undefined) c.lerp(teeth, st(v, up, up + 0.003));
      if (low) c.lerp(tongue, 1 - st(Math.hypot(x / 1.5, v + low[0]), low[1], low[1] + 0.004));
      return c.lerp(lip, st(d, -0.0065, -0.0035)); } });
    m.castShadow = false; m.visible = false; mouths[name] = m;
  }

  const covers = hat && !['party', 'crown'].includes(hat.kind ?? hat);           // a hat that sits down over the hair
  // Hair, hats and the rest are pressed onto the head. tipped() is everything above a slanted line round the skull.
  const tipped = (front, back) => op.move(op.rotateX(sd.box(0, 0.4, 0, 0.5, 0.4, 0.5, 0.005), Math.atan2(back - front, 0.36)), 0, (front + back) / 2, 0);
  const cap = (front, back, thick = 0.038) => op.skin(skull, tipped(front, back), thick, 0.02), hc = { lumps: 0.9, dents: 1, detail: 90, material: { scale: 9, detail: 1.7, prints: 0.2, ...material } };
  const ball = (x, y, z, q) => sd.sphere(x, y, z, q), HB = [-0.33, -0.34, -0.36, 0.33, 0.4, 0.27];
  const fringe = op.union(...[-0.11, -0.055, 0, 0.055, 0.11].map((x, i) => sd.capsule([x * 0.7, 0.185, 0.09], [x * 1.1 + 0.012, 0.13 + 0.012 * (i % 2), surf(x * 1.1, 0.13) + 0.01], 0.032, 0.022)));
  const HAIR = {
    bald: null,
    short: () => op.blend(0.02, cap(0.148, -0.07), fringe),
    balding: () => op.blend(0.02, op.skin(skull, op.union(sd.box(0.22, 0.03, -0.07, 0.09, 0.05, 0.07, 0.03), sd.box(-0.22, 0.03, -0.07, 0.09, 0.05, 0.07, 0.03), sd.box(0, -0.01, -0.2, 0.2, 0.07, 0.1, 0.03)), 0.03, 0.02), ...LR.flatMap(([, s]) => [ball(s * 0.195, 0.06, -0.05, 0.034), ball(s * 0.2, 0.02, -0.07, 0.036)])),
    tuft: () => op.blend(0.02, cap(0.148, -0.06), fringe, sd.coil([[0, 0.19, 0.0], [0.02, 0.28, 0.03], [0.07, 0.31, 0.09]], 0.045, 0.012), sd.coil([[-0.01, 0.19, 0.0], [-0.04, 0.27, 0.04], [-0.02, 0.3, 0.1]], 0.036, 0.01), sd.coil([[0.03, 0.19, -0.03], [0.09, 0.26, -0.03], [0.14, 0.26, 0]], 0.034, 0.01)),
    bob: () => op.blend(0.025, cap(0.148, -0.16, 0.042), fringe, ...LR.map(([, s]) => sd.capsule([s * 0.18, 0.06, -0.01], [s * 0.19, -0.13, 0.02], 0.045, 0.05)), sd.ellipsoid(0, -0.1, -0.13, 0.18, 0.1, 0.07)),
    long: () => op.blend(0.03, cap(0.148, -0.16, 0.04), fringe, ...LR.map(([, s]) => sd.capsule([s * 0.18, 0.05, -0.03], [s * 0.17, -0.25, -0.05], 0.048, 0.045)), sd.ellipsoid(0, -0.14, -0.15, 0.17, 0.19, 0.065)),
    bun: () => op.blend(0.02, cap(0.145, -0.12), ball(0, 0.27, -0.06, 0.085)),
    ponytail: () => op.blend(0.02, cap(0.145, -0.1), fringe, sd.coil([[0, 0.13, -0.17], [0, 0.14, -0.27], [0.02, 0.02, -0.31], [0.03, -0.12, -0.28]], 0.06, 0.025)),
    pigtails: () => op.blend(0.02, cap(0.145, -0.1), fringe, ...LR.map(([, s]) => sd.coil([[s * 0.17, 0.1, -0.05], [s * 0.255, 0.08, -0.05], [s * 0.27, -0.05, -0.04]], 0.05, 0.03))),
    curly: () => op.blend(0.02, cap(0.142, -0.09), ...Array.from({ length: 30 }, (_, i) => { const y = 1 - (i / 29) * 1.15, a = i * 2.4, q = Math.sqrt(Math.max(0, 1 - y * y)), z = Math.sin(a) * q; return z > 0.55 && y < 0.55 ? ball(0, 0.18, 0, 0.05) : ball(Math.cos(a) * q * 0.2, 0.03 + y * 0.19, z * 0.18 - 0.01, 0.056); })),
    spiky: () => op.blend(0.015, cap(0.148, -0.07), ...[-0.13, -0.065, 0, 0.065, 0.13].flatMap((x, i) => [sd.capsule([x * 0.9, 0.17, 0.05], [x * 1.45, 0.29 - Math.abs(x) * 0.5, 0.1 + 0.02 * (i % 2)], 0.045, 0.012), sd.capsule([x * 0.9, 0.16, -0.07], [x * 1.5, 0.27 - Math.abs(x) * 0.5, -0.13], 0.05, 0.014)])),
  };
  if (!(hair in HAIR)) throw new Error(`person: no hair called "${hair}". There is ${Object.keys(HAIR).join(', ')}`);
  const under = covers && ['short', 'spiky', 'curly', 'bun'].includes(hair) ? () => op.blend(0.02, op.skin(skull, op.intersect(tipped(0.06, -0.11), sd.box(0, 0, -0.16, 0.4, 0.13, 0.19, 0.02)), 0.026, 0.02)) : HAIR[hair];       // a hat flattens what is under it
  if (under) { const f = under(); solid(covers ? op.carve(0.01, f, sd.box(0, 0.45, 0, 0.6, 0.3, 0.6, 0.02)) : f, HB, hairColor, { ...hc, seed: seed + 50 }); }
  if (beard != null) {
    const lipY = my + 0.038, tache = op.union(...LR.map(([, s]) => sd.coil([[0, lipY, surf(0, lipY) + 0.012], [s * 0.045, lipY + 0.002, surf(0.045, lipY) + 0.014], [s * 0.088, lipY - 0.022, surf(0.088, lipY) + 0.008]], 0.021, 0.011)));
    const chin = op.carve(0.012, op.skin(skull, op.intersect(sd.box(0, -0.17, 0.08, 0.3, 0.115, 0.2, 0.04), sd.ellipsoid(0, -0.13, 0.04, 0.205, 0.17, 0.24)), 0.04, 0.03), sd.ellipsoid(0, my - 0.004, 0.2, 0.07, 0.046, 0.12));
    const kinds = { moustache: () => tache, full: () => op.blend(0.012, chin, tache, sd.ellipsoid(0, -0.2, 0.1, 0.085, 0.07, 0.06)), goatee: () => op.union(sd.ellipsoid(0, -0.185, surf(0, -0.16) - 0.02, 0.045, 0.045, 0.035)) };
    if (!kinds[beard]) throw new Error(`person: no beard called "${beard}". There is ${Object.keys(kinds).join(', ')}`);
    solid(kinds[beard](), [-0.24, -0.3, -0.05, 0.24, 0, 0.27], hairColor, { ...hc, lumps: 0.6, dents: 0, detail: 130, seed: seed + 60 });
  }
  const H = hat && typeof hat === 'object' ? hat : { kind: hat }, hatC = H.color;
  const HATS = {
    chef: [0xfaf6ee, () => op.blend(0.02, sd.cylinder(0, 0.155, 0, 0.185, 0.06, 0.02), sd.ellipsoid(0, 0.285, 0, 0.215, 0.085, 0.205), ball(0.11, 0.3, 0.07, 0.1), ball(-0.1, 0.31, 0.06, 0.1), ball(0, 0.31, -0.1, 0.11))],
    cap: [0x3f78b0, () => op.blend(0.015, op.skin(skull, tipped(0.095, 0.02), 0.035, 0.015), op.scale(sd.cylinder(0, 0.105 / 0.5, 0.2, 0.125, 0.026, 0.02), 1, 0.5, 1), ball(0, 0.235, 0, 0.022))],
    beanie: [0xd98a3d, () => op.blend(0.015, op.skin(skull, tipped(0.125, 0.0), 0.05, 0.02), sd.ellipsoid(0, 0.15, -0.01, 0.195, 0.13, 0.19), op.move(op.rotateX(sd.torus(0, 0, 0, 0.184, 0.03), -0.14), 0, 0.118, -0.005), ball(0, 0.29, -0.01, 0.055))],
    straw: [0xe0b866, () => op.blend(0.02, sd.ellipsoid(0, 0.16, 0, 0.17, 0.14, 0.165), sd.ellipsoid(0, 0.125, 0, 0.33, 0.034, 0.32))],
    party: [0xe86a8a, () => sd.cone(0, 0.155, 0, 0.12, 0.015, 0.28, 0.015)],
    crown: [0xe9b93f, () => op.union(op.carve(0.008, sd.cylinder(0, 0.185, 0, 0.165, 0.045, 0.012), sd.cylinder(0, 0.2, 0, 0.13, 0.1, 0.01)), ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * TAU + R90; return sd.capsule([Math.cos(a) * 0.148, 0.2, Math.sin(a) * 0.148], [Math.cos(a) * 0.158, 0.285, Math.sin(a) * 0.158], 0.03, 0.013); }))],
    hood: [T.color, () => op.carve(0.02, op.blend(0.03, op.inflate(skull, 0.05), sd.ellipsoid(0, 0.16, -0.06, 0.13, 0.13, 0.13)), sd.ellipsoid(0, -0.02, 0.2, 0.158, 0.172, 0.2))],
  };
  if (H.kind) {
    if (!HATS[H.kind]) throw new Error(`person: no hat called "${H.kind}". There is ${Object.keys(HATS).join(', ')}`);
    const [def, f] = HATS[H.kind]; solid(f(), [-0.36, -0.3, -0.36, 0.36, 0.5, 0.36], hatC ?? def, { lumps: H.kind === 'straw' ? 0.5 : 0.8, dents: H.kind === 'straw' ? 0 : 2, detail: H.kind === 'straw' ? 100 : 75, seed: seed + 70 });
    if (H.kind === 'straw') solid(sd.torus(0, 0.155, 0, 0.17, 0.02), [-0.22, 0.1, -0.22, 0.22, 0.2, 0.22], H.band ?? 0xb5483c, { detail: 90, seed: seed + 71 });
  }
  if (glasses != null) { const gz = surf(ex, ey) + er * 0.72, ring = (s) => op.move(op.rotateX(sd.torus(0, 0, 0, er * 1.28, 0.0085), R90), s * ex, ey, gz);
    solid(op.union(ring(1), ring(-1), sd.capsule([-0.012, ey + 0.008, gz], [0.012, ey + 0.008, gz], 0.0085), ...LR.map(([, s]) => sd.capsule([s * (ex + er * 1.25), ey + 0.01, gz], [s * 0.196, ey + 0.01, 0], 0.0085))), [-0.23, -0.05, -0.03, 0.23, 0.13, 0.26], glasses, { detail: 200, lumps: 0.1, seed: seed + 80 }); }
  if (scarf != null) { const m = piece(op.blend(0.015, sd.torus(0, 0, 0, 0.088, 0.036), sd.capsule([0.05, -0.01, 0.1], [0.075, -0.17, 0.14 + 0.05 * (w - 1)], 0.036, 0.032)), [-0.16, -0.24, -0.16, 0.16, 0.06, 0.22], scarf, { floor: null, seed: seed + 81, detail: 90, lumps: 0.7 }); m.position.y = neckY - 0.005 - spec.chest.at[1]; r.bones.chest.add(m); }
  if (T.kind === 'coat' || T.buttons) for (let i = 0; i < 3; i++) { const y = shY - 0.07 - i * 0.085; let z = 0.4; for (let k = 0; k < 30; k++) z -= topF(0, y, z) * 0.9; const m = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 10), bead(T.buttons && T.buttons !== true ? T.buttons : 0xf0e2c2)); m.position.set(0, y - spec.chest.at[1], z); m.scale.z = 0.6; m.castShadow = true; r.bones.chest.add(m); }
  head.traverse((o) => { if (o.isMesh && !Object.values(mouths).includes(o)) o.castShadow = o.receiveShadow = true; });

  // Put the whole figure in one pose.
  const q = new THREE.Quaternion(), mtx = new THREE.Matrix4(), v = new THREE.Vector3(), eul = new THREE.Euler();
  const restDir = new THREE.Vector3(slope[0], slope[1], 0).normalize(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), pos = new THREE.Vector3(), scl = new THREE.Vector3();
  let now = STAND; const held = new Map(), qq = new THREE.Quaternion();
  const toFigure = (p) => { group.updateWorldMatrix(true, false); r.root.updateMatrix(); mtx.multiplyMatrices(group.matrixWorld, r.root.matrix).invert(); return new THREE.Vector3(...p).applyMatrix4(mtx).toArray(); };
  // Somebody who sits: how far the hips come down, and where the feet go unless the pose says so itself.
  function sit(p) {
    if (p.seat == null) return p;
    const { seat, ...P } = p, rise = seat + 0.075 - ankle, shin = leg * 0.5, low = rise < shin + 0.03, h = p.hips ?? STAND.hips;        // a low seat: legs out along the floor; a high one: feet hang
    P.hips = [h[0], h[1] + seat + 0.075 - hipY, h[2]];
    const fy = Math.max(0, rise - shin), fz = low ? Math.min(leg * 0.97, Math.sqrt(Math.max(0.01, (leg * 0.985) ** 2 - Math.max(0, rise) ** 2))) : leg * 0.5 + 0.02;
    for (const n of ['L', 'R']) if (!p['foot' + n]) { P['foot' + n] = [0.085, fy, fz]; if (low && !p['toe' + n]) P['toe' + n] = -0.9; }
    return P;
  }
  function pose(want = {}, s = 0) {
    if (typeof want === 'string') { if (!(want in POSES)) throw new Error(`person: no pose called "${want}". There is ${Object.keys(POSES).join(', ')}`); want = POSES[want]; }
    if (typeof want === 'function') want = want(s);
    const P = now = { ...STAND, ...sit(want) }, by = P.touch ?? 1;
    if (by) {                                             // never quite where it was meant to be: see touch() in claypose.js
      const u = touch(want, 8).map((x) => x * by);
      P.nod += 0.014 * u[0]; P.turn += 0.016 * u[1]; P.tilt += 0.016 * u[2]; P.sway += 0.006 * u[3]; P.lean += 0.006 * u[4];
      if (!P.touchL) P.handL = P.handL.map((x, i) => x + 0.005 * u[(5 + i) % 8]); if (!P.touchR) P.handR = P.handR.map((x, i) => x + 0.005 * u[(6 + i) % 8]);
    }
    r.reset();
    const b = r.bones, sh = P.shrug * 0.028;
    r.root.position.y = P.lift; const wide = 1 / Math.sqrt(P.squash); r.root.scale.set(wide, P.squash, wide);
    b.hips.position.x += P.hips[0]; b.hips.position.y += P.hips[1]; b.hips.position.z += P.hips[2];
    b.hips.quaternion.setFromEuler(eul.set(P.lean * 0.35, P.twist * -0.3, P.sway * -0.35));
    b.chest.quaternion.setFromEuler(eul.set(P.lean * 0.65, P.twist * 1.3, P.sway * 1.35, 'YXZ'));
    let nod = P.nod, turn = P.turn;
    if (P.gaze) { const g = toFigure(P.gaze); v.set(g[0], g[1] - neckY - 0.175, g[2]); const yaw = Math.atan2(v.x, v.z); turn += Math.max(-1, Math.min(1, yaw * 0.75)); nod -= Math.max(-0.4, Math.min(0.4, Math.atan2(v.y, Math.hypot(v.x, v.z)) * 0.5)); }
    b.neck.quaternion.setFromEuler(eul.set(nod, turn, P.tilt, 'YXZ')); b.armL.position.y += sh; b.armR.position.y += sh; eul.order = 'XYZ';
    r.inFigure('chest', mtx).multiply(new THREE.Matrix4().makeTranslation(-spec.chest.at[0], -spec.chest.at[1], -spec.chest.at[2])); const carry = mtx.clone(), cq = new THREE.Quaternion().setFromRotationMatrix(carry);
    for (const [n, side] of LR) {
      // arms
      const h = P['hand' + n], to = P['touch' + n] ? toFigure(P['touch' + n]) : v.set(side * h[0], shY + sh + h[1], h[2]).applyMatrix4(carry).toArray();
      const end = [wrist[0] + slope[0] * 0.05, wrist[1] + slope[1] * 0.05, wrist[2]], lift = Math.max(0, h[1]), pole = P.elbows ? [side, -0.05, -0.5 * P.elbows] : [side * 0.7, -0.75 - lift, -0.6];
      r.limb('arm' + n, 'fore' + n, mir(end, side), to, v.set(...pole).applyQuaternion(cq).toArray());
      r.inFigure('fore' + n, mtx).decompose(pos, q, scl);
      const own = v.set(restDir.x * side, restDir.y, 0).applyQuaternion(q).clone(), f = P['fingers' + n], p = P['palm' + n];
      Y.copy(f ? X.set(f[0] * side, f[1], f[2]).applyQuaternion(cq) : own).normalize();
      if (f) { const a = Y.angleTo(own); if (a > 1.35) Y.lerp(own, 1 - 1.35 / a).normalize(); }                    // a wrist only turns so far
      Y.negate(); Z.set(p[0] * side, p[1], p[2]).applyQuaternion(cq); X.copy(Z).multiplyScalar(-side).addScaledVector(Y, side * Z.dot(Y)); if (X.lengthSq() < 1e-4) X.set(0, 0, 1).addScaledVector(Y, -Y.z); X.normalize(); Z.crossVectors(X, Y);
      r.face('hand' + n, q.setFromRotationMatrix(mtx.makeBasis(X, Y, Z)).clone()); showGrip(n, P['grip' + n] ?? 'relaxed');
      // legs: the knee goes the way the foot points
      const ft = P['foot' + n], yaw = P['footTurn' + n] ?? side * 0.22, toe = P['toe' + n];
      r.limb('leg' + n, 'shin' + n, [side * hx, ankle, 0], [side * ft[0], ft[1] + ankle + Math.max(0, toe) * 0.05, ft[2]], [Math.sin(yaw) * 0.8, 0.15, Math.cos(yaw)]);
      r.face('foot' + n, new THREE.Quaternion().setFromEuler(new THREE.Euler(toe, yaw, 0, 'YXZ')));
    }
    r.update();
    for (const [thing, h] of held) if (h && thing.parent === h.by) {          // what has to stay level, stays level
      let b = thing.parent; q.identity(); while (b && b !== group) { q.premultiply(b.quaternion); b = b.parent; }
      thing.quaternion.copy(q.invert()).multiply(qq.setFromEuler(eul.set(0, h.turn, 0))); thing.position.copy(h.at ??= thing.position.clone()).addScaledVector(v.set(0, 1, 0).applyQuaternion(thing.quaternion), -h.low);
    }
    // the face
    const M = MOODS[P.mood ?? 'neutral']; if (!M) throw new Error(`person: no mood called "${P.mood}". There is ${Object.keys(MOODS).join(', ')}`);
    const mouth = P.mouth ?? M.mouth, lids = Math.min(1, Math.max(0, P.blink ? 1 : P.lids ?? M.lids)), br = P.brows ?? M.brows;
    if (!mouths[mouth]) throw new Error(`person: no mouth called "${mouth}". There is ${Object.keys(mouths).join(', ')}`);
    for (const k of Object.keys(mouths)) mouths[k].visible = k === mouth;
    let look = P.look;
    // the head does most of the turning, the eyes the rest
    if (P.gaze) { head.updateWorldMatrix(true, false); v.set(...P.gaze).applyMatrix4(mtx.copy(head.matrixWorld).invert()); look = [Math.max(-1, Math.min(1, Math.atan2(v.x, v.z) / 0.6)), Math.max(-1, Math.min(1, Math.atan2(v.y, Math.hypot(v.x, v.z)) / 0.5))]; }
    const toEye = v.clone();       // each eye looks for itself, so they cross at something close
    for (const [n, s] of LR) {
      const inward = P.gaze ? Math.max(-0.4, Math.min(0.4, Math.atan2(toEye.x - s * ex, Math.max(0.05, toEye.z - sight[n].e.position.z)))) - s * 0.12 : look[0] * 0.5 - s * 0.6 * (P.cross ?? 0); sight[n].turn.rotation.set(-look[1] * 0.42, inward, 0); sight[n].lid.rotation.set(-0.95 + 1.62 * lids, 0, -s * br[1] * 0.28, 'ZXY'); const shut = P.eyes ?? M.eyes ?? (lids > 0.94 ? 'shut' : 'open'), how = P.blink ? (shut === 'open' ? 'shut' : shut) : shut; if (how !== 'open' && !sight[n].lines[how]) throw new Error(`person: no eyes called "${how}". There is open, shut, happy, squeeze`);
      sight[n].e.visible = how === 'open'; for (const k of ['shut', 'happy', 'squeeze']) sight[n].lines[k].visible = k === how;
      const y = ey + er + 0.026 + 0.022 * br[0], x = s * (ex + 0.004); brow[n].position.set(x, y, surf(x, y) + 0.006); brow[n].rotation.set(-0.35, s * 0.42, -s * br[1] * 0.45);
    }
    if (tail) tail.rotation.set(0, 0.5 * (P.wag ?? 0), 0);
    return P;
  }

  // Walking. d is how far the figure has come, in the same units as the scene: move the group by d and the feet stay
  // where they are put down. end is the length of the walk, where it comes to a stand with its feet together.
  function walk(d, { stride = 0.3, end = Infinity, start = 0, run = false, bounce = 1, arms = 1, ...extra } = {}, place = null) {
    const k = 1 / group.scale.y, D = d * k, L = end * k, S0 = start * k, reach = leg / 0.34, want = (run ? stride * 1.7 : stride) * 2 * reach, going = L - S0;
    const cycle = Number.isFinite(going) && going > 0 ? going / Math.max(1, Math.round(going / want)) : want, down = run ? 0.38 : 0.58;      // a whole number of steps, so it ends standing
    const still = D <= S0 || D >= L ? 0 : Math.min(1, (D - S0) / (cycle * 0.35), (L - D) / (cycle * 0.35)), ph = ((D - S0) / cycle) * TAU;
    const P = { ...extra }, foot = {};
    for (const [n, side] of LR) {
      const g = gait(D, { cycle, off: side > 0 ? 0 : 0.5, down, start: S0, end: L }); foot[n] = g;
      const along = g.at - D, height = g.lift * (run ? 0.15 : 0.085) * bounce * (1 + 0.28 * (extra.touch ?? 1) * Math.sin(Math.floor((D - S0) / cycle + (side > 0 ? 0 : 0.5)) * 12.9 + side * 2 + seed));      // no two steps alike
      if (place) { const [x, z, yaw] = place(g.at / k, side * hx * (run ? 0.6 : 0.85)); P['foot' + n] = [x * side, height, z]; P['footTurn' + n] = yaw + side * 0.1; } else { P['foot' + n] = [hx * (run ? 0.6 : 0.85), height, along]; P['footTurn' + n] = side * 0.1; }
      P['toe' + n] = g.lift > 0 ? g.lift * (0.75 - 1.15 * g.u) : Math.max(0, -along - cycle * 0.16) * 2.2 * still;          // heel up behind, toes up in front
    }
    const swing = (foot.L.at - foot.R.at) / Math.max(1e-6, cycle) * 1.15, two = Math.cos(ph * 2 + (run ? 2.4 : 0.7));
    P.hips = [0.018 * Math.sin(ph + 2.2) * still, (-0.018 - 0.014 * two * bounce) * still - (run ? 0.03 * still : 0), 0]; P.lift = run ? Math.max(0, -two) * 0.05 * bounce * still : 0;
    P.lean = (extra.lean ?? 0) + (run ? 0.26 : 0.07) * still; P.twist = (extra.twist ?? 0) - swing * 0.22 * arms; P.sway = (extra.sway ?? 0) + 0.035 * Math.sin(ph + 2.2) * still; P.nod = (extra.nod ?? 0) - 0.05 * still + 0.03 * two * still;
    for (const [n, side] of LR) if (!extra['hand' + n] && !extra['touch' + n]) { const a = -side * swing * arms; P['hand' + n] = run ? [0.2, -0.17 + 0.1 * a, 0.08 + 0.2 * a] : [0.24, -0.285 + 0.05 * Math.abs(a), 0.04 + 0.19 * a]; if (run) P['grip' + n] ??= 'fist'; }
    return pose(P);
  }
  // Walk along a kit.path(): puts the group at distance d along it, facing the way it goes.
  function walkAlong(way, d, opts = {}) {
    const end = opts.end ?? (way.closed ? Infinity : way.length), at = Math.min(end, Math.max(opts.start ?? 0, d)), here = way.at(at), yaw = Math.atan2(here.dir[0], here.dir[1]), k = group.scale.y;
    group.position.x = here.x; group.position.z = here.z; group.rotation.y = yaw;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    return walk(at, { ...opts, end }, (along, side) => {
      const p = way.at(along), a = Math.atan2(p.dir[0], p.dir[1]), fx = p.x + Math.cos(a) * side * k - here.x, fz = p.z - Math.sin(a) * side * k - here.z;
      return [(fx * cy - fz * sy) / k, (fx * sy + fz * cy) / k, a - yaw];
    });
  }

  const me = {
    group, head, bones: r.bones, height: neckY + 0.38 * headSize, seat: knee, pose, walk, walkAlong,
    // Act through a list of poses; see act() in claypose.js. Names of poses may stand in for the poses themselves.
    act(t, keys, opts = {}) {
      const named = keys.map(([at, p, o]) => { if (typeof p === 'string') { if (!(p in POSES)) throw new Error(`person: no pose called "${p}". There is ${Object.keys(POSES).join(', ')}`); p = POSES[p]; } const q = p; return [at, typeof q === 'function' ? (s) => sit(q(s)) : sit(q), o]; });      // seated feet first: after the blend nobody knows who sat
      const extra = opts.with ?? {}, P = acting(t, named, { ...opts, base: STAND }); return pose({ ...P, ...sit(extra.seat == null ? extra : { hips: P.hips, ...extra }) });
    },
    // upright keeps a cup level however the hand turns (a kit.mug() knows); a number is how far up it the hand holds.
    // Put a thing in a hand: it stands in the fist with its own y axis along the thumb's side.
    hold(n, thing, { upright = thing.userData.upright ?? false, at = upright ? [-0.06, -0.055, 0] : [-0.03, -0.055, 0], turn = upright ? [0, n === 'L' ? 0 : -Math.PI, 0] : [R90, 0, 0] } = {}) { const s = n === 'L' ? 1 : -1; thing.position.set(at[0] * s, at[1], at[2]); thing.rotation.set(turn[0], turn[1] * s, turn[2] * s); r.bones['hand' + n].add(thing); held.set(thing, upright ? { by: thing.parent, s, turn: turn[1] * s, low: upright === true ? 0 : upright } : null); return thing; },
    // Carry a thing in front of the chest, between the hands of the 'carry' pose.
    carry(thing, at = [0, -0.15, 0.27]) { thing.position.set(at[0], shY + at[1] - spec.chest.at[1], at[2]); r.bones.chest.add(thing); return thing; },
    get now() { return now; },
  };
  pose(STAND);
  return me;
}
