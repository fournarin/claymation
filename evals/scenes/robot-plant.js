// "A tiny robot watering a potted plant on a desk, 4 second loop, square."
// A small teal robot with a yellow watering can. It leans back, tips the can, a stream of drops falls into the
// pot, it rights the can with an overshoot and gives a happy hop; the plant's leaves perk up. Desk props behind.

export const meta = {
  size: [1080, 1080], fps: 12, seconds: 4, loop: true, light: 'studio',
  set: { backdrop: 0xdfe0cf, size: 4, back: 1.8 },
  lens: { focus: 0.5, band: 0.24, blur: 2.6 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, clay, bead, eye } = kit;
  const fit = (a) => kit.frame(camera, a, { target: [0.18, 0.45, 0.05], dir: [0.1, 0.72, 1], tallDir: [0.1, 0.75, 1], width: a >= 1 ? 2.05 : 1.8, height: 1.75, fov: 30, tallFov: 36 });
  fit(aspect);

  // Desk: planks in vertex colour.
  const deskGeo = new THREE.PlaneGeometry(10, 6, 100, 90).rotateX(-Math.PI / 2);
  const dc = new Float32Array(deskGeo.attributes.position.count * 3);
  for (let i = 0; i < deskGeo.attributes.position.count; i++) {
    const x = deskGeo.attributes.position.getX(i), z = deskGeo.attributes.position.getZ(i);
    const u = x / 1.1 + 0.3, n = Math.floor(u), f = u - n, edge = Math.min(f, 1 - f);
    const v = (0.9 + 0.1 * Math.sin(n * 7.7)) * (0.93 + 0.07 * kit.noise3(n * 3, z * 0.8, x * 6, 2)) * (0.65 + 0.35 * Math.min(1, edge / 0.025));
    dc[i * 3] = v; dc[i * 3 + 1] = v * 0.96; dc[i * 3 + 2] = v * 0.9;
  }
  deskGeo.setAttribute('color', new THREE.BufferAttribute(dc, 3));
  const desk = new THREE.Mesh(deskGeo, clay(0xc79a6a, { scale: 2.5, detail: 1, prints: 0.4, vertexColors: true }));
  desk.position.set(0, 0.008, 1.2); desk.receiveShadow = true; scene.add(desk);

  // ---- The robot. Origin between its feet; it faces +x (toward the plant), turned toward the camera.
  const TEAL = 0x79b1aa, GREY = 0x8e98a0, CREAM = 0xf1e9d8;
  const robot = new THREE.Group(), body = new THREE.Group(); robot.add(body);
  const torso = sd.box(0, 0.42, 0, 0.21, 0.19, 0.17, 0.08);
  body.add(piece(torso, [-0.26, 0.18, -0.22, 0.26, 0.66, 0.22], TEAL, { seed: 1, lumps: 0.7, dents: 3, detail: 90, floor: null }));
  body.add(piece(op.skin(torso, sd.box(0, 0.42, 0.2, 0.13, 0.11, 0.1, 0.04), 0.02, 0.02), [-0.18, 0.28, 0.05, 0.18, 0.56, 0.24], CREAM, { seed: 2, lumps: 0.3, dents: 0, detail: 140, floor: null }));
  for (const [x, c] of [[-0.05, 0xd9573f], [0.05, 0xe6b84a]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 12), bead(c)); b.position.set(x, 0.45, 0.205); body.add(b); }
  const headF = sd.box(0, 0.8, 0, 0.19, 0.14, 0.16, 0.08);
  const head = new THREE.Group(); body.add(head);
  head.add(piece(op.blend(0.03, headF, sd.cylinder(0, 0.64, 0, 0.06, 0.05, 0.02)), [-0.24, 0.57, -0.21, 0.24, 0.98, 0.21], TEAL, { seed: 3, lumps: 0.7, dents: 2, detail: 100, floor: null }));
  head.add(piece(op.skin(headF, sd.box(0, 0.79, 0.18, 0.14, 0.09, 0.08, 0.04), 0.018, 0.018), [-0.18, 0.66, 0.05, 0.18, 0.92, 0.22], 0x3d454e, { seed: 4, lumps: 0.2, dents: 0, detail: 160, floor: null }));
  const eyes = [-0.065, 0.065].map((x) => { const e = eye(0.04, { white: 0xf7f2e8, pupilSize: 0.6 }); e.position.set(x, 0.8, 0.185); head.add(e); return e; });
  head.add(piece(sd.coil([[0.02, 0.93, 0], [0.04, 1.02, 0], [0.03, 1.1, 0.01]], 0.014), [-0.04, 0.9, -0.05, 0.1, 1.14, 0.06], GREY, { seed: 5, lumps: 0.2, dents: 0, detail: 220, floor: null }));
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), bead(0xd9573f)); tip.position.set(0.03, 1.13, 0.01); head.add(tip);
  // feet: two chunky grey shoes
  robot.add(piece(op.union(sd.ellipsoid(-0.1, 0.06, 0.03, 0.09, 0.07, 0.13), sd.ellipsoid(0.1, 0.06, 0.03, 0.09, 0.07, 0.13)), [-0.21, 0, -0.12, 0.21, 0.14, 0.18], GREY, { seed: 6, dents: 1, detail: 110 }));
  // legs
  robot.add(piece(op.union(sd.capsule([-0.09, 0.08, 0], [-0.09, 0.26, 0], 0.04), sd.capsule([0.09, 0.08, 0], [0.09, 0.26, 0], 0.04)), [-0.15, 0.03, -0.06, 0.15, 0.31, 0.06], GREY, { seed: 7, dents: 0, detail: 150, floor: null }));
  // far arm, hanging
  body.add(piece(sd.capsule([0, 0.55, -0.2], [0.02, 0.36, -0.25], 0.04, 0.035), [-0.06, 0.3, -0.31, 0.08, 0.6, -0.14], GREY, { seed: 8, dents: 0, detail: 150, floor: null }));
  // near arm, raised out to the side, holding the can: one group that swings about the shoulder
  const armG = new THREE.Group(); armG.position.set(0.21, 0.56, 0.02); body.add(armG);
  armG.add(piece(sd.capsule([0, 0, 0], [0.2, 0.06, 0.03], 0.042, 0.036), [-0.05, -0.05, -0.05, 0.25, 0.11, 0.08], GREY, { seed: 9, dents: 0, detail: 150, floor: null }));
  const can = new THREE.Group(); can.position.set(0.215, 0.05, 0.03); armG.add(can);   // can origin at its handle, in the hand
  const canBody = op.carve(0.02, sd.cylinder(0.08, -0.1, 0, 0.11, 0.09, 0.04), sd.cylinder(0.08, 0.0, 0, 0.075, 0.02, 0.01));
  const spout = sd.coil([[0.16, -0.14, 0], [0.26, -0.08, 0], [0.33, 0.0, 0]], 0.026, 0.02);
  const handle = sd.coil([[0.0, -0.03, 0], [0.0, 0.05, 0], [0.1, 0.06, 0], [0.12, -0.02, 0]], 0.02);
  can.add(piece(op.blend(0.03, canBody, spout, handle), [-0.06, -0.21, -0.13, 0.36, 0.1, 0.13], 0xe1b54d, { seed: 10, lumps: 0.6, dents: 2, detail: 120, floor: null }));
  const rose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), clay(0xc9973a)); rose.position.set(0.34, 0.01, 0); can.add(rose);
  robot.position.set(-0.32, 0, 0.0); robot.rotation.y = -0.2; scene.add(robot);

  // ---- The plant: a terracotta pot with dark soil and fat leaves on short stems.
  const plant = new THREE.Group();
  const potF = op.blend(0.03, sd.cylinder(0, 0.16, 0, 0.17, 0.16, 0.04), sd.cylinder(0, 0.31, 0, 0.2, 0.04, 0.03));
  plant.add(piece(op.carve(0.02, potF, sd.cylinder(0, 0.36, 0, 0.16, 0.05, 0.02)), [-0.23, -0.01, -0.23, 0.23, 0.36, 0.23], 0xc8744a, { seed: 20, detail: 90 }));
  plant.add(piece(sd.cylinder(0, 0.31, 0, 0.165, 0.015, 0.012), [-0.18, 0.28, -0.18, 0.18, 0.34, 0.18], 0x5a3d2c, { seed: 21, lumps: 1.5, dents: 3, detail: 120, floor: null }));
  const leafF = op.intersect(op.carve(0.01, sd.ellipsoid(0, 0.14, 0, 0.075, 0.14, 0.03), sd.capsule([0, 0.03, 0.03], [0, 0.25, 0.03], 0.008)), sd.box(0, 0.14, 0, 0.1, 0.16, 0.022, 0.01));
  const leaf = piece(op.union(leafF, sd.capsule([0, -0.05, 0], [0, 0.03, 0], 0.012)), [-0.1, -0.07, -0.05, 0.1, 0.3, 0.05], 0x76a35a, { seed: 22, lumps: 0.4, dents: 0, detail: 150, floor: null });
  const leafG = [];
  for (let i = 0; i < 6; i++) { const g = new THREE.Group(), l = leaf.clone(); g.add(l); g.position.set(0, 0.33, 0); g.rotation.y = i * 1.05 + 0.3; l.rotation.x = 0.45 + 0.15 * (i % 2); l.scale.setScalar(0.9 + 0.2 * (i % 3) / 2); plant.add(g); leafG.push(l); }
  plant.position.set(0.66, 0, 0.12); scene.add(plant);

  // ---- Water drops: beads along the stream from the spout to the soil, replaced each frame.
  const dropMat = bead(0x8cc4e8, { gloss: 1 });
  const drops = Array.from({ length: 6 }, () => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), dropMat); d.scale.y = 1.3; d.castShadow = false; d.visible = false; scene.add(d); return d; });

  // ---- Desk props behind: a stack of books, a pencil cup; a pencil lying close to the lens.
  const books = new THREE.Group();
  [[0xb9574a, 0.06, 0.0], [0x5f8fb0, 0.18, 0.15], [0xe2c27a, 0.29, -0.1]].forEach(([c, y, r], i) => {
    const b = piece(sd.box(0, 0, 0, 0.42, 0.055, 0.3, 0.03), [-0.46, -0.07, -0.34, 0.46, 0.07, 0.34], c, { seed: 30 + i, lumps: 0.5, dents: 1, detail: 50, floor: i ? null : -0.06 });
    b.position.y = y; b.rotation.y = r; books.add(b);
    const pages = piece(op.skin(sd.box(0, 0, 0, 0.42, 0.055, 0.3, 0.03), sd.box(0, 0, 0.3, 0.38, 0.04, 0.04, 0.01), 0.008, 0.008), [-0.42, -0.06, 0.24, 0.42, 0.06, 0.34], CREAM, { seed: 35 + i, lumps: 0.2, dents: 0, detail: 120, floor: null });
    pages.position.y = y; pages.rotation.y = r; books.add(pages);
  });
  books.position.set(-0.6, 0, -1.0); books.rotation.y = 0.3; scene.add(books);
  const cup = new THREE.Group();
  cup.add(piece(op.carve(0.03, sd.cylinder(0, 0.22, 0, 0.15, 0.22, 0.05), sd.cylinder(0, 0.45, 0, 0.12, 0.05, 0.02)), [-0.18, -0.01, -0.18, 0.18, 0.45, 0.18], 0x6c8c7e, { seed: 40, detail: 70 }));
  [[0xe3b04b, 0.04, 0.1], [0xc9573f, -0.05, -0.12], [0x5f8fb0, 0.06, -0.2]].forEach(([c, x, tilt], i) => {
    const p = piece(sd.capsule([0, 0, 0], [0, 0.55, 0], 0.028), [-0.04, -0.04, -0.04, 0.04, 0.6, 0.04], c, { seed: 41 + i, dents: 0, detail: 120, floor: null });
    p.position.set(x, 0.12, x * 0.5); p.rotation.set(tilt, 0, tilt * 0.8); cup.add(p);
  });
  cup.position.set(1.05, 0, -0.85); scene.add(cup);
  const pencil = new THREE.Group();
  pencil.add(piece(sd.capsule([-0.5, 0.04, 0], [0.4, 0.04, 0], 0.04), [-0.56, -0.01, -0.06, 0.46, 0.1, 0.06], 0xe3b04b, { seed: 45, dents: 1, detail: 90 }));
  pencil.add(piece(sd.cone(0, 0, 0, 0.04, 0.008, 0.14), [-0.06, -0.02, -0.06, 0.06, 0.16, 0.06], 0xe8c9a0, { seed: 46, dents: 0, detail: 160, floor: null }));
  pencil.children[1].rotation.z = -Math.PI / 2; pencil.children[1].position.set(0.42, 0.04, 0);
  pencil.position.set(0.0, 0, 0.95); pencil.rotation.y = 0.25; scene.add(pencil);

  // ---- Motion, a pure function of t over the 4 s loop.
  const seg = (t, a, b) => Math.min(Math.max((t - a) / (b - a), 0), 1);
  const spoutWorld = new THREE.Vector3(), soil = new THREE.Vector3(0.56, 0.33, 0.1);
  return {
    resize: fit,
    update(t) {
      // can angle: lift (anticipation) 0.5-0.9, tip forward 0.9-1.3, pour to 2.4, right it with overshoot 2.4-2.9
      const lift = kit.ease.inOut(seg(t, 0.5, 0.9)) * (1 - seg(t, 0.9, 1.1));
      const tip = kit.ease.out(seg(t, 0.9, 1.3)) * (1 - kit.ease.back(seg(t, 2.4, 2.9)));
      armG.rotation.z = 0.12 + 0.2 * lift + 0.18 * tip;
      can.rotation.z = -0.7 * tip;
      body.rotation.z = 0.06 * lift - 0.05 * tip;
      // happy hop at 2.95-3.55, eyes look at the plant while pouring
      const h = t > 2.95 && t < 3.55 ? kit.hop(t - 2.95, 0.6, 0.12) : { y: 0, s: 1 };
      robot.position.y = h.y; kit.squash(body, h.s);
      head.rotation.y = 0.25 * kit.ease.inOut(seg(t, 0.4, 0.8)) * (1 - kit.ease.inOut(seg(t, 2.6, 3.0)));
      for (const e of eyes) e.userData.pupil.position.x = 0.01 * (1 - seg(t, 2.6, 3.0)) * seg(t, 0.4, 0.8);
      // blink once
      for (const e of eyes) e.scale.y = t >= 3.75 && t < 3.92 ? 0.15 : 1;
      // drops: only while the can is tipped far enough
      robot.updateMatrixWorld(true);
      rose.getWorldPosition(spoutWorld);
      drops.forEach((d, k) => {
        const life = ((t * 3 + k / drops.length) % 1);
        d.visible = tip > 0.8;
        d.position.lerpVectors(spoutWorld, soil, life * life).add(new THREE.Vector3(0.05 * Math.sin(life * Math.PI), 0, 0));
      });
      // leaves perk up after the water, a little bounce, then settle by the loop's end
      const perk = Math.sin(seg(t, 1.6, 3.6) * Math.PI) * (1 - seg(t, 1.6, 3.6) * 0.3);
      leafG.forEach((l, i) => { l.rotation.x = 0.45 + 0.15 * (i % 2) - 0.25 * perk + 0.04 * Math.sin(t * Math.PI * 2 + i); });
    },
  };
}
