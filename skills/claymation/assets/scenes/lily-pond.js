// "A frog hopping between lily pads on a little clay pond, stop-motion, seamless loop."
// Shows: a character with squash and stretch along a hop path, a patch (belly) skinned onto a body, carved
// details (mouth, pad notches, leaf veins), replacement-style ripples, a backdrop scene dressed in layers.

export const meta = {
  size: [1280, 720], seconds: 4.5, fps: 12, light: 'morning',
  set: { backdrop: 0xf0dcc0, size: 6, back: 3.2 },
  lens: { focus: 0.45, band: 0.2, blur: 2.5 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, eye, clay } = kit;
  // Frame the pond for any screen shape: the whole pond when wide, the frog's pads when tall.
  const fit = (a) => kit.frame(camera, a, { target: [0, 0.35, -0.35], dir: [0, 3.15, 7.75], tallDir: [0, 7, 4.6], width: a >= 1 ? 7.4 : 4.8, height: 4.1, fov: 28, tallFov: 38 });
  fit(aspect);

  // --- The pond: a slab of blue clay with stroked swirls, sunk into a rim of mud and pebbles.
  const pond = sd.cylinder(0, 0.05, 0, 2.6, 0.06, 0.05);
  const water = piece(op.move(pond, 0, 0, 0), [-2.8, -0.05, -2.8, 2.8, 0.2, 2.8], 0x5fb3c9, { seed: 31, lumps: 0.6, dents: 4, detail: 22, material: { scale: 2.5, detail: 1.6, prints: 0.3, shine: 0.75 } });
  water.scale.set(1.25, 1, 0.78); scene.add(water);
  // The rim is one rolled snake of brown clay laid round the water, the way you'd make it by hand.
  const rimPts = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2; rimPts.push([Math.cos(a) * 2.62, 0.08 + 0.015 * Math.sin(a * 5), Math.sin(a) * 2.62]); }
  const rim = piece(sd.coil(rimPts, 0.17, 0.17), [-2.9, -0.12, -2.9, 2.9, 0.3, 2.9], 0x8a6a4f, { seed: 32, lumps: 1.5, dents: 10, detail: 34 });
  rim.scale.set(1.25, 1, 0.78); scene.add(rim);
  // Swirl strokes pressed into the water's top: thin pale coils lying flat.
  const swirlMat = clay(0x8fd0dc, { shine: 0.8, detail: 0.6, vertexColors: true });
  for (let n = 0; n < 7; n++) {
    const cx = Math.cos(n * 2.4) * (0.6 + (n % 3) * 0.55) * 1.25, cz = Math.sin(n * 2.4) * (0.5 + (n % 3) * 0.45) * 0.78, pts = [];
    const r0 = 0.12 + (n % 3) * 0.04;
    for (let i = 0; i <= 10; i++) { const a = i * 0.42 + n; pts.push([Math.cos(a) * r0 * (1 + i * 0.09), 0, Math.sin(a) * r0 * (1 + i * 0.09)]); }
    const s = piece(sd.coil(pts, 0.022, 0.012), [-0.4, -0.05, -0.4, 0.4, 0.05, 0.4], swirlMat, { seed: 40 + n, lumps: 0.3, dents: 0, detail: 70, floor: null });
    s.position.set(cx, 0.105, cz); scene.add(s);
  }

  // --- Lily pads: flattened discs with a notch and carved veins.
  const padShape = (r) => {
    let f = sd.cylinder(0, 0, 0, r, 0.035, 0.03);
    f = op.carve(0.03, f, op.rotateY(sd.box(r * 0.7, 0, 0, r * 0.7, 0.2, 0.06, 0.02), 0));
    for (let i = 0; i < 6; i++) { const a = 0.6 + i * 0.95; f = op.carve(0.02, f, sd.capsule([0, 0.04, 0], [Math.cos(a) * r * 0.8, 0.04, Math.sin(a) * r * 0.8], 0.012)); }
    return f;
  };
  const PADS = [[-1.6, 0.3, 0.52, 0.4], [-0.1, -0.75, 0.6, 2.1], [1.55, 0.2, 0.52, 4.0], [0.05, 0.95, 0.5, 1.0], [-2.25, -0.75, 0.36, 5.1], [2.35, -0.85, 0.34, 3.0]];
  const pads = PADS.map(([x, z, r, rot], i) => {
    const p = piece(padShape(r), [-r - 0.1, -0.08, -r - 0.1, r + 0.1, 0.08, r + 0.1], i % 2 ? 0x6cae4f : 0x7dbd5a, { seed: 50 + i, lumps: 0.8, dents: 3, detail: 60, floor: null });
    p.position.set(x, 0.14, z); p.rotation.y = rot; scene.add(p); return p;
  });

  // A lotus flower on the back pad: rings of pointed petals round a yellow heart.
  const lotus = new THREE.Group();
  const petal = (len) => op.blend(0.04, sd.ellipsoid(0, len * 0.5, 0, len * 0.26, len * 0.5, len * 0.12), sd.cone(0, len * 0.7, 0, len * 0.12, 0.01, len * 0.38));
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 7; i++) {
    const len = ring ? 0.26 : 0.34, p = piece(petal(len), [-0.15, -0.02, -0.08, 0.15, len + 0.05, 0.08], ring ? 0xf7c6d4 : 0xee9ab4, { seed: 70 + ring * 10 + i, lumps: 0.4, dents: 0, detail: 90, floor: null });
    const a = i / 7 * Math.PI * 2 + ring * 0.45;
    p.position.set(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05); p.rotation.set(0, -a + Math.PI / 2, 0); p.rotateX(ring ? 0.35 : 0.75);
    lotus.add(p);
  }
  lotus.add(piece(sd.sphere(0, 0.1, 0, 0.08), [-0.12, -0.02, -0.12, 0.12, 0.22, 0.12], 0xf2c84b, { seed: 90, dents: 0, detail: 90, floor: null }));
  lotus.position.set(-0.1, 0.16, -0.75); scene.add(lotus);

  // --- Reeds and cattails behind the pond: tall coils, slightly bent, brown seed heads.
  for (let i = 0; i < 9; i++) {
    const x = -2.6 + i * 0.62 + Math.sin(i * 7) * 0.15, z = -2.05 - (i % 3) * 0.18, h = 1.4 + ((i * 37) % 5) * 0.16, lean = Math.sin(i * 3.3) * 0.18;
    const stem = piece(sd.coil([[0, 0, 0], [lean * 0.3, h * 0.5, 0], [lean, h, 0.02]], 0.035, 0.022), [-0.3, -0.05, -0.2, 0.3, h + 0.1, 0.2], 0x5f9a45, { seed: 100 + i, lumps: 0.5, dents: 0, detail: 60 });
    stem.position.set(x, 0, z); scene.add(stem);
    if (i % 2 === 0) {
      const head = piece(sd.capsule([0, 0, 0], [0, 0.32, 0], 0.07, 0.065), [-0.1, -0.1, -0.1, 0.1, 0.42, 0.1], 0x7a4b2e, { seed: 120 + i, dents: 1, detail: 80, floor: null });
      head.position.set(x + lean * 0.95, h - 0.42, z); head.rotation.z = -lean * 0.5; scene.add(head);
    }
    const leaf = piece(op.intersect(sd.ellipsoid(0, h * 0.35, 0, 0.09, h * 0.38, 0.03), sd.box(0, h * 0.35, 0, 0.2, h * 0.4, 0.2, 0.01)), [-0.15, -0.05, -0.08, 0.15, h * 0.75, 0.08], 0x75b257, { seed: 140 + i, lumps: 0.4, dents: 0, detail: 60 });
    leaf.position.set(x + 0.09, 0, z + 0.05); leaf.rotation.set(0.05, i, -0.25 - lean * 0.4); scene.add(leaf);
  }

  // --- The frog. Origin at its feet; faces +z.
  const frog = new THREE.Group();
  const torso = op.blend(0.12, sd.ellipsoid(0, 0.3, 0, 0.36, 0.27, 0.33), sd.ellipsoid(0, 0.44, 0.12, 0.3, 0.2, 0.25));
  const bodyF = op.blend(0.08, torso,
    sd.ellipsoid(-0.17, 0.6, 0.16, 0.12, 0.11, 0.11), sd.ellipsoid(0.17, 0.6, 0.16, 0.12, 0.11, 0.11),   // eye bumps
    sd.capsule([-0.28, 0.14, -0.08], [-0.44, 0.06, 0.12], 0.11, 0.08), sd.capsule([0.28, 0.14, -0.08], [0.44, 0.06, 0.12], 0.11, 0.08), // thighs
    sd.capsule([-0.2, 0.25, 0.22], [-0.24, 0.04, 0.32], 0.06, 0.045), sd.capsule([0.2, 0.25, 0.22], [0.24, 0.04, 0.32], 0.06, 0.045));   // arms
  const mouth = sd.coil([[-0.2, 0.42, 0.3], [-0.1, 0.385, 0.37], [0, 0.378, 0.385], [0.1, 0.385, 0.37], [0.2, 0.42, 0.3]], 0.016);
  const frogBody = piece(op.carve(0.02, bodyF, mouth), [-0.62, -0.05, -0.5, 0.62, 0.8, 0.6], 0x6fbf4a, { seed: 160, dents: 2, detail: 64 });
  const belly = piece(op.skin(torso, sd.ellipsoid(0, 0.17, 0.3, 0.24, 0.17, 0.3), 0.03, 0.04), [-0.4, -0.02, 0, 0.4, 0.55, 0.5], 0xd9eaa2, { seed: 161, lumps: 0.4, dents: 0, detail: 64 });
  const feet = piece(op.union(sd.ellipsoid(-0.42, 0.03, 0.2, 0.13, 0.04, 0.1), sd.ellipsoid(0.42, 0.03, 0.2, 0.13, 0.04, 0.1), sd.ellipsoid(-0.25, 0.03, 0.36, 0.08, 0.035, 0.07), sd.ellipsoid(0.25, 0.03, 0.36, 0.08, 0.035, 0.07)), [-0.6, -0.03, -0.05, 0.6, 0.1, 0.5], 0x5aa83a, { seed: 162, dents: 0, detail: 70 });
  const cheeks = piece(op.union(sd.ellipsoid(-0.24, 0.42, 0.27, 0.055, 0.035, 0.02), sd.ellipsoid(0.24, 0.42, 0.27, 0.055, 0.035, 0.02)), [-0.35, 0.35, 0.2, 0.35, 0.5, 0.33], 0xf28c8c, { seed: 163, lumps: 0.2, dents: 0, detail: 120, floor: null });
  frog.add(frogBody, belly, feet, cheeks);
  const eyes = [-1, 1].map((s) => { const e = eye(0.1); e.position.set(s * 0.17, 0.66, 0.2); e.rotation.y = s * 0.2; frog.add(e); return e; });
  scene.add(frog);

  // Ripple rings that spread where the frog lands: replacement pieces, swapped each frame like real stop motion.
  const rippleMat = clay(0x9fd6e0, { shine: 0.9, detail: 0.4, boil: 0.002 });
  const ringGeo = new THREE.TorusGeometry(1, 0.03, 10, 96).rotateX(Math.PI / 2).scale(1, 0.5, 1);
  const ripples = [0, 1].map(() => { const m = new THREE.Mesh(ringGeo, rippleMat); m.receiveShadow = true; scene.add(m); return m; });

  // The hop loop: front-left pad -> front pad -> right pad -> back to the start (4.5 s, seamless at 12 fps).
  // Between hops the frog sits facing the camera, then turns toward the next pad (anticipation) and crouches.
  const route = [0, 3, 2];
  const padTop = (i) => new THREE.Vector3(PADS[i][0], 0.18, PADS[i][1]);
  const HOP = 1.5;
  const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

  return {
    resize: fit,
    update(t) {
      const k = Math.floor(t / HOP) % route.length, p = (t % HOP) / HOP;
      const a = padTop(route[k]), b = padTop(route[(k + 1) % route.length]);
      const air = Math.min(Math.max((p - 0.45) / 0.35, 0), 1), e = kit.ease.inOut(air);
      frog.position.lerpVectors(a, b, e);
      frog.position.y += Math.sin(air * Math.PI) * 0.7;
      const face = Math.atan2(b.x - a.x, b.z - a.z);
      // 0..0.2 settle facing the camera, 0.2..0.38 turn toward the next pad, then hop, land, turn back.
      let yaw = 0;
      if (p >= 0.2 && p < 0.38) yaw = angDiff(0, face) * kit.ease.inOut((p - 0.2) / 0.18);
      else if (p >= 0.38 && p < 0.92) yaw = angDiff(0, face);
      else if (p >= 0.92) yaw = angDiff(0, face) * (1 - kit.ease.out((p - 0.92) / 0.08));
      frog.rotation.y = yaw;
      let s = 1;
      if (p > 0.32 && p < 0.45) s = 1 - 0.26 * Math.sin((p - 0.32) / 0.13 * Math.PI / 2);      // crouch
      else if (air > 0 && air < 1) s = 1 + 0.24 * Math.sin(air * Math.PI) * (air < 0.5 ? 1 : 0.5);   // stretch
      else if (p >= 0.8 && p < 0.92) s = 1 - 0.28 * Math.sin((p - 0.8) / 0.12 * Math.PI);       // land
      kit.squash(frog, s);
      frog.rotation.x = air > 0 && air < 1 ? (air - 0.5) * 0.6 : 0;
      // ripples: one where it took off, one where it landed
      const rings = [[a, p - 0.45], [p >= 0.8 ? b : a, p >= 0.8 ? p - 0.8 : p + 0.2]];
      ripples.forEach((m, i) => {
        const [c, g] = rings[i];
        if (g < 0) { m.visible = false; return; }
        m.visible = g < 0.5;
        const r = 0.45 + g * 1.3;
        m.position.set(c.x, 0.11, c.z); m.scale.set(r, 1, r);
      });
    },
  };
}
