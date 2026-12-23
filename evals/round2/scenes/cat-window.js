// "A clay cat asleep on a windowsill while rain runs down the glass, as a 6 second loop."
// A ginger tabby asleep as a loaf on a painted sill (kit.critter), breathing slowly, lifting its head once a loop.
// Rain drops run down the glass in front of a pale, rainy street. Warm room light inside, cool grey outside.

export const meta = {
  size: [1280, 720], fps: 12, seconds: 6, loop: true, light: 'studio',
  set: { backdrop: 0xc9d2da, size: 5, sweep: false },
  lens: { focus: 0.32, band: 0.2, blur: 2.6 },
};

export function build({ THREE, kit, scene, camera, aspect, set }) {
  const { sd, op, piece, clay } = kit;
  const fit = (a) => kit.frame(camera, a, { target: [0.05, 0.85, 0.2], dir: [0, 0.3, 1], tallDir: [0, 0.4, 1], width: a >= 1 ? 4.3 : 2.6, height: 2.5, fov: 30, tallFov: 38 });
  fit(aspect);

  // Outdoors: no studio sweep, a grey-blue rainy sky with fog in the same colour.
  set.backdrop.visible = false;
  const SKY = 0xb7c3cc;
  scene.background = new THREE.Color(SKY);
  scene.fog = new THREE.Fog(SKY, 6, 16);

  // The sill: a long painted board, swept along x as a strip.
  const sillMat = clay(0xf0e6d6, { vertexColors: true, scale: 2.5, shine: 0.3 });
  const sill = new THREE.Mesh(kit.strip(kit.roundedProfile(1.9, 0.22, 0.07), 7, { start: -3.5, seed: 2, lumps: 0.012 }), sillMat);
  sill.rotation.y = Math.PI / 2; sill.position.set(0, -0.22, 1.3); sill.receiveShadow = sill.castShadow = true; scene.add(sill);

  // The wall around the window, and the window frame: a cross of painted bars.
  const wallMat = clay(0xe8d6bd, { scale: 1.5, detail: 0.6, shine: 0.15, wax: 0.3 });
  const wallPart = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat); m.position.set(x, y, -0.62); m.receiveShadow = true; scene.add(m); };
  wallPart(3, 5, -3.35, 1.5); wallPart(3, 5, 3.35, 1.5); wallPart(10, 2, 0, 3.85);
  const frameCol = 0xf4ede2;
  const bar = (cx, cy, hx, hy, seed) => piece(sd.box(cx, cy, 0, hx, hy, 0.08, 0.04), [cx - hx - 0.05, cy - hy - 0.05, -0.13, cx + hx + 0.05, cy + hy + 0.05, 0.13], frameCol, { seed, lumps: 0.4, dents: 1, detail: 30, floor: null });
  const frameG = new THREE.Group();
  frameG.add(bar(-1.82, 1.4, 0.12, 1.45, 3), bar(1.82, 1.4, 0.12, 1.45, 4), bar(0, 2.82, 1.94, 0.12, 5), bar(0, 1.55, 1.75, 0.06, 6), bar(0, 1.4, 0.06, 1.4, 7));
  frameG.position.z = -0.55; scene.add(frameG);

  // Glass, faintly blue.
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.9), new THREE.MeshStandardMaterial({ color: 0xdfeaf2, transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false }));
  glass.position.set(0, 1.4, -0.6); scene.add(glass);

  // Outside: pale rooftops and round trees, bluer and softer with distance.
  const far = (c) => clay(c, { detail: 0.4, prints: 0, wax: 0.3, shine: 0.1 });
  const roofs = [[-2.6, 5.5, 1.6, 0x98a6b2], [-0.6, 7.5, 1.9, 0xa3b0bb], [1.6, 5, 1.4, 0x93a1ad], [3.2, 8, 2.2, 0xa9b4be]];
  for (const [x, d, h, c] of roofs) {
    const house = new THREE.Mesh(new THREE.BoxGeometry(1.6, h, 1.2), far(c)); house.position.set(x, h / 2 - 0.4, -d); scene.add(house);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.8, 4), far(c - 0x0c0c08)); roof.rotation.y = Math.PI / 4; roof.position.set(x, h - 0.4 + 0.4, -d); scene.add(roof);
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 20).rotateX(-Math.PI / 2), far(0x9fae9f)); ground.position.set(0, -0.4, -10); scene.add(ground);
  for (const [x, d, r] of [[-1.5, 4.5, 0.55], [0.7, 5.2, 0.7], [2.3, 4.2, 0.5], [-0.3, 6.5, 0.6]]) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.9, 8), far(0x8d8a84)); trunk.position.set(x, 0.05, -d); scene.add(trunk);
    const tree = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), far(0x9cb1a2)); tree.scale.y = 1.2; tree.position.set(x, 0.4 + r, -d); scene.add(tree);
  }
  const bushGeo = new THREE.SphereGeometry(0.42, 16, 12), bushMat = far(0x93a796);
  for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(bushGeo, bushMat); b.scale.set(1.1 + 0.3 * Math.sin(i * 2.3), 0.8 + 0.15 * Math.cos(i * 1.7), 0.8); b.position.set(-4.2 + i * 0.75, -0.25, -2.7 - 0.2 * Math.sin(i)); scene.add(b); }
  // Rain outside: thin pale streaks falling fast, on twos.
  const streakMat = new THREE.MeshBasicMaterial({ color: 0xe6edf2, transparent: true, opacity: 0.55, fog: true });
  const streakGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.35, 4);
  const streaks = [];
  for (let i = 0; i < 70; i++) {
    const m = new THREE.Mesh(streakGeo, streakMat);
    const x = (kit.noise3(i, 1, 0, 3) + 1) * 3 - 3, z = -1.2 - (kit.noise3(i, 2, 0, 3) + 1) * 2.5;
    m.userData = { x, z, off: (kit.noise3(i, 3, 0, 3) + 1) / 2 };
    m.rotation.z = 0.12; streaks.push(m); scene.add(m);
  }

  // Drops running down the glass: a glossy bead with a short wet trail behind it.
  const dropMat = new THREE.MeshPhysicalMaterial({ color: 0x93a2ad, roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.5 });
  const glint = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const trailMat = dropMat.clone(); trailMat.opacity = 0.28;
  const drops = [];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.042 + 0.012 * (i % 3), 16, 12), dropMat); head.scale.set(1, 1.3, 0.45);
    const trail = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.016, 0.16, 8), trailMat); trail.position.y = 0.09; trail.scale.z = 0.5;
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), glint); dot.position.set(-0.01, 0.012, 0.02);
    g.add(head, trail, dot);
    g.userData = { x: -1.6 + (i + 0.5) * 3.2 / 9 + 0.08 * Math.sin(i * 3.1), period: [6, 3, 2][i % 3], off: (i * 0.37) % 1 };
    drops.push(g); scene.add(g);
  }

  // The cat: kit.critter lying as a loaf, eyes shut, paws tucked and the tail wrapped round the front, a ginger
  // tabby with a cream chest and muzzle. Its origin is on the sill, so breathing squashes about the sill.
  const cat = kit.critter({ pose: 'loaf', ears: 'cat', muzzle: 0.15, tail: 'thin', eyes: 'closed', plump: 1.15, stripes: 0.6,
    colors: { coat: 0xd99a62, belly: 0xf3e2c8, nose: 0xd97a7a }, seed: 11, detail: 80 });
  const catG = cat.group;
  catG.position.set(0.15, 0, 0.35); catG.rotation.y = -0.55; catG.scale.setScalar(2.1); scene.add(catG);
  const headRest = cat.head.rotation.z;

  // A little pot plant behind the cat by the glass, and a ball of wool in front.
  const pot = piece(op.carve(0.03, sd.cylinder(0, 0.2, 0, 0.2, 0.2, 0.05), sd.cylinder(0, 0.42, 0, 0.16, 0.06, 0.03)), [-0.25, -0.01, -0.25, 0.25, 0.42, 0.25], 0xc8754a, { seed: 21, detail: 60 });
  const leaf = piece(op.intersect(sd.ellipsoid(0, 0.18, 0, 0.09, 0.2, 0.035), sd.box(0, 0.18, 0, 0.2, 0.3, 0.02, 0.01)), [-0.12, -0.05, -0.05, 0.12, 0.42, 0.05], 0x6f9a58, { seed: 22, lumps: 0.5, dents: 0, detail: 100, floor: null });
  const plant = new THREE.Group(); plant.add(pot);
  for (let i = 0; i < 6; i++) { const l = leaf.clone(); l.position.set(0, 0.36, 0); l.rotation.set(0.45 * Math.cos(i * 1.1), i * 1.05, 0.45 * Math.sin(i * 1.1)); plant.add(l); }
  plant.position.set(-1.35, 0, -0.2); scene.add(plant);
  const ring = (ax, ay, n = 40) => { const pts = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; pts.push([Math.cos(a) * 0.175, 0.17 + Math.sin(a) * 0.175, 0]); } return op.rotateY(op.rotateX(op.move(sd.coil(pts, 0.018), 0, -0.17, 0), ax), ay); };
  const wound = op.move(op.union(ring(0.3, 0), ring(1.2, 0.8), ring(2.1, 1.9), ring(0.9, 2.6)), 0, 0.17, 0);
  const sp = []; for (let i = 0; i <= 16; i++) { const u = i / 16; sp.push([0.1 + u * 0.62, 0.022, 0.12 + u * 0.14 + 0.06 * Math.sin(u * 7)]); }
  const strand = sd.coil(sp, 0.022);
  const wool = piece(op.blend(0.02, sd.sphere(0, 0.17, 0, 0.165), wound, strand), [-0.24, -0.01, -0.24, 0.78, 0.38, 0.38], 0x8fb3c9, { seed: 23, lumps: 0.6, dents: 1, detail: 110 });
  wool.position.set(1.45, 0, 0.6); wool.rotation.y = -2.1; scene.add(wool);
  // Curtains hanging at both sides of the window: soft folds of fabric clay.
  const curtain = (seed) => { const folds = []; for (let i = 0; i < 5; i++) folds.push(sd.capsule([i * 0.14, 0.02, 0.04 * Math.sin(i * 2)], [i * 0.11, 3, 0.05 * Math.sin(i * 2.6)], 0.085, 0.07));
    return piece(op.blend(0.06, ...folds), [-0.12, 0, -0.16, 0.7, 3.1, 0.16], 0x9c6f6a, { seed, lumps: 0.8, dents: 2, detail: 26 }); };
  const cl = curtain(31); cl.position.set(-2.55, 0, -0.2); scene.add(cl);
  const cr = curtain(32); cr.scale.x = -1; cr.position.set(2.65, 0, -0.2); scene.add(cr);
  // A mug of tea in the near corner, out of focus.
  const mug = piece(op.blend(0.05, op.carve(0.03, sd.cylinder(0, 0.22, 0, 0.2, 0.22, 0.06), sd.cylinder(0, 0.45, 0, 0.16, 0.1, 0.04)), sd.coil([[0.18, 0.34, 0], [0.32, 0.32, 0], [0.33, 0.16, 0], [0.18, 0.12, 0]], 0.04)), [-0.25, -0.01, -0.25, 0.4, 0.46, 0.25], 0xe8d9b0, { seed: 33, detail: 60 });
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.16, 32).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x9a5a2c, roughness: 0.2, clearcoat: 1 })); tea.position.y = 0.38;
  const mugG = new THREE.Group(); mugG.add(mug, tea); mugG.position.set(-1.7, 0, 1.25); mugG.rotation.y = 0.6; scene.add(mugG);

  return {
    resize: fit,
    update(t) {
      // Breathing: one slow breath every 3 s (two per loop), held a little at the top.
      const b = Math.sin((t / 3) * Math.PI * 2);
      kit.squash(cat.body, 1 + 0.025 * Math.sign(b) * Math.pow(Math.abs(b), 0.7));
      cat.head.position.y = 0.36 * 1.15 + 0.006 * Math.sign(b) * Math.pow(Math.abs(b), 0.7);
      // Between 3.5 s and 4.5 s the head lifts a little in its sleep and settles back with a small overshoot.
      const q = (t - 3.5) / 1;
      cat.head.rotation.z = headRest + (q > 0 && q < 1 ? 0.12 * Math.sin(q * Math.PI) * (q < 0.5 ? kit.ease.back(q * 2) : 1) : 0);
      // Rain drops on the glass slide down, pausing now and then, as real drops do.
      for (const d of drops) {
        const p = ((t / d.userData.period + d.userData.off) % 1);
        const stepped = p * 0.75 + 0.25 * Math.floor(p * 4) / 4;
        d.position.set(d.userData.x + 0.03 * Math.sin(p * 9), 2.75 - stepped * 2.6, -0.58);
        d.visible = p < 0.96;
      }
      for (const m of streaks) {
        const p = (t * 2 + m.userData.off) % 1; // period 0.5 s
        m.position.set(m.userData.x - p * 0.5, 3.2 - p * 4, m.userData.z);
      }
    },
  };
}
