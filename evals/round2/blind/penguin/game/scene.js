// "Slide!: a playable clay game. A penguin belly-slides down an endless snowy hill, steering round pine trees
// and rocks, jumping logs and scooping up fish."
// The rules live in logic.js; this file only draws them. index.html sends key and touch presses to
// live.press(), and reads live.game for the score. Headless renders play in demo mode (the autopilot).

import { Game, LANE, V0, VMAX, rowIndexAt, autopilot } from './logic.js';

const SKY = 0xd3e3ee;
export const meta = {
  size: [1280, 720], seconds: 10, fps: 12, loop: false, still: 0, light: [0xfbfcff, 2.4, [-2.5, 4.5, 2.5], 0xeef4ff, 0xc5d0dc, 1.3, 0xffffff, 0.9, 0.98],   // a white key: snow stays white, not beige
  set: { backdrop: SKY, size: 9, sweep: false, shadowSize: 7 },
  lens: { focus: 0.42, band: 0.24, blur: 2.2, vignette: 0.25 },
};

const SLOPE = 0.16;
const PIVOT = 0.7;           // from the penguin's nose (the rules' s) back to the middle of its lying body          // radians: the hill falls away ahead
const CH = 8;                // length of one chunk of snow

export function build({ THREE, kit, scene, camera, set, aspect, meta: m, headless }) {
  const { sd, op, piece, eye, clay } = kit;
  set.backdrop.visible = false;
  scene.background = new THREE.Color(SKY);
  scene.fog = new THREE.Fog(SKY, 14, 30);

  // Everything sits in `hill`, a group tilted so that -z (down the run) goes downhill. Inside it the snow is
  // flat: x across, y up, z = -s.
  const hill = new THREE.Group(); hill.rotation.x = -SLOPE; scene.add(hill);

  // ---- Snow: a long trough swept with kit.strip, one piece per chunk, its lumps following world z so the
  // chunks join with no seam. A bed for the three lanes, soft berms each side, then a plateau for the trees.
  const snowMat = clay(0xeef3f8, { scale: 2.2, detail: 0.9, prints: 0.35, shine: 0.2, wax: 0.35, tint: 0.3, vertexColors: true });
  const profile = [[-11, -0.4], [-11, 0.9], [-6, 0.95], [-4.4, 0.9], [-3.6, 0.6], [-3.05, 0.22], [-2.6, 0.04], [-1.5, 0], [0, -0.01], [1.5, 0], [2.6, 0.04], [3.05, 0.22], [3.6, 0.6], [4.4, 0.9], [6, 0.95], [11, 0.9], [11, -0.4]];
  const groove = [[-0.2, 0.004], [-0.12, -0.02], [0, -0.025], [0.12, -0.02], [0.2, 0.004]];
  const snowChunk = (j) => {
    const g = new THREE.Mesh(kit.strip(profile, CH, { start: -(j + 1) * CH, seed: 5, lumps: 0.04, size: 0.6, shade: 0.25, spacing: 0.12 }), snowMat);
    g.receiveShadow = true; return g;
  };

  // ---- Pieces, sculpted once and cloned.
  const GREEN = 0x4f8063, SNOW = 0xf6f7fa, ORANGE_FLAG = 0xe8834a;
  const tierCone = (i) => sd.cone(0, 0.35 + i * 0.42, 0, 0.62 - i * 0.15, 0.06, 0.62, 0.05);
  const tiers = op.blend(0.05, tierCone(0), tierCone(1), tierCone(2));
  const treeGreen = piece(tiers, [-0.72, 0.2, -0.72, 0.72, 1.85, 0.72], GREEN, { seed: 11, lumps: 0.8, dents: 2, detail: 26, floor: null });
  // Snow only on the tip and the shoulders of each tier, so the tree still reads green from above.
  const capRegion = op.union(sd.cone(0, 0.35 + 2 * 0.42 + 0.3, 0, 0.32, 0.06, 0.62, 0.05),
    ...[0, 1].map((i) => sd.torus(0, 0.35 + (i + 1) * 0.42 - 0.02, 0, 0.5 - i * 0.15, 0.07)));
  const treeSnow = piece(op.skin(tiers, capRegion, 0.05, 0.03), [-0.72, 0.4, -0.72, 0.72, 1.92, 0.72], SNOW, { seed: 12, lumps: 0.6, dents: 0, detail: 28, floor: null });
  const trunk = piece(sd.cylinder(0, 0.2, 0, 0.12, 0.25, 0.04), [-0.18, -0.08, -0.18, 0.18, 0.5, 0.18], 0x7a5238, { seed: 13, dents: 1, detail: 30 });
  const tree = new THREE.Group(); tree.add(treeGreen, treeSnow, trunk);

  const rockF = op.blend(0.12, sd.ellipsoid(0, 0.18, 0, 0.5, 0.36, 0.42), sd.ellipsoid(0.25, 0.32, -0.05, 0.3, 0.3, 0.3));
  const rocks = [0, 1].map((k) => {
    const g = new THREE.Group();
    g.add(piece(op.intersect(rockF, sd.box(0, 0.3, 0, 0.8, 0.32, 0.8, 0.02)), [-0.6, -0.04, -0.55, 0.65, 0.68, 0.55], k ? 0x8f96a0 : 0x9aa1aa, { seed: 20 + k, lumps: 1.3, dents: 3, detail: 44 }));
    g.add(piece(op.skin(rockF, sd.ellipsoid(0.05, 0.75, 0, 0.7, 0.42, 0.65), 0.05, 0.03), [-0.6, 0.2, -0.55, 0.65, 0.72, 0.55], SNOW, { seed: 22 + k, lumps: 0.6, dents: 0, detail: 48, floor: null }));
    return g;
  });

  // A log across all three lanes, rolled with a pale cut end each side and a cap of snow.
  const LOGW = 3.9;
  const logF = op.rotateZ(sd.cylinder(0, 0, 0, 0.24, LOGW / 2, 0.06), Math.PI / 2);
  const logBark = op.carve(0.02, logF, op.union(...[-1.3, -0.4, 0.5, 1.4].map((x, n) => sd.coil([[x, 0.25, -0.1], [x + 0.25, 0.26, 0.05 + n * 0.02], [x + 0.6, 0.25, 0.12]], 0.025))));
  const log = new THREE.Group();
  log.add(piece(op.move(logBark, 0, 0.22, 0), [-LOGW / 2 - 0.1, -0.05, -0.32, LOGW / 2 + 0.1, 0.5, 0.32], 0x8a5a3a, { seed: 30, lumps: 0.8, dents: 2, detail: 36 }));
  log.add(piece(op.move(op.skin(logF, op.union(sd.box(LOGW / 2, 0, 0, 0.07, 0.4, 0.4, 0.01), sd.box(-LOGW / 2, 0, 0, 0.07, 0.4, 0.4, 0.01)), 0.03, 0.01), 0, 0.22, 0), [-LOGW / 2 - 0.12, -0.05, -0.32, LOGW / 2 + 0.12, 0.5, 0.32], 0xd9b88a, { seed: 31, lumps: 0.3, dents: 0, detail: 60 }));
  log.add(piece(op.move(op.skin(logF, sd.box(0, 0.3, 0, LOGW / 2 - 0.25, 0.14, 0.4, 0.05), 0.04, 0.02), 0, 0.22, 0), [-LOGW / 2, 0.3, -0.32, LOGW / 2, 0.55, 0.32], SNOW, { seed: 32, lumps: 0.5, dents: 0, detail: 44, floor: null }));

  // Fish: a fat little body with a tail, glossy like a wet fish, standing on its belly in the snow.
  const fishF = op.blend(0.04, sd.ellipsoid(0, 0, 0, 0.1, 0.09, 0.2), sd.drop(0, 0, -0.2, 0.03, 0.09, 0.0),
    sd.ellipsoid(0, 0.01, -0.26, 0.025, 0.1, 0.06));
  const fishPiece = piece(fishF, [-0.13, -0.13, -0.34, 0.13, 0.14, 0.23], 0xe98f4e, { seed: 40, lumps: 0.4, dents: 0, detail: 60, floor: null, material: { shine: 0.75 } });
  const fish = new THREE.Group(); fish.add(fishPiece);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), kit.bead()); e.position.set(s * 0.075, 0.03, 0.12); fish.add(e); }
  fishPiece.rotation.z = Math.PI / 2; // lying on its side reads as a fish from above

  // Slalom flags along the berms: a wooden pole and an orange pennant, for rhythm and a sense of speed.
  const flag = new THREE.Group();
  flag.add(piece(sd.capsule([0, -0.05, 0], [0, 1.0, 0], 0.035, 0.03), [-0.08, -0.08, -0.08, 0.08, 1.08, 0.08], 0x8a5a3a, { seed: 55, lumps: 0.3, dents: 0, detail: 55 }));
  const pennant = op.intersect(sd.box(0.2, 0.86, 0, 0.2, 0.12, 0.025, 0.02), sd.capsule([0, 0.86, 0], [0.4, 0.86, 0], 0.13, 0.015));
  flag.add(piece(pennant, [-0.05, 0.68, -0.06, 0.46, 1.04, 0.06], ORANGE_FLAG, { seed: 56, lumps: 0.4, dents: 0, detail: 65, floor: null }));
  const bump = piece(sd.ellipsoid(0, 0, 0, 0.32, 0.08, 0.24), [-0.4, -0.04, -0.3, 0.4, 0.12, 0.3], 0xeef3f8, { seed: 57, lumps: 1, dents: 1, detail: 40, floor: null, material: { scale: 2.2, wax: 0.35, shine: 0.2 } });
  const snowballs = [0, 1, 2].map((k) => piece(sd.ellipsoid(0, 0.12, 0, 0.18 + k * 0.05, 0.14 + k * 0.03, 0.16 + k * 0.04), [-0.3, -0.04, -0.3, 0.3, 0.32, 0.3], SNOW, { seed: 50 + k, lumps: 1.2, dents: 2, detail: 50 }));

  // ---- The penguin, modelled lying on its belly facing +z, origin at its feet, for the slide. (The tilt
  // tips this group forward for the flop; a separate standing model, below, is used for ready and crash.)
  const torso = sd.ellipsoid(0, 0.3, 0.58, 0.36, 0.28, 0.56);
  const headF = sd.sphere(0, 0.5, 1.08, 0.26);
  const bodyF = op.blend(0.14, torso, headF, sd.drop(0, 0.28, 0.06, 0.1, 0.03, 0.0));
  const flipperF = op.union(sd.capsule([-0.3, 0.33, 0.7], [-0.7, 0.2, 0.42], 0.085, 0.05), sd.capsule([0.3, 0.33, 0.7], [0.7, 0.2, 0.42], 0.085, 0.05));
  const penguinF = op.blend(0.06, bodyF, flipperF);
  const SLATE = 0x2f3848, ORANGE = 0xf0963c;
  const peng = new THREE.Group(), tilt = new THREE.Group(), body = new THREE.Group();
  peng.add(tilt); tilt.add(body);
  body.add(piece(penguinF, [-0.82, 0.0, -0.12, 0.82, 0.8, 1.38], SLATE, { seed: 60, dents: 2, detail: 56, floor: null }));
  const front = op.union(sd.ellipsoid(0, 0.08, 0.62, 0.3, 0.2, 0.6), sd.ellipsoid(0, 0.36, 1.18, 0.2, 0.2, 0.2));
  body.add(piece(op.skin(bodyF, front, 0.04, 0.04), [-0.42, -0.02, 0.0, 0.42, 0.62, 1.4], 0xf5efe2, { seed: 61, lumps: 0.4, dents: 0, detail: 60, floor: null }));
  const cheeks = op.union(sd.ellipsoid(-0.2, 0.47, 1.22, 0.07, 0.05, 0.05), sd.ellipsoid(0.2, 0.47, 1.22, 0.07, 0.05, 0.05));
  body.add(piece(op.skin(headF, cheeks, 0.03, 0.02), [-0.3, 0.38, 1.0, 0.3, 0.56, 1.36], 0xf2a3a0, { seed: 62, lumps: 0.2, dents: 0, detail: 120, floor: null }));
  const beak = piece(sd.drop(0, 0, 0, 0.085, 0.02, 0.2), [-0.11, -0.06, -0.11, 0.11, 0.25, 0.11], ORANGE, { seed: 63, dents: 0, detail: 110, floor: null });
  beak.rotation.x = Math.PI / 2 - 0.15; beak.position.set(0, 0.47, 1.3); body.add(beak);
  const feet = piece(op.union(sd.ellipsoid(-0.14, 0.14, -0.04, 0.11, 0.08, 0.14), sd.ellipsoid(0.14, 0.14, -0.04, 0.11, 0.08, 0.14)), [-0.3, 0.02, -0.22, 0.3, 0.26, 0.14], ORANGE, { seed: 64, dents: 0, detail: 80, floor: null });
  body.add(feet);
  for (const s of [-1, 1]) { const e = eye(0.075); e.position.set(s * 0.15, 0.6, 1.24); e.rotation.y = s * 0.45; body.add(e); }
  // The same penguin standing up, sculpted as its own replacement model (as stop-motion animators swap a
  // sitting puppet for a standing one): upright, facing +z, beak forward, origin at its feet.
  const stand = new THREE.Group(), standBody = new THREE.Group(); stand.add(standBody);
  const sTorso = sd.ellipsoid(0, 0.52, 0, 0.36, 0.5, 0.31), sHead = sd.sphere(0, 1.04, 0.02, 0.26);
  const sBodyF = op.blend(0.14, sTorso, sHead);
  const sFlip = op.union(sd.capsule([-0.3, 0.72, 0], [-0.6, 0.36, 0.1], 0.085, 0.05), sd.capsule([0.3, 0.72, 0], [0.6, 0.36, 0.1], 0.085, 0.05));
  standBody.add(piece(op.blend(0.06, sBodyF, sFlip), [-0.72, 0, -0.4, 0.72, 1.36, 0.42], SLATE, { seed: 65, dents: 2, detail: 56 }));
  const sFront = op.union(sd.ellipsoid(0, 0.5, 0.26, 0.28, 0.45, 0.2), sd.ellipsoid(0, 1.0, 0.24, 0.19, 0.17, 0.14));
  standBody.add(piece(op.skin(sBodyF, sFront, 0.04, 0.04), [-0.4, 0.02, -0.05, 0.4, 1.25, 0.42], 0xf5efe2, { seed: 66, lumps: 0.4, dents: 0, detail: 60 }));
  const sCheeks = op.union(sd.ellipsoid(-0.17, 0.98, 0.2, 0.06, 0.045, 0.05), sd.ellipsoid(0.17, 0.98, 0.2, 0.06, 0.045, 0.05));
  standBody.add(piece(op.skin(sHead, sCheeks, 0.03, 0.02), [-0.28, 0.86, 0.05, 0.28, 1.1, 0.32], 0xf2a3a0, { seed: 67, lumps: 0.2, dents: 0, detail: 120, floor: null }));
  const sBeak = piece(sd.drop(0, 0, 0, 0.08, 0.02, 0.18), [-0.1, -0.06, -0.1, 0.1, 0.22, 0.1], ORANGE, { seed: 68, dents: 0, detail: 110, floor: null });
  sBeak.rotation.x = Math.PI / 2 - 0.1; sBeak.position.set(0, 1.03, 0.25); standBody.add(sBeak);
  standBody.add(piece(op.union(sd.ellipsoid(-0.14, 0.04, 0.12, 0.11, 0.06, 0.15), sd.ellipsoid(0.14, 0.04, 0.12, 0.11, 0.06, 0.15)), [-0.3, -0.02, -0.06, 0.3, 0.12, 0.3], ORANGE, { seed: 69, dents: 0, detail: 80 }));
  for (const s of [-1, 1]) { const e = eye(0.07); e.position.set(s * 0.11, 1.12, 0.22); e.rotation.y = s * 0.3; standBody.add(e); }
  peng.add(stand);
  tilt.position.z = -PIVOT; stand.position.z = -PIVOT;
  peng.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  hill.add(peng);

  // Snow spray kicked up behind the penguin: replacement puffs, re-posed each frame.
  const puff = piece(sd.ellipsoid(0, 0, 0, 0.07, 0.045, 0.06), [-0.13, -0.13, -0.13, 0.13, 0.13, 0.13], SNOW, { seed: 70, lumps: 1.4, dents: 0, detail: 90, floor: null });
  const puffs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(() => { const p = puff.clone(); p.castShadow = false; hill.add(p); return p; });

  // ---- The world, built as it comes into view and dropped behind.
  let game = new Game(m.seed ?? 1), t0 = 0;
  const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const chunks = new Map(), rows = new Map();
  const shade = (o) => { o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
  const makeChunk = (j) => {
    const g = new THREE.Group(); g.add(snowChunk(j));
    // Pines and snowballs on the plateau each side, thicker further out.
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) {
      const u = hash(j * 3 + (s > 0 ? 1 : 0), k), x = s * (4.9 + u * 5), z = -(j * CH + hash(j, k + s * 7 + 20) * CH);
      if (hash(j, k + s * 3 + 40) < 0.72) {
        const tr = tree.clone(); tr.position.set(x, 0.92, z); tr.rotation.y = u * 6; tr.scale.setScalar(1.2 + hash(j, k + 60) * 0.9); g.add(shade(tr));
      } else { const b = snowballs[k % 3].clone(); b.position.set(x, 0.92, z); b.scale.setScalar(1.5); g.add(b); }
    }
    // Flags on the berms, and soft bumps of snow on the run (harmless, they only show the ground moving).
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const fl = flag.clone(); fl.position.set(s * 2.95, 0.12, -(j * CH + k * CH / 2 + (s > 0 ? CH / 4 : 0))); fl.rotation.y = s > 0 ? Math.PI : 0; g.add(shade(fl)); }
    for (let k = 0; k < 5; k++) { const b = bump.clone(); b.position.set((hash(j, k + 120) - 0.5) * 4.6, 0, -(j * CH + hash(j, k + 125) * CH)); b.rotation.y = hash(j, k + 128) * 6; b.receiveShadow = true; g.add(b); }
    // A snowball or two on the berms, near the lanes.
    for (const s of [-1, 1]) if (hash(j, s + 90) < 0.5) { const b = snowballs[((j % 3) + 4) % 3].clone(); b.position.set(s * (3.05 + hash(j, s + 93) * 0.3), 0.18, -(j * CH + hash(j, s + 95) * CH)); g.add(b); }
    hill.add(g); chunks.set(j, g);
  };
  const makeRow = (k) => {
    const row = game.row(k), g = new THREE.Group(); g.position.z = -row.s;
    if (row.kind === 'log') { const l = log.clone(); l.rotation.y = (row.seed - 0.5) * 0.08; g.add(shade(l)); }
    else row.lanes.forEach((o, l) => {
      if (!o) return;
      const x = (l - 1) * LANE, ob = o === 'tree' ? tree.clone() : rocks[(k + l) % 2].clone();
      ob.position.set(x + (hash(k, l) - 0.5) * 0.15, 0, 0); ob.rotation.y = hash(k, l + 5) * 6;
      ob.scale.setScalar(o === 'tree' ? 1.05 + hash(k, l + 9) * 0.2 : 0.9 + hash(k, l + 9) * 0.2);
      g.add(shade(ob));
    });
    g.userData.fish = row.fish.map((f) => { const fi = fish.clone(); fi.position.set((f.lane - 1) * LANE, 0.1, -(f.s - row.s)); fi.userData.id = f.id; g.add(fi); return fi; });
    hill.add(g); rows.set(k, g);
  };
  const keep = (s) => {
    const j0 = Math.floor(s / CH) - 2, j1 = Math.floor((s + 40) / CH);
    for (let j = j0; j <= j1; j++) if (!chunks.has(j)) makeChunk(j);
    for (const [j, g] of chunks) if (j < j0 || j > j1) { hill.remove(g); chunks.delete(j); }
    const k0 = rowIndexAt(s - 12), k1 = rowIndexAt(s + 40);
    for (let k = Math.max(0, k0); k <= k1; k++) if (!rows.has(k)) makeRow(k);
    for (const [k, g] of rows) if (k < k0 || k > k1) { hill.remove(g); rows.delete(k); }
  };

  // ---- Camera: behind and above, a little ahead of the penguin so it sits in the lower third; on a tall
  // screen higher and narrower, so the lanes run up the screen.
  let camS = 0, camX = 0, aspectNow = aspect;
  const world = (x, y, s) => hill.localToWorld(new THREE.Vector3(x, y, -s)).toArray();
  const view = (a) => {
    hill.updateMatrixWorld();
    const tgt = world(camX * 0.5, 0.4, camS + 2.2), tallTgt = world(camX * 0.6, 0.3, camS + 2.8);
    const dist = kit.frame(camera, a, { target: tgt, dir: [0.12, 0.72, 1], width: 8.4, height: 4.6, fov: 34,
      tallTarget: tallTgt, tallDir: [0, 1.2, 1], tallWidth: 5.2, tallHeight: 7.5, tallFov: 50 });
    scene.fog.near = dist + 8; scene.fog.far = dist + 28;
    set.root.position.set(tgt[0], tgt[1], tgt[2]);
  };
  view(aspectNow);

  const demo = !!(m.demo || headless);
  let lastT = 0;
  const api = {
    get game() { return game; },
    get demo() { return demo; },
    hill,
    penguin: peng,
    // How far ahead the camera can see along the run, from the penguin (for kit.reach checks).
    reachAhead() {
      const p = world(game.x(), 0.3, game.s), q = world(game.x(), 0.3, game.s + 1);   // from the nose, down the run
      return kit.reach(camera, p, [q[0] - p[0], q[1] - p[1], q[2] - p[2]], { max: 80 });
    },
    restart(seed = Math.floor(Math.random() * 1e6)) {
      for (const g of rows.values()) hill.remove(g); rows.clear();
      game = new Game(seed); t0 = lastT; camS = 0; camX = 0;
    },
    press(cmd) { return game.input(cmd, lastT - t0); },
    resize(a) { aspectNow = a; view(a); },
    update(t) {
      lastT = t;
      const gt = t - t0;
      // CRASH=1 on a headless render lets the demo penguin slide straight on, to check the crash poses.
      const crashTest = headless && globalThis.process?.env?.CRASH;
      if (demo && game.state !== 'over') { const c = crashTest ? (game.state === 'ready' ? 'start' : null) : autopilot(game, gt); if (c && !(c === 'start' && gt < 0.5)) game.input(c, gt); }
      game.step(gt);
      if (demo && game.state === 'over' && gt - game.overAt > 2.2) { api.restart(game.seed + 1); return api.update(t); }

      const pose = game.pose(gt);
      let s = pose.s;
      if (game.state === 'over') { const r = game.row(rowIndexAt(s)); if (r && r.s <= s) s = Math.min(s, r.s - (r.kind === 'log' ? 0.45 : 0.95)); }
      keep(s);
      // Fish: spin slowly, hidden once eaten.
      for (const g of rows.values()) for (const fi of g.userData.fish) { fi.visible = !game.got.has(fi.userData.id); fi.rotation.y = gt * 2 + fi.userData.id; }

      // Penguin. Ready: standing, facing the camera, bobbing. Playing: turns, crouches, flops on its belly
      // (the standing model tips forward, then the lying one takes over), slides. Over: tumbles one and a half
      // turns, then pops up standing, facing the camera, dazed. peng sits at the middle of the lying body.
      const play = game.playTime(gt);
      let yaw = Math.PI, tiltX = 0, roll = pose.lean, up = false, lean = 0, sq = 1;
      if (game.state === 'ready') {
        yaw = 0.25; up = true; sq = 1 + 0.03 * Math.sin(gt * 4);
      } else if (game.state === 'playing' && play < 0.6) {
        const a = Math.min(play / 0.25, 1), b = Math.max(0, Math.min((play - 0.25) / 0.3, 1));
        yaw = 0.25 + (Math.PI - 0.25) * kit.ease.inOut(a);
        if (b < 0.4) { up = true; lean = 0.8 * (b / 0.4); sq = a < 1 ? 0.86 : 1; }  // crouch, then tip forward
        else tiltX = -(Math.PI / 2 - 0.8) * (1 - kit.ease.back((b - 0.4) / 0.6));
      } else if (game.state === 'playing') {
        sq = 1 + 0.03 * Math.sin(gt * 9) + (pose.air > 0 ? 0.12 * Math.sin(pose.air * Math.PI) : 0);
        tiltX = pose.air > 0 ? -0.35 * Math.sin(pose.air * Math.PI) : 0;   // nose up in the air
      } else {
        const c = pose.crash, k = Math.min(c / 0.6, 1), u = Math.max(0, Math.min((c - 0.7) / 0.3, 1));
        yaw = Math.PI + kit.ease.out(k) * Math.PI * 3; roll = Math.sin(k * Math.PI) * 0.6;
        if (c >= 0.7) { up = true; yaw = 0; roll = 0.12 * Math.sin(c * 3); sq = u < 1 ? 0.75 + 0.25 * kit.ease.back(u) : 1 + 0.03 * Math.sin(c * 5); }
      }
      peng.position.set(pose.x, pose.y, -(s - PIVOT));
      peng.rotation.set(0, yaw, up ? roll * 0.5 : roll);
      tilt.visible = !up; stand.visible = up;
      tilt.rotation.x = tiltX; stand.rotation.x = lean;
      kit.squash(body, sq); kit.squash(standBody, sq);

      // Spray: puffs thrown up and back behind the feet while sliding on the snow.
      const f = Math.round(t * 12), sliding = game.state === 'playing' && play > 0.6 && pose.air === 0;
      puffs.forEach((p, i) => {
        // Thrown out sideways from under the flippers, on an arc, smaller as they fly.
        const age = ((f + i) % 5) / 5, side = i % 2 ? 1 : -1, z0 = 0.55 + hash(i, 3) * 0.3;
        p.visible = sliding;
        if (sliding) { p.position.set(pose.x + side * (0.45 + age * 0.55 + hash(f, i) * 0.15), 0.04 + age * 0.4 - age * age * 0.4, -s - z0 + age * 0.9); p.scale.setScalar((0.7 + hash(i, f) * 0.7) * (1 - age * 0.5)); p.rotation.y = hash(f, i + 2) * 6; }
      });

      // Camera: the penguin's distance exactly (it moves on twos anyway), x eased a third of the way.
      camS = s - 1.0; camX += (pose.x - camX) * 0.34;
      view(aspectNow);
      // REACH=1 on a headless render prints how far ahead the player can see, in units and in seconds.
      if (headless && globalThis.process?.env?.REACH && game.state === 'playing') {
        const r = api.reachAhead();
        console.log(`reach t=${t.toFixed(2)} aspect=${aspectNow.toFixed(3)} ${r.toFixed(2)} units, speed ${pose.speed.toFixed(2)}: ${(r / pose.speed).toFixed(2)} s now, ${(r / V0).toFixed(2)} s at start speed, ${(r / VMAX).toFixed(2)} s at top speed`);
      }
    },
  };
  api.update(0);
  return api;
}
