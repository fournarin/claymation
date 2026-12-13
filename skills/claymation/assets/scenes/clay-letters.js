// "Rolled clay letters spelling HELLO hop one after another on a craft table, then the clay heart cut from a sheet beside them beats twice. Loops."
// Words and logos in clay: kit.text() rolls letters from coils of clay, one mesh per letter so each can move on
// its own, and kit.logo() presses any SVG path into a slab (here a heart, also used as the cutter's hole).
//   node scripts/render.mjs assets/scenes/clay-letters.js --still 0.9
export const meta = {
  size: [1280, 720], seconds: 3, light: 'studio',
  set: { backdrop: 0xe6d3bf, floor: 0xc49a6c, size: 6 },
  lens: { focus: 0.5, band: 0.2, blur: 2.4 },
};

const HEART = 'M12 21.6C6.2 16.8 2 13 2 8.4 2 5.4 4.4 3 7.3 3c2 0 3.7 1.1 4.7 2.8C13 4.1 14.7 3 16.7 3 19.6 3 22 5.4 22 8.4c0 4.6-4.2 8.4-10 13.2z';
const COLORS = [0xd8574a, 0xeea64a, 0x7fae58, 0x5a9fd6, 0xb07cc6];

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece } = kit;
  const fit = (a) => kit.frame(camera, a, { target: [-0.1, 0.55, 0.15], dir: [0, 0.42, 1], tallDir: [0, 0.75, 1], width: 5.4, height: 2.7 });
  fit(aspect);

  // The word. Each letter's origin is the middle of its foot, so it hops and squashes about where it stands.
  const word = kit.text('HELLO', COLORS, { size: 0.82, weight: 0.095, seed: 4 });
  word.position.set(-0.55, 0, 0);
  scene.add(word);

  // The heart, puffy, standing at the end of the word.
  const heart = kit.logo(HEART, 0xe8848f, { size: 0.62, depth: 0.26, round: 0.11, seed: 5 });
  heart.position.set(1.95, 0, 0.12); heart.rotation.y = -0.25;
  scene.add(heart);

  // In front: the sheet of clay the heart was cut from, with its heart-shaped hole, and a rolling pin.
  const cut = kit.logoShape(HEART, { size: 0.5, depth: 1 });
  const hole = (x, y, z) => cut.f(x - 1.0, 1.1 - z, y);         // the heart lying flat, its point toward us
  const sheet = piece(op.carve(0.02, sd.box(1.0, 0.035, 0.85, 0.52, 0.035, 0.36, 0.03), hole), [0.4, 0, 0.42, 1.6, 0.09, 1.28], 0xe8848f, { seed: 6, dents: 3, detail: 90, material: { detail: 1.3 } });
  scene.add(sheet);
  const pin = new THREE.Group();
  pin.add(piece(sd.capsule([-0.55, 0, 0], [0.55, 0, 0], 0.11), [-0.7, -0.13, -0.13, 0.7, 0.13, 0.13], 0xd9b07c, { seed: 7, dents: 3, lumps: 0.6, floor: null }));
  for (const s of [-1, 1]) pin.add(piece(op.blend(0.04, sd.capsule([s * 0.62, 0, 0], [s * 0.86, 0, 0], 0.05), sd.sphere(s * 0.88, 0, 0, 0.065)), [s > 0 ? 0.55 : -0.98, -0.09, -0.09, s > 0 ? 0.98 : -0.55, 0.09, 0.09], 0xa8734a, { seed: 8 + s, floor: null }));
  pin.position.set(-1.0, 0.11, 1.0); pin.rotation.y = 0.28;
  scene.add(pin);
  // A few crumbs of the colours used, left on the table.
  const crumbs = [[-2.05, 0.75, 0], [-0.3, 1.15, 1], [0.15, 0.95, 3], [2.25, 0.85, 4], [1.7, 1.25, 2]];
  crumbs.forEach(([x, z, c], i) => {
    const b = piece(sd.ellipsoid(0, 0.035, 0, 0.07, 0.04, 0.06), [-0.09, 0, -0.08, 0.09, 0.08, 0.08], COLORS[c], { seed: 20 + i, dents: 0, lumps: 0.6 });
    b.position.set(x, 0, z); b.rotation.y = i * 1.7; scene.add(b);
  });

  // Behind: a pot of modelling tools and a little cactus, paler and softer than the word.
  const pot = new THREE.Group();
  pot.add(piece(op.carve(0.03, sd.cylinder(0, 0.3, 0, 0.26, 0.3, 0.06), sd.cylinder(0, 0.62, 0, 0.2, 0.3, 0.05)), [-0.32, 0, -0.32, 0.32, 0.64, 0.32], 0x8fb3c4, { seed: 9, material: { detail: 0.8 } }));
  [[0.08, 0.12, 0.98, 0xd8c39a], [-0.1, -0.03, 0.85, 0xcfa77a], [0.0, -0.1, 1.08, 0xe0cfae]].forEach(([dx, dz, top, c], i) => {
    const tool = piece(op.blend(0.03, sd.capsule([dx * 0.4, 0.3, dz * 0.4], [dx, top, dz], 0.035), sd.ellipsoid(dx, top + 0.05, dz, 0.05, 0.09, 0.04)), [-0.25, 0.25, -0.25, 0.25, 1.25, 0.25], c, { seed: 30 + i, dents: 0, floor: null });
    pot.add(tool);
  });
  pot.position.set(-1.2, 0, -1.9); scene.add(pot);
  const cactus = new THREE.Group();
  cactus.add(piece(sd.cylinder(0, 0.16, 0, 0.2, 0.16, 0.05), [-0.24, 0, -0.24, 0.24, 0.34, 0.24], 0xc9764f, { seed: 11 }));
  cactus.add(piece(op.blend(0.08, sd.capsule([0, 0.3, 0], [0, 0.78, 0], 0.13, 0.11), sd.capsule([0, 0.5, 0], [0.24, 0.58, 0], 0.07), sd.capsule([0.24, 0.58, 0], [0.26, 0.76, 0], 0.065)), [-0.2, 0.25, -0.2, 0.38, 0.92, 0.2], 0x6f9a5c, { seed: 12, floor: null }));
  cactus.position.set(2.45, 0, -1.55); cactus.rotation.y = -0.6; scene.add(cactus);

  // The motion: a wave of hops along the word, then the heart beats twice, then everything holds until the loop.
  const hopAt = (t, start, dur = 0.58, height = 0.3) => {
    const q = t - start;
    return q >= 0 && q < dur ? kit.hop(q, dur, height) : { y: 0, s: 1 };
  };
  const beat = (t, at) => { const q = (t - at) / 0.25; return q > 0 && q < 1 ? Math.sin(q * Math.PI) * (1 - q * 0.3) : 0; };

  return {
    resize: fit,
    update(t) {
      word.children.forEach((l, i) => {
        const start = 0.25 + i * 0.2, h = hopAt(t, start);
        l.position.y = h.y; kit.squash(l, h.s);
        // A small lean in the air, the way the hop throws it, back upright on landing.
        const q = (t - start) / 0.58;
        l.rotation.z = q > 0.18 && q < 0.72 ? Math.sin(((q - 0.18) / 0.54) * Math.PI) * 0.09 * (i % 2 ? 1 : -1) : 0;
      });
      const b = beat(t, 1.75) + 0.8 * beat(t, 2.08);
      heart.scale.set(1 + 0.13 * b, 1 + 0.16 * b, 1 + 0.1 * b);
    },
  };
}
