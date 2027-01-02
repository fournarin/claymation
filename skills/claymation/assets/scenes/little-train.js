// "A little clay steam train takes a rabbit and its carrots round and round: out of a tunnel in a green hill, past a signal and a small station, puffing smoke. Once round is one loop."
// Shows: things that follow a track (every wheel pair sits on the line by itself, so the coaches turn in after the
// engine), a tunnel carved along the same line, and smoke that stays in the air where it was puffed.
export const meta = {
  size: [1280, 720], seconds: 6, fps: 12, light: 'morning',
  set: { backdrop: 0xaedcec, size: 9, back: 5.2, shadowSize: 4.2 },
  lens: { focus: 0.47, band: 0.26, blur: 2.4, vignette: 0.2 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, eye, clay } = kit, { sin, cos, PI, hypot, max, min } = Math;
  const INK = 0x3f3a45, TEAL = 0x3f918c, CREAM = 0xf2e2c4, CORAL = 0xd9654b, GOLD = 0xecb23f;
  const fit = (a) => kit.frame(camera, a, { target: [-0.1, 0.72, 0], dir: [0, 0.5, 1], tallDir: [0, 1.3, 1], tallTarget: [-0.15, 0.3, -0.35], width: a >= 1 ? 6.4 : 5.8, height: 3.6, fov: 30, tallFov: 40 });
  fit(aspect);

  // ---- The line: two straights and two half circles. at(d) is the place d along it: the front is z = R, where the
  // train runs to the right, and it comes back behind, to the left.
  const S = 1.05, R = 1.35, LAP = 4 * S + 2 * PI * R, lap = (d) => ((d % LAP) + LAP) % LAP;
  const at = (d) => {
    d = lap(d); const arc = PI * R;
    if (d < 2 * S) return [d - S, R];
    d -= 2 * S; if (d < arc) return [S + R * sin(d / R), R * cos(d / R)];
    d -= arc; if (d < 2 * S) return [S - d, -R];
    d -= 2 * S; return [-S - R * sin(d / R), -R * cos(d / R)];
  };
  const along = (from, to, n, y, side = 0) => Array.from({ length: n + 1 }, (_, i) => { const d = from + (to - from) * i / n, [x, z] = at(d), [u, v] = at(d + 0.01), l = hypot(u - x, v - z); return [x + side * (z - v) / l, y, z + side * (u - x) / l]; });
  const put = (o, d) => { const [x, z] = at(d), [u, v] = at(d + 0.01); o.position.x = x; o.position.z = z; o.rotation.y = Math.atan2(z - v, u - x); return o; };

  // ---- The meadow: a plane in two greens, and paler hills behind it.
  const lawnGeo = new THREE.PlaneGeometry(26, 15, 130, 75).rotateX(-PI / 2).translate(0, 0, -1.5), lp = lawnGeo.attributes.position, lc = new Float32Array(lp.count * 3);
  for (let i = 0; i < lp.count; i++) {
    const x = lp.getX(i), z = lp.getZ(i), g = kit.noise3(x * 0.7, 0, z * 0.7, 5), v = 0.9 + 0.16 * g;
    lc.set([v * (0.94 + 0.1 * g), v, v * 0.94], i * 3); lp.setY(i, 0.035 + 0.02 * kit.noise3(x * 1.6, 2, z * 1.6, 6));
  }
  lawnGeo.setAttribute('color', new THREE.BufferAttribute(lc, 3)); lawnGeo.computeVertexNormals();
  const lawn = new THREE.Mesh(lawnGeo, clay(0x9cc46c, { vertexColors: true, scale: 2.2, wax: 0.5, shine: 0.15 })); lawn.receiveShadow = true; scene.add(lawn);
  const far = new THREE.SphereGeometry(1, 40, 20, 0, PI * 2, 0, PI / 2), farMat = [0x9fc78a, 0xb0d0a0, 0xbfd8b4].map((c) => clay(c, { scale: 1.2, shine: 0.1, wax: 0.4, fast: true }));
  [[-4.9, -5.2, 3.0, 0.85, 0], [-0.9, -6.4, 3.2, 1.0, 1], [3.0, -5.6, 3.1, 0.75, 0], [6.6, -6.4, 3.2, 1.3, 2], [-8, -6.8, 3.4, 1.5, 2]].forEach(([x, z, r, h, m]) => { const hill = new THREE.Mesh(far, farMat[m]); hill.scale.set(r, h, r * 0.5); hill.position.set(x, 0, z); scene.add(hill); });

  // ---- The track: a bed of sand, sleepers, and two rolled rails.
  const bed = along(0, LAP, 72, 0);
  scene.add(piece(op.scale(sd.coil(bed, 0.27), 1, 0.3, 1), [-S - R - 0.35, -0.03, -R - 0.35, S + R + 0.35, 0.12, R + 0.35], 0xd9bd8c, { seed: 1, lumps: 0.7, dents: 0, detail: 42, material: { scale: 5 } }));
  const sleeper = [0, 1].map((k) => piece(sd.box(0, 0, 0, 0.045, 0.028, 0.23 - k * 0.012, 0.02), [-0.08, -0.05, -0.27, 0.08, 0.05, 0.27], [0x8a5c40, 0x7c5238][k], { seed: 2 + k, lumps: 1.2, dents: 0, detail: 80, floor: null }));
  const planks = 46; for (let i = 0; i < planks; i++) { const m = put(sleeper[i % 2].clone(), (i + 0.5) / planks * LAP); m.position.y = 0.085; m.rotation.y += 0.09 * sin(i * 2.3); scene.add(m); }
  const railMat = clay(0x8f8a93, { scale: 6, shine: 0.6 });
  for (const s of [-1, 1]) {
    const line = new THREE.CatmullRomCurve3(along(0, LAP, 120, 0, s * 0.135).slice(0, -1).map(([x, , z], i) => new THREE.Vector3(x, 0.125 + 0.004 * sin(i * 1.9 + s), z + 0.004 * sin(i * 2.7))), true);
    const rail = new THREE.Mesh(new THREE.TubeGeometry(line, 360, 0.02, 8, true), railMat); rail.castShadow = rail.receiveShadow = true; scene.add(rail);
  }
  const RAIL = 0.143;

  // ---- The hill on the left, with a tunnel carved along the line and a stone portal at each end.
  const HX = -2.05, HZ = -1.25, mound = op.blend(0.3, sd.ellipsoid(HX, -0.15, HZ, 1.3, 1.55, 1.15), sd.ellipsoid(HX - 0.95, -0.1, HZ - 0.1, 0.9, 1.0, 0.9), sd.ellipsoid(HX + 0.4, 0.1, HZ - 0.05, 1.0, 1.15, 1.0));
  const bore = (pts, r) => op.scale(sd.coil(pts.map(([x, y, z]) => [x, y / 1.3, z]), r), 1, 1.3, 1);         // taller than wide, for the funnel
  const edge = (d, step, y) => { while (mound(at(d)[0], y, at(d)[1]) < 0) d += step; return d; }, mid = LAP - 2.5 * R, IN = edge(mid, -0.02, 0.75), OUT = edge(mid, 0.02, 0.6);          // where the line goes into the hill and comes out
  const tunnel = op.union(bore(along(IN - 0.8, OUT + 0.8, 30, 0.45), 0.45), sd.coil(along(IN - 0.8, OUT + 0.8, 30, 0.1), 0.45));
  scene.add(piece(op.carve(0.03, mound, tunnel), [-4.1, 0, -2.5, -0.45, 1.6, 0.05], 0xffffff, { seed: 5, lumps: 1.3, dents: 5, detail: 50, material: { scale: 3 },
    paint: (x, y, z) => (tunnel(x, y, z) < 0.04 && mound(x, y, z) < -0.03 ? 0x4a3a30 : 0x86b95c) }));
  const portal = new THREE.Group(), way = op.union(bore([[-1, 0.45, 0], [1, 0.45, 0]], 0.44), sd.box(0, 0.1, 0, 1, 0.35, 0.44, 0.02));
  portal.add(piece(op.carve(0.02, sd.box(-0.07, 0.45, 0, 0.24, 0.71, 0.63, 0.14), way), [-0.36, 0, -0.7, 0.22, 1.22, 0.7], 0xc4b5a0, { seed: 7, lumps: 1, dents: 3, detail: 60 }));
  const stone = [0, 1].map((k) => piece(sd.box(0, 0, 0, 0.05, 0.072 + k * 0.01, 0.065, 0.03), [-0.1, -0.12, -0.11, 0.1, 0.12, 0.11], [0xa89782, 0x97866f][k], { seed: 8 + k, lumps: 1.5, dents: 0, detail: 70, floor: null }));
  for (let i = -1; i < 12; i++) { const a = PI * min(10, max(0, i)) / 10, m = stone[(i + 1) % 2].clone(); m.position.set(0.17, i < 0 || i > 10 ? 0.26 : 0.45 + 0.62 * sin(a), 0.5 * cos(a)); m.rotation.x = -a; portal.add(m); }
  for (const [d, turn] of [[OUT, 0], [IN, PI]]) { const g = put(portal.clone(), d); g.rotation.y += turn; scene.add(g); }

  // ---- Trees: a trunk and a crown of three balls, and a fir of three cones. Sculpted once each, then cloned. The
  // first one stands on top of the hill.
  const tree = new THREE.Group(), fir = new THREE.Group();
  tree.add(piece(sd.capsule([0, -0.05, 0], [0.03, 0.5, 0], 0.085, 0.06), [-0.13, -0.05, -0.12, 0.15, 0.6, 0.12], 0x8a5c40, { seed: 9, dents: 0, detail: 70 }));
  tree.add(piece(op.blend(0.1, sd.sphere(0, 0.82, 0, 0.3), sd.sphere(-0.21, 0.64, 0.05, 0.23), sd.sphere(0.2, 0.66, -0.04, 0.24)), [-0.5, 0.35, -0.36, 0.5, 1.18, 0.36], 0x6aa84f, { seed: 10, dents: 3, detail: 52, floor: null }));
  fir.add(piece(sd.capsule([0, -0.05, 0], [0, 0.3, 0], 0.07, 0.06), [-0.1, -0.05, -0.1, 0.1, 0.38, 0.1], 0x7c5238, { seed: 11, dents: 0, detail: 70 }));
  fir.add(piece(op.blend(0.03, sd.cone(0, 0.2, 0, 0.34, 0.1, 0.34, 0.06), sd.cone(0, 0.46, 0, 0.26, 0.07, 0.32, 0.05), sd.cone(0, 0.7, 0, 0.18, 0.03, 0.34, 0.03)), [-0.4, 0.12, -0.4, 0.4, 1.1, 0.4], 0x4f8f5a, { seed: 12, dents: 2, detail: 52, floor: null }));
  const plant = (kind, x, z, k, y = 0.02, turn = x * 3) => { const g = kind.clone(); g.position.set(x, y, z); g.scale.setScalar(k); g.rotation.y = turn; scene.add(g); return g; };
  plant(tree, -2.1, -1.3, 0.72, 1.35); plant(tree, 2.75, -2.35, 1.15); plant(tree, 0.55, -2.9, 1.0);
  plant(fir, 1.55, -2.5, 1.15); plant(fir, 3.35, -1.5, 1.0); plant(fir, -0.35, -2.6, 0.95); plant(fir, 3.9, -2.8, 1.3);

  // ---- Grass, daisies and pebbles, cloned about. Two big tufts stand right in front of the lens, which blurs them.
  const tuft = piece(op.union(...[[0, 0, 0.3, 0], [-0.07, -0.16, 0.22, 0.03], [0.07, 0.17, 0.24, 0.02], [-0.03, -0.06, 0.2, 0.08], [0.05, 0.08, 0.18, -0.07]].map(([x, lean, h, z]) => sd.capsule([x, -0.02, z], [x + lean * 0.6, h, z + 0.02], 0.036, 0.014))), [-0.24, -0.03, -0.15, 0.24, 0.36, 0.17], 0x6ba34a, { seed: 61, lumps: 0.4, dents: 0, detail: 90 });
  const daisy = new THREE.Group();
  daisy.add(piece(sd.capsule([0, -0.02, 0], [0.01, 0.13, 0], 0.013, 0.012), [-0.04, -0.03, -0.04, 0.05, 0.16, 0.04], 0x5d9446, { seed: 62, lumps: 0, dents: 0, detail: 130 }));
  daisy.add(piece(op.union(...Array.from({ length: 6 }, (_, i) => sd.ellipsoid(0.045 * cos(i * PI / 3), 0.14, 0.045 * sin(i * PI / 3), 0.032, 0.014, 0.032))), [-0.09, 0.11, -0.09, 0.09, 0.17, 0.09], 0xfff6e6, { seed: 63, lumps: 0.3, dents: 0, detail: 130, floor: null }));
  daisy.add(piece(sd.ellipsoid(0, 0.152, 0, 0.026, 0.018, 0.026), [-0.05, 0.12, -0.05, 0.05, 0.19, 0.05], GOLD, { seed: 64, lumps: 0, dents: 0, detail: 150, floor: null }));
  for (const [x, z, k] of [[-1.45, 1.78, 0.8], [1.6, 1.76, 0.85], [2.75, 0.95, 1.1], [2.9, -0.5, 0.9], [-0.35, -0.85, 0.8], [-0.2, -2.0, 1], [1.0, -1.85, 0.9], [2.2, -1.75, 0.9], [-0.75, 0.75, 0.7]]) plant(tuft, x, z, k);
  for (const [x, z, k] of [[-2.35, 1.7, 1.2], [-2.05, 1.85, 1], [2.3, 1.5, 1.2], [2.5, 1.2, 1], [2.12, 1.7, 1.05], [-0.6, -0.45, 1], [-0.3, -0.25, 0.9], [-0.95, 0.9, 0.9], [0.4, -1.9, 1.1], [1.9, -2.0, 1], [3.0, -0.9, 1.1], [-0.6, -1.95, 1]]) plant(daisy, x, z, k).rotation.x = 0.35;
  for (const [x, z, k] of [[-0.9, 2.05, 1.1], [1.35, 1.95, 0.9], [3.2, 0.35, 1.3], [-1.35, 0.3, 0.9], [2.55, -1.35, 1]]) plant(stone[0], x, z, k, 0.05);
  for (const [x, z, k] of [[-2.5, 2.2, 2.2], [-2.2, 2.35, 1.6], [2.3, 2.25, 2.1]]) plant(tuft, x, z, k, -0.1);

  // ---- The station, inside the loop: a platform, a small house with a tiled roof, a signal, and a cat who waits.
  const stop = new THREE.Group(); stop.position.set(0.6, 0, 0); scene.add(stop);
  stop.add(piece(sd.box(0, 0.06, 0.55, 0.95, 0.11, 0.33, 0.04), [-1.05, 0, 0.15, 1.05, 0.25, 0.95], 0xd8cbb8, { seed: 13, lumps: 0.8, dents: 2, detail: 50 }));
  stop.add(piece(sd.box(0.2, 0.45, 0.02, 0.5, 0.42, 0.27, 0.05), [-0.4, 0, -0.32, 0.8, 0.93, 0.36], CREAM, { seed: 14, dents: 3, detail: 60 }));
  const ridge = op.move(op.scale(op.rotateX(sd.box(0, 0, 0, 0.66, 0.36, 0.36, 0.04), PI / 4), 1, 0.75, 1), 0.2, 0.84, 0.02), rows = [];
  for (const s of [-1, 1]) for (const k of [0.3, 0.55, 0.8]) rows.push(sd.capsule([-0.7, 0.84 + 0.4 * (1 - k), 0.02 + s * 0.53 * k], [1.1, 0.84 + 0.4 * (1 - k), 0.02 + s * 0.53 * k], 0.016));
  stop.add(piece(op.carve(0.02, op.intersect(ridge, sd.box(0.2, 1.1, 0.02, 1, 0.28, 1, 0.02)), op.union(...rows)), [-0.55, 0.78, -0.56, 0.95, 1.3, 0.6], CORAL, { seed: 15, dents: 2, detail: 64, floor: null }));
  stop.add(piece(sd.box(0.42, 1.2, -0.12, 0.07, 0.16, 0.07, 0.02), [0.3, 1, -0.24, 0.54, 1.4, 0], 0xb3543f, { seed: 18, dents: 0, detail: 80, floor: null }));
  stop.add(piece(sd.box(0.02, 0.4, 0.29, 0.1, 0.22, 0.02, 0.02), [-0.12, 0.14, 0.24, 0.16, 0.66, 0.35], TEAL, { seed: 16, dents: 0, detail: 100, floor: null }));
  stop.add(piece(sd.box(0.45, 0.47, 0.285, 0.13, 0.11, 0.02, 0.02), [0.28, 0.32, 0.24, 0.62, 0.62, 0.35], 0xffdf94, { seed: 17, dents: 0, detail: 100, floor: null, material: { shine: 0.8 } }));
  stop.add(piece(op.union(sd.capsule([0.45, 0.36, 0.31], [0.45, 0.58, 0.31], 0.012), sd.capsule([0.32, 0.47, 0.31], [0.58, 0.47, 0.31], 0.012)), [0.28, 0.32, 0.27, 0.62, 0.62, 0.35], CREAM, { seed: 19, lumps: 0.3, dents: 0, detail: 120, floor: null }));
  const post = new THREE.Group(), arm = new THREE.Group(); post.position.set(-0.72, 0, 0.82); arm.position.set(0, 0.86, 0.05); post.add(arm); scene.add(post);
  post.add(piece(sd.capsule([0, 0, 0], [0.01, 0.95, 0], 0.038, 0.03), [-0.07, 0, -0.07, 0.08, 1.02, 0.07], 0x8a5c40, { seed: 52, dents: 0, detail: 80 }));
  arm.add(piece(sd.box(0.15, 0, 0, 0.2, 0.05, 0.018, 0.02), [-0.1, -0.09, -0.05, 0.4, 0.09, 0.05], 0xffffff, { seed: 53, lumps: 0.6, dents: 0, detail: 100, floor: null, paint: (x) => (x > 0.2 && x < 0.28 ? CREAM : CORAL) }));
  stop.add(piece(op.blend(0.02, sd.box(-0.55, 0.3, 0.4, 0.24, 0.03, 0.09, 0.025), sd.box(-0.55, 0.42, 0.31, 0.24, 0.07, 0.025, 0.02), sd.box(-0.72, 0.22, 0.4, 0.03, 0.08, 0.07, 0.02), sd.box(-0.38, 0.22, 0.4, 0.03, 0.08, 0.07, 0.02)), [-0.84, 0.14, 0.24, -0.26, 0.53, 0.54], TEAL, { seed: 54, lumps: 0.8, dents: 1, detail: 80, floor: 0.17 }));
  stop.add(piece(sd.box(0.45, 0.3, 0.34, 0.15, 0.035, 0.05, 0.025), [0.26, 0.22, 0.26, 0.64, 0.38, 0.43], 0x8a5c40, { seed: 55, lumps: 0.6, dents: 0, detail: 90, floor: null }));
  for (const [i, x] of [0.35, 0.45, 0.55].entries()) { const f = daisy.clone(); f.position.set(x, 0.29 + 0.015 * (i % 2), 0.35); f.rotation.set(0.5, i, 0); f.scale.setScalar(0.72); stop.add(f); }
  const cat = kit.critter({ pose: 'sit', ears: 'cat', muzzle: 0.15, tail: 'thin', plump: 1.1, seed: 4, detail: 80, colors: { coat: 0x8b8792, belly: 0xf3ebdf, nose: 0xd08a8a } });
  cat.group.scale.setScalar(0.62); cat.group.position.set(0.76, 0.165, 0.58); cat.group.rotation.y = -1.95; stop.add(cat.group);

  // ---- The train. Each part stands on the rails at y = 0, faces +x and has its middle at x = 0.
  const WR = LAP / (36 * PI);                                 // 18 turns to a lap, so a wheel ends its loop as it began
  const holes = op.union(...[0, 1, 2, 3, 4].map((i) => 0.4 * PI * i).map((a) => sd.capsule([0.06 * cos(a), 0.06 * sin(a), -0.1], [0.06 * cos(a), 0.06 * sin(a), 0.1], 0.02)));
  const wheel = piece(op.carve(0.008, op.rotateX(sd.cylinder(0, 0, 0, WR, 0.028, 0.014), PI / 2), holes), [-0.13, -0.13, -0.045, 0.13, 0.13, 0.045], CORAL, { seed: 20, lumps: 0.5, dents: 0, detail: 110, floor: null });
  const wheels = [];
  const wheelsOn = (g, xs) => { for (const x of xs) for (const s of [-1, 1]) { const w = wheel.clone(); w.position.set(x, WR, s * 0.15); g.add(w); wheels.push(w); } };
  const part = (g, f, b, c, o = {}) => { const m = piece(f, b, c, { dents: 0, detail: 80, floor: null, ...o }); g.add(m); return m; };
  const engine = new THREE.Group(), shell = new THREE.Group(); engine.add(shell); wheelsOn(engine, [-0.3, 0, 0.3]);
  const rods = [-1, 1].map((s) => { const m = piece(sd.capsule([-0.31, 0, 0], [0.31, 0, 0], 0.016), [-0.35, -0.03, -0.03, 0.35, 0.03, 0.03], GOLD, { seed: 19, lumps: 0.5, dents: 0, detail: 110, floor: null, material: { shine: 0.7 } }); m.position.z = s * 0.19; engine.add(m); return m; });
  part(shell, sd.box(0, 0.17, 0, 0.5, 0.045, 0.13, 0.025), [-0.56, 0.1, -0.18, 0.56, 0.24, 0.18], INK, { seed: 21 });
  const boiler = op.rotateZ(sd.cylinder(0.39, -0.1, 0, 0.18, 0.34, 0.05), PI / 2);          // lies along x, its axis at y = 0.39
  part(shell, boiler, [-0.3, 0.17, -0.22, 0.5, 0.61, 0.22], TEAL, { seed: 22, dents: 2 });
  part(shell, op.union(...[0.02, 0.24].map((x) => op.rotateZ(sd.cylinder(0.39, -x, 0, 0.196, 0.018, 0.012), PI / 2))), [-0.04, 0.17, -0.23, 0.3, 0.62, 0.23], GOLD, { seed: 23, detail: 110, material: { shine: 0.7 } });
  part(shell, op.rotateZ(sd.cylinder(0.39, -0.47, 0, 0.15, 0.035, 0.03), PI / 2), [0.4, 0.2, -0.19, 0.54, 0.58, 0.19], INK, { seed: 24 });
  part(shell, op.blend(0.03, sd.cylinder(0.33, 0.62, 0, 0.06, 0.1, 0.02), op.carve(0.015, sd.cone(0.33, 0.68, 0, 0.065, 0.115, 0.1, 0.02), sd.cylinder(0.33, 0.8, 0, 0.065, 0.06, 0.02))), [0.18, 0.5, -0.15, 0.48, 0.83, 0.15], INK, { seed: 25, detail: 100 });
  part(shell, sd.ellipsoid(0.12, 0.57, 0, 0.085, 0.085, 0.085), [0.0, 0.45, -0.12, 0.24, 0.69, 0.12], GOLD, { seed: 26, material: { shine: 0.8 } });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), kit.bead(0xffe08a)); lamp.position.set(0.51, 0.39, 0); shell.add(lamp);
  const cab = op.carve(0.02, sd.box(-0.32, 0.44, 0, 0.17, 0.27, 0.2, 0.04), op.union(sd.box(-0.32, 0.56, 0, 0.105, 0.095, 0.4, 0.03), sd.box(-0.3, 0.56, 0, 0.4, 0.085, 0.12, 0.03)));
  part(shell, cab, [-0.53, 0.14, -0.25, -0.1, 0.75, 0.25], CREAM, { seed: 27, dents: 1 });
  part(shell, op.blend(0.06, sd.box(-0.32, 0.725, 0, 0.215, 0.032, 0.25, 0.028), sd.ellipsoid(-0.32, 0.73, 0, 0.19, 0.085, 0.21)), [-0.6, 0.64, -0.3, -0.04, 0.88, 0.3], CORAL, { seed: 28, dents: 1, detail: 100 });
  // A chick drives: you see it through the window.
  const chick = new THREE.Group(); chick.position.set(-0.35, 0.5, 0.04); chick.rotation.y = 0.7; shell.add(chick);
  part(chick, op.blend(0.03, sd.sphere(0, 0.03, 0, 0.09), sd.ellipsoid(0, -0.09, 0, 0.1, 0.1, 0.09)), [-0.13, -0.2, -0.12, 0.13, 0.15, 0.12], 0xf6cf55, { seed: 46, detail: 100 });
  part(chick, sd.capsule([0, 0.015, 0.07], [0, 0.005, 0.125], 0.024, 0.01), [-0.05, -0.04, 0.02, 0.05, 0.06, 0.16], 0xe8883a, { seed: 47, lumps: 0.3, detail: 160 });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 8), kit.bead(0x1a1412)); e.position.set(s * 0.042, 0.055, 0.076); chick.add(e); }

  const coach = (c, seed) => {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); wheelsOn(g, [-0.19, 0.19]);
    part(body, sd.box(0, 0.17, 0, 0.36, 0.04, 0.12, 0.02), [-0.42, 0.1, -0.17, 0.42, 0.24, 0.17], INK, { seed });
    part(body, sd.capsule([0.34, 0.17, 0], [0.5, 0.17, 0], 0.028), [0.3, 0.12, -0.05, 0.56, 0.22, 0.05], INK, { seed: seed + 1 });
    part(body, op.carve(0.02, sd.box(0, 0.32, 0, 0.35, 0.13, 0.19, 0.045), sd.box(0, 0.42, 0, 0.29, 0.14, 0.13, 0.03)), [-0.4, 0.15, -0.24, 0.4, 0.5, 0.24], c, { seed: seed + 2, dents: 2 });
    g.userData.body = body; return g;
  };
  const first = coach(GOLD, 30), second = coach(CORAL, 34);
  scene.add(engine, first, second);

  // The rabbit: a head on a small body, with ears and a scarf that the wind takes.
  const rabbit = new THREE.Group(), FUR = 0xf4ead9;
  part(rabbit, op.blend(0.06, sd.ellipsoid(0, 0.02, 0, 0.13, 0.17, 0.12), sd.ellipsoid(0, 0.25, 0.01, 0.145, 0.125, 0.13), sd.ellipsoid(0, 0.215, 0.1, 0.06, 0.045, 0.05)), [-0.2, -0.16, -0.17, 0.2, 0.42, 0.19], FUR, { seed: 40, dents: 1, detail: 90 });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 14, 10), kit.bead(0xd9788a)); nose.scale.x = 1.3; nose.position.set(0, 0.235, 0.152); rabbit.add(nose);
  for (const s of [-1, 1]) { const e = eye(0.036, { pupilSize: 0.68 }); e.position.set(s * 0.055, 0.285, 0.114); e.rotation.y = 0.1 + s * 0.05; rabbit.add(e); }
  part(rabbit, sd.coil(Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return [0.034 * u, 0.187 + 0.014 * u * u, 0.152 - 0.008 * u * u]; }), 0.0075), [-0.06, 0.16, 0.12, 0.06, 0.23, 0.18], 0x8a4a48, { seed: 45, lumps: 0, detail: 240 });
  const earShape = op.scale(sd.capsule([0, 0.02, 0], [0, 0.22, 0], 0.042, 0.05), 1, 1, 0.6), ears = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.062, 0.34, -0.01);
    part(g, earShape, [-0.08, -0.05, -0.06, 0.08, 0.3, 0.06], FUR, { seed: 41 + s, detail: 90, ao: 0.3 });
    part(g, op.skin(earShape, sd.ellipsoid(0, 0.13, 0.04, 0.028, 0.1, 0.04), 0.012, 0.01), [-0.06, 0, -0.01, 0.06, 0.26, 0.06], 0xe8a0a0, { seed: 44 + s, detail: 130, lumps: 0.4 });
    rabbit.add(g); return g;
  });
  part(rabbit, op.scale(sd.torus(0, 0.12 / 0.8, 0, 0.1, 0.038), 1, 0.8, 1), [-0.16, 0.06, -0.16, 0.16, 0.19, 0.16], TEAL, { seed: 48, lumps: 0.6, detail: 90 });
  const scarf = new THREE.Group(); scarf.position.set(-0.1, 0.12, -0.05); rabbit.add(scarf);
  part(scarf, op.scale(sd.coil([[0, 0, 0], [-0.1, 0.02, 0], [-0.2, -0.01, 0], [-0.29, 0.02, 0]], 0.036, 0.046), 1, 1, 0.5), [-0.36, -0.08, -0.05, 0.05, 0.09, 0.05], TEAL, { seed: 49, lumps: 0.6, detail: 90 });
  rabbit.position.set(0.02, 0.36, 0); rabbit.scale.setScalar(1.12); first.userData.body.add(rabbit);

  // Carrots: one sculpted root and one tuft of leaves, heaped in the last coach.
  const carrot = new THREE.Group();
  part(carrot, sd.capsule([0, 0, 0], [0.24, 0, 0], 0.062, 0.022), [-0.08, -0.08, -0.08, 0.28, 0.08, 0.08], 0xee8a3c, { seed: 50, detail: 90 });
  part(carrot, op.blend(0.01, sd.capsule([-0.04, 0, 0], [-0.17, 0.03, 0], 0.018, 0.024), sd.capsule([-0.04, 0, 0], [-0.15, -0.01, 0.05], 0.018, 0.022), sd.capsule([-0.04, 0, 0], [-0.14, 0.01, -0.055], 0.018, 0.022)), [-0.21, -0.05, -0.1, -0.01, 0.08, 0.1], 0x6aa84f, { seed: 51, detail: 100 });
  [[-0.1, 0.4, 0.05, 0.2, 0.25], [0.06, 0.41, -0.04, 2.9, 0.2], [0.02, 0.48, 0.05, -0.5, 0.35], [-0.12, 0.47, -0.05, 0.6, 0.5]].forEach(([x, y, z, turn, tip]) => { const m = carrot.clone(); m.position.set(x, y, z); m.rotation.set(0, turn, tip); second.userData.body.add(m); });

  // ---- Smoke: one puff, sculpted once. Each stays where it left the funnel, swells, and shrinks away.
  const puff = piece(op.blend(0.03, ...[[0, 0, 0, 0.1], [0.075, 0.01, 0.03, 0.062], [-0.07, 0.02, 0.02, 0.066], [0.02, 0.075, -0.01, 0.066], [-0.01, -0.01, 0.08, 0.06], [-0.01, 0.03, -0.075, 0.062], [0.05, -0.05, -0.04, 0.055], [-0.05, -0.05, -0.03, 0.055]].map((b) => sd.sphere(...b))), [-0.17, -0.15, -0.16, 0.17, 0.17, 0.16], 0xfffaf0, { seed: 60, lumps: 0.3, dents: 0, detail: 80, floor: null, material: { shine: 0.15 } });
  puff.castShadow = false; const PUFFS = 36, LIFE = 1.25, puffs = Array.from({ length: PUFFS }, () => { const m = puff.clone(); scene.add(m); return m; });

  const SPEED = LAP / meta.seconds, START = S + 0.1 - LAP / 6;      // at t = 0 the engine has just come out of the tunnel
  const train = [[engine, 0, 0.3, shell], [first, -0.97, 0.19, first.userData.body], [second, -1.83, 0.19, second.userData.body]];
  // A part stands on its two outer wheel pairs: its middle is halfway between them and it points from one to the other.
  const ride = (o, d, half) => { const [x, z] = at(d - half), [u, v] = at(d + half); o.position.set((x + u) / 2, RAIL, (z + v) / 2); o.rotation.y = Math.atan2(z - v, u - x); };

  const ramp = (v) => min(1, max(0, v));
  return {
    resize: fit,
    update(t) {
      const d = START + t * SPEED, f = Math.round(t * meta.fps);
      train.forEach(([o, back, half, body], i) => { ride(o, d + back, half); const k = (f + 3 - i) % 3; body.position.y = [0, 0.012, 0.004][k]; body.rotation.x = 0.012 * ((f + i) % 2 ? 1 : -1); });
      const turn = -(t * SPEED) / WR; for (const w of wheels) w.rotation.z = turn;
      for (const m of rods) { m.position.x = 0.055 * cos(turn); m.position.y = WR + 0.055 * sin(turn); }
      // Ears up, the rabbit is taller than the tunnel: it faces the front, folds them back and ducks until it is through.
      const here = lap(d + train[1][1]), duck = kit.ease.inOut(ramp((here - IN + 0.85) / 0.5)) * (1 - kit.ease.inOut(ramp((here - OUT - 0.25) / 0.5))), wind = sin(t * 2 * PI * 2);
      rabbit.position.y = 0.36 - 0.13 * duck; rabbit.rotation.y = (1 - duck) * (0.35 + 0.18 * sin(t * 2 * PI / 3)) + duck * 1.5;
      ears.forEach((e, i) => e.rotation.set(-0.35 - 0.1 * wind - 1.05 * duck, 0, (1 - duck) * ((i ? -1 : 1) * 0.16 + 0.2 + 0.08 * sin(t * 2 * PI * 2 + 0.8 * i))));
      scarf.rotation.set(0, 0.25 * wind - duck * 1.2, -0.15 + 0.12 * sin(t * 2 * PI * 2 + 1));
      // The cat looks where the engine is, as far as its neck goes, and jumps when it comes by.
      const g = cat.group, toward = Math.atan2(g.position.z + stop.position.z - engine.position.z, engine.position.x - g.position.x - stop.position.x) - g.rotation.y, since = lap(d - S - 0.55) / SPEED, h = since < 1 ? kit.hop(since, 1, 0.16) : { y: 0, s: 1 };
      cat.head.rotation.y = 0.75 * sin(toward); g.position.y = 0.165 + h.y; kit.squash(cat.body, h.s);
      // The signal goes up while the train is in the tunnel, and drops behind the last coach.
      const gone = lap(here - OUT); arm.rotation.z = 0.85 * (gone > LAP / 2 ? kit.ease.inOut(ramp((gone - LAP + 2.6) / 0.5)) : 1 - kit.ease.back(ramp((gone - 3) / 0.6)));
      puffs.forEach((m, i) => {
        const age = (t - i * meta.seconds / PUFFS + meta.seconds) % meta.seconds, p = min(1, age / LIFE), from = lap(d - age * SPEED + 0.33), [x, z] = at(from);
        m.visible = p < 1 && !(from > IN - 0.1 && from < OUT + 0.05);                       // none in the tunnel
        m.position.set(x + 0.05 * sin(i * 2.1 + p * 4), RAIL + 0.83 + 0.95 * p ** 0.7, z + 0.05 * cos(i * 1.7 + p * 3)); m.rotation.set(i, i * 2 + p, 0);
        m.scale.setScalar((0.45 + 0.95 * Math.sqrt(p)) * (p > 0.6 ? 1 - (p - 0.6) / 0.45 : 1));
      });
    },
  };
}
