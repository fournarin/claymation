// "A raccoon tiptoes up to a pie. Just as he raises his fork, its owner is standing there. She takes out a fork of her
// own, and they both burst out laughing." A short film in five shots, with sound: copy this when something happens.
export const meta = {
  size: [1280, 720], seconds: 8, loop: false, light: 'studio',
  set: { backdrop: 0xb5d8e4, size: 15, back: 7, pool: 0.4 }, lens: { vignette: 0.18 },
};

export function build({ THREE, kit, scene, camera, aspect, set }) {
  const { piece, sd, op } = kit, END = meta.seconds, tall = aspect < 1;

  // ---- the place -------------------------------------------------------------------------------------------------
  const lawn = kit.ground({ color: 0x8fb065 }); scene.add(lawn);
  const house = kit.house({ wall: 0xf0dcb8, roof: 0xb9573f, width: 2.4 }); house.position.set(1.5, 0, -2.3); scene.add(house);
  const tree = kit.tree({ height: 2.6 }); tree.position.set(-2.1, 0, -1.9); scene.add(tree);
  const hill = kit.hill({ color: 0xa9c48c, width: 7, height: 1.5 }); hill.position.set(-2.5, 0, -5); scene.add(hill);
  scene.add(kit.scatter([kit.tuft(), kit.flower()], { count: 16, area: [-2.6, -1, 2.6, 1.7], avoid: [[0, 0, 1]], on: lawn }));
  const table = kit.table({ cloth: 0xd8574a }); table.scale.setScalar(0.82); scene.add(table); const top = table.userData.top * 0.82;

  // ---- the pie: a dish, a lid of pastry with a lattice, and steam ---------------------------------------------------
  const pie = new THREE.Group(); pie.name = 'pie'; pie.position.set(0.02, top - 0.01, 0.1); scene.add(pie);
  pie.add(piece(op.carve(0.01, sd.cylinder(0, 0.06, 0, 0.2, 0.06, 0.02), sd.cylinder(0, 0.13, 0, 0.17, 0.06, 0.01)), [-0.24, 0, -0.24, 0.24, 0.16, 0.24], 0x6f9fb0, { detail: 90 }));
  pie.add(piece(sd.ellipsoid(0, 0.1, 0, 0.185, 0.04, 0.185), [-0.22, 0.03, -0.22, 0.22, 0.17, 0.22], 0x9c3540, { detail: 90, seed: 2 }));
  const crust = [...[-0.1, 0, 0.1].flatMap((d) => { const w = Math.sqrt(0.18 ** 2 - d * d); return [sd.capsule([-w, 0.14, d], [w, 0.14, d], 0.02), sd.capsule([d, 0.14, -w], [d, 0.14, w], 0.02)]; }), sd.torus(0, 0.125, 0, 0.19, 0.03)];
  pie.add(piece(op.blend(0.008, ...crust), [-0.25, 0.06, -0.25, 0.25, 0.2, 0.25], 0xdfa75c, { detail: 120, seed: 3 }));
  const fork = () => piece(op.union(sd.capsule([0, -0.06, 0], [0, 0.13, 0], 0.013), sd.capsule([-0.032, 0.14, 0], [0.032, 0.14, 0], 0.012), ...[-0.032, 0, 0.032].map((x) => sd.capsule([x, 0.14, 0], [x, 0.22, 0], 0.01))), [-0.06, -0.09, -0.03, 0.06, 0.25, 0.03], 0xd9dbe0, { floor: null, detail: 190, lumps: 0.2, dents: 0 });

  // ---- who ---------------------------------------------------------------------------------------------------------
  const thief = kit.person({ animal: 'raccoon', scarf: 0xe2a53c, legs: 0.8, seed: 4 });
  const nan = kit.person({ hair: 'bun', hairColor: 0xe6e0d8, skin: 0xe8b08a, face: 'round', nose: 'round', build: 1.25, legs: 0.72, top: { color: 0x4f7fb0 }, apron: 0xf3e6cc, seed: 9 });
  scene.add(thief.group, nan.group); thief.hold('R', fork(), { upright: true }); const hers = nan.hold('R', fork(), { upright: true });
  const sneak = kit.path([[-2.3, 0.35], [-0.58, 0.3]]), stroll = kit.path([[2.3, -0.1], [0.62, 0.12]]);
  const IN = 2.1, SEEN = 3.9, HERS = 5.5, LAUGH = 6.3, eyesOf = (w) => w.head.getWorldPosition(new THREE.Vector3()).toArray();

  // ---- the shots: wide for the place, close for what is felt, wide for the end ---------------------------------------
  const cut = kit.shots(camera, aspect, [
    [0, { target: [-0.35, 0.72, 0], dir: [0.05, 0.16, 1], width: 3.5, height: 1.95, tallWidth: 2.5, tallHeight: 2.1, safe: true }],
    [2.6, { target: [-0.45, 0.95, 0.2], dir: [0.75, 0.1, 1], width: 1.5, height: 0.95, tallWidth: 1.15, push: 1.12, safe: true }],
    [SEEN, { target: [0.6, 1.0, 0.1], dir: [-0.55, 0.05, 1], width: 1.5, height: 0.95, tallWidth: 1.15, push: 1.1, safe: true }],
    [4.8, { target: [-0.5, 0.95, 0.2], dir: [0.7, 0.12, 1], width: 1.4, height: 0.9, tallWidth: 1.1, safe: true }],
    [HERS, { target: [0.02, 0.78, 0], dir: [0.05, 0.14, 1], width: 2.5, height: 1.55, tallWidth: 1.9, tallHeight: 1.7, push: 1.08, safe: true }],
  ], { set, seconds: END });

  const oh = kit.sign('exclaim', { length: 0.7 }), love = kit.sign('heart', { length: 1.6 }); scene.add(oh, love); oh.position.set(-0.02, 1.02, 0.2); oh.scale.setScalar(0.7); love.position.set(0.02, 0.85, 0.1);
  const steps = []; for (let d = 0.12; d < IN; d += 0.3) steps.push([d, 'step', { gain: 0.3, pitch: 1.5, pan: -0.5 }]);

  return {
    resize: cut.resize,
    subject: [thief.group, nan.group],
    sound: {
      music: 'sneaky', ambient: 'birds', hush: [[3.7, 6.2]],                    // the music stops when he is caught, and comes back with the laugh
      at: [...steps, [2.7, 'hm', { pitch: 1.5 }], [3.3, 'giggle', { pitch: 1.5, gain: 0.6 }], [SEEN, 'bump', { gain: 0.9 }], [4.2, 'hm', { pitch: 1.1 }], [4.85, 'gasp', { pitch: 1.4 }], [5.1, 'squeak', { gain: 0.4 }], [HERS + 0.15, 'ding', { gain: 0.5, pitch: 1.5 }], [LAUGH, 'laugh', { pitch: 1.2, pan: 0.4 }], [LAUGH + 0.25, 'laugh', { pitch: 1.7, pan: -0.4, gain: 0.8 }]],
    },
    update(t) {
      cut(t);
      // Both walk first, whatever the time is: past the end they stand there, and the acting starts from that place.
      const walk = Math.max(0, (t - 2.2) / 1.6); nan.group.visible = walk > 0;
      thief.walkAlong(sneak, (t / IN) * sneak.length, { mood: 'sly', lean: 0.18 }); nan.walkAlong(stroll, walk * stroll.length, { mood: 'neutral' });
      if (t >= IN) {
        thief.group.rotation.y = 0.55;
        thief.act(t, [
          [IN, { gaze: [0, 0.7, 0.1], handR: [0.16, -0.05, 0.2], mood: 'sly', lean: 0.1 }],
          [3.1, { gaze: [0, 0.7, 0.1], handR: [0.2, 0.16, 0.16], mood: 'joy', lean: 0.05 }],
          [4.9, { ...kit.POSES.scared(0), gaze: eyesOf(nan), handR: [0.2, 0.1, 0.18], gripR: 'fist' }, { move: 0.2 }],
          [LAUGH + 0.2, (s) => ({ ...kit.POSES.laugh(s), handR: [0.2, 0.05, 0.16], gripR: 'fist' })],
        ], { with: { blink: t > 4.8 ? 0 : kit.blink(t, END, 1) } });
      }
      if (walk >= 1) {
        nan.group.rotation.y = -0.85; const at = eyesOf(thief);
        nan.act(t, [
          [3.8, { ...kit.POSES.akimbo, mood: 'angry', gaze: at }],
          [HERS, { handR: [0.2, 0.08, 0.2], gripR: 'fist', handL: [0.18, -0.25, 0.05], gripL: 'fist', mood: 'sly', gaze: at }],
          [LAUGH, (s) => ({ ...kit.POSES.laugh(s), handR: [0.2, 0.08, 0.2], gripR: 'fist' })],
        ]);
      }
      hers.visible = t >= HERS;                                                   // it was in her apron all along
      oh.play(t - 4.9); love.play(t - 6.5);
    },
  };
}
