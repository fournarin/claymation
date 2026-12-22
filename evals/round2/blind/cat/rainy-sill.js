// "A clay cat asleep on a windowsill while rain runs down the glass, as a 6 second loop."
// Inside looking out: a ginger tabby loafed on a wooden sill, a pot plant and a ball of yarn beside it, curtains
// at the sides, and rain beads sliding down the pane in stop-motion jerks over a pale, soft, rainy street.
export const meta = {
  size: [1280, 720], fps: 12, seconds: 6, loop: true, light: 'rainy',
  set: { backdrop: 0xb9c6cf, size: 6, back: 4.5, shadowSize: 3.2 },
  lens: { focus: 0.42, band: 0.2, blur: 2.5 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece } = kit;
  const fit = (a) => kit.frame(camera, a, { target: [0, 0.55, 0.2], dir: [0.18, 0.32, 1], width: 3.6, height: 2.1, fov: 30,
    tallTarget: [0, 0.6, 0.2], tallWidth: 2.2, tallHeight: 3.6 });
  fit(aspect);

  const WZ = -0.55;                     // the plane of the glass
  const OX = 1.45, OY0 = 0.0, OY1 = 2.5; // window opening: x in [-OX, OX], y in [OY0, OY1]

  // ---- The wall with the window opening (cheap: four rounded blocks under one clay material) ----
  const wallMat = kit.clay(0xdcc6a6, { vertexColors: true, wax: 0.3, scale: 2.5 });
  const wall = new THREE.Group();
  const block = (x0, x1, y0, y1, seed) => {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2, hy = (y1 - y0) / 2;
    const m = piece(sd.box(0, 0, 0, hx, hy, 0.18, 0.08), [-hx - 0.05, -hy - 0.05, -0.25, hx + 0.05, hy + 0.05, 0.25], 0xdcc6a6,
      { seed, detail: 10, lumps: 0.6, dents: 1, floor: null, material: { wax: 0.3, scale: 2.5 } });
    m.position.set(cx, cy, WZ); m.castShadow = false; wall.add(m);
  };
  block(-5, -OX, -1.2, 4.5, 1); block(OX, 5, -1.2, 4.5, 2); block(-OX - 0.1, OX + 0.1, OY1, 4.5, 3); block(-OX - 0.1, OX + 0.1, -1.2, OY0 - 0.12, 4);
  scene.add(wall);

  // ---- The sill: a long wooden ledge, a strip ----
  const sillGeo = kit.strip(kit.roundedProfile(3.3, 0.18, 0.06), 6.4, { start: -3.2, lumps: 0.02, size: 0.35, seed: 5, shade: 0.25 });
  const sill = new THREE.Mesh(sillGeo, kit.clay(0x9e7a5a, { vertexColors: true, scale: 5, tint: 0.7 }));
  sill.rotation.y = -Math.PI / 2; sill.position.set(0, -0.15, WZ - 0.08);
  sill.castShadow = sill.receiveShadow = true; scene.add(sill);

  // ---- The window frame: cream-painted wood, coils round the opening and a cross bar ----
  const frameMat = 0xefe4cf;
  const fr = piece(op.blend(0.03,
    sd.box(0, 0, 0, OX, 0.06, 0.07, 0.04), sd.box(0, OY1, 0, OX, 0.06, 0.07, 0.04),
    sd.box(-OX, OY1 / 2, 0, 0.06, OY1 / 2, 0.07, 0.04), sd.box(OX, OY1 / 2, 0, 0.06, OY1 / 2, 0.07, 0.04),
    sd.box(0, OY1 / 2, 0, 0.05, OY1 / 2, 0.06, 0.03), sd.box(0, 1.45, 0, OX, 0.045, 0.06, 0.03)),
    [-OX - 0.1, -0.1, -0.12, OX + 0.1, OY1 + 0.1, 0.12], frameMat, { seed: 6, detail: 28, lumps: 0.5, dents: 1, floor: null });
  fr.position.set(0, 0, WZ + 0.02); fr.castShadow = false; scene.add(fr);

  // ---- The glass: barely there, a faint cool sheen ----
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(OX * 2, OY1),
    new THREE.MeshPhysicalMaterial({ color: 0xdfeaf0, transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false }));
  glass.position.set(0, OY1 / 2, WZ); scene.add(glass);

  // ---- Outside: soft rooftops and a tree, paler the farther away (plain geometry, out of focus) ----
  const far = new THREE.Group();
  let hs = 50;
  const house = (x, z, w, h, d, c, roofC) => {
    const m = piece(sd.box(0, h / 2, 0, w / 2, h / 2, d / 2, 0.06), [-w / 2 - 0.05, -0.02, -d / 2 - 0.05, w / 2 + 0.05, h + 0.05, d / 2 + 0.05], c,
      { seed: hs++, detail: 14, lumps: 1.2, dents: 1, material: { wax: 0.3, scale: 2 } });
    m.position.set(x, 0, z);
    const roof = op.intersect(op.rotateZ(sd.box(0, 0, 0, w * 0.42, w * 0.42, d / 2 + 0.06, 0.05), Math.PI / 4), sd.box(0, 0.5, 0, w, 0.5, d, 0.01));
    const r = piece(roof, [-w * 0.65, -0.02, -d / 2 - 0.1, w * 0.65, w * 0.65, d / 2 + 0.1], roofC, { seed: hs++, detail: 14, lumps: 1, floor: null, material: { wax: 0.3, scale: 2 } });
    r.position.set(x, h - 0.03, z);
    far.add(m, r);
  };
  house(-2.2, -4.0, 0.9, 1.0, 0.8, 0xb0bec6, 0x97a6b0);
  house(-0.9, -4.4, 1.0, 1.4, 0.8, 0xb4c1c9, 0x9eacb5);
  house(0.6, -4.2, 0.8, 0.9, 0.8, 0xafbdc5, 0x95a4ae);
  house(1.9, -4.5, 1.0, 1.2, 0.8, 0xb6c3ca, 0xa0aeb7);
  const tree = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 16), kit.clay(0x9fb3a6, { wax: 0.3, scale: 2 }));
  tree.position.set(-1.55, 1.0, -3.4); tree.scale.set(1, 1.25, 1);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.6, 10), kit.clay(0x9a9690, { wax: 0.3 }));
  trunk.position.set(-1.55, 0.3, -3.4);
  far.add(tree, trunk);
  far.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
  scene.add(far);

  // ---- The cat: a ginger tabby loafed asleep, face turned three-quarters to us ----
  const cat = kit.critter({ pose: 'loaf', ears: 'cat', muzzle: 0.15, tail: 'thin', eyes: 'none', plump: 1.15, stripes: 0.55,
    colors: { coat: 0xd29a66, belly: 0xf3e6d0, nose: 0x8a5d58 }, seed: 11 });
  cat.group.scale.setScalar(1.7);
  cat.group.rotation.y = -1.05;
  cat.group.position.set(0.05, 0.03, 0.15);
  scene.add(cat.group);
  const head0 = cat.head.rotation.z;
  // Sleeping eyes: a curved dark lid line pressed onto each side of the face (in the head's own space, facing +x).
  for (const s of [-1, 1]) {
    const lid = piece(sd.coil([[0.115, 0.034, s * 0.04], [0.112, 0.029, s * 0.05], [0.106, 0.027, s * 0.061], [0.098, 0.029, s * 0.072], [0.089, 0.033, s * 0.081]], 0.007),
      [0.07, 0.0, s > 0 ? 0.015 : -0.105, 0.13, 0.07, s > 0 ? 0.105 : -0.015], 0x4a3026, { seed: 12 + s, detail: 500, lumps: 0.2, dents: 0, floor: null });
    cat.head.add(lid);
  }

  // ---- A pot plant on the left, a ball of yarn on the right ----
  const pot = piece(op.blend(0.03, sd.cylinder(0, 0.2, 0, 0.2, 0.2, 0.04), sd.torus(0, 0.39, 0, 0.21, 0.045)),
    [-0.3, 0, -0.3, 0.3, 0.48, 0.3], 0xc06b4a, { seed: 21, detail: 48 });
  const soil = piece(sd.cylinder(0, 0.38, 0, 0.18, 0.02, 0.015), [-0.22, 0.33, -0.22, 0.22, 0.43, 0.22], 0x5a4434, { seed: 22, floor: null });
  const plant = new THREE.Group(); plant.add(pot, soil);
  const leafF = op.carve(0.01, op.intersect(sd.ellipsoid(0, 0, 0, 0.09, 0.26, 0.035), sd.box(0, 0, 0, 0.2, 0.3, 0.2, 0.01)),
    sd.capsule([0, -0.2, 0.04], [0, 0.2, 0.04], 0.008));
  const leafGeo = kit.sculpt(kit.handmade(op.move(leafF, 0, 0.24, 0), { seed: 23, amount: 0.006 }), [-0.12, -0.05, -0.06, 0.12, 0.55, 0.06], { detail: 70, floor: null });
  const leafMat = kit.clay(0x7f9f68, { vertexColors: true, scale: 6 });
  for (let i = 0; i < 6; i++) {
    const L = new THREE.Mesh(leafGeo, leafMat); L.castShadow = L.receiveShadow = true;
    const a = i * 1.05 + 0.3; L.position.set(Math.cos(a) * 0.05, 0.37, Math.sin(a) * 0.05);
    L.rotation.set(Math.sin(a) * 0.55, -a + Math.PI / 2, Math.cos(a) * -0.55, 'YXZ');
    L.rotation.order = 'YXZ'; L.rotation.y = -a; L.rotation.x = 0.5 + 0.15 * (i % 2); L.rotation.z = 0;
    L.scale.setScalar(0.85 + 0.2 * ((i * 7) % 3) / 2);
    plant.add(L);
  }
  plant.position.set(-1.0, 0.03, -0.15); scene.add(plant);

  let yarnF = sd.sphere(0, 0.17, 0, 0.165);
  for (let k = 0; k < 7; k++) {
    let ring = op.rotateX(sd.torus(0, 0, 0, 0.168, 0.011), Math.PI / 2);
    ring = op.rotateZ(op.rotateY(ring, k * 0.9), 0.4 + k * 0.45);
    yarnF = op.carve(0.008, yarnF, op.move(ring, 0, 0.17, 0));
  }
  const yarn = piece(op.intersect(yarnF, sd.box(0, 0.25, 0, 0.3, 0.24, 0.3, 0.01)), [-0.22, 0, -0.22, 0.22, 0.38, 0.22], 0x7f9cbc, { seed: 31, detail: 90, lumps: 0.4, dents: 0 });
  yarn.position.set(1.05, 0.02, 0.35); scene.add(yarn);
  const strand = piece(sd.coil([[0.08, 0.12, 0.12], [0.16, 0.025, 0.2], [0.32, 0.022, 0.3], [0.5, 0.022, 0.26]], 0.02), [0, 0, 0, 0.6, 0.18, 0.4], 0x7f9cbc, { seed: 32, detail: 90, lumps: 0.3, dents: 0 });
  strand.position.set(1.05, 0.03, 0.35); scene.add(strand);

  // ---- A mug close to the lens, bottom left: foreground for the eye to look past ----
  const mugF = op.blend(0.02, op.carve(0.02, sd.cylinder(0, 0.22, 0, 0.17, 0.22, 0.04), sd.cylinder(0, 0.47, 0, 0.13, 0.1, 0.02)),
    sd.coil([[0.15, 0.33, 0], [0.27, 0.32, 0], [0.29, 0.2, 0], [0.24, 0.11, 0], [0.15, 0.1, 0]], 0.03));
  const mug = piece(mugF, [-0.22, 0, -0.22, 0.36, 0.48, 0.22], 0xe9dcc4, { seed: 61, detail: 60 });
  const tea = piece(sd.cylinder(0, 0.36, 0, 0.135, 0.01, 0.008), [-0.16, 0.32, -0.16, 0.16, 0.4, 0.16], 0x8a5a3a, { seed: 62, floor: null, material: { shine: 0.8 } });
  const mugG = new THREE.Group(); mugG.add(mug, tea); mugG.position.set(-1.3, 0.03, 1.0); mugG.rotation.y = -0.6; scene.add(mugG);

  // ---- Curtains at both sides, folded cloth ----
  const curtF = op.folds(sd.box(0, 1.5, 0, 0.35, 1.7, 0.06, 0.05), [1, 0, 0], 0.16, 0.05);
  const curtGeo = kit.sculpt(kit.handmade(curtF, { seed: 41, amount: 0.01 }), [-0.45, -0.25, -0.15, 0.45, 3.25, 0.15], { detail: 22, floor: null });
  const curtMat = kit.clay(0xddb3a6, { vertexColors: true, scale: 3 });
  for (const s of [-1, 1]) {
    const c = new THREE.Mesh(curtGeo, curtMat); c.castShadow = false; c.receiveShadow = true;
    c.position.set(s * (OX + 0.25), 0, WZ + 0.22); c.scale.x = s; scene.add(c);
  }

  // ---- Rain on the glass: beads that stall and dash down in stop-motion jerks, plus still droplets ----
  const dropMat = kit.bead(0xcfdde6, { gloss: 1 });
  dropMat.transparent = true; dropMat.opacity = 0.6;
  const dropGeos = [0, 1, 2].map((k) => {
    const g = kit.sculpt(op.scale(sd.drop(0, 0, 0, 0.045 + 0.01 * k, 0.014, 0.09 + 0.025 * k), 1, 1, 0.45), [-0.08, -0.07, -0.035, 0.08, 0.17, 0.035], { detail: 130, ao: 0 });
    return g;
  });
  const trailGeo = new THREE.CylinderGeometry(0.006, 0.012, 1, 8); trailGeo.translate(0, 0.5, 0);
  const trailMat = kit.bead(0xdce7ee, { gloss: 1 }); trailMat.transparent = true; trailMat.opacity = 0.25;
  const runners = [];
  const top = OY1 - 0.1, bottom = 0.1, range = top - bottom;
  for (let i = 0; i < 20; i++) {
    const g = new THREE.Group();
    const d = new THREE.Mesh(dropGeos[i % 3], dropMat);
    const tr = new THREE.Mesh(trailGeo, trailMat);
    g.add(d, tr);
    const x = -OX + 0.15 + ((i * 0.618) % 1) * (OX * 2 - 0.3);
    g.position.set(x, 0, WZ - 0.02);
    scene.add(g);
    runners.push({ g, d, tr, x, period: [6, 3, 2][i % 3], phase: (i * 0.377) % 1, wob: 0.03 * ((i % 4) - 1.5) });
  }
  const dotGeo = kit.sculpt(op.scale(sd.sphere(0, 0, 0, 0.02), 1, 1, 0.5), [-0.03, -0.03, -0.015, 0.03, 0.03, 0.015], { detail: 150, ao: 0 });
  for (let i = 0; i < 60; i++) {
    const m = new THREE.Mesh(dotGeo, dropMat);
    const u = (i * 0.618034) % 1, v = (i * 0.414214 + 0.13) % 1;
    m.position.set(-OX + 0.1 + u * (OX * 2 - 0.2), 0.1 + v * (OY1 - 0.2), WZ - 0.02);
    m.scale.setScalar(0.6 + ((i * 13) % 7) / 7);
    scene.add(m);
  }

  // Stall-and-dash: within each period the drop holds, then slips, holds, slips (stepped easing), so it runs down
  // the pane in jerks the way rain does, and lands exactly back at the top when the period wraps.
  const run = (p) => { const steps = 4, f = p * steps, k = Math.floor(f), r = f - k; return (k + kit.ease.inOut(Math.min(1, r / 0.45))) / steps; };

  return {
    resize: fit,
    update(t) {
      // Breathing: a slow rise and fall every 3 s (two breaths per loop), the head nodding with it.
      const b = Math.sin(t * 2 * Math.PI / 3);
      kit.squash(cat.body, 1 + 0.025 * b);
      cat.head.rotation.z = head0 - 0.035 * b;
      cat.head.position.y = 0.36 * 1.15 + 0.008 * b;
      for (const R of runners) {
        const p = ((t / R.period + R.phase) % 1 + 1) % 1, y = top - range * run(p);
        R.g.position.y = y;
        R.g.position.x = R.x + R.wob * Math.sin(p * 6.28 * 2);
        const fadeIn = Math.min(1, p / 0.08), fadeOut = Math.min(1, (1 - p) / 0.06);
        R.d.scale.setScalar(Math.max(0.01, Math.min(fadeIn, fadeOut)));
        const len = Math.min(0.5, top - y);
        R.tr.scale.set(1, Math.max(0.001, len), 1); R.tr.visible = len > 0.02;
      }
    },
  };
}
