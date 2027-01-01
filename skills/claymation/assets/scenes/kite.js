// "A boy flies his kite on a windy hill. It pulls, he leans back, and his dog hops after it."
// The one to copy when somebody is in the film: a person who acts, an animal, a place in three layers, and a frame
// that works wide and as a 9:16 reel. Render it with:
//   node scripts/render.mjs assets/scenes/kite.js --check            (and again with --size reel)
export const meta = {
  size: [1280, 720], seconds: 4, light: 'morning', set: { backdrop: 0xa9d3e6, size: 14, back: 7 },
  lens: { focus: 0.45, band: 0.5 },                 // a wide sharp band: the boy is low in the picture and the kite is high
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece } = kit, TAU = Math.PI * 2;
  const fit = (a) => kit.frame(camera, a, { target: [0.2, 1.42, 0], dir: [0.1, 0.12, 1], width: 3.9, height: 3.05, tallDir: [0.1, 0.34, 1], tallWidth: 3.3, tallHeight: 3.1, safe: true });
  fit(aspect);

  // The place: hills behind, a lawn, and grass in front.
  const lawn = kit.ground({ color: 0xa9c983, rise: 0.9, level: 2.2, seed: 5 }); scene.add(lawn);
  const up = lawn.userData.heightAt;
  for (const [x, z, width, height, color] of [[-3.5, -4.5, 6, 1.5, 0x9fbf92], [3.6, -5.2, 7, 1.9, 0x93b59a]]) { const h = kit.hill({ color, width, height }); h.position.set(x, 0, z); scene.add(h); }
  scene.add(kit.scatter([kit.tuft({ height: 0.2 }), kit.flower({ color: 0xf6efe0 }), kit.tuft()], { count: 60, area: [-2.8, -1, 3, 4.5], avoid: [[-1, 0, 0.5], [0.3, 0.3, 0.7]], on: lawn, gap: 0.32 }));
  const clouds = [[-1.3, 2.75, -3, 1.3], [1.9, 2.1, -3.4, 1]].map(([x, y, z, width], i) => { const c = kit.cloud({ width, seed: i + 2 }); c.position.set(x, y, z); scene.add(c); return c; });

  // Who is in it.
  const boy = kit.person({ hair: 'tuft', hairColor: 0x3a2a20, face: 'round', nose: 'button', legs: 0.8, headSize: 1.1, top: { color: 0xd9573f, stripes: 0xf3e6cf }, bottom: { color: 0x3f5f86 }, scarf: 0xe8b23a, seed: 9 });
  boy.group.position.set(-1, up(-1, 0), 0); boy.group.rotation.y = 0.85; scene.add(boy.group);
  const dog = kit.critter({ ears: 'floppy', muzzle: 0.5, tail: 'stub', colors: { coat: 0xb9854f, belly: 0xfff6e6 } });
  dog.group.scale.setScalar(0.58); dog.group.position.set(0.25, up(0.25, 0.3), 0.3); dog.group.rotation.y = -0.35; scene.add(dog.group);

  // The kite is this film's own: one flat diamond painted in four, a string, and a tail of bows.
  const cloth = kit.sculpt(op.rotateZ(sd.box(0, 0, 0, 0.24, 0.24, 0.022, 0.016), Math.PI / 4), [-0.37, -0.37, -0.05, 0.37, 0.37, 0.05], { detail: 110 });
  kit.paintGeometry(cloth, (x, y) => new THREE.Color((x > 0) === (y > 0) ? 0xe2553f : 0xf2b93b));
  const kite = new THREE.Mesh(cloth, kit.clay(0xffffff, { vertexColors: true })); kite.castShadow = true; kite.name = 'kite'; scene.add(kite);
  const arm = (x, y) => sd.capsule([x, y, 0], [0, 0, 0], 0.016, 0.011), bow = op.blend(0.01, arm(-0.06, 0.025), arm(0.06, 0.025), arm(-0.06, -0.02), arm(0.06, -0.02));
  const bows = [0x4f8fc0, 0xf3e6cf, 0x4f8fc0, 0xf3e6cf].map((color, i) => { const b = piece(bow, [-0.09, -0.06, -0.03, 0.09, 0.06, 0.03], color, { floor: null, detail: 140, seed: i }); scene.add(b); return b; });
  // A string changes its points with every pose, so it is one tube that gets new ones.
  const yarn = new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.9 });
  const line = (r) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), yarn); m.castShadow = true; m.frustumCulled = false; scene.add(m); return (pts) => { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 6); }; };
  const string = line(0.008), tail = line(0.01), hand = new THREE.Vector3();

  return {
    resize: fit, subject: [boy.group, kite],
    update(t) {
      const a = (t / meta.seconds) * TAU, gust = Math.sin(a * 2), k = kite.position;
      k.set(1.25 + 0.2 * Math.sin(a), 2.5 + 0.13 * gust, -0.5); kite.rotation.set(-0.15, -0.35, -0.5 + 0.2 * Math.sin(a + 0.7));
      // He holds the string in both hands, watches the kite, and leans back when it pulls.
      boy.pose({ handR: [0.02, 0.1, 0.3], handL: [0.06, 0.02, 0.25], gripR: 'fist', gripL: 'fist', lean: -0.14 - 0.07 * gust, footL: [0.12, 0, 0.1], footR: [0.1, 0, -0.08], hips: [0, -0.04, -0.03], gaze: k.toArray(), mood: 'joy', blink: kit.blink(t, meta.seconds) });
      scene.updateMatrixWorld(true); boy.bones.handR.getWorldPosition(hand);
      const mid = hand.clone().lerp(k, 0.5); mid.y -= 0.16; string([hand.clone(), mid, k.clone()]);
      const knots = [0, 1, 2, 3, 4].map((i) => new THREE.Vector3(k.x - 0.15 - i * 0.05 + (i ? 0.07 * Math.sin(a * 2 - i * 0.9) : 0), k.y - 0.27 - i * 0.16, k.z));
      tail(knots); bows.forEach((b, i) => { b.position.copy(knots[i + 1]); b.rotation.z = 0.5 * Math.sin(a * 2 - i); });
      const hop = Math.max(0, Math.sin(a * 2 - 0.6));
      dog.pose({ y: 0.14 * hop, pitch: 0.3 * hop, neck: 0.3, wag: Math.sin(a * 6), feet: { FL: [0.03 * hop, 0.16 * hop, 0], FR: [0.03 * hop, 0.16 * hop, 0], BL: [0, 0.1 * hop, 0], BR: [0, 0.1 * hop, 0] } });
      clouds.forEach((c, i) => { c.position.y = [2.75, 2.1][i] + 0.03 * Math.sin(a + i); });
    },
  };
}
