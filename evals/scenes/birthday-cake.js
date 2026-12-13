// "A birthday cake with candles flickering, still, studio light."
// A two-tier cake on a cake stand: pink icing with a piped bead border, drips of chocolate from the top, sprinkles,
// strawberries, and five striped candles with flames. A held still in studio light; the flames get a little shape.
// Behind: a stack of plates, a wrapped present and a party hat out of focus.

export const meta = {
  size: [1920, 1080], fps: 12, seconds: 2, loop: true, light: 'studio',
  set: { backdrop: 0xe9dccd, size: 5, back: 2.2 },
  lens: { focus: 0.5, band: 0.22, blur: 2.4 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, clay } = kit;
  const fit = (a) => kit.frame(camera, a, { target: [0, 0.88, 0], dir: [0.15, 0.36, 1], tallDir: [0.15, 0.42, 1], width: a >= 1 ? 3.15 : 2.0, height: 2.3, fov: 30, tallFov: 38 });
  fit(aspect);

  // Table: a cloth-covered surface, plane over the sweep floor.
  const table = piece(sd.box(0, 0.03, 0, 2.4, 0.03, 1.3, 0.03), [-2.45, -0.01, -1.35, 2.45, 0.07, 1.35], 0xf3efe6, { seed: 1, lumps: 0.6, dents: 2, detail: 26, material: { scale: 3, detail: 1.4 } });
  scene.add(table);
  const T = 0.06;

  // Cake stand: a foot, a stem and a plate.
  const stand = piece(op.blend(0.05, sd.cylinder(0, 0.03, 0, 0.32, 0.03, 0.02), sd.capsule([0, 0.03, 0], [0, 0.26, 0], 0.07, 0.05), sd.cylinder(0, 0.29, 0, 0.78, 0.025, 0.02)), [-0.82, -0.01, -0.82, 0.82, 0.33, 0.82], 0x9fc7c2, { seed: 2, lumps: 0.4, dents: 1, detail: 70, material: { shine: 0.6 } });
  stand.position.y = T; scene.add(stand);
  const B = T + 0.315;

  // Tiers: icing cylinders with a sagging bead border at the base and chocolate drips from the top edge.
  const PINK = 0xf1b3c0, CREAM = 0xfbf3e4, CHOC = 0x6a3d27;
  const tier = (r, h, y, seed) => {
    const g = new THREE.Group(); g.position.y = y;
    const body = sd.cylinder(0, h / 2, 0, r, h / 2, 0.04);
    g.add(piece(body, [-r - 0.04, -0.01, -r - 0.04, r + 0.04, h + 0.02, r + 0.04], PINK, { seed, lumps: 0.6, dents: 2, detail: 60, floor: null, material: { shine: 0.35 } }));
    // drips: a cap on top plus runs of different lengths down the side
    const drips = [];
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + seed, len = 0.06 + 0.1 * ((i * 7 + seed) % 5) / 4; drips.push(sd.capsule([Math.cos(a) * r, h - 0.02, Math.sin(a) * r], [Math.cos(a) * r, h - len, Math.sin(a) * r], 0.035, 0.03)); }
    const cap = op.blend(0.03, sd.cylinder(0, h + 0.005, 0, r + 0.01, 0.02, 0.02), ...drips);
    g.add(piece(op.skin(body, cap, 0.022, 0.03), [-r - 0.07, h * 0.3, -r - 0.07, r + 0.07, h + 0.05, r + 0.07], CHOC, { seed: seed + 1, lumps: 0.4, dents: 0, detail: 70, floor: null, material: { shine: 0.7 } }));
    // piped bead border at the base
    const beads = []; const n = Math.round(2 * Math.PI * (r + 0.01) / 0.062);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; beads.push(sd.sphere(Math.cos(a) * (r + 0.01), 0.033, Math.sin(a) * (r + 0.01), 0.036)); }
    g.add(piece(op.blend(0.01, ...beads), [-r - 0.06, -0.01, -r - 0.06, r + 0.06, 0.08, r + 0.06], CREAM, { seed: seed + 2, lumps: 0.3, dents: 0, detail: 80, floor: null }));
    return g;
  };
  const t1 = tier(0.66, 0.42, B, 10); scene.add(t1);
  const t2 = tier(0.42, 0.34, B + 0.44, 20); scene.add(t2);
  const TOP = B + 0.44 + 0.36;

  // Sprinkles on both tops: short rolled capsules in five colours.
  const spCols = [0xf2d04a, 0x5fb3d9, 0xffffff, 0x8ad07a, 0xe8615a];
  const spMats = spCols.map((c) => clay(c, { shine: 0.5, detail: 0.5 }));
  const spGeo = new THREE.CapsuleGeometry(0.008, 0.026, 3, 6);
  const sprinkle = (y, r, count, seed) => { for (let i = 0; i < count; i++) { const a = i * 2.39996 + seed, d = Math.sqrt((i + 0.5) / count) * r; const m = new THREE.Mesh(spGeo, spMats[i % 5]); m.position.set(Math.cos(a) * d, y, Math.sin(a) * d); m.rotation.set(Math.PI / 2, 0, a * 3.1); scene.add(m); } };
  sprinkle(TOP + 0.02, 0.36, 70, 1);
  // ring of sprinkles on the lower tier's exposed top
  for (let i = 0; i < 60; i++) { const a = i * 2.39996, d = 0.47 + 0.15 * ((i * 0.618) % 1); const m = new THREE.Mesh(spGeo, spMats[i % 5]); m.position.set(Math.cos(a) * d, B + 0.445, Math.sin(a) * d); m.rotation.set(Math.PI / 2, 0, a * 2.3); scene.add(m); }

  // Strawberries round the lower tier's top edge, cut in half side down.
  const berry = new THREE.Group();
  const berryF = op.blend(0.04, sd.ellipsoid(0, 0.05, 0, 0.058, 0.05, 0.058), sd.cone(0, 0.05, 0, 0.052, 0.018, 0.075));
  berry.add(piece(berryF, [-0.07, -0.01, -0.07, 0.07, 0.15, 0.07], 0xc8323a, { seed: 30, lumps: 0.5, dents: 0, detail: 200, floor: null, material: { shine: 0.7 } }));
  // seeds: little pale flecks pressed into the skin
  const seedPat = (x, y, z) => { const k = 150; const v = Math.sin(x * k) * Math.sin(y * k * 1.1 + 1) * Math.sin(z * k + 2); return 0.8 - Math.abs(v); };
  berry.add(piece(op.skin(berryF, (x, y, z) => seedPat(x, y, z) * 0.02, 0.004, 0.003), [-0.07, 0.0, -0.07, 0.07, 0.14, 0.07], 0xf2d27a, { seed: 32, lumps: 0, dents: 0, detail: 260, floor: null }));
  const leafF = op.union(...[0, 1, 2, 3, 4].map((j) => { const a = j / 5 * Math.PI * 2; return sd.ellipsoid(Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03, 0.03, 0.008, 0.014); }));
  const leaf = piece(leafF, [-0.07, -0.02, -0.07, 0.07, 0.02, 0.07], 0x4f8a3a, { seed: 31, lumps: 0.3, dents: 0, detail: 260, floor: null }); leaf.position.y = 0.01; berry.add(leaf);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.2; const b = berry.clone(); b.position.set(Math.cos(a) * 0.55, B + 0.44, Math.sin(a) * 0.55); b.rotation.z = 0.2 * Math.sin(i * 1.7); scene.add(b); }

  // Candles: striped sticks with a wick and a flame. Five on the top tier.
  const candleF = sd.capsule([0, 0, 0], [0, 0.26, 0], 0.024);
  const stripe = op.skin(candleF, (x, y, z) => { const u = (y + Math.atan2(z, x) * 0.03) / 0.05; return (Math.abs(u - Math.floor(u) - 0.5) - 0.22) * 0.05; }, 0.006, 0.004);
  const candleCols = [[0xf6f0e2, 0x5fa8d9], [0xf6f0e2, 0xe8615a], [0xf6f0e2, 0x8ac46a], [0xf6f0e2, 0xf2c04a], [0xf6f0e2, 0xb07ad0]];
  const flameMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const coreMat = new THREE.MeshStandardMaterial({ color: 0xfff0b0, emissive: 0xffe070, emissiveIntensity: 1.3 });
  // a soft halo round each flame: additive, so its black edge adds nothing
  const haloTex = (() => { const c = new Uint8Array(64 * 64 * 4); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot(x - 31.5, y - 31.5) / 32, v = Math.max(0, 1 - d) ** 2.2; const i = (y * 64 + x) * 4; c[i] = 255 * v; c[i + 1] = 170 * v; c[i + 2] = 70 * v; c[i + 3] = 255; } const tx = new THREE.DataTexture(c, 64, 64); tx.needsUpdate = true; return tx; })();
  const haloMat = new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 });
  const flameGeo = new THREE.SphereGeometry(0.03, 20, 14); const pos = flameGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / 0.03; const k = y > 0 ? 1 - 0.75 * y : 1; pos.setX(i, pos.getX(i) * k); pos.setZ(i, pos.getZ(i) * k); pos.setY(i, pos.getY(i) * (y > 0 ? 2.4 : 1)); }
  flameGeo.computeVertexNormals();
  // colour runs from a pale yellow root to an orange tip
  const fc = new Float32Array(pos.count * 3); const root = new THREE.Color(0xfff1b8), mid = new THREE.Color(0xffc23e), tip = new THREE.Color(0xff7418);
  for (let i = 0; i < pos.count; i++) { const u = Math.min(1, Math.max(0, (pos.getY(i) + 0.03) / 0.102)); const c = u < 0.45 ? root.clone().lerp(mid, u / 0.45) : mid.clone().lerp(tip, (u - 0.45) / 0.55); fc[i * 3] = c.r; fc[i * 3 + 1] = c.g; fc[i * 3 + 2] = c.b; }
  flameGeo.setAttribute('color', new THREE.BufferAttribute(fc, 3));
  const flames = [];
  candleCols.forEach(([base, band], i) => {
    const g = new THREE.Group();
    const a = i / 5 * Math.PI * 2 + 0.6, d = i === 4 ? 0 : 0.22;
    g.position.set(i === 4 ? 0 : Math.cos(a) * d, TOP, i === 4 ? 0 : Math.sin(a) * d);
    g.add(piece(candleF, [-0.03, -0.03, -0.03, 0.03, 0.29, 0.03], base, { seed: 40 + i, lumps: 0.2, dents: 0, detail: 260, floor: null, material: { wax: 0.6 } }));
    g.add(piece(stripe, [-0.035, -0.02, -0.035, 0.035, 0.29, 0.035], band, { seed: 45 + i, lumps: 0.1, dents: 0, detail: 280, floor: null }));
    const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.03, 6), new THREE.MeshStandardMaterial({ color: 0x2a221c })); wick.position.y = 0.295; g.add(wick);
    const f = new THREE.Group(); f.position.y = 0.335;
    const outer = new THREE.Mesh(flameGeo, flameMat); outer.castShadow = false; f.add(outer);
    const halo = new THREE.Sprite(haloMat); halo.scale.setScalar(0.22); halo.position.y = 0.35; g.add(halo);
    g.add(f); scene.add(g); flames.push(f);
  });
  const glow = new THREE.PointLight(0xffb458, 1.6, 2.2, 1.5); glow.position.set(0, TOP + 0.4, 0); scene.add(glow);

  // Behind, out of focus: a present with a ribbon, a party hat and a stack of plates.
  const present = new THREE.Group(); present.position.set(1.35, T, -0.75); present.rotation.y = -0.4; scene.add(present);
  const boxF = sd.box(0, 0.22, 0, 0.26, 0.22, 0.26, 0.03);
  present.add(piece(boxF, [-0.3, -0.01, -0.3, 0.3, 0.46, 0.3], 0x5f8ec4, { seed: 50, lumps: 0.4, dents: 1, detail: 60 }));
  present.add(piece(op.skin(boxF, op.union(sd.box(0, 0.22, 0, 0.05, 0.3, 0.4, 0.01), sd.box(0, 0.22, 0, 0.4, 0.3, 0.05, 0.01)), 0.015, 0.01), [-0.3, -0.01, -0.3, 0.3, 0.47, 0.3], 0xf2c04a, { seed: 51, lumps: 0.2, dents: 0, detail: 70 }));
  const loopPts = (s) => { const p = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; p.push([s * (0.07 - 0.07 * Math.cos(a)), 0.45 + 0.06 * Math.sin(a) + 0.05 * (1 - Math.cos(a)) / 2, 0]); } return p; };
  present.add(piece(op.union(sd.coil(loopPts(1), 0.018), sd.coil(loopPts(-1), 0.018), sd.sphere(0, 0.455, 0, 0.03)), [-0.18, 0.4, -0.04, 0.18, 0.58, 0.04], 0xf2c04a, { seed: 52, lumps: 0.2, dents: 0, detail: 160, floor: null }));
  const hat = new THREE.Group(); hat.position.set(-1.35, T, -0.55); hat.rotation.z = 0.08; scene.add(hat);
  const hatF = sd.cone(0, 0, 0, 0.2, 0.01, 0.55);
  hat.add(piece(hatF, [-0.22, -0.01, -0.22, 0.22, 0.57, 0.22], 0xe8615a, { seed: 53, lumps: 0.3, dents: 1, detail: 80 }));
  hat.add(piece(op.skin(hatF, (x, y, z) => { const u = y / 0.12; return (Math.abs(u - Math.floor(u) - 0.5) - 0.2) * 0.12; }, 0.012, 0.01), [-0.23, 0.02, -0.23, 0.23, 0.5, 0.23], 0xf6f0e2, { seed: 54, lumps: 0.2, dents: 0, detail: 90 }));
  hat.add(piece(sd.sphere(0, 0.58, 0, 0.06), [-0.08, 0.5, -0.08, 0.08, 0.66, 0.08], 0xf2c04a, { seed: 55, lumps: 2, dents: 0, detail: 200, floor: null }));
  const plate = piece(op.carve(0.01, sd.cylinder(0, 0.015, 0, 0.3, 0.015, 0.012), sd.cylinder(0, 0.04, 0, 0.22, 0.012, 0.01)), [-0.32, -0.01, -0.32, 0.32, 0.04, 0.32], 0xf6f0e2, { seed: 56, dents: 1, detail: 70, material: { shine: 0.6 } });
  for (let i = 0; i < 3; i++) { const p = plate.clone(); p.position.set(-0.85 + 0.01 * i, T + i * 0.032, 0.7); p.rotation.y = i; scene.add(p); }
  const fork = piece(op.union(sd.capsule([0, 0.01, 0], [0.32, 0.01, 0], 0.014), ...[-1, 0, 1].map((k) => sd.capsule([0.32, 0.01, k * 0.014], [0.42, 0.01, k * 0.016], 0.006))), [-0.02, -0.01, -0.04, 0.44, 0.03, 0.04], 0xc8c4bc, { seed: 57, dents: 0, detail: 260, material: { shine: 0.9 } });
  fork.position.set(-0.55, T + 0.1, 0.72); fork.rotation.y = 0.3; scene.add(fork);
  // confetti on the cloth
  for (let i = 0; i < 40; i++) { const a = i * 2.39996, d = 0.9 + 0.8 * ((i * 0.618) % 1); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.004, 10), spMats[i % 5]); m.position.set(Math.cos(a) * d * 1.3, T + 0.003, Math.sin(a) * d * 0.6 + 0.1); scene.add(m); }

  return {
    resize: fit,
    update(t, frame) {
      // flicker on twos: each flame leans and stretches a little, closed over 2 s
      flames.forEach((f, i) => {
        const w = (t / 2) * Math.PI * 2;
        f.rotation.z = 0.12 * Math.sin(w * 3 + i * 1.7);
        f.rotation.x = 0.08 * Math.sin(w * 2 + i);
        const s = 1 + 0.12 * Math.sin(w * 4 + i * 2.3);
        f.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
      });
      glow.intensity = 1.6 + 0.2 * Math.sin((t / 2) * Math.PI * 2 * 5);
    },
  };
}
