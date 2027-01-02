// "Four clay bears ride a merry-go-round under a striped canopy, rotating and bobbing in a 9:16 loop."
// A carnival ride for a phone screen: the bears complete one full orbit in 6 s while each bobs up and
// down twice (period 3 s, which divides 6 evenly), so both cycles close cleanly at t = 6. The striped
// cone canopy and the barber-pole are painted in single sculpts to keep the build fast.
// Key elements sit inside the safe zone for Reels / TikTok (kit.frame with safe: true).
export const meta = {
  size: [1080, 1920], seconds: 6, loop: true, light: 'morning',
  set: { backdrop: 0xd6eaf5, size: 7, back: 4 },
  lens: { focus: 0.58, band: 0.26, blur: 2.2 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, eye } = kit;

  // Frame: narrower width + longer lens so the ride fills the tall frame rather than floating
  // in a large empty set. target.y = 0.9 keeps the platform base visible without wasting the
  // bottom safe zone. safe: true keeps all key elements clear of app overlays.
  const fit = (a) => kit.frame(camera, a, {
    target: [0, 0.9, 0], dir: [0, 0.55, 1],
    width: 2.6, height: 3.6, tallFov: 22, safe: true,
  });
  fit(aspect);

  // ── Static set pieces ─────────────────────────────────────────────────────────

  // Round platform — warm yellow clay puck.
  const platShape = sd.cylinder(0, 0.07, 0, 1.12, 0.09, 0.06);
  scene.add(piece(platShape, [-1.2, -0.06, -1.2, 1.2, 0.18, 1.2], 0xeac97a, { seed: 1, dents: 4 }));

  // Scalloped fringe coil around the platform rim.
  const fringePts = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    fringePts.push([Math.cos(a) * 1.06, 0.14, Math.sin(a) * 1.06]);
  }
  scene.add(piece(sd.coil(fringePts, 0.068, 0.04), [-1.22, 0.04, -1.22, 1.22, 0.24, 1.22], 0xe85c3a, { seed: 2, lumps: 0.8 }));

  // Central barber pole — painted stripes by height, 5 bands.
  scene.add(piece(sd.cylinder(0, 1.05, 0, 0.1, 1.05, 0.04), [-0.16, -0.05, -0.16, 0.16, 2.14, 0.16], 0xf5f0e8, {
    seed: 3, dents: 2, lumps: 0.4,
    paint: (_x, y) => (Math.floor(((y - 0.05) / 2.1) * 5) % 2 === 0 ? 0xf5f0e8 : 0xe85c3a),
  }));

  // Striped cone canopy — 6 wedge stripes painted by angle, single sculpt.
  scene.add(piece(sd.cone(0, 1.82, 0, 1.28, 0.08, 0.72, 0.06), [-1.4, 1.74, -1.4, 1.4, 2.6, 1.4], 0xf5f0e8, {
    seed: 4, lumps: 0.6, dents: 3, floor: null,
    paint: (x, _y, z) => {
      // Divide the cone into 6 wedges by horizontal angle; alternate cream and red.
      const angle = (Math.atan2(z, x) / (Math.PI * 2) + 1) % 1;
      return Math.floor(angle * 6) % 2 === 0 ? 0xf5f0e8 : 0xe85c3a;
    },
  }));

  // Brim ring under the canopy — hides the cone-pole join.
  scene.add(piece(sd.cylinder(0, 1.78, 0, 1.3, 0.04, 0.06), [-1.4, 1.7, -1.4, 1.4, 1.88, 1.4], 0xe85c3a, { seed: 6, lumps: 0.5, dents: 2, floor: null }));

  // Gold ball finial on top of the pole.
  scene.add(piece(sd.sphere(0, 2.52, 0, 0.14), [-0.18, 2.34, -0.18, 0.18, 2.72, 0.18], 0xf5c842, { seed: 5, dents: 0, lumps: 0.5, floor: null }));

  // ── Carousel (everything that rotates) ───────────────────────────────────────
  const N = 4;
  const orbitR = 0.78;
  const carousel = new THREE.Group();
  scene.add(carousel);

  // Suspension arms from the pole top to each bear position, tucked under the canopy.
  const arms = new THREE.Group();
  arms.position.set(0, 1.72, 0);
  carousel.add(arms);
  for (let k = 0; k < N; k++) {
    const a0 = (k / N) * Math.PI * 2;
    const ex = Math.cos(a0) * orbitR * 0.5, ez = Math.sin(a0) * orbitR * 0.5;
    arms.add(piece(
      sd.coil([[0, 0, 0], [ex, 0, ez]], 0.04, 0.03),
      [Math.min(0, ex) - 0.05, -0.05, Math.min(0, ez) - 0.05, Math.max(0, ex) + 0.05, 0.05, Math.max(0, ez) + 0.05],
      0xd4a84b, { seed: 10 + k, lumps: 0.3, floor: null }
    ));
  }

  // Thin vertical pole each bear grips — rises from platform to arm level.
  for (let k = 0; k < N; k++) {
    const a0 = (k / N) * Math.PI * 2;
    const ridePole = piece(
      sd.cylinder(0, 0.9, 0, 0.04, 0.9, 0.02),
      [-0.07, -0.06, -0.07, 0.07, 1.86, 0.07], 0xd4a84b, { seed: 30 + k, lumps: 0.3, dents: 0, floor: null }
    );
    ridePole.position.set(Math.cos(a0) * orbitR, 0.18, Math.sin(a0) * orbitR);
    carousel.add(ridePole);
  }

  // ── Bears ─────────────────────────────────────────────────────────────────────
  // One sculpt function, called 4 times with different seeds so the lumps differ per bear.
  // The bear's foot bottom sits at local y ≈ −0.23 (leg tip at −0.14, radius 0.09).
  // BEAR_BASE is chosen so that even at the lowest point of the bob (BEAR_BASE − BOB_AMP)
  // and maximum squash (factor 0.93), the feet clear the platform top (world y = 0.16):
  //   (0.52 − 0.14) − 0.23 × 0.93 ≈ 0.38 − 0.214 = 0.166 > 0.16  ✓
  const BEAR_BASE = 0.52;

  function makeBear(s) {
    const g = new THREE.Group();
    const bodyShape = sd.ellipsoid(0, 0.28, 0, 0.26, 0.28, 0.24);
    g.add(piece(
      op.blend(0.07, bodyShape,
        sd.capsule([-0.26, 0.38, 0.06], [-0.42, 0.18, 0.12], 0.10, 0.07),   // left arm
        sd.capsule([ 0.26, 0.38, 0.06], [ 0.42, 0.18, 0.12], 0.10, 0.07),   // right arm
        sd.capsule([-0.14, 0.04, 0.12], [-0.16, -0.14, 0.18], 0.10, 0.09),  // left leg
        sd.capsule([ 0.14, 0.04, 0.12], [ 0.16, -0.14, 0.18], 0.10, 0.09), // right leg
      ),
      [-0.55, -0.2, -0.35, 0.55, 0.62, 0.38], 0xc8855a, { seed: s, lumps: 0.7, dents: 3, floor: null }
    ));
    // Cream tummy pressed on with op.skin.
    g.add(piece(
      op.skin(bodyShape, sd.ellipsoid(0, 0.22, 0.18, 0.15, 0.17, 0.2), 0.03, 0.04),
      [-0.2, 0.04, -0.04, 0.2, 0.42, 0.34], 0xf4dfc0, { seed: s + 1, lumps: 0.4, dents: 0, floor: null }
    ));

    // Round head with two ear bumps. The blended shape is kept as a variable so the inner-ear
    // skin can use it as its base — pressing the pink patch onto the actual ear surface rather
    // than the bare head ellipsoid, which would bury the patch inside the brown ear mesh.
    const earL = sd.sphere(-0.15, 0.17, -0.05, 0.10);
    const earR = sd.sphere( 0.15, 0.17, -0.05, 0.10);
    const headBlend = op.blend(0.06, sd.ellipsoid(0, 0, 0, 0.22, 0.20, 0.20), earL, earR);
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.54, 0.06);
    headGroup.add(piece(
      headBlend,
      [-0.38, -0.26, -0.28, 0.38, 0.32, 0.26], 0xc8855a, { seed: s + 2, lumps: 0.6, dents: 2, floor: null }
    ));

    // Pink inner ears: skin pressed onto headBlend, region spheres placed at the front face
    // of each ear (shifted forward in z and outward in x so they sit on the visible surface,
    // not recessed behind it). Bounds extended forward to z = 0.12 to capture that region.
    headGroup.add(piece(
      op.union(
        op.skin(headBlend, sd.sphere(-0.16, 0.18, 0.02, 0.06), 0.025, 0.035),
        op.skin(headBlend, sd.sphere( 0.16, 0.18, 0.02, 0.06), 0.025, 0.035),
      ),
      [-0.30, 0.04, -0.10, 0.30, 0.32, 0.12], 0xf0a8a8, { seed: s + 3, lumps: 0.3, dents: 0, floor: null }
    ));

    // Muzzle.
    headGroup.add(piece(sd.ellipsoid(0, -0.06, 0.18, 0.12, 0.09, 0.10), [-0.16, -0.18, 0.06, 0.16, 0.06, 0.32], 0xf4dfc0, { seed: s + 4, lumps: 0.4, dents: 0, floor: null }));
    // Nose.
    headGroup.add(piece(sd.ellipsoid(0, -0.03, 0.27, 0.05, 0.04, 0.04), [-0.07, -0.09, 0.20, 0.07, 0.03, 0.34], 0x3a2820, { seed: s + 5, dents: 0, lumps: 0.2, floor: null }));
    // Bead eyes.
    for (const side of [-1, 1]) {
      const e = eye(0.06, { pupilSize: 0.7 });
      e.position.set(side * 0.10, 0.06, 0.18);
      e.rotation.y = side * 0.10;
      headGroup.add(e);
    }
    g.add(headGroup);
    return g;
  }

  const bears = [];
  for (let k = 0; k < N; k++) {
    const bear = makeBear(20 + k * 10);
    const a0 = (k / N) * Math.PI * 2;
    bear.position.set(Math.cos(a0) * orbitR, BEAR_BASE, Math.sin(a0) * orbitR);
    // Radially outward facing: at a0 = 0 (bear on +x axis) the bear should face +x,
    // which is rotation.y = π/2 in three.js (model's +z → world +x). At a0 = π/2
    // (bear on +z axis) it should face +z, rotation.y = 0. Formula: π/2 − a0.
    bear.rotation.y = Math.PI / 2 - a0;
    carousel.add(bear);
    bears.push(bear);
  }

  // ── Ground dressing ───────────────────────────────────────────────────────────
  // Background bushes give depth and hide the empty sweep behind the ride.
  function bush(color, r, x, y, z, seed) {
    const balls = [
      [0, 0.5, 0, 0.72], [-0.6, 0.3, 0.1, 0.5], [0.6, 0.32, 0.05, 0.52],
      [-0.25, 0.85, 0, 0.42], [0.35, 0.8, 0.05, 0.40],
    ].map(([a, b, c, q]) => sd.sphere(a * r, b * r, c * r, q * r));
    const m = piece(
      op.noise(op.blend(0.05, ...balls), 9, 0.02, seed),
      [-1.25 * r, -0.35 * r, -0.85 * r, 1.25 * r, 1.4 * r, 0.9 * r],
      color, { seed: 60 + seed, dents: 6, detail: 44, floor: y === 0 ? 0 : null }
    );
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  }

  // Three bushes in a row behind the ride, in receding greens.
  bush(0x7aae62, 0.70, -1.5, 0, -2.0, 1);
  bush(0x8fbc72, 0.62,  0.0, 0, -2.1, 2);
  bush(0x9eca80, 0.60,  1.5, 0, -2.0, 3);
  // Two shorter ones in front-left and front-right to frame the base.
  bush(0x6da258, 0.44, -1.7, 0,  0.5, 4);
  bush(0x78ad62, 0.42,  1.7, 0,  0.6, 5);

  // Grass tufts close to the camera and around the platform for foreground depth.
  function tuft(x, z, seed) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.add(
      piece(sd.coil([[0, 0.04, 0], [ 0.04, 0.30, 0.02]], 0.03, 0.01), [-0.06, -0.02, -0.04, 0.10, 0.36, 0.08], 0x7aab58, { seed, lumps: 0.4 }),
      piece(sd.coil([[0, 0.04, 0], [-0.04, 0.26, 0.02]], 0.03, 0.01), [-0.10, -0.02, -0.04, 0.02, 0.32, 0.08], 0x6a9a4c, { seed: seed + 1, lumps: 0.4 }),
      piece(sd.coil([[0, 0.04, 0], [ 0.06, 0.20, -0.03]], 0.025, 0.01), [-0.02, -0.02, -0.10, 0.12, 0.26, 0.04], 0x82b560, { seed: seed + 2, lumps: 0.4 }),
    );
    scene.add(g);
  }
  tuft(-1.6,  0.6, 40);
  tuft( 1.5,  0.8, 43);
  tuft(-1.4, -0.8, 46);
  tuft( 1.6, -0.6, 49);
  // Extra tufts further out to fill the wider frame.
  tuft(-2.2,  0.2, 52);
  tuft( 2.1,  0.3, 55);
  tuft(-0.4,  1.6, 58);
  tuft( 0.5,  1.5, 61);

  // Small clay flowers: a flat petal ring around a yellow bead centre.
  function flower(x, z, color, seed) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    // Five petals radiating from centre.
    for (let i = 0; i < 5; i++) {
      const fa = (i / 5) * Math.PI * 2;
      const petal = piece(sd.ellipsoid(Math.cos(fa) * 0.07, 0.04, Math.sin(fa) * 0.07, 0.06, 0.03, 0.04),
        [-0.16, -0.02, -0.16, 0.16, 0.10, 0.16], color, { seed: seed + i, dents: 0, lumps: 0.5 });
      g.add(petal);
    }
    // Yellow centre bead.
    const centre = piece(sd.sphere(0, 0.06, 0, 0.045), [-0.06, -0.01, -0.06, 0.06, 0.12, 0.06], 0xf5c842, { seed: seed + 5, dents: 0, lumps: 0.3 });
    g.add(centre);
    scene.add(g);
  }
  flower(-1.9, -0.3, 0xf07050, 70);
  flower( 1.85, 0.1, 0xf0c040, 76);
  flower(-0.8,  1.4, 0xe87880, 82);
  flower( 0.9,  1.3, 0x90c870, 88);

  // Pebbles scattered around the base.
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + 0.3, r = 1.38 + 0.12 * (i % 2);
    const pebble = piece(sd.ellipsoid(0, 0.06, 0, 0.09 + 0.03 * (i % 3), 0.06, 0.07), [-0.16, -0.04, -0.12, 0.16, 0.16, 0.12], 0x9e9488, { seed: 50 + i });
    pebble.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    scene.add(pebble);
  }

  // ── Animation ─────────────────────────────────────────────────────────────────
  // Loop closure proof:
  //   • carousel.rotation.y = (t / 6) * 2π  →  at t=6: 2π ≡ 0  ✓
  //   • bob uses sin((t / 3) * 2π)           →  period 3 s, 2 full cycles in 6 s  ✓
  //   • phase offset k * 2π/4 shifts each bear around the cycle but keeps the period  ✓
  const BOB_AMP = 0.14;

  return {
    resize: fit,
    update(t) {
      carousel.rotation.y = (t / 6) * Math.PI * 2;

      for (let k = 0; k < N; k++) {
        const phase = (k / N) * Math.PI * 2;
        const sinVal = Math.sin((t / 3) * Math.PI * 2 + phase);
        // BEAR_BASE used here exactly as in bear.position.set so the base is consistent.
        bears[k].position.y = BEAR_BASE + BOB_AMP * sinVal;
        // Stretch at the top of the bob (sinVal > 0), squash at the bottom (sinVal < 0).
        kit.squash(bears[k], 1 + 0.07 * sinVal);
      }
    },
    subject: carousel,
  };
}
