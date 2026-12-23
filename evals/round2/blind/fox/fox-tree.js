// "A red fox curled up asleep-but-watchful under an old tree in a drift of autumn leaves, low golden light, a 4K still (with a gentle 4 s breathing loop)."
export const meta = {
  size: [1920, 1080], fps: 12, seconds: 4, loop: true, light: 'golden', still: 1,
  set: { backdrop: 0xe8c9a0, size: 7, back: 5, shadowSize: 4.6 },
  lens: { focus: 0.42, band: 0.17, blur: 3.0 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, clay, noise3 } = kit;
  const fit = (a) => kit.frame(camera, a, { target: [0.0, 0.5, 0.2], dir: [0, 0.45, 1], width: 4.4, height: 2.4, fov: 30,
    tallTarget: [0.1, 0.6, 0.3], tallWidth: 2.0, tallHeight: 3.2 });
  fit(aspect);

  // --- The tree: a trunk with roots spreading into the leaves, bark grooves carved, sitting left-behind the fox.
  const TX = -0.95, TZ = -0.55, TR = 0.42;
  let trunkF = sd.capsule([TX, -1.0, TZ], [TX + 0.05, 3.2, TZ - 0.05], TR, TR * 0.85);
  const roots = [];
  for (const [a, len] of [[0.4, 0.75], [1.3, 0.6], [2.4, 0.5], [-0.5, 0.7], [3.6, 0.55]]) {
    const dx = Math.cos(a), dz = Math.sin(a);
    roots.push(sd.coil([[TX + dx * 0.2, 0.45, TZ + dz * 0.2], [TX + dx * (TR + 0.15), 0.12, TZ + dz * (TR + 0.15)], [TX + dx * (TR + len), 0.0, TZ + dz * (TR + len)]], 0.17, 0.09));
  }
  trunkF = op.blend(0.12, trunkF, sd.cone(TX, -0.05, TZ, TR + 0.2, TR - 0.02, 0.6), ...roots);
  const grooves = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + 0.2, pts = [];
    for (let k = 0; k <= 6; k++) { const y = 0.6 + k * 0.42, w = a + 0.08 * Math.sin(k * 1.3 + i), r = TR * (1 - 0.15 * y / 3.4) + 0.0; pts.push([TX + Math.cos(w) * r, y, TZ + Math.sin(w) * r]); }
    grooves.push(sd.coil(pts, 0.022, 0.014));
  }
  const groovesF = op.union(...grooves);
  trunkF = op.carve(0.015, trunkF, groovesF);
  const trunk = piece(trunkF, [TX - 1.2, 0, TZ - 1.2, TX + 1.2, 2.9, TZ + 1.2], 0x7a5440, { seed: 3, lumps: 1.1, dents: 3, detail: 46, material: { scale: 3, wax: 0.6 } });
  scene.add(trunk);

  // --- A fallen leaf, sculpted in a few shapes and colours, cloned everywhere.
  const leafShape = (w) => {
    let f = op.blend(0.03, sd.ellipsoid(-0.02, 0.028, 0, 0.12, 0.03, 0.13 * w), sd.capsule([0.0, 0.028, 0], [0.15, 0.024, 0], 0.045 * w + 0.012, 0.01));
    f = op.blend(0.02, f, sd.capsule([-0.12, 0.02, 0], [-0.19, 0.03, 0], 0.012, 0.009));              // stem
    f = op.carve(0.008, f, sd.capsule([-0.1, 0.06, 0], [0.12, 0.052, 0], 0.007));                      // vein
    return op.move(op.rotateZ(f, 0.08), 0, 0, 0);
  };
  const leafCols = [0xd9772f, 0xc2492c, 0xe3a93f, 0x9c4a2a, 0xd88c3a];
  const shapes = [leafShape(0.55), leafShape(0.8)];
  const leaves = [];
  leafCols.forEach((c, k) => leaves.push(piece(shapes[k % 2], [-0.22, -0.02, -0.13, 0.19, 0.08, 0.13], c, { seed: 30 + k, lumps: 0.25, dents: 0, detail: 130, material: { scale: 7 } })));
  const rnd = (k) => { const v = Math.sin(k * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const drop = (x, y, z, k, s = 1, parent = scene, tilt = 0.12) => {
    const l = leaves[k % leaves.length].clone();
    l.position.set(x, y, z); l.rotation.set(tilt * (rnd(k * 3) - 0.5) * 2, rnd(k * 7) * 6.28, tilt * (rnd(k * 5) - 0.5) * 2);
    l.scale.setScalar(s * (0.85 + 0.4 * rnd(k * 11))); parent.add(l); return l;
  };

  // --- The ground: leaf litter colours on a cheap clay plane.
  const floorGeo = new THREE.PlaneGeometry(20, 12, 100, 60).rotateX(-Math.PI / 2);
  const fc = new Float32Array(floorGeo.attributes.position.count * 3);
  for (let i = 0; i < floorGeo.attributes.position.count; i++) {
    const x = floorGeo.attributes.position.getX(i), z = floorGeo.attributes.position.getZ(i);
    const g = Math.min(1, Math.max(0, (noise3(x * 0.7, 0, z * 0.7, 3) - 0.3) * 2.5));
    const v = 0.9 + 0.1 * noise3(x * 2.5, 1, z * 2.5, 5);
    fc[i * 3] = (1.0 - 0.25 * g) * v; fc[i * 3 + 1] = (1.0 + 0.08 * g) * v; fc[i * 3 + 2] = (1.0 - 0.2 * g) * v;
  }
  floorGeo.setAttribute('color', new THREE.BufferAttribute(fc, 3));
  const ground = new THREE.Mesh(floorGeo, clay(0x8a7458, { scale: 2.5, detail: 1.4, prints: 0.3, shine: 0.1, vertexColors: true }));
  ground.position.y = 0.003; ground.receiveShadow = true; scene.add(ground);

  // --- The fox, curled in the leaves between the roots, face three-quarters to the camera.
  const fox = kit.critter({ pose: 'curl', ears: 'fox', muzzle: 0.9, tail: 'brush', seed: 11,
    colors: { coat: 0xd0632c, belly: 0xf4e9d8, points: 0x3a2a24 } });
  fox.group.scale.setScalar(1.55); fox.group.position.set(0.15, 0, 0.35); fox.group.rotation.y = 0.35;
  scene.add(fox.group);
  const headRest = fox.head.rotation.clone();

  // Leaves heaped around and against the fox, and scattered over the floor.
  let k = 0;
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = 0.75 + 0.25 * rnd(i + 90); drop(0.15 + Math.cos(a) * r, 0.01 + 0.02 * rnd(i), 0.35 + Math.sin(a) * r * 0.8, k++, 1.1, scene, 0.35); }
  for (let i = 0; i < 70; i++) {
    const x = -3.2 + 6.4 * rnd(i + 200), z = -1.6 + 3.4 * rnd(i + 400);
    if (Math.hypot(x - 0.15, (z - 0.35) / 0.8) < 0.7) continue;
    drop(x, 0.005, z, k++, 1.15);
  }
  drop(0.0, 0.07, 0.08, 3, 0.9, fox.group, 0.25); drop(-0.08, 0.06, 0.14, 1, 0.8, fox.group, 0.25); drop(0.06, 0.06, 0.15, 2, 0.8, fox.group, 0.25);

  // Foreground: a few big blurred leaves and a little heap at the bottom corners.
  [[-1.7, 1.55, 2.3], [1.85, 1.45, 2.6], [-1.2, 1.75, 2.0], [1.3, 1.8, 2.2], [0.3, 1.9, 1.9]].forEach(([x, z, s], i) => drop(x, 0.02, z, k++ + i, s, scene, 0.4));
  // A couple of mushrooms by the roots.
  const mush = (h, capR, seed, capColor = 0xd9b98a) => {
    const g = new THREE.Group();
    g.add(piece(sd.capsule([0, -0.02, 0], [0.01, h, 0], capR * 0.32, capR * 0.26), [-capR * 0.5, -0.03, -capR * 0.5, capR * 0.5, h + 0.03, capR * 0.5], 0xf0e2c8, { seed, dents: 0, lumps: 0.5, detail: 140 }));
    const cap = op.carve(0.02, sd.ellipsoid(0, h, 0, capR, capR * 0.6, capR), sd.ellipsoid(0, h - capR * 0.45, 0, capR * 1.1, capR * 0.45, capR * 1.1));
    g.add(piece(cap, [-capR - 0.04, h - capR * 0.5, -capR - 0.04, capR + 0.04, h + capR * 0.7, capR + 0.04], capColor, { seed: seed + 1, dents: 1, lumps: 0.6, detail: 140, floor: null }));
    return g;
  };
  const m1 = mush(0.2, 0.11, 60, 0xb8643a), m2 = mush(0.13, 0.08, 62, 0xb8643a);
  m1.position.set(TX + 0.55, 0, TZ + 0.55); m1.rotation.z = 0.1; m2.position.set(TX + 0.75, 0, TZ + 0.68); m2.rotation.z = -0.15;
  scene.add(m1, m2);

  // --- Behind: paler, bluer trunks out of focus.
  const barkMats = [0x93725c, 0xae9480, 0xc2ad98].map((c) => clay(c, { scale: 1.6, detail: 1.2, shine: 0.08, wax: 0.4 }));
  const trunkGeo = new THREE.LatheGeometry(Array.from({ length: 24 }, (_, i) => { const y = (i / 23) ** 1.8 * 9; return new THREE.Vector2(1 - 0.012 * y + 0.7 * Math.exp(-y / 0.3), y); }), 40);
  [[1.9, -2.6, 0.38, 0], [3.4, -3.6, 0.45, 1], [-2.9, -3.2, 0.42, 1], [0.6, -4.6, 0.35, 2], [-4.4, -4.8, 0.5, 2], [5.0, -5.0, 0.45, 2]].forEach(([x, z, r, m]) => {
    const t = new THREE.Mesh(trunkGeo, barkMats[m]); t.scale.set(r, 1, r); t.position.set(x, 0, z); t.castShadow = false; t.receiveShadow = true; scene.add(t);
  });
  // A thinner, paler litter in the back.
  for (let i = 0; i < 30; i++) drop(-4.5 + 9 * rnd(i + 700), 0.005, -1.8 - 3 * rnd(i + 800), k++, 1.4);

  // --- Leaves falling through the light, on twos, each over the loop.
  const falling = [];
  for (let i = 0; i < 4; i++) { const l = leaves[i % leaves.length].clone(); l.castShadow = false; scene.add(l); falling.push({ l, x: -1.4 + i * 0.95, z: -0.2 + 0.4 * rnd(i + 5), ph: i / 4 }); }

  return {
    resize: fit,
    update(t) {
      const T = meta.seconds;
      kit.squash(fox.body, 1 + 0.015 * Math.sin(t / T * Math.PI * 2 * 2));
      // An ear-twitch-ish nod: hold, lift slightly, hold.
      const lift = t > 1.8 && t < 2.8 ? 0.06 * kit.ease.out(Math.min(1, (t - 1.8) / 0.3)) * (1 - kit.ease.out(Math.max(0, (t - 2.5) / 0.3))) : 0;
      fox.head.rotation.set(headRest.x, headRest.y, headRest.z + lift, 'YXZ');
      for (const f of falling) {
        const u = ((t / T) + f.ph) % 1;
        f.l.position.set(f.x + 0.25 * Math.sin(u * Math.PI * 4), 2.1 - 2.05 * u, f.z + 0.1 * Math.cos(u * Math.PI * 4));
        f.l.rotation.set(0.6 * Math.sin(u * 9), u * 5, 0.5 * Math.cos(u * 7));
        f.l.visible = u < 0.97;
      }
    },
  };
}
