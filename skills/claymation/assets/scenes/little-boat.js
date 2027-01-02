// "A bear in a yellow raincoat sails home in the evening, and somebody waves from the little island."
// Shows: a boat that rides the swells (kit.sea and its heightAt), a hull scooped out of two eggs with a rolled rim,
// and two characters who greet each other. Loops, wide and as a 9:16 reel.

export const meta = {
  size: [1280, 720], seconds: 6, fps: 12, loop: true, light: 'golden',
  set: { backdrop: 0xf0d2cf, size: 14, back: 7, shadowSize: 4 },
  lens: { focus: 0.45, band: 0.34, blur: 2.4, vignette: 0.2 },
};

export function build({ THREE, kit, scene, set, camera, aspect }) {
  const { sd, op, piece } = kit, TAU = Math.PI * 2;
  const fit = (a) => kit.frame(camera, a, { target: [0.2, 1.0, 0], dir: [0.06, 0.25, 1], width: 4.7, height: 2.95, tallTarget: [0.1, 1.05, 0], tallDir: [0.06, 0.34, 1], tallWidth: 3.5, tallHeight: 3, fov: 30, tallFov: 34, safe: true });
  fit(aspect);
  set.fill.groundColor.set(0x8f9cc0);   // there is water below, not a table: the shadows turn blue instead of brown

  // ---- The sea, with foam round the rock. Calm enough for a small boat.
  const ocean = kit.sea({ width: 18, depth: 15, spacing: 0.055, loop: meta.seconds, seed: 4, foam: 0.5,
    swells: [{ dir: [0.15, 1], length: 1.9, height: 0.13, sharp: 0.7, lean: 0.5, turns: 2 }, { dir: [-0.6, 1], length: 1.1, height: 0.05, turns: 3 }],
    shores: [{ x: -0.95, z: -0.05, r: 1.04 }, { x: -0.1, z: 0.1, r: 0.62 }],
    colors: { deep: 0x23608a, mid: 0x3f8fb4, crest: 0x93cbd8, foam: 0xfbf4ea } });
  ocean.mesh.position.y = 0.05; scene.add(ocean.mesh);

  // ---- The rock: lumps pressed together, with a flat step at the right where the friend stands.
  const rock = op.blend(0.16, sd.ellipsoid(-0.95, 0.05, -0.1, 1.0, 0.66, 0.8), sd.ellipsoid(-0.1, 0, 0.05, 0.62, 0.36, 0.5), sd.ellipsoid(-1.45, 0, 0.25, 0.42, 0.3, 0.4), sd.ellipsoid(-0.72, 0, 0.3, 0.72, 0.3, 0.52));
  scene.add(piece(op.intersect(rock, sd.box(-0.6, 0.15, 0, 1.6, 0.35, 1.2, 0.04)), [-2.1, -0.25, -1.05, 0.65, 0.62, 1.0], 0x8d7f7a,
    { seed: 21, lumps: 1.6, dents: 3, flats: 12, detail: 44, floor: 0, material: { wax: 0.4, detail: 1.5 } }));
  const stone = piece(sd.ellipsoid(0, 0, 0, 0.2, 0.14, 0.16), [-0.26, -0.2, -0.22, 0.26, 0.2, 0.22], 0x7d716f, { seed: 2, lumps: 1.3, dents: 2, detail: 60, floor: null });
  [[0.72, 0.03, 0.45, 0.8], [-1.95, 0.03, 0.65, 1], [-0.35, 0.02, 0.85, 0.7], [-2.35, 0.05, 2.3, 2.1], [2.75, 0, 2.4, 1.7], [-0.75, 0.02, 3.1, 1.3], [0.95, 0.02, 3.8, 0.9]].forEach(([x, y, z, k], i) => { const m = stone.clone(); m.position.set(x, y, z); m.rotation.y = i * 1.9; m.scale.setScalar(k); scene.add(m); });

  // ---- On it: a cottage with the lights on, a pine, and smoke from the chimney.
  const home = kit.house({ width: 1.7, height: 1.25, depth: 1.1, wall: 0xf4e8d2, roof: 0xb4583c, doorColor: 0x3c8288, windows: 1, lit: true, seed: 3 });
  home.scale.setScalar(0.56); home.position.set(-1.0, 0.48, -0.15); home.rotation.y = 0.3; scene.add(home);
  const pine = kit.tree({ kind: 'pine', height: 1.35, color: 0x4f7f6a, seed: 4 }); pine.position.set(-1.64, 0.3, -0.25); scene.add(pine);
  const puff = piece(op.blend(0.03, sd.sphere(0, 0, 0, 0.07), sd.sphere(0.06, 0.02, 0.01, 0.05), sd.sphere(-0.05, 0.03, -0.01, 0.05), sd.sphere(0.01, 0.06, 0.02, 0.045)), [-0.16, -0.12, -0.12, 0.16, 0.16, 0.12], 0xfff2ea, { seed: 6, lumps: 0.3, dents: 0, detail: 110, floor: null, material: { shine: 0.2 } });
  const smoke = [0, 1, 2].map(() => { const m = puff.clone(); m.castShadow = false; scene.add(m); return m; });
  const cream = new THREE.Color(0xf4e8d2), ss = THREE.MathUtils.smoothstep;

  // ---- Somebody on the shore, and the bear in the boat.
  const friend = kit.person({ hair: 'short', hairColor: 0xf1ece2, beard: 'full', face: 'round', nose: 'big', build: 1.1, legs: 0.85, headSize: 0.92, hat: { kind: 'cap', color: 0x34506b }, top: { color: 0x34506b, kind: 'coat', buttons: true }, bottom: { color: 0x6b5a4c }, seed: 12 });
  friend.group.scale.setScalar(0.62); friend.group.position.set(-0.08, 0.33, 0.2); friend.group.rotation.y = 0.35; scene.add(friend.group);

  const boat = new THREE.Group(); scene.add(boat);
  // The hull is where two long eggs overlap, which gives it a point at both ends; a smaller one is scooped out.
  const almond = (k) => op.intersect(...[-1, 1].map((e) => op.move(op.scale(sd.sphere(0, 0, 0, 1), 0.86 * k, 0.5 * k, 0.6 * k), 0, 0, e * 0.24 * k)));
  const hull = op.carve(0.02, op.intersect(almond(1), sd.box(0, -0.3, 0, 1, 0.3, 1, 0.01)), op.move(almond(0.86), 0, 0.2, 0));
  const red = new THREE.Color(0xd0603f), side = (x) => 0.6 * Math.sqrt(1 - (x / 0.86) ** 2) - 0.24, rim = [];
  for (let i = 0; i < 40; i++) { const x = 0.77 * Math.cos(i / 40 * TAU); rim.push([x, 0, Math.sign(Math.sin(i / 40 * TAU)) * Math.max(0, side(x))]); }
  boat.add(piece(hull, [-0.86, -0.5, -0.44, 0.86, 0.07, 0.44], 0xffffff, { seed: 14, lumps: 0.6, dents: 3, detail: 72, floor: null, paint: (x, y) => red.clone().lerp(cream, ss(y, -0.13, -0.105)) }));
  boat.add(piece(sd.coil([...rim, rim[0]], 0.034), [-0.86, -0.08, -0.44, 0.86, 0.08, 0.44], 0x9a6a45, { seed: 15, lumps: 0.4, dents: 0, detail: 100, floor: null }));
  boat.add(piece(sd.capsule([0.34, -0.28, 0], [0.34, 1.12, 0], 0.032, 0.022), [0.28, -0.34, -0.06, 0.4, 1.18, 0.06], 0x9a6a45, { seed: 16, lumps: 0.3, dents: 0, detail: 110, floor: null }));
  const sail = kit.logo('M0 0C1 18 1 34 0 52C14 42 27 24 32 4C22 7 10 5 0 0Z', 0xf4e8d2, { size: 0.82, depth: 0.05, seed: 17 });
  sail.rotation.x = Math.PI; sail.position.set(0.61, 1.04, 0.02); boat.add(sail);
  const bear = kit.person({ animal: 'bear', coat: 0x9a6a45, top: { color: 0xf0b73f, kind: 'coat', buttons: true }, hat: { kind: 'hood', color: 0xf0b73f }, headSize: 0.92, seed: 5 });
  bear.group.scale.setScalar(0.58); bear.group.position.set(-0.14, -0.2, 0.02); bear.group.rotation.y = -0.5; boat.add(bear.group);

  // ---- Far away: headlands that pale with distance, a low sun and two clouds.
  for (const [x, z, width, height, color] of [[-4.2, -5.6, 5.5, 1.1, 0xa98fa0], [4.9, -6, 6.5, 1.35, 0xb39aa9], [1.6, -6.6, 4.8, 0.6, 0xc4abb4]]) { const h = kit.hill({ color, width, height }); h.position.set(x, 0, z); scene.add(h); }
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 24).scale(1, 1, 0.25), new THREE.MeshBasicMaterial({ color: 0xffe0a6, toneMapped: false })); sun.position.set(0.95, 1.0, -6.9); scene.add(sun);
  const clouds = [[-2.5, 1.98, -5, 1.3], [3.5, 1.9, -5.2, 1.5]].map(([x, y, z, width], i) => { const c = kit.cloud({ width, color: 0xfff2ea, seed: i + 2 }); c.position.set(x, y, z); c.traverse((o) => { o.castShadow = false; }); scene.add(c); return c; });

  // ---- Two gulls: a body, a beak and a pair of bent wings that flap now and then.
  const white = kit.clay(0xfbf4e8, { detail: 0.5 }), body = new THREE.SphereGeometry(1, 20, 12).scale(0.1, 0.045, 0.045);
  const wing = kit.sculpt(op.scale(sd.coil([[0, 0, 0], [-0.02, 0.09, 0.13], [-0.08, 0.04, 0.29]], 0.042, 0.016), 1, 0.5, 1), [-0.15, -0.05, -0.07, 0.07, 0.09, 0.34], { detail: 130, ao: 0 });
  const gulls = [0, 1].map((i) => {
    const g = new THREE.Group(); g.add(new THREE.Mesh(body, white));
    const bill = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.06, 10).rotateZ(-Math.PI / 2), kit.clay(0xf0b73f)); bill.position.set(0.12, 0.005, 0); g.add(bill);
    g.userData.wings = [1, -1].map((s) => { const m = new THREE.Mesh(wing, white); m.scale.z = s; g.add(m); return m; });
    g.scale.setScalar(1.15 - 0.25 * i); scene.add(g); return g;
  });

  const CHIMNEY = [-0.78, 1.68, -0.25];
  const deck = (t, x) => ocean.heightAt(x, 0.75, t);
  return {
    resize: fit, subject: [friend.group, boat],
    update(t, frame) {
      const a = (t / meta.seconds) * TAU;
      ocean.pose(t);
      smoke.forEach((m, i) => {
        const p = (t / meta.seconds * 3 + i / 3) % 1;      // each puff takes a third of the loop from the chimney to gone
        m.position.set(CHIMNEY[0] + 0.24 * p + 0.03 * Math.sin(p * 9 + i), CHIMNEY[1] + 0.55 * p, CHIMNEY[2]);
        m.scale.setScalar((0.5 + p) * Math.min(1, (1 - p) * 4)); m.rotation.set(i + p, p * 2, 0);
      });
      // The boat stands on the water under its bow, middle and stern, and tips with the slope between them.
      const x = 1.42 + 0.06 * Math.sin(a), bow = deck(t, x + 0.45), stern = deck(t, x - 0.45);
      boat.position.set(x, 0.27 + (bow + stern + deck(t, x)) / 3, 0.75);
      boat.rotation.set(0.05 * Math.sin(a * 2), 0.25, Math.atan2(bow - stern, 0.9) + 0.03 * Math.sin(a * 2 + 1));
      // The friend waves and the bear waves back. They look at each other, a little towards the camera, and wave with
      // the hand on the other's side, well out from cap and hood.
      const wave = (side, out, mood) => (s) => { const w = Math.sin(s * 9); return { [`hand${side}`]: [0.35 + 0.03 * w, 0.2, 0.12], [`palm${side}`]: [0, 0, 1], [`fingers${side}`]: [0.5 * w + 0.25, 1, 0], [`grip${side}`]: 'open', tilt: out, sway: out / 2, mood }; };
      friend.act(t, [[0, { ...kit.POSES.stand, mood: 'happy' }], [0.7, wave('L', 0.12, 'joy')], [3.1, { ...kit.POSES.akimbo, mood: 'content' }], [5.2, { ...kit.POSES.stand, mood: 'happy' }]], { loop: meta.seconds, with: { blink: kit.blink(t, meta.seconds, 1), brows: [1, 0.7], gaze: [1.3, 0.8, 1.6] } });
      bear.act(t, [[0, { ...kit.POSES.stand, mood: 'happy' }], [2.0, wave('R', -0.12, 'happy')], [4.6, { ...kit.POSES.stand, mood: 'happy' }]], { loop: meta.seconds, with: { blink: kit.blink(t, meta.seconds, 2), gaze: [0.5, 0.9, 2.2] } });
      gulls.forEach((g, i) => {
        const b = a + i * 2.2, flap = Math.sin(a * 3 + i * 2) > 0 ? ((frame + i) % 4 < 2 ? 0.5 : -0.25) : 0.12;
        g.position.set(0.95 + (1.15 - 0.3 * i) * Math.cos(b), 2.1 - 0.25 * i + 0.08 * Math.sin(b * 2), -0.9 + 0.55 * Math.sin(b));
        g.rotation.set(-0.35, -b - Math.PI / 2, 0, 'YXZ');
        g.userData.wings.forEach((w, k) => { w.rotation.x = (k ? 1 : -1) * flap; });
      });
      clouds.forEach((c, i) => { c.position.x = [-2.5, 3.5][i] + 0.07 * Math.sin(a + i); });
    },
  };
}
