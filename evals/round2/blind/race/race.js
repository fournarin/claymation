// "A clay snail racing a clay turtle neck and neck along a stepping-stone garden path, a 5 second loop."
// The racers run on the spot while the garden scrolls past them (a treadmill set): the path, its borders and the
// hedge behind are one tile 5.4 wide that slides exactly one tile in 5 s, so the loop closes. The lead swaps
// back and forth on a 5 s sine. Snail in the near lane, turtle in the far lane, camera raised so neither hides.
export const meta = {
  size: [1280, 720], fps: 12, seconds: 5, loop: true, light: 'morning',
  set: { backdrop: 0xd6e2c8, size: 8, back: 5, shadowSize: 3.2 },
  lens: { focus: 0.5, band: 0.2, blur: 3 },
};

export function build({ THREE, kit, scene, camera, aspect, headless }) {
  const { sd, op, piece, eye, clay, noise3 } = kit;
  const fit = (a) => kit.frame(camera, a, { target: [0, 0.3, 0.0], dir: [0, 0.95, 1], width: 3.5, height: 2.5, fov: 30,
    tallDir: [0, 0.9, 1], tallWidth: 2.6, tallHeight: 3.6, tallFov: 34 });
  fit(aspect);

  const TILE = 5.4, SECONDS = 5, SPEED = TILE / SECONDS;
  const rnd = (k) => { const v = Math.sin(k * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  // Noise that repeats every TILE along x, so the scrolling ground has no seam.
  const tnoise = (x, z, f, seed) => { const a = (x / TILE) * Math.PI * 2, r = (TILE / (Math.PI * 2)) * f; return noise3(Math.cos(a) * r, Math.sin(a) * r, z * f, seed); };

  // ---------------- The scrolling garden ----------------
  const world = new THREE.Group(); scene.add(world);

  // Ground: grass with a pale gravel path down the middle, as one vertex-coloured plane.
  const groundGeo = new THREE.PlaneGeometry(TILE * 5, 12, 270, 120).rotateX(-Math.PI / 2).translate(0, 0, -1.5);
  const gp = groundGeo.attributes.position, gc = new Float32Array(gp.count * 3);
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), z = gp.getZ(i);
    const edge = 1.12 + 0.08 * tnoise(x, z, 2.2, 3);
    const path = Math.min(1, Math.max(0, (edge - Math.abs(z)) * 12));
    const v = 0.9 + 0.1 * tnoise(x, z, 3.1, 4);
    const grass = [0.56, 0.72, 0.4], gravel = [0.86, 0.8, 0.68];
    const fade = Math.min(1, Math.max(0, (-z - 2) / 3)) * 0.25;  // far grass goes paler
    for (let c = 0; c < 3; c++) gc[i * 3 + c] = ((grass[c] * (1 - path) + gravel[c] * path) * v) * (1 - fade) + 0.9 * fade;
  }
  groundGeo.setAttribute('color', new THREE.BufferAttribute(gc, 3));
  const ground = new THREE.Mesh(groundGeo, clay(0xffffff, { scale: 3, detail: 1.3, prints: 0.3, shine: 0.12, wax: 0.3, vertexColors: true }));
  ground.position.y = 0.003; ground.receiveShadow = true; world.add(ground);

  // Stepping stones: three variants, laid six to a tile, flush with the gravel.
  const stoneShape = (rx, rz, s) => op.intersect(op.rotateY(sd.ellipsoid(0, 0, 0, rx, 0.06, rz), s), sd.box(0, 0.05, 0, 1, 0.05, 1, 0.005));
  const stoneCols = [0xb5aca0, 0xa79d92, 0xc2b9ab];
  const stones = [[0.36, 0.28, 0.3], [0.3, 0.33, 1.1], [0.4, 0.26, 2.0]].map(([rx, rz, s], k) =>
    piece(stoneShape(rx, rz, s), [-0.46, -0.02, -0.46, 0.46, 0.08, 0.46], stoneCols[k], { seed: 80 + k, lumps: 0.8, dents: 2, detail: 60, material: { wax: 0.2, shine: 0.15 } }));

  // Grass tuft (as snail-log), daisies and pink tulips for the borders.
  const tuft = piece(op.union(...[0, 1, 2, 3, 4].map((k) => sd.drop(k * 0.055 - 0.11, 0, Math.sin(k * 2.1) * 0.04, 0.045, 0.014, 0.13 + (k % 2) * 0.07))),
    [-0.17, -0.02, -0.09, 0.17, 0.27, 0.09], 0x7fb251, { seed: 30, lumps: 0.4, dents: 0, detail: 110 });
  const stem = (h, seed) => piece(sd.capsule([0, 0, 0], [0, h, 0], 0.022, 0.016), [-0.05, -0.03, -0.05, 0.05, h + 0.04, 0.05], 0x6e9e4a, { seed, dents: 0, lumps: 0.3, detail: 150 });
  let petals = sd.sphere(0, 0, 0, 0.001);
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; petals = op.union(petals, sd.ellipsoid(Math.cos(a) * 0.07, 0, Math.sin(a) * 0.07, 0.05 + 0.02 * Math.abs(Math.cos(a)), 0.016, 0.05 + 0.02 * Math.abs(Math.sin(a)))); }
  petals = op.union(...Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4 + 0.2; return op.rotateY(sd.ellipsoid(0.075, 0, 0, 0.055, 0.016, 0.03), a); }));
  const daisyPetals = piece(petals, [-0.15, -0.04, -0.15, 0.15, 0.04, 0.15], 0xf7f1e4, { seed: 31, lumps: 0.3, dents: 0, detail: 130, floor: null });
  const daisyEye = piece(sd.ellipsoid(0, 0.012, 0, 0.04, 0.025, 0.04), [-0.06, -0.02, -0.06, 0.06, 0.05, 0.06], 0xeebd45, { seed: 32, dents: 0, lumps: 0.3, detail: 200, floor: null });
  const daisy = (h, seed) => { const g = new THREE.Group(); g.add(stem(h, seed)); const head = new THREE.Group(); head.add(daisyPetals.clone(), daisyEye.clone()); head.position.y = h; head.rotation.x = 0.5; g.add(head); return g; };
  const tulipHead = piece(op.carve(0.02, sd.drop(0, 0.06, 0, 0.07, 0.04, 0.1), sd.ellipsoid(0, 0.19, 0, 0.035, 0.05, 0.035)), [-0.1, -0.03, -0.1, 0.1, 0.22, 0.1], 0xe38a8a, { seed: 33, dents: 0, lumps: 0.4, detail: 160, floor: null });
  const tulip = (h, seed) => { const g = new THREE.Group(); g.add(stem(h, seed)); const t = tulipHead.clone(); t.position.y = h - 0.03; g.add(t); return g; };
  const d1 = daisy(0.28, 34), d2 = daisy(0.2, 35), t1 = tulip(0.34, 36);
  const pebble = piece(sd.ellipsoid(0, 0.04, 0, 0.09, 0.06, 0.07), [-0.12, -0.02, -0.1, 0.12, 0.12, 0.1], 0xa89c8c, { seed: 37, dents: 0, detail: 120 });

  // One tile of decoration, then cloned along x.
  const tile = new THREE.Group();
  for (let k = 0; k < 6; k++) {
    const s = stones[k % 3].clone(); s.position.set(k * 0.9 + 0.2 * (rnd(k) - 0.5), -0.025, 0.1 * (rnd(k + 9) - 0.5)); s.rotation.y = rnd(k + 3) * 6; tile.add(s);
  }
  const put = (proto, x, z, s, k) => { const m = proto.clone(); m.position.set(x, 0, z); m.rotation.y = rnd(k + 20) * 6.28; m.scale.setScalar(s); tile.add(m); };
  for (let k = 0; k < 9; k++) {          // the near border
    const x = k * 0.6 + 0.2 * rnd(k + 40), z = 1.4 + 0.3 * rnd(k + 50);
    put(k % 3 === 1 ? d1 : k % 3 === 2 ? t1 : tuft, x, z, 1 + 0.3 * rnd(k + 60), k);
  }
  for (let k = 0; k < 8; k++) {          // the foreground, big and soft
    const x = k * 0.675 + 0.25 * rnd(k + 70), z = 2.05 + 0.3 * rnd(k + 80);
    put(k % 2 ? tuft : d2, x, z, 2.2 + 0.5 * rnd(k + 90), k + 100);
  }
  for (let k = 0; k < 12; k++) {         // the far border, thicker
    const x = k * 0.45 + 0.15 * rnd(k + 110), z = -1.4 - 0.6 * rnd(k + 120);
    put([tuft, d1, t1, d2][k % 4], x, z, 1.2 + 0.4 * rnd(k + 130), k + 140);
  }
  for (let k = 0; k < 7; k++) put(pebble, k * 0.77 + 0.3 * rnd(k + 150), (k % 2 ? 1.16 : -1.2) + 0.06 * rnd(k + 160), 0.8 + 0.5 * rnd(k + 170), k + 180);
  const grit = piece(sd.ellipsoid(0, 0.02, 0, 0.045, 0.03, 0.035), [-0.06, -0.02, -0.05, 0.06, 0.06, 0.05], 0xb8ac9a, { seed: 38, dents: 0, detail: 160 });
  for (let k = 0; k < 14; k++) put(grit, k * 0.386 + 0.2 * rnd(k + 190), [0.02, 0.98, -0.18, 0.85, 0.22, 1.02, -0.05][k % 7] + 0.08 * rnd(k + 200), 0.7 + 0.6 * rnd(k + 210), k + 220);
  for (let i = -1; i <= 2; i++) { const c = i === 0 ? tile : tile.clone(); c.position.x = i * TILE - TILE / 2; world.add(c); }

  // Behind: a low hedge of plain clay spheres and taller paler bushes, scrolling slower (it is farther away).
  const far = new THREE.Group(); scene.add(far);
  const hedgeMat = clay(0x86a866, { scale: 1.8, detail: 1.3, shine: 0.08, wax: 0.4 });
  const bushMat = clay(0xa9bf96, { scale: 1.5, detail: 1.2, shine: 0.06, wax: 0.3 });
  const ball = new THREE.SphereGeometry(1, 24, 16);
  const HEDGE = 1.35;
  for (let k = -8; k <= 8; k++) {
    const h = new THREE.Mesh(ball, hedgeMat); h.position.set(k * HEDGE * 0.5, 0.15, -3.0); h.scale.set(0.55, 0.5 + 0.08 * (k & 1), 0.45); h.receiveShadow = true; far.add(h);
    if (k % 2 === 0) { const b = new THREE.Mesh(ball, bushMat); b.position.set(k * HEDGE * 0.5 + 0.3, 0.4, -3.9); b.scale.set(0.8, 1.0, 0.6); far.add(b); }
  }

  // ---------------- The turtle ----------------
  const turtle = new THREE.Group();
  const SHELL = 0x6f8c4a, SKIN = 0xa9b56c, BELLY = 0xdcc189;
  const dome = op.intersect(sd.ellipsoid(0, 0.2, 0, 0.5, 0.36, 0.42), sd.box(0, 0.55, 0, 0.7, 0.36, 0.6, 0.01));
  // Scutes: grooves between a ring of plates and the top one, carved by the nearest-plate rule.
  const plates = [[0, 0.56, 0]].concat(Array.from({ length: 6 }, (_, k) => { const a = k * Math.PI / 3 + Math.PI / 6; return [Math.cos(a) * 0.36, 0.38, Math.sin(a) * 0.3]; }));
  const scuteGap = (x, y, z) => { let a = 9, b = 9; for (const p of plates) { const d = Math.hypot(x - p[0], (y - p[1]) * 0.6, z - p[2]); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; };
  const shellF = (x, y, z) => dome(x, y, z) + 0.018 * Math.max(0, 1 - scuteGap(x, y, z) / 0.035);
  const shellPaint = (x, y, z) => { const g = scuteGap(x, y, z); const m = Math.min(1, g / 0.05); const c = new THREE.Color(0x4f6a34).lerp(new THREE.Color(SHELL), m); return c.getHex(); };
  const shell = piece(shellF, [-0.56, 0.18, -0.48, 0.56, 0.6, 0.48], SHELL, { seed: 1, lumps: 0.8, dents: 3, detail: 70, floor: null, paint: shellPaint });
  const rimPts = Array.from({ length: 41 }, (_, k) => { const a = k / 40 * Math.PI * 2; return [Math.cos(a) * 0.5, 0.2, Math.sin(a) * 0.42]; });
  const belly = piece(op.blend(0.04, sd.coil(rimPts, 0.055), sd.ellipsoid(0, 0.17, 0, 0.47, 0.06, 0.38)), [-0.6, 0.08, -0.52, 0.6, 0.28, 0.52], BELLY, { seed: 2, lumps: 0.6, dents: 2, detail: 70, floor: null });
  const body = new THREE.Group(); body.add(shell, belly); turtle.add(body);
  // Head and neck in one piece, a smile carved in. Pivot at the neck root so it can bob.
  const headF = op.carve(0.012, op.blend(0.05, sd.capsule([-0.05, 0, 0], [0.18, 0.07, 0], 0.085, 0.08), sd.ellipsoid(0.26, 0.1, 0, 0.15, 0.12, 0.12)),
    sd.coil([[0.36, 0.06, -0.07], [0.4, 0.045, 0], [0.36, 0.06, 0.07]], 0.012));
  const headPiece = piece(headF, [-0.16, -0.1, -0.16, 0.44, 0.25, 0.16], SKIN, { seed: 3, lumps: 0.5, dents: 1, detail: 110, floor: null });
  const head = new THREE.Group(); head.add(headPiece); head.position.set(0.42, 0.22, 0); body.add(head);
  const tEyes = []; for (const s of [-1, 1]) { const e = eye(0.05); tEyes.push(e); e.position.set(0.3, 0.17, s * 0.085); e.rotation.y = Math.PI / 2 - s * 0.35; head.add(e); }
  const tail = piece(sd.drop(0, 0, 0, 0.05, 0.015, 0.12), [-0.07, -0.05, -0.07, 0.07, 0.15, 0.07], SKIN, { seed: 4, dents: 0, lumps: 0.3, detail: 150, floor: null });
  tail.rotation.z = Math.PI / 2 + 0.3; tail.position.set(-0.48, 0.17, 0); body.add(tail);
  // Legs: stumpy coils with a flat foot, pivot at the hip; diagonal pairs step together.
  const legF = op.blend(0.03, sd.capsule([0, 0, 0], [0.02, -0.15, 0], 0.07, 0.075), sd.ellipsoid(0.04, -0.17, 0, 0.1, 0.04, 0.085));
  const legPiece = piece(op.intersect(legF, sd.box(0, -0.05, 0, 0.3, 0.165, 0.3, 0.005)), [-0.12, -0.23, -0.12, 0.16, 0.1, 0.12], SKIN, { seed: 5, lumps: 0.5, dents: 1, detail: 120, floor: null });
  const legs = [[0.27, 0.27, 0], [-0.25, -0.27, 0], [0.27, -0.27, 1], [-0.25, 0.27, 1]].map(([x, z, ph], k) => {
    const p = new THREE.Group(); p.position.set(x, 0.2, z); const l = legPiece.clone(); l.rotation.y = rnd(k) * 0.3; p.add(l); turtle.add(p); return { p, ph };
  });
  const turtleLane = new THREE.Group(); turtleLane.add(turtle); turtleLane.position.set(0, 0, -0.74); turtleLane.rotation.y = -0.38; turtleLane.scale.setScalar(1.05); scene.add(turtleLane);

  // ---------------- The snail ----------------
  const snail = new THREE.Group();
  const SB = 0xe4cfa0;
  const footShape = op.blend(0.06, sd.capsule([-0.36, 0.05, 0], [0.24, 0.075, 0], 0.075, 0.1), sd.ellipsoid(0.31, 0.15, 0, 0.12, 0.12, 0.11));
  const mouth = sd.coil([[0.41, 0.12, -0.04], [0.43, 0.105, 0], [0.41, 0.12, 0.04]], 0.011);
  const snailBody = piece(op.intersect(op.carve(0.012, footShape, mouth), sd.box(0, 0.25, 0, 0.6, 0.25, 0.3, 0.01)), [-0.47, -0.02, -0.17, 0.47, 0.3, 0.17], SB, { seed: 40, lumps: 0.6, dents: 1, detail: 130, floor: 0 });
  const bodyPivot = new THREE.Group(); bodyPivot.add(snailBody); snail.add(bodyPivot);
  const snailShellF = op.scale(op.rotateX(sd.spiral(0, 0, 0, 0.03, 0.26, 0.062, 0), Math.PI / 2), 1, 1, 1.35);
  const snailShell = piece(snailShellF, [-0.36, -0.36, -0.15, 0.36, 0.36, 0.15], 0xcf7440, { seed: 41, lumps: 0.6, dents: 2, detail: 120, floor: null });
  snailShell.position.set(-0.1, 0.34, 0); snailShell.rotation.z = 0.15; snail.add(snailShell);
  const STALK = 0.3;
  const stalkPiece = piece(sd.capsule([0, 0, 0], [0, STALK, 0], 0.028, 0.022), [-0.05, -0.04, -0.05, 0.05, STALK + 0.04, 0.05], SB, { seed: 42, dents: 0, lumps: 0.3, detail: 180, floor: null });
  const shead = new THREE.Group(); shead.position.set(0.32, 0.2, 0); snail.add(shead);
  const sEyes = [];
  const stalks = [-1, 1].map((s) => {
    const pivot = new THREE.Group(); pivot.position.set(0.02, 0, s * 0.06); pivot.rotation.set(-s * 0.5, 0, -0.45);
    pivot.add(stalkPiece.clone());
    const e = eye(0.062); e.position.set(0, STALK + 0.03, 0); pivot.add(e); sEyes.push(e);
    shead.add(pivot); return pivot;
  });
  const snailLane = new THREE.Group(); snailLane.add(snail); snailLane.position.set(0, 0, 0.62); snailLane.rotation.y = -0.38; snailLane.scale.setScalar(1.25); scene.add(snailLane);

  // A glistening slime trail behind the snail: a thin, shiny smear pressed onto the path, tapering away.
  const trailPts = Array.from({ length: 9 }, (_, k) => [-0.2 - k * 0.17, 0, 0.025 * Math.sin(k * 1.3)]).reverse();
  const trailF = op.intersect(sd.coil(trailPts, 0.03, 0.075), sd.box(0, 0.004, 0, 2, 0.01, 0.2, 0.004));
  const trail = piece(trailF, [-1.75, -0.02, -0.12, -0.1, 0.03, 0.12], 0xcdc3ad, { seed: 43, lumps: 0.2, dents: 0, detail: 90, material: { shine: 1, wax: 0.2, detail: 0.3 } });
  trail.castShadow = false; snail.add(trail);
  // Dust kicked up behind the turtle: three puffs sculpted once, re-posed each frame in staggered phases.
  const puffGeo = kit.sculpt(kit.handmade(op.blend(0.03, sd.sphere(0, 0, 0, 0.05), sd.sphere(0.04, 0.01, 0.02, 0.035), sd.sphere(-0.035, -0.005, -0.015, 0.035)), { seed: 44, amount: 0.006 }), [-0.1, -0.08, -0.08, 0.1, 0.08, 0.08], { detail: 140, ao: 0 });
  const puffMat = clay(0xe8dcc4, { shine: 0.1, wax: 0.3 }); puffMat.transparent = true; puffMat.opacity = 0.6;
  const puffs = [0, 1, 2, 3].map((k) => { const m = new THREE.Mesh(puffGeo, puffMat); m.castShadow = false; turtle.add(m); return m; });
  // ---------------- Motion ----------------
  const STEP = 0.5;  // a turtle stride, 10 in the loop
  function update(t) {
    world.position.x = -((SPEED * t) % TILE);
    far.position.x = -((HEDGE * t / SECONDS) % HEDGE);
    const lead = Math.sin(t * Math.PI * 2 / SECONDS);           // >0: snail ahead
    // Turtle: diagonal pairs swing, body bobs on each footfall, head pumps forward.
    const ph = (t % STEP) / STEP;
    legs.forEach(({ p, ph: o }) => {
      const q = (ph + o * 0.5) % 1, swing = q < 0.5 ? -0.55 + 2.2 * q : 0.55 - 2.2 * (q - 0.5);   // forward in the air, back on the ground
      p.rotation.z = swing; p.position.y = 0.2 + (q < 0.5 ? 0.05 * Math.sin(q * 2 * Math.PI) : 0);
    });
    puffs.forEach((m, k) => {
      const q = ((t / 0.5 + k / 4) % 1), side = k % 2 ? 1 : -1;
      m.position.set(-0.3 - 0.45 * q, 0.03 + 0.07 * q, side * (0.27 + 0.08 * q));
      m.scale.setScalar((0.5 + 1.1 * q) * (q < 0.7 ? 1 : (1 - q) / 0.3));
    });
    const bob = Math.abs(Math.sin(ph * Math.PI * 2));
    body.position.y = 0.02 * bob; body.rotation.x = 0.04 * Math.sin(ph * Math.PI * 2);
    head.position.x = 0.42 + 0.04 * bob; head.rotation.z = 0.08 * Math.sin(ph * Math.PI * 2);
    turtleLane.position.x = -0.5 * lead;
    // Snail: a stretch-and-gather glide every 1 s, stalks lean back as it surges.
    const g = (t % 1) / 1, surge = g < 0.35 ? kit.ease.out(g / 0.35) : 1 - kit.ease.inOut((g - 0.35) / 0.65);
    bodyPivot.scale.set(1 + 0.12 * surge, 1 - 0.06 * surge, 1 - 0.03 * surge);
    shead.position.x = 0.32 + 0.06 * surge;
    snailShell.position.x = -0.1 - 0.02 * surge; snailShell.rotation.z = 0.15 - 0.05 * surge;
    stalks.forEach((pv) => { pv.rotation.z = -0.35 - 0.25 * surge; });
    snailLane.position.x = 0.5 * lead + 0.06 * surge;
    // Eyes on the road ahead, turned a little to us (a point ahead of each racer, towards the camera).
    scene.updateMatrixWorld(true);
    const look = (e, from) => { const p = new THREE.Vector3(); from.getWorldPosition(p); e.lookAt(p.x + 2.5, p.y - 0.1, p.z + 1.6); };
    tEyes.forEach((e) => look(e, head)); sEyes.forEach((e) => look(e, shead));
  }

  if (headless && process.env.OVERLAP) {
    snail.remove(trail); puffs.forEach((m) => turtle.remove(m));
    let worst = 0, at = 0;
    for (let f = 0; f < SECONDS * 12; f++) { update(f / 12); const o = kit.overlap(camera, snailLane, turtleLane); if (o > worst) { worst = o; at = f / 12; } }
    snail.add(trail); puffs.forEach((m) => turtle.add(m));
    console.log(`overlap worst ${worst.toFixed(3)} at t=${at.toFixed(2)}`);
  }
  return { update, resize: fit };
}
