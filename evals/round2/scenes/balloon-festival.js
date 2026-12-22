// "A hot air balloon festival over hills, wide 16:9 loop."
// Rolling clay hills in three rows fading into haze: patchwork fields, hedgerows, trees, a little village.
// Seven balloons in different patterns at different depths, each bobbing and drifting on its own phase,
// with burners that flare now and then. Clouds hung in the sky, a flock of birds crossing once a loop.
// Everything repeats over 6 s: bobs use periods of 6, 3 or 2 s; the birds cross once.

export const meta = {
  size: [1920, 1080], fps: 12, seconds: 6, loop: true, light: 'morning',
  set: { backdrop: 0xb4d6e6, size: 16, back: 9, shadowSize: 6, pool: 0 },
  lens: { focus: 0.45, band: 0.5, blur: 1.6, vignette: 0.2 },
};

export function build({ THREE, kit, scene, camera, aspect, set }) {
  const { sd, op, piece, paintGeometry, clay } = kit;
  const fit = (a) => kit.frame(camera, a, { target: [0, 2.4, 0], dir: [0, 0.1, 1], tallDir: [0, 0.1, 1], width: a >= 1 ? 11 : 5.5, height: 6, fov: 32, tallFov: 42 });
  fit(aspect);
  const SKY = 0xb4d6e6;
  set.backdrop.visible = false; scene.background = new THREE.Color(SKY); scene.fog = new THREE.Fog(SKY, 14, 42);
  // a big ground of grass clay under all the hills, out to the haze
  const groundM = new THREE.Mesh(new THREE.PlaneGeometry(80, 60, 40, 30).rotateX(-Math.PI / 2), clay(0x7ea65a, { scale: 1.5 }));
  groundM.position.set(0, -0.02, -20); groundM.receiveShadow = true; scene.add(groundM);

  // ---- Hills: three rows of mounds. Each mound gets a patchwork of field strips pressed on as skins.
  const GREENS = [0x7fae58, 0x93bb62, 0x6f9f50], FIELDS = [0xc8b866, 0xa9c46a, 0xd3c27a, 0x8fb45c];
  const hill = (x, z, rx, ry, rz, col, seed, fields = true) => {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const m = op.intersect(sd.ellipsoid(0, -ry * 0.25, 0, rx, ry, rz), sd.box(0, ry, 0, rx + 1, ry, rz + 1, 0));
    const bounds = [-rx - 0.1, -0.05, -rz - 0.1, rx + 0.1, ry * 0.8 + 0.1, rz + 0.1];
    if (!fields) { g.add(piece(m, bounds, col, { seed, lumps: 1.4, dents: 3, detail: 20 / Math.max(1, rx / 3), material: { scale: 2 } })); scene.add(g); return g; }
    // Fields: slanted strips across the hill in two colours, painted on (one sculpt, no gaps at the edges), with
    // hedgerows as low ridges raised out of the hill itself between them.
    const u = (x2, z2) => (x2 * 0.8 + z2 * 0.3 + seed) / 1.3;
    const ridged = (x2, y2, z2) => { const w = Math.abs(u(x2, z2) - Math.round(u(x2, z2))) * 1.3; return m(x2, y2, z2) - 0.045 * Math.max(0, 1 - (w / 0.06) ** 2); };
    const hedgeC = new THREE.Color(0x4f7a3a), fieldC = [FIELDS[seed % 4], FIELDS[(seed + 1) % 4], col].map((c) => new THREE.Color(c)), out = new THREE.Color();
    const paint = (x2, y2, z2) => {
      const v = u(x2, z2), k = ((Math.floor(v) % 3) + 3) % 3, w = Math.abs(v - Math.round(v)) * 1.3;
      // blend into the hedge over a few cells, so the edge reads as a soft ridge and not a staircase
      const h = y2 > 0.04 ? 1 - THREE.MathUtils.smoothstep(w, 0.03, 0.08) : 0;
      return out.copy(fieldC[k]).lerp(hedgeC, h);
    };
    g.add(piece(ridged, bounds, col, { seed, lumps: 1.4, dents: 3, detail: 20 / Math.max(1, rx / 3), material: { scale: 2 }, paint }));
    scene.add(g); return g;
  };
  // far row
  hill(-8, -14, 7, 2.8, 3, 0x86a88e, 11, false); hill(3, -15, 8, 3.4, 3, 0x7f9f8a, 12, false); hill(13, -13, 6, 2.6, 3, 0x86a88e, 13, false);
  // middle row
  hill(-6.5, -6.5, 5, 1.9, 2.4, GREENS[1], 21); hill(2.5, -7.5, 5.5, 2.3, 2.6, GREENS[0], 22); hill(10, -6, 4.5, 1.7, 2.2, GREENS[1], 23);
  // near row: a long low hill across the bottom of the frame, the launch field
  hill(0, 1.2, 9, 1.0, 3.2, GREENS[2], 31, false);

  // Trees: a trunk and three balls of canopy, cloned about.
  const tree = new THREE.Group();
  tree.add(piece(sd.capsule([0, 0, 0], [0, 0.45, 0], 0.06, 0.045), [-0.08, -0.01, -0.08, 0.08, 0.5, 0.08], 0x6e4a33, { seed: 40, lumps: 0.4, dents: 1, detail: 100 }));
  tree.add(piece(op.blend(0.08, sd.sphere(0, 0.62, 0, 0.26), sd.sphere(0.17, 0.52, 0.04, 0.19), sd.sphere(-0.16, 0.54, -0.03, 0.2)), [-0.4, 0.28, -0.3, 0.4, 0.9, 0.3], 0x4f8040, { seed: 41, lumps: 2, dents: 2, detail: 55 }));
  const treeAt = (x, y, z, s) => { const t = tree.clone(); t.position.set(x, y, z); t.scale.setScalar(s); t.rotation.y = x * 3; scene.add(t); };
  [[-5.2, 0.62, -0.6, 1.1], [-4.6, 0.55, -0.2, 0.9], [4.3, 0.6, -0.5, 1.0], [5.6, 0.5, 0.0, 1.2], [6.2, 0.4, 0.4, 0.8]].forEach((a) => treeAt(...a));
  [[-4.5, 1.25, -5.3, 1.1], [-3.7, 1.0, -5.0, 0.9], [0.8, 1.6, -6.0, 1.2], [5.2, 1.1, -6.4, 1.0], [8.4, 1.2, -5.0, 1.1], [-8.6, 0.7, -5.4, 1.0]].forEach((a) => treeAt(...a));

  // A little village on the middle-right hill: cottages with red roofs and a church spire.
  const cottage = new THREE.Group();
  cottage.add(piece(sd.box(0, 0.12, 0, 0.16, 0.12, 0.12, 0.02), [-0.18, -0.01, -0.14, 0.18, 0.25, 0.14], 0xf1e6d0, { seed: 50, lumps: 0.4, dents: 1, detail: 110 }));
  cottage.add(piece(op.intersect(op.rotateZ(sd.box(0, 0, 0, 0.14, 0.14, 0.15, 0.015), Math.PI / 4), sd.box(0, 0.12, 0, 0.3, 0.12, 0.2, 0)), [-0.2, -0.01, -0.17, 0.2, 0.22, 0.17], 0xb8483a, { seed: 51, lumps: 0.3, dents: 0, detail: 160, floor: null }));
  cottage.children[1].position.y = 0.23;
  [[3.6, 1.95, -6.3, 0], [4.05, 1.85, -6.1, 1], [3.2, 1.9, -6.0, 2], [4.4, 1.7, -5.8, 3]].forEach(([x, y, z, k]) => { const c = cottage.clone(); c.position.set(x, y, z); c.rotation.y = k * 0.7; scene.add(c); });
  const church = piece(op.blend(0.02, sd.box(0, 0.25, 0, 0.1, 0.25, 0.1, 0.015), sd.cone(0, 0.5, 0, 0.11, 0.0, 0.32)), [-0.13, -0.01, -0.13, 0.13, 0.84, 0.13], 0xe6dcc6, { seed: 52, lumps: 0.3, dents: 1, detail: 160 });
  church.position.set(2.8, 1.98, -6.5); scene.add(church);

  // ---- Balloons: one teardrop split into slices of two colours, a band round the equator in a third,
  // a burner flame under the mouth, and a basket on ropes. The group's origin is the basket floor.
  const envelope = op.blend(0.25, sd.sphere(0, 1.25, 0, 0.55), sd.cone(0, 0.47, 0, 0.12, 0.3, 0.6));
  const B = [-0.62, 0.38, -0.62, 0.62, 1.84, 0.62];
  const slices = (n, sign) => (x, y, z) => sign * Math.sin(n * Math.atan2(z, x)) * Math.hypot(x, z) / n + 0.006;
  const bands = (lo, hi) => (x, y, z) => Math.max(lo - y, y - hi);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffb040, toneMapped: false });
  const flameGeo = new THREE.ConeGeometry(0.05, 0.16, 12).translate(0, 0.08, 0);
  // Every balloon is the same shape: sculpt the envelope, the ring, the basket and the ropes once, then give each
  // balloon a painted copy of the envelope (its panels and band) and clones of the rest.
  const envMesh = piece(envelope, B, 0xffffff, { seed: 60, lumps: 0.5, dents: 2, detail: 70, floor: null });
  const ring = piece(sd.torus(0, 0.46, 0, 0.13, 0.03), [-0.2, 0.4, -0.2, 0.2, 0.52, 0.2], 0x8a5a3c, { seed: 63, lumps: 0, dents: 0, detail: 160, floor: null });
  const basket = op.carve(0.02, sd.box(0, 0.1, 0, 0.13, 0.1, 0.13, 0.035), sd.box(0, 0.22, 0, 0.1, 0.06, 0.1, 0.02));
  const basketMesh = piece(basket, [-0.18, -0.01, -0.18, 0.18, 0.24, 0.18], 0xb98552, { seed: 64, dents: 0, detail: 150, floor: null, material: { detail: 1.8, scale: 9 } });
  const ropes = piece(op.union(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => sd.capsule([x * 0.12, 0.2, z * 0.12], [x * 0.09, 0.48, z * 0.09], 0.009))), [-0.16, 0.17, -0.16, 0.16, 0.52, 0.16], 0x6b4e3d, { seed: 65, lumps: 0, dents: 0, detail: 220, floor: null });
  const makeBalloon = (a, b, band, n, seed) => {
    const g = new THREE.Group();
    const ca = new THREE.Color(a), cb = new THREE.Color(b), cc = band ? new THREE.Color(band) : null;
    const env = new THREE.Mesh(paintGeometry(envMesh.geometry.clone(), (x, y, z) => (cc && y > 1.05 && y < 1.22 ? cc : slices(n, 1)(x, y, z) < 0 ? ca : cb)), envMesh.material);
    env.castShadow = env.receiveShadow = true; env.rotation.y = seed;      // turn each so the panels don't line up
    g.add(env, ring.clone(), basketMesh.clone(), ropes.clone());
    const flame = new THREE.Mesh(flameGeo, flameMat); flame.position.y = 0.3; flame.castShadow = false; g.add(flame); g.userData.flame = flame;
    return g;
  };
  const CREAM = 0xf6e7c8;
  const designs = [
    [0xe5533d, CREAM, null, 4], [0x3f7fc0, 0xf2c043, null, 6], [0x5aa364, CREAM, 0xe5533d, 5], [0xe88a3a, 0xf2c043, null, 4],
    [0x8a5fb8, CREAM, 0xf2c043, 6], [0xd9483b, 0x3f7fc0, CREAM, 4], [0xf2c043, 0xe5533d, null, 8],
  ];
  // [x, y, z, scale, bob period, phase, drift]
  const places = [
    [0.4, 2.2, 1.4, 1.35, 6, 0.0, 0.25], [-3.3, 3.0, -1.0, 1.05, 3, 0.4, 0.2], [3.9, 2.8, -1.8, 1.0, 6, 2.1, 0.3], [-1.6, 4.0, -5.0, 0.9, 3, 1.3, 0.2],
    [1.8, 4.7, -8.0, 0.9, 6, 3.7, 0.3], [-6.6, 4.2, -7.5, 0.95, 2, 0.9, 0.15], [6.8, 3.8, -4.0, 0.95, 3, 2.6, 0.2],
  ];
  const balloons = places.map((p, i) => { const [a, b, band, n] = designs[i]; const g = makeBalloon(a, b, band, n, 60 + i * 10); g.position.set(p[0], p[1], p[2]); g.scale.setScalar(p[3]); g.rotation.y = i * 0.8; scene.add(g); return { g, p }; });

  // One balloon still on the launch field, half filled and lying on its side: the crown end has caught some air
  // and lifts off the grass, the rest lies slack in long folds (op.folds) towards the mouth, where the basket lies
  // tipped. Panels painted on by angle round the balloon's long axis.
  const slack = op.folds(op.intersect(op.blend(0.3,
      sd.ellipsoid(-0.5, 0.42, 0, 0.5, 0.42, 0.48),          // the part with air in it
      sd.ellipsoid(0.3, 0.1, 0, 0.62, 0.1, 0.36),            // the slack part, lying flat
      sd.capsule([0.7, 0.07, 0], [0.92, 0.06, 0], 0.07, 0.06)), // gathered at the mouth
    sd.box(0, 0.5, 0, 1.2, 0.5, 0.8, 0.01)), [0, 0, 1], 0.11, 0.03, 7);
  const panels = (x, y, z) => (Math.sin(8 * Math.atan2(z, y - 0.12) + 0.4) > 0 ? 0x4aa0a0 : CREAM);
  const lyingG = new THREE.Group();
  lyingG.add(piece(slack, [-1.0, -0.01, -0.55, 1.02, 0.72, 0.55], 0, { seed: 140, lumps: 0.6, dents: 2, detail: 60, paint: panels }));
  lyingG.add(piece(sd.torus(0, 0, 0, 0.075, 0.018), [-0.1, -0.03, -0.1, 0.1, 0.03, 0.1], 0x8a5a3c, { seed: 141, lumps: 0, dents: 0, detail: 160, floor: null }));
  lyingG.children.at(-1).rotation.z = Math.PI / 2; lyingG.children.at(-1).position.set(0.99, 0.07, 0);   // the mouth ring
  const tipped = basketMesh.clone(); tipped.rotation.z = -1.35; tipped.position.set(1.06, 0.15, 0.04); lyingG.add(tipped);
  lyingG.position.set(-2.6, 0.86, 1.7); lyingG.rotation.y = 0.45; scene.add(lyingG);

  // On the launch field: a striped marquee, peg people, and a row of fence posts.
  const tent = new THREE.Group(); tent.position.set(3.4, 0.9, 1.4); tent.rotation.y = -0.3; scene.add(tent);
  const wallF = sd.cylinder(0, 0.22, 0, 0.5, 0.22, 0.02), roofF = op.intersect(op.blend(0.06, sd.ellipsoid(0, 0.42, 0, 0.6, 0.42, 0.6), sd.sphere(0, 0.84, 0, 0.05)), sd.box(0, 0.7, 0, 0.7, 0.28, 0.7, 0.02));   // a peaked dome
  const stripes = (x, y, z) => (slices(8, 1)(x, y, z) < 0 ? 0xd9483b : 0xf6efe0);
  tent.add(piece(wallF, [-0.53, -0.01, -0.53, 0.53, 0.46, 0.53], 0xf6efe0, { seed: 150, lumps: 0.5, dents: 1, detail: 80, paint: stripes }));
  tent.add(piece(roofF, [-0.63, 0.4, -0.63, 0.63, 0.9, 0.63], 0xd9483b, { seed: 152, lumps: 0.5, dents: 1, detail: 90, floor: null, paint: stripes }));
  tent.add(piece(sd.capsule([0, 0.84, 0], [0, 1.05, 0], 0.012), [-0.03, 0.82, -0.03, 0.03, 1.08, 0.03], 0x6b4e3d, { seed: 154, lumps: 0, dents: 0, detail: 260, floor: null }));
  const pennant = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 6).rotateZ(-Math.PI / 2).translate(0.08, 1.0, 0), clay(0xf2c043)); tent.add(pennant);
  const person = (body, seed) => { const g = new THREE.Group();
    g.add(piece(op.blend(0.03, sd.capsule([0, 0.06, 0], [0, 0.2, 0], 0.07, 0.055), sd.cone(0, 0, 0, 0.08, 0.06, 0.12)), [-0.1, -0.01, -0.1, 0.1, 0.28, 0.1], body, { seed, lumps: 0.4, dents: 0, detail: 200 }));
    g.add(piece(sd.sphere(0, 0.33, 0, 0.065), [-0.08, 0.25, -0.08, 0.08, 0.41, 0.08], 0xe8b996, { seed: seed + 1, lumps: 0.3, dents: 0, detail: 220, floor: null }));
    return g; };
  [[-1.2, 0.98, 2.4, 0x3f7fc0], [-0.85, 0.98, 2.55, 0xf2c043], [2.4, 0.97, 2.1, 0x5aa364], [2.75, 0.97, 2.25, 0xd9483b], [-4.4, 0.85, 1.3, 0x8a5fb8]].forEach(([x, y, z, c], i) => { const p = person(c, 160 + i * 2); p.position.set(x, y, z); p.scale.setScalar(1.2); scene.add(p); });
  const post = piece(op.union(sd.capsule([0, 0, 0], [0, 0.22, 0], 0.025), sd.capsule([0, 0.16, 0], [0.6, 0.16, 0], 0.015)), [-0.04, -0.01, -0.04, 0.64, 0.25, 0.04], 0x8a6a48, { seed: 170, lumps: 0.3, dents: 0, detail: 130 });
  for (let i = 0; i < 12; i++) { const x = -6.6 + i * 0.6; const q = post.clone(); q.position.set(x, 0.62 + 0.16 * Math.cos(x / 9 * 1.3), -0.6); scene.add(q); }

  // Clouds hung in the sky: lumpy flattened blobs.
  const cloudF = op.blend(0.25, sd.ellipsoid(0, 0, 0, 0.8, 0.3, 0.4), sd.sphere(-0.4, 0.12, 0, 0.32), sd.sphere(0.3, 0.18, 0.05, 0.38), sd.sphere(0.7, 0.02, 0, 0.25));
  const cloud = piece(cloudF, [-1.1, -0.35, -0.5, 1.05, 0.62, 0.5], 0xfbf8f2, { seed: 200, lumps: 1.5, dents: 1, detail: 50, floor: null });
  const clouds = [[-5.2, 6.0, -6, 1.3], [4.8, 6.5, -9, 1.6], [-0.5, 7.2, -12, 1.8], [8.8, 5.4, -10, 1.2]].map(([x, y, z, s]) => { const c = cloud.clone(); c.position.set(x, y, z); c.scale.setScalar(s); scene.add(c); return [c, x]; });

  // Birds: little clay ticks that cross the sky once a loop.
  const birdF = op.union(sd.capsule([0, 0, 0], [-0.1, 0.05, -0.02], 0.016, 0.008), sd.capsule([0, 0, 0], [0.1, 0.05, -0.02], 0.016, 0.008));
  const bird = piece(birdF, [-0.13, -0.03, -0.04, 0.13, 0.08, 0.02], 0x3a3a40, { seed: 210, lumps: 0, dents: 0, detail: 300, floor: null });
  const birds = [0, 1, 2, 3].map((k) => { const b = bird.clone(); scene.add(b); return b; });

  return {
    resize: fit,
    update(t) {
      balloons.forEach(({ g, p }, i) => {
        const w = (t / p[4]) * Math.PI * 2 + p[5];
        g.position.set(p[0] + p[6] * Math.sin((t / 6) * Math.PI * 2 + i), p[1] + 0.18 * Math.sin(w), p[2]);
        g.rotation.z = 0.03 * Math.sin(w + 0.8);
        // the burner flares for a third of a second, at a different moment for each balloon
        const f = ((t + i * 0.83) % 3) / 3;
        g.userData.flame.visible = f < 0.11;
        g.userData.flame.scale.set(1, 0.8 + 3 * f, 1);
      });
      clouds.forEach(([c, x], i) => (c.position.x = x + 0.15 * Math.sin((t / 6) * Math.PI * 2 + i * 1.7)));
      // the flock flies left to right across the sky once a loop, wings flapping on twos
      birds.forEach((b, k) => {
        const u = ((t / 6) + k * 0.025) % 1;
        b.position.set(-9 + u * 18 + (k % 2) * 0.25, 5.4 + 0.25 * k + 0.1 * Math.sin(u * 9), -3 - k * 0.2);
        b.scale.set(1.3, 1.3 * (Math.floor(t * 6 + k) % 2 ? 1 : -0.5), 1.3);
      });
    },
  };
}
