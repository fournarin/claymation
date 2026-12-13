// "A bowl of ramen with steam, chopsticks lifting noodles, 3 second loop."
// A cream bowl with an indigo band, golden broth, noodles, egg halves, chashu, nori, naruto and scallions.
// Chopsticks dip, lift a bundle of noodles out of the broth (they stretch to stay in it), hold, and lower.
// Steam puffs rise in staggered phases. A spoon, a soy dish and a cup of tea round it.

export const meta = {
  size: [1280, 720], fps: 12, seconds: 3, loop: true, light: 'studio',
  set: { backdrop: 0xe8d3bb, size: 4, back: 1.8 },
  lens: { focus: 0.5, band: 0.24, blur: 2.6 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, clay } = kit;
  const fit = (a) => kit.frame(camera, a, { target: [0.1, 0.72, 0], dir: [0.15, 0.75, 1], tallDir: [0.15, 0.9, 1], width: a >= 1 ? 3.3 : 2.1, height: 1.9, fov: 30, tallFov: 38 });
  fit(aspect);

  // A dark wooden tray-mat under the bowl, on a pale table.
  const mat = piece(sd.box(0, 0.03, 0.15, 1.5, 0.03, 0.95, 0.025), [-1.55, -0.01, -0.85, 1.55, 0.07, 1.15], 0x7a5038, { seed: 1, lumps: 0.5, dents: 3, detail: 30, material: { scale: 2, detail: 1.2 } });
  scene.add(mat);
  const top = 0.06;

  // The bowl: a hemisphere hollowed out, on a foot ring, with a rolled rim and a band pressed on outside.
  const outer = sd.sphere(0, 0.78, 0, 0.74), inner = sd.sphere(0, 0.82, 0, 0.67);
  const bowlF = op.blend(0.04, op.carve(0.03, op.intersect(outer, sd.box(0, 0.4, 0, 1, 0.38, 1, 0.01)), inner), sd.cylinder(0, 0.07, 0, 0.3, 0.06, 0.03));
  const bowl = new THREE.Group(); bowl.position.y = top; scene.add(bowl);
  bowl.add(piece(bowlF, [-0.8, -0.01, -0.8, 0.8, 0.8, 0.8], 0xf0e7d8, { seed: 2, lumps: 0.6, dents: 3, detail: 70, material: { shine: 0.65 } }));
  const rimPts = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2; rimPts.push([Math.cos(a) * 0.705, 0.775, Math.sin(a) * 0.705]); }
  bowl.add(piece(sd.coil(rimPts, 0.035), [-0.76, 0.72, -0.76, 0.76, 0.83, 0.76], 0xf0e7d8, { seed: 3, lumps: 0.3, dents: 0, detail: 120, floor: null, material: { shine: 0.65 } }));
  bowl.add(piece(op.skin(outer, (x, y, z) => Math.abs(y - 0.52) - 0.07, 0.018, 0.015), [-0.78, 0.4, -0.78, 0.78, 0.64, 0.78], 0x3f5a8a, { seed: 4, lumps: 0.3, dents: 0, detail: 90, floor: null, material: { shine: 0.6 } }));

  // Broth: a glossy golden disc just under the rim.
  const BROTH_Y = 0.66;
  const broth = new THREE.Mesh(new THREE.CircleGeometry(0.64, 64).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xd7a05c, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }));
  broth.position.y = BROTH_Y; broth.receiveShadow = true; bowl.add(broth);

  // Noodles lying in the broth: wavy coils, half sunk.
  const NOODLE = 0xf1d68f;
  const noodleMat = clay(NOODLE, { vertexColors: true, shine: 0.6, scale: 8 });
  for (let k = 0; k < 10; k++) {
    const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([-0.45 + u * 0.8, 0.0 + 0.004 * Math.sin(u * 20), 0.03 * Math.sin(u * 18 + k) + (k - 4.5) * 0.04]); }
    const n = piece(sd.coil(pts, 0.022), [-0.5, -0.04, -0.25, 0.4, 0.04, 0.25], noodleMat, { seed: 10 + k, lumps: 0.2, dents: 0, detail: 130, floor: null });
    n.position.set(0.05, BROTH_Y - 0.004, -0.05); n.rotation.y = 0.3 + k * 0.05 + (k % 2) * 0.25; bowl.add(n);
  }

  // Toppings.
  const egg = new THREE.Group();
  const eggF = op.intersect(sd.ellipsoid(0, 0, 0, 0.13, 0.1, 0.17), sd.box(0, -0.06, 0, 0.2, 0.06, 0.2, 0.01));
  egg.add(piece(eggF, [-0.15, -0.12, -0.19, 0.15, 0.01, 0.19], 0xfbf6ec, { seed: 20, lumps: 0.4, dents: 0, detail: 140, floor: null, material: { shine: 0.6 } }));
  egg.add(piece(op.intersect(sd.ellipsoid(0, 0, 0.01, 0.07, 0.05, 0.09), sd.box(0, 0, 0, 0.1, 0.012, 0.12, 0.008)), [-0.09, -0.02, -0.1, 0.09, 0.02, 0.12], 0xf0962e, { seed: 21, lumps: 0.3, dents: 0, detail: 220, floor: null, material: { shine: 0.8 } }));
  egg.rotation.set(0.45, 0, 0); // cut face up, tipped toward the camera
  const e1 = egg.clone(); e1.position.set(-0.36, BROTH_Y + 0.04, 0.12); e1.rotation.z = 0.25; e1.rotation.y = 0.5; bowl.add(e1);
  const e2 = egg.clone(); e2.position.set(-0.2, BROTH_Y + 0.04, 0.36); e2.rotation.z = -0.15; e2.rotation.y = -0.3; bowl.add(e2);
  const chashuF = sd.cylinder(0, 0, 0, 0.16, 0.025, 0.02);
  const chashu = new THREE.Group();
  chashu.add(piece(chashuF, [-0.18, -0.04, -0.18, 0.18, 0.04, 0.18], 0xc98a66, { seed: 22, lumps: 0.8, dents: 2, detail: 120, floor: null }));
  chashu.add(piece(op.skin(chashuF, (x, y, z) => 0.125 - Math.hypot(x, z), 0.012, 0.012), [-0.19, -0.05, -0.19, 0.19, 0.05, 0.19], 0x8e5236, { seed: 23, lumps: 0.6, dents: 0, detail: 140, floor: null }));
  chashu.add(piece(op.skin(chashuF, op.move(sd.spiral(0, 0, 0, 0.01, 0.11, 0.014, 0.012), 0, 0.027, 0), 0.008, 0.008), [-0.13, 0, -0.13, 0.13, 0.05, 0.13], 0xf0dcc0, { seed: 28, lumps: 0.3, dents: 0, detail: 220, floor: null }));
  const c1 = chashu.clone(); c1.position.set(0.3, BROTH_Y + 0.03, 0.2); c1.rotation.set(0.25, 0, -0.15); bowl.add(c1);
  const c2 = chashu.clone(); c2.position.set(0.42, BROTH_Y + 0.05, -0.05); c2.rotation.set(0.1, 1, -0.35); bowl.add(c2);
  const nori = piece(sd.box(0, 0, 0, 0.17, 0.2, 0.012, 0.008), [-0.19, -0.22, -0.03, 0.19, 0.22, 0.03], 0x2f3b2c, { seed: 24, lumps: 0.4, dents: 1, detail: 110, floor: null, material: { detail: 1.6 } });
  nori.position.set(-0.08, BROTH_Y + 0.12, -0.5); nori.rotation.set(-0.35, 0.15, 0); bowl.add(nori);
  const nori2 = nori.clone(); nori2.position.set(0.18, BROTH_Y + 0.11, -0.52); nori2.rotation.set(-0.3, -0.2, 0.05); bowl.add(nori2);
  const narutoF = sd.cylinder(0, 0, 0, 0.1, 0.02, 0.015);
  const naruto = new THREE.Group();
  naruto.add(piece(narutoF, [-0.12, -0.03, -0.12, 0.12, 0.03, 0.12], 0xfaf5ee, { seed: 25, lumps: 0.3, dents: 0, detail: 170, floor: null }));
  naruto.add(piece(op.skin(narutoF, op.move(sd.spiral(0, 0, 0, 0.005, 0.075, 0.012, 0.01), 0, 0.022, 0), 0.006, 0.006), [-0.1, 0, -0.1, 0.1, 0.04, 0.1], 0xe6788e, { seed: 26, lumps: 0.1, dents: 0, detail: 260, floor: null }));
  naruto.position.set(0.05, BROTH_Y + 0.03, 0.4); naruto.rotation.x = 0.3; bowl.add(naruto);
  const ring = piece(op.carve(0.004, sd.cylinder(0, 0, 0, 0.03, 0.01, 0.008), sd.cylinder(0, 0, 0, 0.015, 0.02, 0.004)), [-0.04, -0.015, -0.04, 0.04, 0.015, 0.04], 0x7bb35a, { seed: 27, lumps: 0.2, dents: 0, detail: 300, floor: null });
  for (let i = 0; i < 14; i++) { const r = ring.clone(); const a = i * 2.4, d = 0.15 + (i % 4) * 0.08; r.position.set(Math.cos(a) * d - 0.05, BROTH_Y + 0.008, Math.sin(a) * d * 0.8); r.rotation.set(0.2 * Math.sin(i), i, 0.2 * Math.cos(i)); bowl.add(r); }

  // Chopsticks and the noodles they lift. The group's origin is where the tips pinch the noodles.
  const sticks = new THREE.Group(); bowl.add(sticks);
  const stick = (seed) => piece(sd.capsule([0, 0, 0], [1.25, 0, 0], 0.016, 0.03), [-0.03, -0.04, -0.04, 1.29, 0.04, 0.04], 0xc8a070, { seed, lumps: 0.3, dents: 0, detail: 120, floor: null });
  const s1 = stick(30), s2 = stick(31);
  s1.position.set(0, 0.02, 0.012); s2.position.set(0, -0.012, -0.012);
  for (const s of [s1, s2]) { s.rotation.set(0, -0.55, 0.38); sticks.add(s); }
  s2.rotation.z = 0.33;
  const lifted = new THREE.Group(); sticks.add(lifted);
  const L0 = 0.5;   // noodle length as sculpted: from the tips down to y = -L0
  for (let k = 0; k < 5; k++) {
    const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([(k - 2) * 0.022 + 0.018 * Math.sin(u * 14 + k) * u, -u * L0, 0.015 * Math.cos(u * 11 + k * 2) * u]); }
    lifted.add(piece(sd.coil(pts, 0.021), [-0.1, -L0 - 0.04, -0.06, 0.1, 0.04, 0.06], noodleMat, { seed: 40 + k, lumps: 0.2, dents: 0, detail: 140, floor: null }));
  }

  // Steam: puffs of white clay rising and fading in turn.
  const steamMat = clay(0xfbf8f2, { shine: 0, detail: 1.5, boil: 0.006, vertexColors: true }); steamMat.transparent = true; steamMat.opacity = 0.62; steamMat.depthWrite = false;
  const puffs = Array.from({ length: 8 }, (_, k) => { const m = piece(op.blend(0.04, sd.sphere(0, 0, 0, 0.06), sd.sphere(0.06, 0.03, 0, 0.045), sd.sphere(-0.05, 0.035, 0.01, 0.04)), [-0.11, -0.08, -0.08, 0.13, 0.1, 0.08], steamMat, { seed: 50 + k, lumps: 2.5, dents: 0, detail: 150, floor: null }); m.castShadow = false; m.rotation.y = k * 1.3; bowl.add(m); return m; });

  // Round the bowl: a ceramic spoon, a little soy dish, a cup of tea behind.
  const spoon = piece(op.blend(0.04, op.carve(0.02, sd.ellipsoid(0, 0.05, 0, 0.16, 0.06, 0.11), sd.ellipsoid(0, 0.09, 0, 0.13, 0.05, 0.08)), sd.capsule([0.12, 0.06, 0], [0.42, 0.12, 0], 0.035, 0.028)), [-0.18, -0.01, -0.13, 0.46, 0.17, 0.13], 0xf0e7d8, { seed: 60, dents: 1, detail: 110, material: { shine: 0.65 } });
  spoon.position.set(0.95, top, 0.35); spoon.rotation.y = 2.2; scene.add(spoon);
  const dish = new THREE.Group();
  dish.add(piece(op.carve(0.02, sd.cylinder(0, 0.05, 0, 0.22, 0.05, 0.04), sd.cylinder(0, 0.1, 0, 0.18, 0.04, 0.02)), [-0.25, -0.01, -0.25, 0.25, 0.11, 0.25], 0x3f5a8a, { seed: 61, detail: 90, material: { shine: 0.6 } }));
  const soy = new THREE.Mesh(new THREE.CircleGeometry(0.17, 40).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x3a1c10, roughness: 0.15, clearcoat: 1 })); soy.position.y = 0.075; dish.add(soy);
  dish.position.set(-1.1, top, 0.5); scene.add(dish);
  const cup = new THREE.Group();
  cup.add(piece(op.carve(0.03, sd.cylinder(0, 0.22, 0, 0.18, 0.22, 0.06), sd.cylinder(0, 0.45, 0, 0.14, 0.06, 0.03)), [-0.22, -0.01, -0.22, 0.22, 0.45, 0.22], 0x8a9a7a, { seed: 62, dents: 2, detail: 70 }));
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.14, 32).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x9c8a3a, roughness: 0.2, clearcoat: 1 })); tea.position.y = 0.38; cup.add(tea);
  cup.position.set(-1.05, top, -0.75); scene.add(cup);

  const seg = (t, a, b) => Math.min(Math.max((t - a) / (b - a), 0), 1);
  return {
    resize: fit,
    update(t) {
      // dip 0.0-0.3 (anticipation), lift 0.3-1.2, bounce and hold to 1.8, lower 1.8-2.7, rest
      const dip = Math.sin(seg(t, 0, 0.35) * Math.PI) * 0.04;
      const up = kit.ease.back(seg(t, 0.3, 1.15)) * (1 - kit.ease.inOut(seg(t, 1.85, 2.7)));
      const tipY = BROTH_Y + 0.06 - dip + 0.48 * up + 0.012 * Math.sin(seg(t, 1.15, 1.85) * Math.PI * 3);
      sticks.position.set(0.02, tipY, 0.02); sticks.rotation.z = 0.04 * up;
      const len = tipY - BROTH_Y + 0.02;
      lifted.scale.set(1, len / L0, 1);
      lifted.visible = len > 0.06;
      // steam: three columns, each puff rises for 1.5 s
      puffs.forEach((m, k) => {
        const col = k % 2, life = ((t / 1.5 + k / 8) % 1);
        m.position.set(-0.3 + col * 0.18 + Math.sin(life * 6.28 + col * 2) * 0.07 * life, BROTH_Y + 0.08 + life * 0.7, -0.15 + Math.cos(life * 6.28 + col) * 0.05);
        m.scale.setScalar(1.3 * (0.5 + 0.9 * Math.sin(Math.min(life * 1.3, 1) * Math.PI * 0.6)) * (1 - life * 0.4) * (life > 0.8 ? (1 - life) / 0.2 : 1));
        m.visible = life > 0.05;
      });
    },
  };
}
