// "A snail racing a turtle across a garden path, 5 second loop."
// A tracking shot: the flagstone path, flowers and race bunting scroll past while a snail (near lane) and a turtle
// (far lane) race left to right. The lead swaps: the turtle plods ahead, the snail stretches and glides back past.
// Scrolled things wrap over a span of L = 6 at speed 1.2, so 5 s moves exactly one span and the loop closes.

export const meta = {
  size: [1920, 1080], fps: 12, seconds: 5, loop: true, light: 'morning',
  set: { backdrop: 0xd6e4cf, size: 9, back: 4.5, shadowSize: 3 },
  lens: { focus: 0.5, band: 0.22, blur: 2.6 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, clay, eye } = kit;
  const fit = (a) => kit.frame(camera, a, { target: [0.0, 0.26, 0.1], dir: [0.15, 1.05, 1], tallDir: [0.15, 1.1, 1], width: a >= 1 ? 3.0 : 1.8, height: 1.9, fov: 28, tallFov: 36 });
  fit(aspect);
  const L = 6, V = 1.2, SECONDS = 5;
  const wrap = (x0, t, v = V) => (((x0 - v * t) % L) + L * 1.5) % L - L / 2;   // in [-3, 3)

  // Lawn: a big plane of grass clay, with soft colour patches. It is uniform enough that it need not scroll.
  const lawnGeo = new THREE.PlaneGeometry(14, 9, 90, 60).rotateX(-Math.PI / 2);
  const lc = new Float32Array(lawnGeo.attributes.position.count * 3);
  for (let i = 0; i < lawnGeo.attributes.position.count; i++) {
    const x = lawnGeo.attributes.position.getX(i), z = lawnGeo.attributes.position.getZ(i), n = kit.noise3(x * 0.8, 0, z * 0.8, 4);
    lc[i * 3] = 0.85 + 0.12 * n; lc[i * 3 + 1] = 0.92 + 0.08 * n; lc[i * 3 + 2] = 0.85 + 0.1 * n;
  }
  lawnGeo.setAttribute('color', new THREE.BufferAttribute(lc, 3));
  const lawn = new THREE.Mesh(lawnGeo, clay(0x7d9a5c, { vertexColors: true, scale: 2.5, detail: 1.2 }));
  lawn.position.set(0, 0.012, 0); lawn.receiveShadow = true; scene.add(lawn);

  // Flagstones: four shapes, cloned along the path and scrolled.
  const stoneShapes = [0, 1, 2, 3].map((k) => piece(
    op.blend(0.03, sd.box(0, 0.03, 0, 0.2 + 0.02 * (k % 2), 0.025, 0.34 - 0.03 * k, 0.05), sd.ellipsoid(0.05 * (k - 1.5), 0.03, 0.08 * (k % 3 - 1), 0.17, 0.028, 0.2)),
    [-0.26, -0.01, -0.4, 0.26, 0.07, 0.4], [0xb7b0a2, 0xa9a596, 0xc0b6a4, 0xaeab9e][k], { seed: 2 + k, lumps: 0.8, dents: 4, detail: 70, floor: 0, material: { scale: 3, detail: 1.5 } }));
  const scrolled = [];   // [object, x0, speed]
  for (let i = 0; i < 12; i++) {
    const s = stoneShapes[(i * 3) % 4].clone(); s.position.set(0, 0, 0.04 * Math.sin(i * 2.1)); s.rotation.y = 0.12 * Math.sin(i * 1.7); scene.add(s); scrolled.push([s, i * 0.5, V]);
  }

  // Edging: flowers and tufts along both sides of the path, scrolled with it.
  const tuftF = op.union(...[0, 1, 2, 3, 4, 5, 6].map((j) => { const a = j * 0.9, r = 0.05; return sd.capsule([Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02], [Math.cos(a) * r * 2, 0.16 + 0.05 * (j % 3), Math.sin(a) * r * 1.6], 0.018, 0.006); }));
  const tuft = piece(tuftF, [-0.14, -0.01, -0.12, 0.14, 0.24, 0.12], 0x5f8540, { seed: 10, lumps: 0.3, dents: 0, detail: 220 });
  const flower = (petal, centre, seed, h) => {
    const g = new THREE.Group();
    g.add(piece(sd.capsule([0, 0, 0], [0.01, h, 0], 0.012, 0.009), [-0.03, -0.01, -0.03, 0.04, h + 0.02, 0.03], 0x4f7f35, { seed, lumps: 0.2, dents: 0, detail: 250 }));
    g.add(piece(sd.capsule([0, 0.02, 0], [0.07, h * 0.45, 0.02], 0.02, 0.006), [-0.03, 0, -0.03, 0.1, h * 0.5 + 0.03, 0.05], 0x5b8a3a, { seed: seed + 1, lumps: 0.2, dents: 0, detail: 250 }));
    const petals = op.union(...[0, 1, 2, 3, 4, 5].map((j) => { const a = j / 6 * Math.PI * 2; return sd.ellipsoid(Math.cos(a) * 0.045, 0, Math.sin(a) * 0.045, 0.04, 0.012, 0.024); }).map((f, j) => op.rotateY(f, 0)));
    const head = new THREE.Group(); head.position.set(0.01, h, 0); head.rotation.x = 0.5;
    head.add(piece(petals, [-0.1, -0.03, -0.1, 0.1, 0.03, 0.1], petal, { seed: seed + 2, lumps: 0.3, dents: 0, detail: 220, floor: null }));
    head.add(piece(sd.sphere(0, 0.015, 0, 0.026), [-0.035, -0.015, -0.035, 0.035, 0.045, 0.035], centre, { seed: seed + 3, lumps: 0.5, dents: 0, detail: 260, floor: null }));
    g.add(head); return g;
  };
  const flowers = [flower(0xf7f2ea, 0xf2b630, 20, 0.2), flower(0xe85a5a, 0x3a2a1a, 24, 0.26), flower(0xf3c03c, 0x8a4a1a, 28, 0.22), flower(0xb68ad8, 0xf2d040, 32, 0.18)];
  for (let i = 0; i < 24; i++) {
    const side = i % 2 ? 1 : -1, x0 = i * 0.25 + 0.07 * Math.sin(i * 3.1);
    const z = side * (0.62 + 0.1 * ((i * 7) % 3));
    const o = (i % 3 === 0 ? tuft : flowers[(i * 5) % 4]).clone(); o.position.z = z; o.rotation.y = i * 1.3; o.scale.setScalar(0.9 + 0.25 * ((i * 0.37) % 1)); scene.add(o); scrolled.push([o, x0, V]);
  }

  // Foreground, close to the lens and out of focus: same span and speed, so it closes too.
  for (let i = 0; i < 10; i++) { const o = (i % 2 ? tuft : flowers[(i * 3) % 4]).clone(); o.position.z = 1.35 + 0.15 * (i % 3); o.rotation.y = i * 2.1; o.scale.setScalar(1.5 + 0.3 * (i % 2)); scene.add(o); scrolled.push([o, i * 0.6 + 0.2, V]); }

  // Race bunting along the back of the path: posts with a sagging string and little cloth flags, one span every 1.5.
  const span = new THREE.Group();
  span.add(piece(sd.capsule([0, 0, 0], [0, 0.62, 0], 0.025, 0.02), [-0.05, -0.01, -0.05, 0.05, 0.66, 0.05], 0x8a6a48, { seed: 40, lumps: 0.4, dents: 1, detail: 160 }));
  const sag = (u) => 0.6 - 0.12 * 4 * u * (1 - u);
  const str = []; for (let i = 0; i <= 20; i++) { const u = i / 20; str.push([u * 1.5, sag(u), 0]); }
  span.add(piece(sd.coil(str, 0.007), [-0.02, 0.45, -0.02, 1.52, 0.63, 0.02], 0xeee6d6, { seed: 41, lumps: 0.1, dents: 0, detail: 300, floor: null }));
  const flagCols = [0xc9493d, 0xe8b84a, 0x4a78a8, 0xf0ead8];
  // a flag is a small rounded triangle of rolled-out clay, point down
  const tri = new THREE.Shape(); tri.moveTo(-0.06, 0); tri.lineTo(0.06, 0); tri.lineTo(0, -0.13); tri.closePath();
  const flagGeo = new THREE.ExtrudeGeometry(tri, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.01, bevelSegments: 3 }).translate(0, -0.012, -0.003);
  for (let j = 0; j < 6; j++) {
    const u = (j + 0.75) / 6.5, x = u * 1.5, y = sag(u);
    const f = new THREE.Mesh(flagGeo, clay(flagCols[j % 4], { detail: 1.2 })); f.castShadow = true;
    f.position.set(x, y, 0); f.rotation.x = 0.15 * Math.sin(j); span.add(f);
  }
  for (let i = 0; i < 4; i++) { const s = span.clone(); s.position.z = -0.95; scene.add(s); scrolled.push([s, i * 1.5, V]); }

  // A hedge at the back, scrolling slower for depth (it wraps over the same span, at half the speed: 5 s still closes, as 0.6 * 5 = 3 = L / 2... so give it its own span).
  const hedgeLump = piece(op.blend(0.12, sd.ellipsoid(0, 0.4, 0, 0.6, 0.45, 0.35), sd.ellipsoid(0.45, 0.32, 0.05, 0.4, 0.35, 0.3), sd.ellipsoid(-0.45, 0.3, -0.05, 0.42, 0.32, 0.3)), [-0.9, -0.01, -0.4, 1.1, 0.86, 0.4], 0x557a48, { seed: 50, lumps: 2.4, dents: 4, detail: 40, material: { detail: 1.6 } });
  const hedges = [];
  for (let i = 0; i < 6; i++) { const h = hedgeLump.clone(); h.position.z = -2.0; h.rotation.y = i * 0.9; h.scale.set(1, 0.9 + 0.2 * (i % 2), 1); scene.add(h); hedges.push([h, i * 1.5]); }   // span 9, 0.6 * 5 = 3 = 9 / 3? no: use speed 1.8 * 5 = 9

  // --- The turtle. Origin on the ground under the middle of its shell; it faces +x.
  const turtle = new THREE.Group(); turtle.position.set(0, 0.03, -0.36); scene.add(turtle);
  const tBody = new THREE.Group(); turtle.add(tBody);
  const shellF = op.intersect(sd.ellipsoid(0, 0.1, 0, 0.3, 0.24, 0.24), sd.box(0, 0.25, 0, 0.4, 0.17, 0.4, 0.01));
  tBody.add(piece(shellF, [-0.32, 0.06, -0.26, 0.32, 0.36, 0.26], 0x6b7a3a, { seed: 60, lumps: 0.8, dents: 2, detail: 120, floor: null }));
  // scutes: discs pressed onto the dome
  const scutes = [[0, 0.33, 0, 0.09], [0.15, 0.27, 0.0, 0.07], [-0.15, 0.27, 0.0, 0.07], [0.04, 0.24, 0.16, 0.07], [-0.1, 0.24, 0.15, 0.07], [0.04, 0.24, -0.16, 0.07], [-0.1, 0.24, -0.15, 0.07]];
  tBody.add(piece(op.skin(shellF, op.union(...scutes.map(([x, y, z, r]) => sd.sphere(x, y, z, r))), 0.012, 0.012), [-0.32, 0.1, -0.26, 0.32, 0.37, 0.26], 0x9a9a4a, { seed: 61, lumps: 0.5, dents: 0, detail: 130, floor: null }));
  tBody.add(piece(op.intersect(sd.ellipsoid(0, 0.09, 0, 0.32, 0.06, 0.26), sd.box(0, 0.09, 0, 0.4, 0.04, 0.4, 0.01)), [-0.34, 0.04, -0.28, 0.34, 0.14, 0.28], 0x4f5a2a, { seed: 62, lumps: 0.4, dents: 0, detail: 110, floor: null }));
  const SKIN = 0x9bb06a;
  const neck = new THREE.Group(); neck.position.set(0.26, 0.14, 0); tBody.add(neck);
  neck.add(piece(op.blend(0.05, sd.capsule([0, 0, 0], [0.12, 0.06, 0], 0.055, 0.05), sd.ellipsoid(0.17, 0.08, 0, 0.09, 0.07, 0.07)), [-0.06, -0.06, -0.08, 0.27, 0.16, 0.08], SKIN, { seed: 65, lumps: 0.4, dents: 1, detail: 160, floor: null }));
  neck.add(piece(sd.capsule([0.22, 0.055, -0.03], [0.22, 0.055, 0.03], 0.006), [0.2, 0.04, -0.05, 0.24, 0.07, 0.05], 0x3a3020, { seed: 66, lumps: 0, dents: 0, detail: 400, floor: null }));
  for (const s of [-1, 1]) { const e = eye(0.032); e.position.set(0.19, 0.12, s * 0.045); e.rotation.y = Math.PI / 2 - s * 0.6; neck.add(e); }
  const legPiece = piece(sd.capsule([0, 0, 0], [0, -0.1, 0], 0.045, 0.05), [-0.06, -0.16, -0.06, 0.06, 0.05, 0.06], SKIN, { seed: 67, lumps: 0.5, dents: 1, detail: 180, floor: null });
  const legs = [[0.17, 0.17], [0.17, -0.17], [-0.16, 0.17], [-0.16, -0.17]].map(([x, z], k) => { const p = new THREE.Group(); p.position.set(x, 0.11, z); const l = legPiece.clone(); p.add(l); turtle.add(p); return p; });
  const tail = piece(sd.capsule([0, 0, 0], [-0.07, -0.02, 0], 0.025, 0.008), [-0.1, -0.04, -0.03, 0.03, 0.03, 0.03], SKIN, { seed: 68, lumps: 0.2, dents: 0, detail: 300, floor: null });
  tail.position.set(-0.3, 0.1, 0); tBody.add(tail);

  // --- The snail (built like the snail-log example). Origin on the ground under its foot; it faces +x.
  const snail = new THREE.Group(); snail.position.set(0, 0.06, 0.4); snail.scale.setScalar(0.66); scene.add(snail);
  const footShape = op.blend(0.06, sd.capsule([-0.34, 0.05, 0], [0.24, 0.07, 0], 0.07, 0.09), sd.ellipsoid(0.3, 0.13, 0, 0.11, 0.11, 0.1));
  const mouth = sd.capsule([0.395, 0.1, -0.035], [0.395, 0.1, 0.035], 0.012);
  const sBodyF = op.intersect(op.carve(0.015, footShape, mouth), sd.box(0, 0.25, 0, 0.6, 0.25, 0.3, 0.01));
  const sBody = new THREE.Group(); snail.add(sBody);
  sBody.add(piece(sBodyF, [-0.45, -0.02, -0.16, 0.45, 0.28, 0.16], 0xe2cf9f, { seed: 70, lumps: 0.6, dents: 1, detail: 130, floor: 0 }));
  const sShellF = op.scale(op.rotateX(sd.spiral(0, 0, 0, 0.03, 0.25, 0.058, 0), Math.PI / 2), 1, 1, 1.35);
  const sShell = piece(sShellF, [-0.34, -0.34, -0.14, 0.34, 0.34, 0.14], 0xc8693a, { seed: 71, lumps: 0.6, dents: 2, detail: 120, floor: null });
  sShell.position.set(-0.1, 0.32, 0); sShell.rotation.z = 0.12; snail.add(sShell);
  const STALK = 0.24;
  const stalkPiece = piece(sd.capsule([0, 0, 0], [0, STALK, 0], 0.028, 0.022), [-0.05, -0.04, -0.05, 0.05, STALK + 0.04, 0.05], 0xe2cf9f, { seed: 72, dents: 0, lumps: 0.3, detail: 180, floor: null });
  const head = new THREE.Group(); head.position.set(0.34, 0.18, 0); snail.add(head);
  const stalks = [-1, 1].map((s) => {
    const pivot = new THREE.Group(); pivot.position.set(0.02, 0, s * 0.06); pivot.rotation.set(-s * 0.3, 0, -0.55);   // swept back: going fast
    pivot.add(stalkPiece.clone());
    const e = eye(0.062); e.position.y = STALK + 0.03; e.rotation.y = Math.PI / 2 - s * 0.15; pivot.add(e);
    head.add(pivot); return pivot;
  });
  // a glossy slime trail from the foot back off the left of the frame
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.08).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xcfd8c8, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.28, depthWrite: false }));
  trail.position.set(-2.3, 0.064, 0.4); scene.add(trail);

  // Dust kicked up behind the turtle's feet.
  const dustMat = clay(0xd8ccb2, { shine: 0, boil: 0.006, vertexColors: true }); dustMat.transparent = true; dustMat.opacity = 0.55; dustMat.depthWrite = false;
  const dust = Array.from({ length: 0 }, (_, k) => { const m = piece(op.blend(0.02, sd.sphere(0, 0, 0, 0.045), sd.sphere(0.04, -0.01, 0.01, 0.032)), [-0.07, -0.07, -0.07, 0.1, 0.07, 0.07], dustMat, { seed: 80 + k, lumps: 2.2, detail: 200, floor: null }); m.castShadow = false; scene.add(m); return m; });

  return {
    snail, turtle,   // for kit.overlap checks
    resize: fit,
    update(t) {
      for (const [o, x0, v] of scrolled) o.position.x = wrap(x0, t, v);
      for (const [h, x0] of hedges) h.position.x = ((((x0 - 1.8 * t) % 9) + 13.5) % 9) - 4.5;   // span 9 at 1.8: 9 per 5 s
      // the lead swaps once each way per loop
      const lead = Math.sin((t / SECONDS) * Math.PI * 2);
      const tx = -0.1 + 0.5 * lead, sx = -0.1 - 0.5 * lead;
      // turtle: a step every 0.25 s (20 per loop), diagonal pairs of legs, body bobbing
      const step = (t / 0.5) * Math.PI * 2;
      turtle.position.x = tx;
      legs.forEach((p, k) => { const ph = k === 0 || k === 3 ? 0 : Math.PI; p.rotation.z = 0.55 * Math.sin(step + ph); p.position.y = 0.11 + 0.025 * Math.max(0, Math.cos(step + ph)); });
      tBody.position.y = 0.012 * Math.abs(Math.sin(step));
      tBody.rotation.z = -0.06 + 0.03 * Math.sin(step * 2);   // leaning in, head down
      neck.rotation.z = -0.1 + 0.08 * Math.sin(step);
      // snail: a stretch and gather every 0.625 s (8 per loop), the shell lagging a little
      const g = (t / 0.625) * Math.PI * 2;
      snail.position.x = sx;
      sBody.scale.set(1 + 0.12 * Math.sin(g), 1 - 0.06 * Math.sin(g), 1);
      sShell.position.set(-0.1 + 0.03 * Math.sin(g - 0.9), 0.32 + 0.01 * Math.cos(g), 0);
      head.position.x = 0.34 + 0.05 * Math.sin(g);
      stalks.forEach((p, k) => (p.rotation.z = -0.55 + 0.07 * Math.sin(g + k)));
      trail.position.x = sx - 2.3;
      // dust: four puffs that pop out behind the turtle and drift back with the ground, 0.5 s each
      dust.forEach((m, k) => {
        const life = ((t / 0.5 + k / 4) % 1);
        m.position.set(tx - 0.22 - life * V * 0.45, 0.07 + 0.05 * life, -0.22 + (k % 2 ? 0.17 : -0.17));
        m.scale.setScalar((0.8 + 1.8 * life) * (1 - life) * 1.2);
      });
    },
  };
}
