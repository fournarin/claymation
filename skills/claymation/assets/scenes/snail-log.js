// "A clay snail on a mossy log pokes out its eye stalks and looks around, then tucks them back. A 4 second loop for a reel."
// Shows: a log as one rotated cylinder with carved bark, a moss patch and an end-grain face pressed on as skins,
// a spiral shell stood upright, eye stalks that grow and shrink on twos, and a look, a blink and a settle.
export const meta = {
  size: [1080, 1920], seconds: 4, light: 'morning',
  set: { backdrop: 0xdde6c8, size: 4.2, back: 1.6 },
  lens: { focus: 0.6, band: 0.2, blur: 2.6 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, eye } = kit;
  // Everything sits in one group turned so the log runs diagonally away to the left and the snail faces us.
  const world = new THREE.Group(); world.rotation.y = -0.38; scene.add(world);
  const fit = (a) => kit.frame(camera, a, { target: [0.25, 0.7, 0.1], dir: [0.1, 0.5, 1], tallDir: [0.05, 0.62, 1],
    width: a >= 1 ? 3.9 : 1.9, height: 2.0, fov: 30, tallFov: 32 });
  fit(aspect);

  // --- The log: a cylinder laid along x, bark grooves carved along it, cut flat where it rests on the floor.
  const R = 0.42, HALF = 1.25, Y = 0.4;
  const trunk = op.move(op.rotateZ(sd.cylinder(0, 0, 0, R, HALF, 0.09), Math.PI / 2), 0, Y, 0);
  let bark = trunk;
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + 0.3, pts = [];
    for (let k = 0; k <= 8; k++) { const x = -HALF + 0.12 + k * (2 * HALF - 0.24) / 8, w = a + 0.05 * Math.sin(k * 1.7 + i); pts.push([x, Y + Math.sin(w) * (R + 0.005), Math.cos(w) * (R + 0.005)]); }
    bark = op.carve(0.025, bark, sd.coil(pts, 0.022, 0.016));
  }
  const logF = op.intersect(bark, sd.box(0, 0.5, 0, 2, 0.5, 1, 0.01));     // flat underneath: y >= 0
  const log = piece(logF, [-HALF - 0.1, -0.04, -R - 0.12, HALF + 0.1, Y + R + 0.1, R + 0.12], 0x8a5a3c, { seed: 11, lumps: 1.2, dents: 4, detail: 64 });
  world.add(log);

  // End grain on the right end: a pale disc pressed on, with a darker rolled spiral for the rings.
  const endRegion = sd.box(HALF + 0.05, Y, 0, 0.12, R + 0.1, R + 0.1, 0.02);
  const grain = piece(op.skin(trunk, endRegion, 0.025, 0.02), [HALF - 0.12, Y - R - 0.08, -R - 0.08, HALF + 0.12, Y + R + 0.08, R + 0.08], 0xe2c08c, { seed: 12, lumps: 0.4, dents: 0, detail: 90, floor: null });
  const ringsF = op.move(op.rotateZ(sd.spiral(0, 0, 0, 0.04, 0.3, 0.016, 0.03), -Math.PI / 2), HALF + 0.035, Y, 0);
  const rings = piece(ringsF, [HALF - 0.02, Y - 0.38, -0.38, HALF + 0.08, Y + 0.38, 0.38], 0xb7864f, { seed: 13, lumps: 0.3, dents: 0, detail: 140, floor: null });
  world.add(grain, rings);

  // Moss: a soft green skin over the top of the log, in three overlapping patches, rougher than the bark.
  const mossRegion = op.union(sd.ellipsoid(-0.55, Y + R, 0.05, 0.55, 0.22, 0.32), sd.ellipsoid(0.15, Y + R, -0.05, 0.45, 0.2, 0.3), sd.ellipsoid(0.75, Y + R - 0.05, 0.12, 0.3, 0.2, 0.26));
  const moss = piece(op.skin(trunk, mossRegion, 0.045, 0.04), [-1.15, Y + 0.1, -R - 0.05, 1.1, Y + R + 0.1, R + 0.05], 0x7fae4e, { seed: 14, lumps: 1.8, dents: 3, detail: 70, floor: null, material: { detail: 1.8, prints: 0.2 } });
  world.add(moss);

  // Two little mushrooms growing at the foot of the log.
  const mushroom = (h, capR, seed) => {
    const g = new THREE.Group();
    g.add(piece(sd.capsule([0, 0, 0], [0, h, 0], 0.035, 0.028), [-0.06, -0.05, -0.06, 0.06, h + 0.05, 0.06], 0xf1e4cc, { seed, dents: 0, lumps: 0.4, detail: 140, floor: null }));
    const cap = op.carve(0.02, sd.ellipsoid(0, h, 0, capR, capR * 0.6, capR), sd.ellipsoid(0, h - capR * 0.45, 0, capR * 1.1, capR * 0.45, capR * 1.1));
    g.add(piece(cap, [-capR - 0.04, h - capR * 0.5, -capR - 0.04, capR + 0.04, h + capR * 0.7, capR + 0.04], 0xe08a4f, { seed: seed + 1, dents: 1, lumps: 0.6, detail: 140, floor: null }));
    return g;
  };
  const m1 = mushroom(0.2, 0.11, 20), m2 = mushroom(0.13, 0.08, 22);
  m1.position.set(-0.55, 0, R + 0.16); m1.rotation.set(0.1, 0, 0.12);
  m2.position.set(-0.32, 0, R + 0.3); m2.rotation.set(0.05, 0, -0.18);
  world.add(m1, m2);

  // The floor: tufts of grass, two pebbles and a fallen leaf.
  const tuft = piece(op.union(...[0, 1, 2, 3, 4].map((k) => sd.cone(k * 0.055 - 0.11, 0, Math.sin(k * 2.1) * 0.04, 0.045, 0.014, 0.12 + (k % 2) * 0.06))), [-0.17, -0.02, -0.09, 0.17, 0.25, 0.09], 0x8cc05a, { seed: 30, lumps: 0.4, dents: 0, detail: 110 });
  [[-1.55, 0.35, 0.2], [1.6, -0.1, -0.6], [-0.3, 0.75, 2.2], [0.95, 0.65, 0.9]].forEach(([x, z, r], k) => {
    const t = tuft.clone(); t.position.set(x, 0, z); t.rotation.y = r; t.scale.setScalar(0.9 + 0.2 * (k % 2)); world.add(t);
  });
  const pebble = (rx, c, seed) => piece(sd.ellipsoid(0, 0.06, 0, rx, 0.07, rx * 0.75), [-rx - 0.05, -0.02, -rx, rx + 0.05, 0.16, rx], c, { seed, dents: 0, detail: 100 });
  const p1 = pebble(0.13, 0xa59886, 32), p2 = pebble(0.09, 0xc4b8a5, 33);
  p1.position.set(1.15, 0, 0.75); p2.position.set(1.38, 0, 0.62); world.add(p1, p2);
  let leafF = sd.ellipsoid(0, 0.02, 0, 0.26, 0.025, 0.13);
  leafF = op.carve(0.01, leafF, sd.capsule([-0.22, 0.045, 0], [0.22, 0.045, 0], 0.008));
  const leaf = piece(leafF, [-0.3, -0.02, -0.16, 0.3, 0.07, 0.16], 0xe0863c, { seed: 34, lumps: 0.4, dents: 1, detail: 150 });
  leaf.position.set(-1.0, 0, 0.85); leaf.rotation.y = 0.5; world.add(leaf);

  // --- The snail. Its origin is on the log's top line, under the middle of its foot.
  const snail = new THREE.Group(); snail.position.set(0.15, Y + R + 0.03, 0.02); world.add(snail);
  const footShape = op.blend(0.06, sd.capsule([-0.34, 0.05, 0], [0.24, 0.07, 0], 0.07, 0.09), sd.ellipsoid(0.3, 0.13, 0, 0.11, 0.11, 0.1));
  const mouth = sd.capsule([0.395, 0.1, -0.035], [0.395, 0.1, 0.035], 0.012);
  const bodyF = op.intersect(op.carve(0.015, footShape, mouth), sd.box(0, 0.25, 0, 0.6, 0.25, 0.3, 0.01));
  const body = piece(bodyF, [-0.45, -0.02, -0.16, 0.45, 0.28, 0.16], 0xe2cf9f, { seed: 40, lumps: 0.6, dents: 1, detail: 130, floor: 0 });
  const bodyPivot = new THREE.Group(); bodyPivot.add(body); snail.add(bodyPivot);

  // The shell: a rolled spiral of clay stood upright on the snail's back.
  const shellF = op.scale(op.rotateX(sd.spiral(0, 0, 0, 0.03, 0.25, 0.058, 0), Math.PI / 2), 1, 1, 1.35);
  const shell = piece(shellF, [-0.34, -0.34, -0.14, 0.34, 0.34, 0.14], 0xc8693a, { seed: 41, lumps: 0.6, dents: 2, detail: 120, floor: null });
  shell.position.set(-0.1, 0.32, 0); shell.rotation.z = 0.12;
  snail.add(shell);

  // Eye stalks: each a coil standing on the head, with an eye on the tip. They grow and shrink by scale on twos.
  const STALK = 0.24;
  const stalkPiece = piece(sd.capsule([0, 0, 0], [0, STALK, 0], 0.028, 0.022), [-0.05, -0.04, -0.05, 0.05, STALK + 0.04, 0.05], 0xe2cf9f, { seed: 42, dents: 0, lumps: 0.3, detail: 180, floor: null });
  const head = new THREE.Group(); head.position.set(0.31, 0.18, 0); snail.add(head);
  const stalks = [-1, 1].map((s) => {
    const pivot = new THREE.Group(); pivot.position.set(0.02, 0, s * 0.06); pivot.rotation.set(-s * 0.38, 0, -0.25);
    const stem = stalkPiece.clone(); pivot.add(stem);
    const e = eye(0.062); e.rotation.y = Math.PI / 2 - s * 0.15; pivot.add(e);
    head.add(pivot);
    return { pivot, stem, eye: e };
  });

  // Poses, in seconds: out with an overshoot, look left, look right, blink, tuck back in. Closed at 4 s.
  const ramp = (t, a, b, f = kit.ease.inOut) => f(Math.min(Math.max((t - a) / (b - a), 0), 1));
  return {
    resize: fit,
    update(t) {
      const out = ramp(t, 0.15, 0.75, kit.ease.back) * (1 - ramp(t, 3.1, 3.75));
      const look = 0.55 * (ramp(t, 1.0, 1.35) - 2 * ramp(t, 1.75, 2.15) + ramp(t, 2.6, 2.95));
      const blink = t >= 2.35 && t < 2.5 ? 0.15 : 1;
      head.rotation.y = look;
      stalks.forEach(({ pivot, stem, eye: e }) => {
        const len = 0.2 + 0.8 * out;
        stem.scale.set(1, len, 1);
        e.position.set(0, STALK * len + 0.03, 0);
        e.scale.set(1, blink, 1);
        pivot.rotation.z = -0.25 - 0.25 * (1 - out);
      });
      // The body stretches forward as the stalks come out, and breathes a little (period 2 s, closes at 4 s).
      const breath = 0.015 * Math.sin(t * Math.PI);
      bodyPivot.scale.set(1 + 0.08 * out, 1 - 0.04 * out + breath, 1 - 0.03 * out);
      head.position.x = 0.31 + 0.03 * out;
      shell.position.y = 0.32 + breath * 0.6 + 0.02 * out;
    },
  };
}
