// "A loaf of bread rising in a little clay oven on a bakery counter, door open and glowing, steam curling from the chimney: a 6 s loop for a bakery's landing page hero."
// The loaf rises in held steps, puffs up with an overshoot, then sighs back down as the oven breathes, so the
// loop closes. Everything else is alive only through the boil, the chimney steam and the glowing coil.

export const meta = {
  size: [1280, 720], fps: 12, seconds: 6, loop: true, light: 'studio',
  set: { backdrop: 0xf1dcc0, size: 11, back: 6.5, shadowSize: 3.1 },
  lens: { focus: 0.48, band: 0.24, blur: 2.5 },
  still: 4.5,
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, clay } = kit;
  const sm = THREE.MathUtils.smoothstep;
  const fit = (a) => kit.frame(camera, a, {
    target: [0, 1.1, 0.4], dir: [0.32, 0.42, 1], width: 5.4, height: 3.5, fov: 30,
    tallDir: [0.25, 0.55, 1], tallTarget: [0.1, 0.95, 0.7], tallWidth: 3.0, tallHeight: 3.7, tallFov: 38,
  });
  fit(aspect);

  // ---- The counter: planks painted into a plane (no sculpting).
  const tableGeo = new THREE.PlaneGeometry(16, 12, 160, 200).rotateX(-Math.PI / 2);
  const tc = new Float32Array(tableGeo.attributes.position.count * 3);
  for (let i = 0; i < tableGeo.attributes.position.count; i++) {
    const x = tableGeo.attributes.position.getX(i), z = tableGeo.attributes.position.getZ(i);
    const u = z / 0.85 + 0.4, n = Math.floor(u), f = u - n, edge = Math.min(f, 1 - f);
    const v = (0.88 + 0.12 * Math.sin(n * 12.9898)) * (0.92 + 0.08 * kit.noise3(x * 0.6, n * 5.1, z * 7, 3)) * (0.55 + 0.45 * Math.min(1, edge / 0.03));
    tc.set([v, v * 0.98, v * 0.95], i * 3);
  }
  tableGeo.setAttribute('color', new THREE.BufferAttribute(tc, 3));
  const table = new THREE.Mesh(tableGeo, clay(0xb98258, { scale: 2.2, prints: 0.4, shine: 0.25, vertexColors: true }));
  table.position.y = 0.003; table.receiveShadow = true; scene.add(table);

  // ---- The oven: one sculpt, painted. A fat rounded box on stubby legs, with a mouth carved in the front.
  const OVEN = 0xd9675a, INSIDE = 0x5a2e22;
  const shell = sd.box(0, 1.15, 0, 1.1, 0.78, 0.78, 0.24);
  const cavity = sd.box(0, 0.98, 0.4, 0.78, 0.46, 0.8, 0.14);
  const legs = [[-0.78, -0.5], [0.78, -0.5], [-0.78, 0.5], [0.78, 0.5]].map(([x, z]) => sd.capsule([x, 0.45, z], [x * 1.04, 0.06, z * 1.04], 0.13, 0.11));
  const ovenShape = op.blend(0.06, op.carve(0.05, shell, cavity), ...legs);
  const ovenPaint = (x, y, z, n) => {
    const inner = (1 - sm(cavity(x, y, z), 0.0, 0.05)) * (1 - sm(z, 0.55, 0.74));
    return new THREE.Color(OVEN).lerp(new THREE.Color(INSIDE), inner);
  };
  const oven = piece(op.intersect(ovenShape, sd.box(0, 1, 0, 1.5, 1.0, 1.2, 0.01)), [-1.4, 0, -0.95, 1.4, 2.0, 0.95], 0, { seed: 11, lumps: 1, dents: 3, detail: 44, paint: ovenPaint });
  scene.add(oven);

  // A cream band along the top for the dials, pressed on as a skin.
  const band = piece(op.skin(shell, sd.box(0, 1.73, 0.9, 1.3, 0.13, 0.3, 0.02), 0.035, 0.03), [-1.2, 1.5, 0.4, 1.2, 1.95, 0.86], 0xf3e4c6, { seed: 12, lumps: 0.5, dents: 1, detail: 60, floor: null });
  scene.add(band);
  // Dials: chunky knobs with a notch, plus a little round temperature window.
  const knobShape = op.carve(0.01, op.blend(0.03, sd.cylinder(0, 0, 0, 0.11, 0.05, 0.04), sd.box(0, 0, 0.06, 0.025, 0.09, 0.03, 0.02)), sd.sphere(0, 0.07, 0.09, 0.02));
  const knobProto = piece(op.rotateX(knobShape, Math.PI / 2), [-0.15, -0.15, -0.1, 0.15, 0.15, 0.14], 0x6b4a3a, { seed: 13, lumps: 0.3, dents: 0, detail: 110, floor: null });
  const knobs = [-0.75, -0.48, 0.48].map((x, i) => { const k = i ? knobProto.clone() : knobProto; k.position.set(x, 1.73, 0.83); k.rotation.z = i * 0.9 - 0.5; scene.add(k); return k; });
  const gauge = piece(sd.cylinder(0, 0, 0, 0.15, 0.03, 0.025), [-0.2, -0.06, -0.2, 0.2, 0.06, 0.2], 0xfbf4e6, { seed: 14, lumps: 0.3, dents: 0, detail: 110, floor: null, material: { shine: 0.7 } });
  gauge.rotation.x = Math.PI / 2; gauge.position.set(0.82, 1.73, 0.82); scene.add(gauge);
  const needle = piece(sd.capsule([0, 0, 0], [0, 0.11, 0], 0.018, 0.012), [-0.04, -0.04, -0.04, 0.04, 0.15, 0.04], 0xc7423a, { seed: 15, lumps: 0, dents: 0, detail: 220, floor: null });
  needle.position.set(0.82, 1.73, 0.86); scene.add(needle);

  // Chimney pipe on the back right, steam comes out of it.
  const chimney = piece(op.carve(0.02, op.blend(0.04, sd.cylinder(0, 0.2, 0, 0.12, 0.2, 0.04), sd.cylinder(0, 0.4, 0, 0.15, 0.04, 0.03)), sd.cylinder(0, 0.45, 0, 0.08, 0.1, 0.02)),
    [-0.2, -0.02, -0.2, 0.2, 0.5, 0.2], 0x6b4a3a, { seed: 16, lumps: 0.5, dents: 1, detail: 80, floor: null });
  chimney.position.set(0.62, 1.86, -0.35); scene.add(chimney);

  // The door: dropped open on its hinge, lying out towards the camera, with a coil handle on its far edge.
  const doorG = new THREE.Group();
  const doorSlab = sd.box(0, -0.06, 0.46, 0.84, 0.06, 0.46, 0.05);
  const doorPaint = (x, y, z, n) => new THREE.Color(OVEN).lerp(new THREE.Color(0xc4554a), 1 - sm(n.y, 0.2, 0.9)).lerp(new THREE.Color(0x8f4436), 0.6 * (1 - sm(Math.max(Math.abs(x) - 0.6, z - 0.75, 0.15 - z), -0.05, 0)) * sm(n.y, 0.5, 0.9));
  const door = piece(op.carve(0.03, doorSlab, sd.box(0, 0.02, 0.45, 0.62, 0.04, 0.3, 0.06)), [-0.92, -0.16, -0.06, 0.92, 0.04, 0.98], 0, { seed: 17, lumps: 0.8, dents: 2, detail: 56, floor: null, paint: doorPaint });
  const handle = piece(sd.coil([[-0.45, -0.02, 0.98], [-0.42, -0.02, 1.08], [0.42, -0.02, 1.08], [0.45, -0.02, 0.98]], 0.04), [-0.55, -0.1, 0.9, 0.55, 0.06, 1.16], 0x6b4a3a, { seed: 18, lumps: 0.3, dents: 0, detail: 110, floor: null });
  doorG.add(door, handle);
  doorG.position.set(0, 0.56, 0.74); doorG.rotation.x = 0.12; scene.add(doorG);

  // Inside: a glowing coil at the back, a baking tray, and the warm light the coil throws.
  const coilPts = []; for (let i = 0; i <= 60; i++) { const x = -0.6 + 1.2 * i / 60; coilPts.push([x, 1.05 + 0.18 * Math.sin(i / 60 * Math.PI * 6), -0.36]); }
  const coilGeo = kit.sculpt(sd.coil(coilPts, 0.025), [-0.66, 0.8, -0.42, 0.66, 1.3, -0.3], { detail: 120, ao: 0 });
  const cc = new Float32Array(coilGeo.attributes.position.count * 3).fill(1);
  for (let i = 0; i < coilGeo.attributes.position.count; i++) cc.set([1, 0.38, 0.1], i * 3);
  coilGeo.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  const coil = new THREE.Mesh(coilGeo, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  scene.add(coil);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.75, 32, 16), kit.glow(0xff8a3a, { strength: 0.18, edge: 3 }));
  halo.scale.set(1.1, 0.6, 0.6); halo.position.set(0, 1.0, -0.1); scene.add(halo);
  const heat = new THREE.PointLight(0xffa040, 0.32, 2.2, 2); heat.position.set(0, 1.3, -0.05); scene.add(heat);

  const tray = piece(op.carve(0.02, sd.box(0, 0.035, 0, 0.66, 0.035, 0.46, 0.03), sd.box(0, 0.08, 0, 0.6, 0.04, 0.4, 0.03)), [-0.72, -0.02, -0.52, 0.72, 0.1, 0.52], 0x8e8a86, { seed: 19, lumps: 0.3, dents: 1, detail: 70, floor: null, material: { shine: 0.6 } });
  tray.position.set(0, 0.53, 0.15); scene.add(tray);

  // ---- The loaf: a box melted into a dome, scored with three diagonal slashes, painted baked.
  const loafBody = op.blend(0.12, sd.box(0, 0.14, 0, 0.6, 0.13, 0.32, 0.12), sd.ellipsoid(0, 0.24, 0, 0.6, 0.22, 0.32));
  const cuts = op.union(...[-0.32, 0, 0.32].map((x) => sd.capsule([x - 0.08, 0.445, 0.19], [x + 0.08, 0.445, -0.19], 0.045)));
  const loafShape = op.intersect(op.carve(0.03, loafBody, cuts), sd.box(0, 0.3, 0, 0.8, 0.3, 0.5, 0.01));
  const loafMesh = piece(loafShape, [-0.72, 0, -0.44, 0.72, 0.52, 0.44], 0, { seed: 21, lumps: 1.4, dents: 3, detail: 90, floor: 0, material: { shine: 0.12, wax: 0.35 }, paint: kit.baked({ cut: cuts, flour: 0, crust: 0xd39a55, pale: 0xf0d2a0 }) });
  const loaf = new THREE.Group(); loaf.add(loafMesh); loaf.position.set(0, 0.6, 0.15); loaf.rotation.y = -0.12; scene.add(loaf);

  // ---- Around the oven: a rolling pin and two little buns in front, wheat in a jar and stacked bowls behind.
  const bunShape = op.carve(0.02, op.intersect(sd.ellipsoid(0, 0.08, 0, 0.2, 0.15, 0.2), sd.box(0, 0.12, 0, 0.3, 0.12, 0.3, 0.01)), sd.capsule([-0.1, 0.23, 0], [0.1, 0.23, 0], 0.025));
  const bun = piece(bunShape, [-0.26, 0, -0.26, 0.26, 0.26, 0.26], 0, { seed: 31, lumps: 1.3, dents: 2, detail: 80, paint: kit.baked({ cut: sd.capsule([-0.1, 0.23, 0], [0.1, 0.23, 0], 0.025), seed: 2, flour: 0.12 }) });
  bun.position.set(1.55, 0, 0.95); bun.rotation.y = 0.6; scene.add(bun);
  const bun2 = bun.clone(); bun2.position.set(1.95, 0, 0.55); bun2.rotation.y = -0.9; bun2.scale.setScalar(0.9); scene.add(bun2);

  // Foreground: two big buns close to the lens, soft shapes to look past (one per side).
  [[-1.05, 2.55, 1.9, 0.3], [1.0, 2.75, 2.1, 2.1]].forEach(([x, z, k, ry]) => { const b = bun.clone(); b.position.set(x, 0, z); b.scale.setScalar(k); b.rotation.y = ry; scene.add(b); });

  const pin = new THREE.Group();
  pin.add(piece(op.rotateZ(sd.cylinder(0, 0, 0, 0.13, 0.55, 0.08), Math.PI / 2), [-0.62, -0.16, -0.16, 0.62, 0.16, 0.16], 0xe0b27c, { seed: 32, lumps: 0.5, dents: 1, detail: 70, floor: -0.13 }));
  for (const s of [-1, 1]) pin.add(piece(sd.capsule([s * 0.55, 0, 0], [s * 0.85, 0, 0], 0.06, 0.07), [s > 0 ? 0.5 : -0.95, -0.1, -0.1, s > 0 ? 0.95 : -0.5, 0.1, 0.1], 0xc18d5a, { seed: 33 + s, lumps: 0.4, dents: 0, detail: 110, floor: null }));
  pin.position.set(-1.65, 0.13, 1.25); pin.rotation.y = 0.35; scene.add(pin);
  // A little drift of flour by the pin.
  const flour = piece(op.intersect(op.blend(0.08, sd.ellipsoid(0, 0, 0, 0.3, 0.05, 0.2), sd.ellipsoid(0.25, 0, 0.1, 0.16, 0.035, 0.13), sd.ellipsoid(-0.22, 0, -0.08, 0.13, 0.03, 0.1)), sd.box(0, 0.03, 0, 0.6, 0.03, 0.4, 0.01)), [-0.5, 0, -0.38, 0.5, 0.07, 0.38], 0xe9dfcf, { seed: 35, lumps: 1.5, dents: 2, detail: 60, material: { prints: 0.2, shine: 0.1 } });
  flour.position.set(-1.2, 0, 1.55); scene.add(flour);

  // Back left: a jar of wheat stalks. Back right: a stack of bowls. Paler, they sit in the lens blur.
  const jar = piece(op.carve(0.03, sd.cylinder(0, 0.35, 0, 0.26, 0.35, 0.08), sd.cylinder(0, 0.75, 0, 0.2, 0.1, 0.03)), [-0.32, -0.02, -0.32, 0.32, 0.75, 0.32], 0xa8c4cf, { seed: 41, lumps: 0.7, dents: 2, detail: 50 });
  jar.position.set(-2.0, 0, -1.0); scene.add(jar);
  const ear = op.union(...[0, 1, 2, 3, 4, 5].map((i) => sd.ellipsoid(Math.sin(i * 2.4) * 0.02, 0.05 + i * 0.055, Math.cos(i * 2.4) * 0.02, 0.035, 0.045, 0.035)));
  const earProto = piece(ear, [-0.08, -0.02, -0.08, 0.08, 0.4, 0.08], 0xe2bd6e, { seed: 42, lumps: 0.4, dents: 0, detail: 110, floor: null });
  const stalkMat = clay(0xcfa65a, { vertexColors: true });
  [[-0.2, 1.2, 0.05], [0.0, 1.35, -0.05], [0.18, 1.15, 0.1], [0.08, 1.05, -0.15], [-0.12, 1.0, -0.12]].forEach(([lean, h, lz], i) => {
    const top = [-2.0 + lean * 1.6, h + 0.25, -1.0 + lz * 1.6];
    const stalk = piece(sd.coil([[-2.0 + lean * 0.3, 0.5, -1.0 + lz * 0.3], [-2.0 + lean, h * 0.7, -1.0 + lz], top], 0.022), [-2.6, 0.45, -1.5, -1.4, h + 0.32, -0.5], stalkMat, { seed: 43 + i, lumps: 0.2, dents: 0, detail: 60, floor: null });
    scene.add(stalk);
    const e = i ? earProto.clone() : earProto; e.position.set(...top); e.rotation.set(lz * 2, i, -lean * 1.5); scene.add(e);
  });

  const bowl = piece(op.carve(0.03, op.intersect(sd.ellipsoid(0, 0.2, 0, 0.42, 0.24, 0.42), sd.box(0, 0.15, 0, 0.5, 0.15, 0.5, 0.01)), sd.ellipsoid(0, 0.32, 0, 0.36, 0.2, 0.36)), [-0.48, -0.02, -0.48, 0.48, 0.34, 0.48], 0xf0e6d4, { seed: 51, lumps: 0.7, dents: 2, detail: 50 });
  bowl.position.set(2.1, 0, -1.1); scene.add(bowl);
  const bowl2 = piece(op.carve(0.03, op.intersect(sd.ellipsoid(0, 0.2, 0, 0.36, 0.22, 0.36), sd.box(0, 0.15, 0, 0.45, 0.15, 0.45, 0.01)), sd.ellipsoid(0, 0.31, 0, 0.3, 0.18, 0.3)), [-0.42, -0.02, -0.42, 0.42, 0.32, 0.42], 0x9fbfa8, { seed: 52, lumps: 0.7, dents: 2, detail: 50, floor: null });
  bowl2.position.set(2.1, 0.2, -1.1); bowl2.rotation.z = 0.06; scene.add(bowl2);


  // ---- Far back: a shelf on the wall with yesterday's loaves, pale and soft in the lens blur.
  const shelfGeo = kit.strip(kit.roundedProfile(0.5, 0.1), 4.6, { start: -2.3, lumps: 0.02, size: 0.3, seed: 70 });
  const shelf = new THREE.Mesh(shelfGeo, clay(0xd9b48c, { vertexColors: true, wax: 0.3 }));
  shelf.rotation.y = Math.PI / 2; shelf.position.set(0.3, 1.75, -3.6); shelf.receiveShadow = true; scene.add(shelf);
  const roundLoaf = piece(op.carve(0.03, op.intersect(sd.ellipsoid(0, 0.12, 0, 0.36, 0.3, 0.36), sd.box(0, 0.2, 0, 0.45, 0.2, 0.45, 0.01)), op.union(sd.capsule([-0.25, 0.4, 0], [0.25, 0.4, 0], 0.03), sd.capsule([0, 0.4, -0.25], [0, 0.4, 0.25], 0.03))),
    [-0.42, 0, -0.42, 0.42, 0.42, 0.42], 0, { seed: 71, lumps: 1.2, dents: 2, detail: 36, paint: kit.baked({ crust: 0xd8a56a, deep: 0xb7834f, pale: 0xeed6b0, flour: 0.1, cut: op.union(sd.capsule([-0.25, 0.4, 0], [0.25, 0.4, 0], 0.03), sd.capsule([0, 0.4, -0.25], [0, 0.4, 0.25], 0.03)) }) });
  roundLoaf.position.set(-1.1, 1.85, -3.62); scene.add(roundLoaf);
  const baguette = piece(op.rotateZ(sd.capsule([0, -0.75, 0], [0, 0.75, 0], 0.13, 0.11), Math.PI / 2), [-0.92, -0.16, -0.16, 0.92, 0.16, 0.16], 0, { seed: 72, lumps: 1, dents: 2, detail: 36, floor: -0.12, paint: kit.baked({ crust: 0xd8a56a, deep: 0xb7834f, pale: 0xeed6b0, flour: 0.1 }) });
  baguette.position.set(0.9, 1.97, -3.55); baguette.rotation.set(0, 0.1, 0.03); scene.add(baguette);
  const roundLoaf2 = roundLoaf.clone(); roundLoaf2.position.set(-0.35, 1.85, -3.66); roundLoaf2.scale.setScalar(0.8); roundLoaf2.rotation.y = 0.7; scene.add(roundLoaf2);

  for (const m of [shelf, roundLoaf, roundLoaf2, baguette]) m.castShadow = false;

  // ---- Steam from the chimney: puffs sculpted once, re-posed every frame.
  const steamMat = clay(0xfbf8f2, { shine: 0.2, detail: 1.5, boil: 0.006, vertexColors: true });
  steamMat.transparent = true; steamMat.opacity = 0.85;
  const steam = new THREE.Group(); steam.position.set(0.62, 2.3, -0.35); scene.add(steam);
  const puffs = [];
  for (let k = 0; k < 6; k++) {
    const m = piece(sd.sphere(0, 0, 0, 0.11), [-0.16, -0.16, -0.16, 0.16, 0.16, 0.16], steamMat, { seed: 60 + k, lumps: 2.5, dents: 1, detail: 120, floor: null });
    m.castShadow = false; steam.add(m); puffs.push(m);
  }

  // ---- Motion. The rise: held steps up (anticipation dip before each), a puff with overshoot, a hold, a sigh back.
  const S = meta.seconds, lap = Math.PI * 2 / S;
  const rise = (t) => {
    if (t < 3.5) {                       // three steps, each 7/6 s: dip, push up, hold
      const step = Math.floor(t / (3.5 / 3)), p = (t % (3.5 / 3)) / (3.5 / 3);
      const from = step / 3, to = (step + 1) / 3;
      if (p < 0.15) return from - 0.03 * Math.sin(p / 0.15 * Math.PI);
      if (p < 0.55) return from + (to - from) * kit.ease.back((p - 0.15) / 0.4);
      return to;
    }
    if (t < 4.6) return 1;                // full and proud, holding
    const q = (t - 4.6) / (S - 4.6);       // the sigh: eases back down to the first pose
    return 1 - kit.ease.inOut(q);
  };
  const steamPose = (t) => puffs.forEach((m, k) => {
    const life = (t / (S / 2) + k / puffs.length) % 1;
    m.position.set(Math.sin(life * 5 + k + t * lap * 2) * 0.07 * life + life * 0.15, life * 0.9, 0);
    m.scale.setScalar((0.55 + 0.8 * Math.sin(Math.min(life * 1.4, 1) * Math.PI * 0.6)) * (life > 0.8 ? (1 - life) / 0.2 : 1));
    m.visible = life > 0.05;
  });

  return {
    resize: fit,
    update(t) {
      const r = rise(t);
      const h = 0.5 + 0.5 * r;                       // dough height share
      loaf.scale.set(0.86 + 0.14 * r, h, 0.86 + 0.14 * r);
      steamPose(t);
      needle.rotation.z = 0.9 - 1.4 * r;               // the gauge climbs as the loaf does
      const flick = 1 + 0.06 * Math.sin(t * lap * 6);
      heat.intensity = 0.32 * flick; halo.material.uniforms.uStrength.value = 0.18 * flick;
    },
  };
}
