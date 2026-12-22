// "A hot air balloon festival over rolling clay hills: six striped balloons bob at different heights, the nearest
// one fires its burner, birds and clouds drift by. Wide 16:9, 4 s loop."

export const meta = {
  size: [1280, 720], seconds: 4, fps: 12, loop: true, light: 'morning',
  set: { backdrop: 0xa8d2e4, size: 9, back: 4.6, shadowSize: 5 },
  lens: { focus: 0.52, band: 0.3, blur: 2.6, vignette: 0.22 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece } = kit;
  const sm = THREE.MathUtils.smoothstep;
  const fit = (a) => kit.frame(camera, a, { target: [0, 1.75, 0], dir: [0, 0.22, 1], tallDir: [0, 0.3, 1], width: a >= 1 ? 8.2 : 4.6, height: 4.4, fov: 30, tallFov: 40 });
  fit(aspect);

  // ---- Ground: a plane coloured in patches of grass, cheap and under everything.
  const gGeo = new THREE.PlaneGeometry(18, 10, 90, 50); gGeo.rotateX(-Math.PI / 2); gGeo.translate(0, 0.015, -0.2);
  { const p = gGeo.attributes.position, col = [], a = new THREE.Color(0x86bf63), b = new THREE.Color(0x6fa953), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const n = kit.noise3(p.getX(i) * 0.7, 0, p.getZ(i) * 0.7, 3); c.copy(a).lerp(b, sm(n, 0.4, 0.6)); col.push(c.r, c.g, c.b); }
    gGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
  const ground = new THREE.Mesh(gGeo, kit.clay(0xffffff, { vertexColors: true, scale: 2, wax: 0.4 })); ground.receiveShadow = true; scene.add(ground);

  // ---- Far hills: plain half spheres, pale and bluish with distance (out of focus, no sculpt needed).
  const farMat = (c) => kit.clay(c, { wax: 0.3, scale: 1.5, detail: 0.6 });
  [[-4.2, -4.1, 2.6, 1.5, 0xa9c9a6], [-0.8, -4.3, 3.2, 1.25, 0xb2cfae], [3.4, -4.0, 2.8, 1.65, 0xa6c6a3], [6.8, -4.2, 2.4, 1.2, 0xb2cfae], [-7.2, -4.2, 2.4, 1.3, 0xb2cfae]].forEach(([x, z, r, h, c]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), farMat(c));
    m.scale.set(r, h, r * 0.6); m.position.set(x, 0, z); m.receiveShadow = true; scene.add(m);
  });

  // ---- Middle hills: one sculpted range of melted mounds, painted into fields with darker hedges between them.
  const H = [[-3.6, -1.9, 1.9, 1.05, 1.1], [-1.2, -2.3, 1.8, 1.25, 1.0], [1.4, -2.0, 2.0, 0.95, 1.1], [3.8, -2.3, 1.9, 1.2, 1.0]];
  const hills = op.intersect(op.blend(0.5, ...H.map(([x, z, rx, ry, rz]) => sd.ellipsoid(x, 0, z, rx, ry, rz))), sd.box(0, 1, -2, 8, 1, 3, 0));
  const fields = [0x8cc56a, 0xa9cf6e, 0x7db35e, 0xd8c47a];
  const fieldPaint = (x, y, z) => {
    const u = x * 0.9 + z * 0.4, v = z * 1.3 - x * 0.35 + y * 0.6;
    const cu = Math.floor(u), cv = Math.floor(v), k = Math.abs((cu * 7 + cv * 13) % 4);
    const edge = Math.min(Math.abs(u - Math.round(u)), Math.abs(v - Math.round(v)));
    const c = new THREE.Color(fields[k]);
    return c.lerp(new THREE.Color(0x5d8f45), 1 - sm(edge, 0.03, 0.07));
  };
  scene.add(piece(hills, [-5.7, -0.05, -3.5, 5.9, 1.35, -0.75], 0xffffff, { seed: 2, lumps: 1.2, dents: 4, detail: 22, paint: fieldPaint, material: { scale: 2.5 } }));

  // ---- Trees: one round tree, cloned across the hills.
  const tree = new THREE.Group();
  tree.add(piece(sd.capsule([0, 0, 0], [0.02, 0.32, 0], 0.06, 0.045), [-0.1, -0.03, -0.1, 0.12, 0.4, 0.1], 0x8a5a3c, { seed: 9, dents: 0, detail: 90 }));
  tree.add(piece(op.blend(0.08, sd.sphere(0, 0.5, 0, 0.2), sd.sphere(-0.13, 0.4, 0.03, 0.15), sd.sphere(0.13, 0.42, -0.03, 0.15)), [-0.32, 0.22, -0.24, 0.32, 0.74, 0.24], 0x5a9a48, { seed: 10, dents: 2, detail: 70, floor: null }));
  const hillY = (x, z) => Math.max(0, ...H.map(([hx, hz, rx, ry, rz]) => ry * Math.sqrt(Math.max(0, 1 - ((x - hx) / rx) ** 2 - ((z - hz) / rz) ** 2))));
  [[-4.6, -1.3], [-2.4, -1.4], [-0.3, -1.7], [2.6, -1.2], [4.9, -1.6], [0.5, -1.15], [-3.1, -2.2], [3.3, -2.7]].forEach(([x, z], i) => {
    const t = tree.clone(); t.position.set(x, hillY(x, z) - 0.06, z); t.rotation.y = i * 1.3; t.scale.setScalar(0.8 + (i % 3) * 0.18); scene.add(t);
  });

  // ---- A festival tent in the meadow: a striped cone (two-colour slices of one shape).
  const tentShape = op.blend(0.05, sd.cone(0, 0, 0, 0.42, 0.02, 0.55, 0.04), sd.cylinder(0, 0.12, 0, 0.4, 0.12, 0.03));
  const tent = piece(tentShape, [-0.5, -0.03, -0.5, 0.5, 0.62, 0.5], 0xffffff, { seed: 60, lumps: 0.5, dents: 1, detail: 80,
    paint: (x, y, z) => new THREE.Color(0xd9574a).lerp(new THREE.Color(0xf4e6c8), sm(Math.sin(5 * Math.atan2(z, x)), -0.12, 0.12)) });
  [[1.35, 0.35, 0.95], [3.4, 0.1, 0.8]].forEach(([x, z, s], i) => { const m = tent.clone(); m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = i; scene.add(m); });

  // ---- The balloon: one envelope sculpted once in white, painted per copy; one basket with ropes, cloned.
  const envelope = op.blend(0.25, sd.sphere(0, 0, 0, 0.55), sd.drop(0, -0.78, 0, 0.12, 0.3, 0.6));
  const envGeo = kit.sculpt(kit.handmade(envelope, { seed: 30, size: 0.4, amount: 0.012, dents: 2, dentSize: 0.25 }), [-0.64, -0.88, -0.64, 0.64, 0.64, 0.64], { detail: 70, aoReach: 0.3 });
  const basket = new THREE.Group();
  basket.add(piece(op.carve(0.02, sd.box(0, -1.2, 0, 0.13, 0.1, 0.13, 0.035), sd.box(0, -1.08, 0, 0.1, 0.06, 0.1, 0.02)), [-0.18, -1.33, -0.18, 0.18, -1.06, 0.18], 0xb98552, { seed: 33, dents: 0, detail: 110, floor: null, material: { detail: 1.8, scale: 9 } }));
  basket.add(piece(sd.coil([[-0.14, -1.1, -0.14], [0.14, -1.1, -0.14], [0.14, -1.1, 0.14], [-0.14, -1.1, 0.14], [-0.14, -1.1, -0.14]], 0.022), [-0.19, -1.15, -0.19, 0.19, -1.05, 0.19], 0x8a5a3c, { seed: 34, lumps: 0, dents: 0, detail: 150, floor: null }));
  basket.add(piece(sd.torus(0, -0.79, 0, 0.13, 0.03), [-0.2, -0.85, -0.2, 0.2, -0.73, 0.2], 0x8a5a3c, { seed: 32, lumps: 0, dents: 0, detail: 160, floor: null }));
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) basket.add(piece(sd.capsule([x * 0.12, -1.1, z * 0.12], [x * 0.11, -0.8, z * 0.11], 0.01), [-0.16, -1.13, -0.16, 0.16, -0.77, 0.16], 0x6b4e3d, { seed: 35, lumps: 0, dents: 0, detail: 220, floor: null }));

  const C = { red: 0xd9574a, cream: 0xf4e6c8, yellow: 0xeec25a, teal: 0x5fa8a0 };
  const sky = new THREE.Color(0xa8d2e4);
  const gores = (a, b, n) => (x, y, z) => new THREE.Color(a).lerp(new THREE.Color(b), sm(Math.sin(n * Math.atan2(z, x)), -0.1, 0.1));
  const bands = (a, b) => (x, y, z) => new THREE.Color(a).lerp(new THREE.Color(b), sm(Math.abs(y + 0.05) - 0.16, -0.03, 0.03));
  const zig = (a, b) => (x, y, z) => new THREE.Color(a).lerp(new THREE.Color(b), sm(Math.abs(y - 0.08 * Math.sin(6 * Math.atan2(z, x)) + 0.05) - 0.13, -0.03, 0.03));
  const hat = (a, b) => (x, y, z) => new THREE.Color(a).lerp(new THREE.Color(b), sm(y - 0.25, -0.03, 0.03));
  // [x, y, z, scale, paint, haze (0 near, toward sky far), bob phase]
  const fleet = [
    [-0.55, 2.2, 1.4, 1.25, gores(C.red, C.cream, 4), 0, 0],
    [-3.2, 2.9, -0.6, 0.75, zig(C.teal, C.yellow), 0.1, 1.3],
    [2.6, 2.55, -0.2, 0.85, bands(C.teal, C.cream), 0.05, 2.4],
    [1.0, 3.55, -1.9, 0.55, gores(C.yellow, C.red, 3), 0.28, 3.6],
    [-1.9, 3.75, -2.6, 0.45, hat(C.teal, C.cream), 0.35, 4.4],
    [4.2, 3.5, -2.4, 0.5, zig(C.red, C.yellow), 0.35, 5.2],
  ];
  const balloons = fleet.map(([x, y, z, s, paint, haze, ph], i) => {
    const g = new THREE.Group();
    const geo = kit.paintGeometry(envGeo.clone(), (px, py, pz, n) => paint(px, py, pz, n).lerp(sky, haze));
    const env = new THREE.Mesh(geo, kit.clay(0xffffff, { vertexColors: true, scale: 3 })); env.castShadow = env.receiveShadow = true;
    env.rotation.y = i * 0.9; g.add(env, basket.clone());
    g.scale.setScalar(s); g.userData = { x, y, z, ph }; scene.add(g); return g;
  });


  // ---- A balloon lying half filled in the meadow, its basket tipped on its side at the mouth: the festival is getting ready.
  const slack = op.intersect(op.folds(op.blend(0.25, sd.ellipsoid(0.1, 0.3, 0, 0.8, 0.34, 0.55), sd.capsule([-0.5, 0.18, 0], [-1.15, 0.12, 0], 0.26, 0.1)), [1, 0, 0.4], 0.3, 0.012, 4), sd.box(0, 0.5, 0, 2, 0.5, 1, 0));
  const lying = new THREE.Group();
  lying.add(piece(slack, [-1.3, -0.03, -0.58, 0.95, 0.62, 0.58], 0xffffff, { seed: 90, lumps: 0.6, dents: 2, detail: 48,
    paint: (x, y, z) => new THREE.Color(C.yellow).lerp(new THREE.Color(C.teal), sm(Math.sin(5 * Math.atan2(z, y - 0.1) + 0.6 * x), -0.12, 0.12)) }));
  const tipped = basket.clone(); tipped.rotation.z = -Math.PI / 2; tipped.position.set(-0.25, 0.13, 0); lying.add(tipped);
  lying.position.set(-1.7, 0, 1.05); lying.rotation.y = -0.35; scene.add(lying);

  // ---- The pilot in the nearest basket: a round head, a cap and bead eyes looking up at the flame.
  const hero = balloons[0];
  const pilot = new THREE.Group();
  pilot.add(piece(sd.sphere(0, 0, 0, 0.075), [-0.09, -0.09, -0.09, 0.09, 0.09, 0.09], 0xf0c4a0, { seed: 70, lumps: 0.3, dents: 0, detail: 260, floor: null }));
  pilot.add(piece(op.intersect(sd.sphere(0, 0.01, 0, 0.08), sd.box(0, 0.06, 0, 0.1, 0.05, 0.1, 0)), [-0.1, 0, -0.1, 0.1, 0.1, 0.1], 0x5fa8a0, { seed: 71, lumps: 0, dents: 0, detail: 260, floor: null }));
  for (const s of [-1, 1]) { const e = kit.eye(0.022); e.position.set(s * 0.03, 0.005, 0.066); e.rotation.set(-0.3, s * 0.2, 0); pilot.add(e); }
  pilot.position.set(0.02, -1.0, 0.03); hero.add(pilot);

  // ---- The burner flame: an unlit drop coloured from pale yellow root to orange tip, a halo and a warm light.
  const fGeo = kit.sculpt(sd.drop(0, 0, 0, 0.06, 0.012, 0.22), [-0.08, -0.06, -0.08, 0.08, 0.26, 0.08], { detail: 160, ao: 0 });
  { const p = fGeo.attributes.position, col = [], a = new THREE.Color(0xfff2a8), b = new THREE.Color(0xff8a3a), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { c.copy(a).lerp(b, sm(p.getY(i), 0, 0.22)); col.push(c.r, c.g, c.b); }
    fGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
  const flame = new THREE.Mesh(fGeo, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  flame.position.set(0, -0.8, 0); hero.add(flame);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 12), kit.glow(0xffc070, { strength: 0.8, edge: 2.5 })); halo.position.set(0, -0.7, 0); hero.add(halo);
  const lamp = new THREE.PointLight(0xffa040, 0.6, 1.4, 2); lamp.position.set(0, -0.6, 0.1); hero.add(lamp);

  // ---- Clouds: white puffs hung at different depths behind the balloons.
  const cloudShape = op.intersect(op.blend(0.12, sd.sphere(0, 0, 0, 0.26), sd.sphere(-0.3, -0.06, 0.02, 0.2), sd.sphere(0.3, -0.05, -0.02, 0.21), sd.sphere(0.1, 0.1, 0.05, 0.2)), sd.box(0, 0.25, 0, 2, 0.51, 2, 0));
  const cloudA = piece(cloudShape, [-0.6, -0.2, -0.32, 0.6, 0.42, 0.32], 0xfbf7f2, { seed: 40, lumps: 0.6, dents: 1, detail: 60, floor: null, material: { shine: 0.2 } });
  const clouds = [[0.1, 2.75, -3.4, 1.3, 0], [3.2, 3.55, -3.6, 1.1, 2], [-4.7, 3.3, -3.2, 1.2, 4], [4.9, 2.1, -2.9, 1.2, 1], [-4.6, 1.75, -2.2, 1.0, 3]].map(([x, y, z, w, ph], i) => {
    const c = cloudA.clone(); c.castShadow = c.receiveShadow = false; c.position.set(x, y, z); c.scale.setScalar(w); c.rotation.y = i * 0.7; c.userData = { x, ph }; scene.add(c); return c;
  });

  // ---- Foreground: tufts of grass in the bottom corners, blurred by the lens.
  let tuft = sd.cone(0, 0, 0, 0.075, 0.02, 0.3, 0.02);
  for (let i = 1; i < 7; i++) { const a = i * 2.3, r = 0.06 + (i % 3) * 0.03; tuft = op.union(tuft, op.move(op.rotateZ(sd.cone(0, 0, 0, 0.07, 0.02, 0.22 + (i % 3) * 0.05, 0.02), 0.35 * Math.cos(a)), Math.cos(a) * r, 0, Math.sin(a) * r)); }
  const grass = piece(op.blend(0.03, tuft), [-0.32, -0.02, -0.32, 0.32, 0.38, 0.32], 0x6fa953, { seed: 80, lumps: 0.4, dents: 0, detail: 110 });
  [[-3.0, 2.3, 2.6], [-2.4, 2.6, 2.0], [0.4, 2.35, 1.3], [1.6, 2.1, 1.5], [2.7, 2.45, 2.4], [3.3, 2.1, 2.0]].forEach(([x, z, s], i) => { const m = grass.clone(); m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = i; scene.add(m); });

  // ---- Birds crossing behind the balloons, flapping on alternate frames.
  const birdMat = kit.clay(0x3d3a45, { detail: 0.4, shine: 0.3 });
  const wingGeo = new THREE.SphereGeometry(1, 16, 8); wingGeo.scale(0.1, 0.012, 0.04); wingGeo.translate(0.09, 0, 0);
  const birds = [0, 1, 2].map((i) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10).scale(0.035, 0.03, 0.06), birdMat));
    g.userData.w = [-1, 1].map((s) => { const m = new THREE.Mesh(wingGeo, birdMat); m.scale.x = s; g.add(m); return m; });
    g.scale.setScalar(1.3); scene.add(g); return g;
  });

  return {
    resize: fit,
    update(t, frame) {
      const a = (t / 4) * Math.PI * 2;
      balloons.forEach((g, i) => {
        const { x, y, z, ph } = g.userData;
        g.position.set(x + 0.06 * Math.sin(a + ph), y + 0.1 * Math.sin(a + ph * 1.7), z);
        g.rotation.set(0.03 * Math.sin(a + ph + 1), 0.15 * Math.sin(a + ph), 0.04 * Math.sin(2 * a + ph));
      });
      // The hero fires its burner twice a loop: a short roar (flame tall, halo bright), then it lifts a little.
      const p = (t % 2) / 2, on = p < 0.34;
      const f = on ? [0.6, 1.25, 1.05, 1.2][Math.min(3, frame % 12 >> 0) % 4] : 0;
      flame.visible = halo.visible = on; lamp.intensity = on ? 0.7 : 0;
      flame.scale.set(1, f || 1, 1); halo.scale.setScalar(0.8 + 0.3 * (f || 0));
      pilot.rotation.x = on ? -0.25 : 0; pilot.rotation.y = on ? 0 : 0.5;
      hero.position.y += 0.05 * Math.sin(p * Math.PI * 2 - 1);
      birds.forEach((g, i) => {
        const q = (t / 4 + i * 0.09) % 1;
        g.position.set(-5.5 + q * 11, 2.95 + i * 0.16 + 0.05 * Math.sin(q * 16), -1.2 - i * 0.3);
        g.rotation.set(0.35, 1.0, 0);
        for (const [k, w] of g.userData.w.entries()) w.rotation.z = (k ? -1 : 1) * ((frame + i) % 2 ? 0.55 : -0.25);
      });
      for (const c of clouds) c.position.x = c.userData.x + 0.1 * Math.sin(a + c.userData.ph);
    },
  };
}
