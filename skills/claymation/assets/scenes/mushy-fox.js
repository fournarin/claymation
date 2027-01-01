// "A small clay fox cub sits on a mossy mound beside two red-capped toadstools, breathing softly while its ears twitch and its tail swishes."
export const meta = {
  size: [1080, 1920], seconds: 3, fps: 12, loop: true, light: 'morning',
  set: { backdrop: 0xd6e2cb, size: 8, back: 5, shadowSize: 2.4 },
  lens: { focus: 0.56, band: 0.3, blur: 2.6 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, eye } = kit;
  const fit = (a) => kit.frame(camera, a, { target: [0, 0.62, 0], dir: [0.16, 0.36, 1],
    tallDir: [0.08, 0.4, 1], tallTarget: [0.02, 1.06, 0], width: 3.4, height: 2.6, tallFov: 36, tallWidth: 1.6, tallHeight: 1.6 });
  fit(aspect);

  const fur = 0xc4622f, cream = 0xf1e2c6, dark = 0x2a1810;

  // The mound the fox sits on, and paler stones behind it so the set has depth.
  scene.add(piece(sd.ellipsoid(0, 0, 0.2, 1.7, 0.36, 1.45), [-1.8, -0.06, -1.35, 1.8, 0.44, 1.75], 0x86a866, { seed: 3, lumps: 1.4, dents: 3, detail: 44 }));
  for (const [x, z, s, seed] of [[-0.95, -0.5, 0.9, 31], [0.98, -0.45, 0.75, 32], [1.2, 0.3, 0.55, 33]]) {
    const st = piece(sd.ellipsoid(0, 0.12, 0, 0.26, 0.17, 0.2), [-0.32, -0.08, -0.26, 0.32, 0.36, 0.26], 0xa9b3a0, { seed, lumps: 1.2, detail: 26 });
    st.position.set(x, 0.02, z); st.scale.setScalar(s); st.rotation.y = seed; scene.add(st);
  }

  // The fox: a round body, a big head with pointed ears, a cream muzzle and bib pressed on.
  const fox = new THREE.Group();
  const ear = (s) => sd.cone(s * 0.21, 1.02, 0.02, 0.12, 0.015, 0.3, 0.04);
  const body = op.blend(0.08, sd.ellipsoid(0, 0.3, 0, 0.4, 0.36, 0.35), sd.ellipsoid(0, 0.72, 0.03, 0.4, 0.34, 0.33), ear(-1), ear(1));
  fox.add(piece(body, [-0.58, -0.04, -0.42, 0.58, 1.46, 0.5], fur, { seed: 7, lumps: 1, detail: 46, material: { hand: 1 } }));
  const bib = op.blend(0.1, sd.ellipsoid(0, 0.62, 0.29, 0.2, 0.14, 0.15), sd.ellipsoid(0, 0.34, 0.3, 0.17, 0.18, 0.06));
  fox.add(piece(bib, [-0.26, 0.12, 0.14, 0.26, 0.8, 0.46], cream, { seed: 8, dents: 0 }));
  fox.add(piece(sd.sphere(0, 0.65, 0.45, 0.055), [-0.08, -0.08, -0.08, 0.08, 0.08, 0.08], dark, { seed: 2, dents: 0 }));
  for (const s of [-1, 1]) { const e = eye(0.06); e.position.set(s * 0.16, 0.8, 0.31); fox.add(e); }

  // A thick brush tail curled on the mound at its side, with a cream tip.
  const tail = new THREE.Group();
  tail.add(piece(op.blend(0.08, sd.capsule([0, 0, 0], [0.22, 0.02, 0.14], 0.14, 0.15), sd.capsule([0.22, 0.02, 0.14], [0.34, 0.2, 0.04], 0.15, 0.1)),
    [-0.18, -0.16, -0.14, 0.52, 0.36, 0.34], fur, { seed: 12, detail: 32 }));
  tail.add(piece(sd.sphere(0.35, 0.21, 0.04, 0.1), [-0.5, 0.04, -0.08, 0.5, 0.34, 0.18], cream, { seed: 13, dents: 0 }));
  tail.position.set(0.26, 0.17, 0.12);
  fox.add(tail);
  fox.position.set(0.02, 0.1, -0.05);
  scene.add(fox);

  // Two toadstools in front on the left: a stem, a cap with a carved underside, and pressed-on cream spots.
  const toad = (capR, stemH, stemR, seed, tilt) => {
    const g = new THREE.Group();
    g.add(piece(sd.capsule([0, 0, 0], [0, stemH, 0], stemR, stemR * 0.8), [-stemR * 2, -0.04, -stemR * 2, stemR * 2, stemH + 0.06, stemR * 2], 0xf3e8d4, { seed, dents: 0, lumps: 0.4, detail: 40, floor: null }));
    g.add(piece(op.carve(0.02, sd.ellipsoid(0, stemH, 0, capR, capR * 0.62, capR), sd.ellipsoid(0, stemH - capR * 0.45, 0, capR * 1.1, capR * 0.45, capR * 1.1)),
      [-capR - 0.04, stemH - capR * 0.5, -capR - 0.04, capR + 0.04, stemH + capR * 0.72, capR + 0.04], 0xd2463a, { seed: seed + 1, dents: 1, lumps: 0.6, detail: 44, floor: null }));
    const spots = [[0, 0.3], [1.1, 0.8], [2.4, 0.85], [3.5, 0.75], [4.7, 0.9], [5.6, 0.6]].map(([th, ph]) =>
      sd.ellipsoid(capR * Math.sin(ph) * Math.cos(th), stemH + capR * 0.62 * Math.cos(ph), capR * Math.sin(ph) * Math.sin(th), capR * 0.13, capR * 0.07, capR * 0.13));
    g.add(piece(op.union(...spots), [-capR - 0.04, stemH, -capR - 0.04, capR + 0.04, stemH + capR * 0.72, capR + 0.04], 0xf6f0e2, { seed: seed + 2, dents: 0, lumps: 0.3, detail: 52, floor: null }));
    g.rotation.z = tilt; return g;
  };
  const big = toad(0.25, 0.3, 0.06, 70, 0.06); big.position.set(-0.36, 0.08, 0.66); scene.add(big);
  const small = toad(0.17, 0.22, 0.046, 80, -0.1); small.position.set(-0.1, 0.06, 0.72); scene.add(small);

  return {
    resize: fit,
    update(t) {
      const a = 2 * Math.PI * t / meta.seconds;
      fox.position.y = 0.1 + 0.012 * Math.sin(2 * a);
      kit.squash(fox, 1 + 0.018 * Math.sin(2 * a));
      fox.rotation.z = 0.02 * Math.sin(a);
      tail.rotation.y = 0.3 * Math.sin(a);
      small.rotation.z = -0.1 + 0.03 * Math.sin(a + 1);
    },
  };
}
