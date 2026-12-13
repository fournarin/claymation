// "A red fox curled up under a tree in autumn leaves, golden light, 4K still."
// A fox curled nose to tail at the foot of an old tree, eyes open and looking out. Fallen leaves all round,
// paler trunks behind in the haze, a few leaves and mushrooms close to the lens. Low golden light from the right.

export const meta = {
  size: [3840, 2160], fps: 12, seconds: 2, loop: true, light: 'golden',
  set: { backdrop: 0xead2b0, size: 5, back: 3.2 },
  lens: { focus: 0.4, band: 0.2, blur: 2.6 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, clay, bead } = kit;
  const fit = (a) => kit.frame(camera, a, { target: [0.15, 0.55, 0], dir: [0.25, 0.4, 1], tallDir: [0.25, 0.6, 1], width: a >= 1 ? 3.6 : 2.2, height: 2.1, fov: 30, tallFov: 38 });
  fit(aspect);
  scene.fog = new THREE.Fog(0xead2b0, 4, 10);

  // Ground: leaf litter painted in vertex colours on a plane.
  const groundGeo = new THREE.PlaneGeometry(12, 9, 140, 110).rotateX(-Math.PI / 2);
  const gc = new Float32Array(groundGeo.attributes.position.count * 3);
  const litter = [[0.86, 0.5, 0.26], [0.72, 0.42, 0.24], [0.62, 0.55, 0.3], [0.9, 0.66, 0.36]];
  for (let i = 0; i < groundGeo.attributes.position.count; i++) {
    const x = groundGeo.attributes.position.getX(i), z = groundGeo.attributes.position.getZ(i);
    const n = (kit.noise3(x * 1.4, 0, z * 1.4, 4) + 1) / 2, m = (kit.noise3(x * 4, 1, z * 4, 5) + 1) / 2;
    const c = litter[Math.min(3, Math.floor(n * 2.2 + m * 1.8))];
    const v = 0.85 + 0.15 * m;
    gc[i * 3] = c[0] * v; gc[i * 3 + 1] = c[1] * v; gc[i * 3 + 2] = c[2] * v;
  }
  groundGeo.setAttribute('color', new THREE.BufferAttribute(gc, 3));
  const ground = new THREE.Mesh(groundGeo, clay(0xffffff, { scale: 3, detail: 1.3, prints: 0.3, shine: 0.15, vertexColors: true }));
  ground.position.set(0, 0.01, 0.5); ground.receiveShadow = true; scene.add(ground);

  // The tree: a trunk with a flared foot and roots running into the leaves, behind and left of the fox.
  const roots = [0, 1, 2, 3, 4].map((i) => { const a = i * 1.3 + 0.4; return sd.capsule([Math.cos(a) * 0.3, 0.25, Math.sin(a) * 0.3], [Math.cos(a) * 0.85, 0.02, Math.sin(a) * 0.85], 0.17, 0.06); });
  const trunk = op.blend(0.18, sd.capsule([0, -0.1, 0], [0.05, 3.5, -0.05], 0.42, 0.34), ...roots);
  const tree = piece(op.intersect(trunk, sd.box(0, 1.8, 0, 1.2, 1.8, 1.2, 0.01)), [-1.05, -0.01, -1.05, 1.05, 3.6, 1.05], 0x7b5a44, { seed: 1, lumps: 1.6, dents: 6, detail: 30, material: { detail: 1.8, scale: 3.5, prints: 0.4 } });
  tree.position.set(-0.9, 0, -0.75); scene.add(tree);
  // A low canopy edge at the top of frame: clumps of orange clay.
  const clump = piece(sd.ellipsoid(0, 0, 0, 0.6, 0.4, 0.5), [-0.65, -0.45, -0.55, 0.65, 0.45, 0.55], 0xd77b3a, { seed: 2, lumps: 1.8, dents: 4, detail: 22, floor: null });
  const clump2 = piece(sd.ellipsoid(0, 0, 0, 0.55, 0.38, 0.5), [-0.6, -0.42, -0.55, 0.6, 0.42, 0.55], 0xc9653a, { seed: 3, lumps: 1.8, dents: 4, detail: 22, floor: null });
  [[-1.4, 2.4, -0.9, clump], [-0.4, 2.55, -1.0, clump2], [0.6, 2.45, -1.3, clump], [-2.1, 2.1, -0.4, clump2], [1.5, 2.65, -1.6, clump2]].forEach(([x, y, z, c], i) => {
    const m = c.clone(); m.position.set(x, y, z); m.rotation.y = i; m.castShadow = false; scene.add(m);
  });

  // Far trunks in the haze: plain cylinders, paler and greyer with distance.
  for (const [x, z, r, c] of [[1.6, -2.4, 0.22, 0xc9b098], [2.6, -3.0, 0.3, 0xd2bca6], [-2.6, -2.8, 0.28, 0xcdb69f], [0.4, -3.4, 0.2, 0xd6c2ad]]) {
    const prof = [[r * 2.2, 0], [r * 1.4, 0.15], [r * 1.1, 0.5], [r, 1.5], [r * 0.9, 6]].map(([a, b]) => new THREE.Vector2(a, b));
    const t = new THREE.Mesh(new THREE.LatheGeometry(prof, 20), clay(c, { detail: 1.2, scale: 2.5, prints: 0, wax: 0.3 }));
    t.position.set(x, 0, z); t.receiveShadow = true; scene.add(t);
  }

  // Leaves: two shapes sculpted once, cloned in four colours, scattered, turned and tipped.
  // A leaf: a pointed lens shape (two circles overlapped), a midrib pressed in, a little stem. Two sizes.
  const leafF = (L, W) => {
    const r = (L * L / 4 + W * W) / (2 * W);
    const blade = op.intersect(op.intersect(sd.cylinder(0, 0, r - W, r, 0.012, 0.01), sd.cylinder(0, 0, -(r - W), r, 0.012, 0.01)), sd.box(0, 0, 0, L / 2, 0.02, W, 0.005));
    return op.union(op.carve(0.008, blade, sd.capsule([-L * 0.45, 0.014, 0], [L * 0.45, 0.014, 0], 0.006)), sd.capsule([-L / 2, 0, 0], [-L / 2 - 0.04, 0.004, 0], 0.006));
  };
  const leafColours = [0xb5603a, 0xd9a440, 0x8f4a32, 0xc8b05a, 0x9c3d33];
  const leaves = [];
  leafColours.forEach((c, i) => {
    const mat = clay(c, { vertexColors: true, shine: 0.3, scale: 6 });
    leaves.push(piece(op.rotateX(leafF(0.2, 0.055), 0.0), [-0.15, -0.03, -0.07, 0.12, 0.03, 0.07], mat, { seed: 10 + i, lumps: 0.3, dents: 0, detail: 160, floor: null }));
    leaves.push(piece(leafF(0.26, 0.08), [-0.18, -0.03, -0.1, 0.15, 0.03, 0.1], mat, { seed: 20 + i, lumps: 0.3, dents: 0, detail: 140, floor: null }));
  });
  const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 520; i++) {
    let x = (hash(i, 1) - 0.5) * 6.5, z = -2.6 + hash(i, 2) * 4.2;
    if (i % 2) { const a = hash(i, 9) * 6.28, r = 0.55 + hash(i, 10) * 0.9; x = 0.15 + Math.cos(a) * r * 1.2; z = Math.sin(a) * r * 0.9; }   // heaped round the fox
    if (Math.hypot((x - 0.1) / 1.25, z / 0.95) < 0.55) continue;   // keep the fox's bed clear
    const l = leaves[Math.floor(hash(i, 3) * leaves.length)].clone();
    l.position.set(x, 0.025 + hash(i, 6) * 0.02, z); l.rotation.set((hash(i, 4) - 0.5) * 0.5, hash(i, 5) * 6.28, (hash(i, 7) - 0.5) * 0.5);
    l.scale.setScalar(0.9 + hash(i, 8) * 0.6); scene.add(l);
  }
  // Moss on the roots and tufts of dry grass, the only green.
  const moss = piece(sd.ellipsoid(0, 0, 0, 0.22, 0.05, 0.16), [-0.25, -0.01, -0.19, 0.25, 0.07, 0.19], 0x7d8a4a, { seed: 52, lumps: 2, dents: 4, detail: 90, material: { detail: 2, scale: 10 } });
  [[-0.35, -0.2, 1.1], [-1.4, -0.4, 0.9], [-0.7, 0.05, 0.8], [-1.0, -1.4, 1.2]].forEach(([x, z, s2], i) => { const m = moss.clone(); m.position.set(x, 0.01, z); m.rotation.y = i * 1.4; m.scale.setScalar(s2); scene.add(m); });
  const tuft = piece(op.union(...[0, 1, 2, 3, 4, 5].map((k) => sd.cone(k * 0.045 - 0.11, 0, Math.sin(k * 2.3) * 0.04, 0.042, 0.013, 0.18 + (k % 3) * 0.05))), [-0.17, -0.01, -0.1, 0.17, 0.3, 0.1], 0xa4a05c, { seed: 53, lumps: 0.4, dents: 0, detail: 110 });
  [[1.5, -0.2], [1.25, 0.6], [-1.6, 0.4], [2.0, -1.0], [-0.4, 0.9]].forEach(([x, z], i) => { const t = tuft.clone(); t.position.set(x, 0.01, z); t.rotation.y = i * 2.1; t.scale.setScalar(1 + (i % 2) * 0.4); scene.add(t); });
  // A few near the lens, big and blurred.
  [[-1.35, 1.25, 2.4], [1.55, 1.15, 2.6], [1.15, 1.35, 2.0], [-0.85, 1.4, 2.8], [0.2, 1.45, 2.2]].forEach(([x, z, s], i) => {
    const l = leaves[(i * 3) % leaves.length].clone(); l.position.set(x, 0.05, z); l.rotation.set(0.3, i * 1.7, 0.2); l.scale.setScalar(s); scene.add(l);
  });

  // Two mushrooms by the roots, and a small one near the lens.
  const mushroom = (seed) => {
    const g = new THREE.Group();
    g.add(piece(op.carve(0.03, sd.ellipsoid(0, 0.24, 0, 0.14, 0.09, 0.14), sd.ellipsoid(0, 0.17, 0, 0.16, 0.06, 0.16)), [-0.16, 0.13, -0.16, 0.16, 0.35, 0.16], 0xb8573a, { seed, dents: 1, detail: 120, floor: null }));
    g.add(piece(sd.cylinder(0, 0.12, 0, 0.045, 0.12, 0.03), [-0.06, -0.01, -0.06, 0.06, 0.25, 0.06], 0xf1e2c6, { seed: seed + 1, dents: 0, detail: 140 }));
    return g;
  };
  const m1 = mushroom(30); m1.position.set(0.95, 0, -0.55); scene.add(m1);
  const m2 = m1.clone(); m2.position.set(1.12, 0, -0.42); m2.scale.setScalar(0.7); m2.rotation.y = 1; scene.add(m2);
  const m3 = m1.clone(); m3.position.set(-1.2, 0, 1.2); m3.scale.setScalar(1.3); scene.add(m3);

  // The fox, curled: body and haunch, head resting low, muzzle out toward the camera, the brush wrapped round.
  const FOX = 0xd2692f, CREAM = 0xf3e8d6, DARK = 0x3d2c25;
  const head = sd.ellipsoid(0.4, 0.21, 0.22, 0.2, 0.17, 0.19);
  const muzzle = sd.capsule([0.45, 0.19, 0.28], [0.62, 0.14, 0.46], 0.1, 0.035);
  const earA = sd.capsule([0.33, 0.32, 0.15], [0.28, 0.54, 0.1], 0.085, 0.015), earB = sd.capsule([0.52, 0.31, 0.28], [0.6, 0.52, 0.3], 0.085, 0.015);
  const bodyF = op.blend(0.1, sd.ellipsoid(-0.05, 0.25, 0, 0.5, 0.26, 0.36), sd.ellipsoid(-0.3, 0.24, -0.05, 0.33, 0.25, 0.33), head);
  const faceF = op.blend(0.06, head, muzzle);
  const foxF = op.blend(0.05, bodyF, faceF, earA, earB);
  const flat = (f) => op.intersect(f, sd.box(0, 0.5, 0, 1.2, 0.5, 1.2, 0.01));
  const fox = new THREE.Group();
  fox.add(piece(flat(foxF), [-0.7, 0, -0.45, 0.72, 0.6, 0.6], FOX, { seed: 40, lumps: 1.1, dents: 4, detail: 80, material: { detail: 1.6, scale: 6, prints: 0.8 } }));
  // cream cheeks and under-muzzle, dark ear backs
  fox.add(piece(op.skin(faceF, (x, y, z) => Math.max(y - 0.17, -(z - 0.26)), 0.02, 0.02), [0.3, 0.02, 0.2, 0.72, 0.26, 0.55], CREAM, { seed: 41, lumps: 0.5, dents: 0, detail: 140, floor: null }));
  fox.add(piece(op.skin(op.union(earA, earB), (x, y, z) => 0.47 - y, 0.012, 0.012), [0.2, 0.38, 0.0, 0.7, 0.58, 0.4], DARK, { seed: 42, lumps: 0.3, dents: 0, detail: 180, floor: null }));
  // nose and eyes
  fox.add(piece(sd.sphere(0.63, 0.145, 0.475, 0.035), [0.58, 0.1, 0.43, 0.68, 0.19, 0.52], DARK, { seed: 43, dents: 0, detail: 260, floor: null, material: { shine: 0.8 } }));
  for (const [x, y, z] of [[0.43, 0.27, 0.38], [0.57, 0.26, 0.31]]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.037, 20, 14), bead(0x1a120d)); e.position.set(x, y, z); e.castShadow = true; fox.add(e); }
  // the brush: a fat coil from the haunch round the front, with a cream tip
  const tailPts = [[-0.62, 0.14, -0.05], [-0.6, 0.12, 0.22], [-0.38, 0.11, 0.42], [-0.05, 0.1, 0.5], [0.22, 0.09, 0.5], [0.4, 0.08, 0.52]];
  const tail = sd.coil(tailPts, 0.16, 0.11);
  fox.add(piece(flat(tail), [-0.82, 0, -0.25, 0.56, 0.3, 0.7], FOX, { seed: 44, lumps: 1.4, dents: 4, detail: 80, material: { detail: 1.8, scale: 6, prints: 0.8 } }));
  fox.add(piece(op.skin(tail, sd.sphere(0.5, 0.08, 0.53, 0.12), 0.03, 0.03), [0.2, 0, 0.3, 0.6, 0.26, 0.7], CREAM, { seed: 45, lumps: 0.8, dents: 0, detail: 110 }));
  fox.position.set(0.1, 0, 0); fox.rotation.y = 0.25; fox.scale.setScalar(1.05); scene.add(fox);

  return {
    resize: fit,
    update(t) { kit.squash(fox, 1 + 0.015 * Math.sin(t * Math.PI)); },   // a slow breath; the loop is 2 s
  };
}
