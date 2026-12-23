// "A penguin sliding down an endless snowy hill, as a small game."
// The rules are in logic.js; this file only draws them. A penguin belly-slides down a tilted snow slope seen
// side-on and turned three-quarters to the camera. Jump rocks and logs, catch fish. The hill is laid in
// strips that join without seams, built ahead of the camera and dropped behind it.

import { Game, SEG, autopilot } from './logic.js';

export const meta = {
  size: [1280, 720], seconds: 12, fps: 12, loop: false, still: 0,
  // cool daylight so the snow stays white: [key colour, key, dir, sky, ground, fill, rim colour, rim, exposure]
  light: [0xfff6ec, 2.2, [-2.5, 4.5, 3.0], 0xe4eefa, 0xc8d4e2, 1.5, 0xe8f0ff, 0.9, 1.0],
  set: { backdrop: 0xd3e4ee, size: 7, sweep: false, shadowSize: 6 },
  lens: { focus: 0.45, band: 0.24, blur: 2.2, vignette: 0.25 },
};

const SKY = 0xd3e4ee, SLOPE = -0.16;

export function build({ THREE, kit, scene, camera, set, aspect, meta: m, headless }) {
  const { sd, op, piece, eye, clay, bead } = kit;
  set.backdrop.visible = false;
  scene.background = new THREE.Color(SKY);
  scene.fog = new THREE.Fog(SKY, 14, 26);
  const world = new THREE.Group(); world.rotation.z = SLOPE; scene.add(world);

  // ---- The hill: a snow slab swept along x in segments. A rolled lip at the front edge, flat back.
  const prof = [[-7, -2.5], [-6.5, -0.9], [-4.5, -0.45], [-3, -0.28], [-2.2, -0.2], [-2.1, -0.18]];
  for (let k = 3; k <= 10; k++) { const a = Math.PI - (k / 10) * Math.PI / 2; prof.push([-1.75 + Math.cos(a) * 0.35, -0.25 + Math.sin(a) * 0.3]); }
  prof.push([-1.2, 0.02], [0, 0], [2, 0.02], [4.5, 0.1], [4.5, -1.2]);
  const snowMat = clay(0xf4f7fb, { scale: 2, detail: 1.1, prints: 0.25, shine: 0.3, wax: 0.6, vertexColors: true });
  const hillSeg = (k) => {
    const g = kit.strip(prof, SEG, { start: k * SEG, seed: 3, lumps: 0.06, size: 0.55, spacing: 0.08, shade: 0.12 });
    const mesh = new THREE.Mesh(g, snowMat); mesh.rotation.y = Math.PI / 2; mesh.receiveShadow = true; return mesh;
  };

  // ---- Pieces sculpted once and cloned.
  const snowCap = (base, y0) => op.skin(base, (x, y, z) => y0 - y, 0.035, 0.03);
  const rockF = op.blend(0.08, sd.ellipsoid(0, 0.16, 0, 0.3, 0.22, 0.26), sd.ellipsoid(0.12, 0.1, 0.08, 0.2, 0.14, 0.18));
  const rock = new THREE.Group();
  rock.add(piece(op.intersect(rockF, sd.box(0, 0.3, 0, 0.5, 0.3, 0.5, 0.01)), [-0.34, -0.01, -0.3, 0.36, 0.4, 0.32], 0x6f6a68, { seed: 10, lumps: 1.3, dents: 3, detail: 70 }));
  rock.add(piece(snowCap(rockF, 0.26), [-0.3, 0.2, -0.28, 0.32, 0.42, 0.3], 0xf6f8fa, { seed: 11, lumps: 0.6, dents: 0, detail: 90, floor: null }));
  const bigrock = rock.clone(); bigrock.scale.set(1.35, 1.3, 1.3);
  const log = new THREE.Group();
  const logF = op.rotateX(sd.cylinder(0, 0, 0, 0.19, 0.6, 0.07), Math.PI / 2);
  log.add(piece(op.move(logF, 0, 0.17, 0), [-0.24, -0.01, -0.65, 0.24, 0.4, 0.65], 0x6e4a30, { seed: 12, lumps: 1, dents: 3, detail: 64 }));
  log.add(piece(snowCap(op.move(logF, 0, 0.17, 0), 0.27), [-0.22, 0.2, -0.64, 0.22, 0.42, 0.64], 0xf6f8fa, { seed: 13, lumps: 0.6, dents: 0, detail: 80, floor: null }));
  const KIND = { rock, bigrock, log };
  const fishProto = new THREE.Group();
  fishProto.add(piece(op.blend(0.03, sd.ellipsoid(0, 0, 0, 0.16, 0.08, 0.05), sd.cone(-0.16, 0, 0, 0.012, 0.07, 0.12)), [-0.32, -0.12, -0.08, 0.2, 0.12, 0.08], 0x5f95cf, { seed: 14, lumps: 0.3, dents: 0, detail: 130, floor: null, material: { shine: 0.8 } }));
  const fe = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), bead(0x15110e)); fe.position.set(0.1, 0.02, 0.045); fishProto.add(fe);
  const pine = (h, c, seed) => {
    const g = new THREE.Group();
    const layers = [0, 1, 2].map((i) => op.rotateZ(sd.cone(0, h * (0.2 + i * 0.25), 0, h * (0.32 - i * 0.07), 0.02, h * 0.38), 0.06 * (i - 1)));
    const crown = op.blend(0.06, ...layers);
    g.add(piece(crown, [-h * 0.38, h * 0.1, -h * 0.36, h * 0.38, h * 1.04, h * 0.36], c, { seed, lumps: 1.6, dents: 4, detail: 44, floor: null, material: { detail: 1.6, scale: 5 } }));
    g.add(piece(op.skin(crown, (x, y, z) => Math.max(0.35 - (y - h * 0.2) / h - 0.25 * Math.sin(x * 9 + z * 7), -1), 0.03, 0.03), [-h * 0.38, h * 0.1, -h * 0.36, h * 0.38, h * 1.04, h * 0.36], 0xf4f7fb, { seed: seed + 7, lumps: 0.8, dents: 0, detail: 50, floor: null }));
    g.add(piece(sd.capsule([0, 0, 0], [0, h * 0.3, 0], h * 0.05), [-h * 0.08, -0.01, -h * 0.08, h * 0.08, h * 0.36, h * 0.08], 0x7a5a42, { seed: seed + 1, detail: 60 }));
    return g;
  };
  fishProto.scale.setScalar(1.6);
  const pines = [pine(1.6, 0x5b7f6c, 20), pine(1.2, 0x678b77, 22), pine(2.0, 0x527564, 24)];
  const lump = piece(sd.ellipsoid(0, 0.08, 0, 0.35, 0.18, 0.28), [-0.38, -0.01, -0.3, 0.38, 0.28, 0.3], 0xf2f5f8, { seed: 30, lumps: 1, dents: 2, detail: 40 });

  // Far hills: plain half-spheres, pale blue, out of focus.
  for (const [x, z, r, c] of [[-4, -9, 4, 0xdbe7f0], [5, -11, 5, 0xd6e4ee], [14, -10, 4.5, 0xdde9f1], [-12, -12, 5, 0xd8e5ef], [24, -11, 5, 0xd6e4ee]]) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), clay(c, { detail: 0.3, prints: 0, wax: 0.3 }));
    hill.position.set(x, -3.2, z - 4); hill.userData.parallax = 0.7; hill.userData.x0 = x; scene.add(hill);
  }

  // ---- The penguin, lying on its belly, nose along +x. Origin under its belly.
  const peng = new THREE.Group(), body = new THREE.Group(); peng.add(body);
  const torso = sd.ellipsoid(0, 0.22, 0, 0.46, 0.22, 0.25);
  const head = sd.ellipsoid(0.42, 0.36, 0, 0.21, 0.2, 0.2);
  const bodyF = op.blend(0.12, torso, head);
  const DARK = 0x34404e, WHITE = 0xf5f1ea, ORANGE = 0xf0973e;
  body.add(piece(op.intersect(bodyF, sd.box(0, 0.4, 0, 0.8, 0.4, 0.4, 0.01)), [-0.5, 0, -0.29, 0.66, 0.58, 0.29], DARK, { seed: 40, lumps: 0.8, dents: 2, detail: 64 }));
  // white face and the belly showing along the side
  body.add(piece(op.skin(bodyF, op.union(sd.ellipsoid(0.55, 0.33, 0, 0.12, 0.14, 0.2), sd.ellipsoid(0.05, 0.05, 0, 0.5, 0.11, 0.3)), 0.025, 0.03), [-0.48, 0, -0.3, 0.66, 0.5, 0.3], WHITE, { seed: 41, lumps: 0.5, dents: 0, detail: 80, floor: null }));
  const beak = piece(sd.capsule([0, 0, 0], [0.15, -0.02, 0], 0.045, 0.012), [-0.06, -0.08, -0.06, 0.2, 0.06, 0.06], ORANGE, { seed: 42, dents: 0, detail: 160, floor: null });
  beak.position.set(0.6, 0.35, 0); body.add(beak);
  body.add(piece(op.union(sd.ellipsoid(-0.5, 0.05, 0.1, 0.1, 0.04, 0.07), sd.ellipsoid(-0.5, 0.05, -0.1, 0.1, 0.04, 0.07)), [-0.62, -0.01, -0.2, -0.38, 0.1, 0.2], ORANGE, { seed: 43, dents: 0, detail: 120 }));
  for (const s of [-1, 1]) { const e = eye(0.055, { pupilSize: 0.6 }); e.position.set(0.5, 0.45, s * 0.11); e.lookAt(e.position.x + 1, e.position.y, e.position.z + s * 0.6 + 0.4); body.add(e); }
  const flipper = (s) => { const f = piece(sd.capsule([0, 0, 0], [-0.3, 0, 0], 0.06, 0.035), [-0.36, -0.07, -0.07, 0.07, 0.07, 0.07], DARK, { seed: 44 + s, dents: 0, detail: 120, floor: null }); f.scale.z = 0.5; const g = new THREE.Group(); g.add(f); g.position.set(0.05, 0.25, s * 0.24); return g; };
  const flips = [flipper(1), flipper(-1)]; body.add(...flips);
  peng.rotation.order = 'YXZ';
  world.add(peng);

  // Snow sprayed up behind the penguin as it slides, and kicked up on a crash: replacement puffs.
  const sprayMat = clay(0xffffff, { shine: 0.2, detail: 1.2, boil: 0.006, vertexColors: true });
  const spray = [0, 1, 2, 3, 4, 5].map((k) => { const p = piece(sd.sphere(0, 0, 0, 0.07), [-0.1, -0.1, -0.1, 0.1, 0.1, 0.1], sprayMat, { seed: 50 + k, lumps: 2.5, detail: 140, floor: null }); p.castShadow = false; world.add(p); return p; });
  // Snowflakes, falling on twos.
  const flakeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  const flakes = Array.from({ length: 50 }, (_, i) => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), flakeMat); f.userData = { u: (kit.noise3(i, 1, 0, 9) + 1) / 2, z: -2.5 + (kit.noise3(i, 2, 0, 9) + 1) * 2, off: (kit.noise3(i, 3, 0, 9) + 1) / 2 }; scene.add(f); return f; });

  // ---- Segments: hill, obstacles, fish and trees for each stretch, made ahead and dropped behind.
  let game = new Game(m.seed ?? 1), t0 = 0;
  const segs = new Map();
  const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const makeSeg = (k) => {
    const s = game.seg(k), g = new THREE.Group(); g.userData.fish = [];
    g.add(hillSeg(k));
    for (const o of s.obstacles) { const p = KIND[o.kind].clone(); p.position.set(o.x, 0, 0); p.rotation.y = o.kind === 'log' ? 0.1 * Math.sin(o.spin) : o.spin; g.add(p); }
    for (const f of s.fish) { const p = fishProto.clone(); p.position.set(f.x, f.y, 0); p.rotation.y = -0.4; p.userData.f = f; g.add(p); g.userData.fish.push(p); }
    for (let j = 0; j < 4; j++) { const p = pines[Math.floor(hash(k, j) * 3)].clone(); p.position.set(k * SEG + hash(k, j + 5) * SEG, 0.05, -1.6 - hash(k, j + 9) * 2.6); p.rotation.y = hash(k, j + 2) * 6; p.scale.setScalar(0.8 + hash(k, j + 4) * 0.5); g.add(p); }
    if (hash(k, 20) < 0.5) { const p = pines[1].clone(); p.position.set(k * SEG + hash(k, 21) * SEG, -0.9, 2.4); p.scale.setScalar(1.2); g.add(p); }
    for (let j = 0; j < 3; j++) { const p = lump.clone(); p.position.set(k * SEG + hash(k, j + 30) * SEG, -0.05, 1.5 + hash(k, j + 33) * 0.3); p.scale.set(1.2 + hash(k, j + 36), 0.5, 1); g.add(p); }
    world.add(g); segs.set(k, g);
  };
  const keepSegs = (x) => {
    const a = Math.floor((x - 9) / SEG), b = Math.floor((x + 13) / SEG);
    for (let k = a; k <= b; k++) if (!segs.has(k)) makeSeg(k);
    for (const [k, g] of segs) if (k < a || k > b) { world.remove(g); segs.delete(k); }
  };

  // ---- Camera: follows the penguin down the hill, easing a third of the way each shot frame.
  let camX = 1.5, aspectNow = aspect;
  const tgt = new THREE.Vector3();
  const follow = (a) => {
    // Wide screens watch the run side-on. A phone has no width to see ahead in, so on tall screens the camera
    // swings round behind the penguin and the run goes up the screen, the way it comes towards a player.
    const tall = a < 1;
    tgt.set(camX, tall ? 0.3 : 0.8, tall ? 0 : -0.7); world.localToWorld(tgt);
    kit.frame(camera, a, { target: [tgt.x, tgt.y, tgt.z], dir: [-0.55, 0.42, 1], tallDir: [-1, 0.62, 0.42], width: 7.4, tallWidth: 3.4, height: 3.3, fov: 30, tallFov: 44 });
    set.root.position.set(tgt.x, tgt.y - 0.7, 0);
    for (const h of scene.children) if (h.userData.parallax) h.position.x = h.userData.x0 + tgt.x * h.userData.parallax;
  };
  follow(aspectNow);

  const demo = !!(m.demo || headless);
  let lastT = 0;
  const api = {
    get game() { return game; },
    get demo() { return demo; },
    restart(seed = Math.floor(Math.random() * 1e6)) { for (const g of segs.values()) world.remove(g); segs.clear(); game = new Game(seed); t0 = lastT; camX = 1.5; },
    press(cmd) { return game.input(cmd, lastT - t0); },
    resize(a) { aspectNow = a; follow(a); },
    update(t) {
      lastT = t;
      const gt = t - t0;
      if (demo && game.state !== 'over') { const c = autopilot(game, gt); if (c) game.input(c, gt); }
      game.step(gt);
      if (demo && game.state === 'over' && gt - game.overAt > 1.8) { api.restart(game.seed + 1); return api.update(t); }
      const pose = game.pose(gt);
      keepSegs(pose.x);

      // Penguin: slide, jump arc, squash on landing, flippers out in the air, tumble on a crash.
      peng.position.set(pose.x, pose.y, 0.15);
      peng.rotation.set(0, -0.45, pose.air ? -0.35 * (pose.air - 0.5) : 0.04 * Math.sin(gt * 9));
      kit.squash(body, pose.s);
      const fl = pose.air ? 0.9 * Math.sin(pose.air * Math.PI) : 0.15 + 0.1 * Math.sin(gt * 6);
      flips[0].rotation.set(-fl, 0, 0); flips[1].rotation.set(fl, 0, 0);
      if (pose.tumble > 0) { peng.rotation.z = -kit.ease.back(pose.tumble) * 2.6; peng.rotation.x = pose.tumble * 0.5; peng.position.y = 0.35 * Math.sin(pose.tumble * Math.PI); }

      // Fish bob, spin and vanish (with a hop up) when caught.
      for (const g of segs.values()) for (const p of g.userData.fish) {
        const f = p.userData.f, since = f.got ? gt - f.gotAt : -1;
        p.visible = !f.got || since < 0.25;
        p.position.y = f.y + 0.05 * Math.sin(gt * 4 + f.x) + (since > 0 ? since * 2 : 0);
        p.rotation.y = -0.4 + 0.3 * Math.sin(gt * 3 + f.x) + (since > 0 ? since * 20 : 0);
      }
      // Spray: puffs thrown back from the belly while sliding on the snow; a burst on a crash.
      spray.forEach((p, k) => {
        const life = ((gt * 3 + k / spray.length) % 1), crash = game.state === 'over' ? gt - game.overAt : -1;
        const on = game.state === 'playing' && pose.y === 0;
        p.visible = on || (crash >= 0 && crash < 0.6);
        if (crash >= 0) { const a = k / spray.length * Math.PI; p.position.set(pose.x + Math.cos(a) * crash * 1.4, 0.1 + 2.2 * crash - 3.5 * crash * crash, 0.15 + Math.sin(a) * crash); p.scale.setScalar(1.4 - crash); }
        else { p.position.set(pose.x - 0.5 - life * 0.9, 0.05 + 0.35 * life * (1 - life), 0.15 + (k % 3 - 1) * 0.14); p.scale.setScalar(1.2 * (1 - life)); }
      });
      flakes.forEach((f) => { const p = (t / 3 + f.userData.off) % 1; f.position.set(tgt.x - 5 + f.userData.u * 10 + Math.sin(p * 6 + f.userData.u * 9) * 0.2, tgt.y + 3 - p * 5, f.userData.z); });

      camX += (pose.x + (aspectNow >= 1 ? 3 : 2.6) - camX) * 0.34;
      follow(aspectNow);
    },
  };
  api.update(0);
  return api;
}
