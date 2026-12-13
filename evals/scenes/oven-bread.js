// "A loaf of bread rising in a little oven, for a bakery's landing page hero."
// A small plastered dome oven with a brick arch. Inside, a scored loaf proves: it swells up in held steps and
// settles back a touch, like breathing, so the hero loops without a jump. Smoke puffs from the chimney, embers
// glow at the back. Props around it (a peel, a flour sack, logs, a jar of wheat) make it a bakery corner.

export const meta = {
  size: [1280, 720], fps: 12, seconds: 4, loop: true, light: 'studio',
  set: { backdrop: 0xd9dccd, size: 5, back: 2.4 },
  lens: { focus: 0.42, band: 0.26, blur: 2.4 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, clay } = kit;
  const fit = (a) => kit.frame(camera, a, { target: a >= 1 ? [0, 1.0, 0.3] : [0, 0.9, 0.5], dir: [0.12, 0.5, 1], tallDir: [0.12, 0.62, 1], width: a >= 1 ? 4.9 : 2.35, height: a >= 1 ? 3.0 : 2.4, fov: 30, tallFov: 38 });
  fit(aspect);

  // A plank counter under everything: a vertex-coloured plane, free to build.
  const tableGeo = new THREE.PlaneGeometry(14, 6.6, 120, 120).rotateX(-Math.PI / 2);
  const tc = new Float32Array(tableGeo.attributes.position.count * 3);
  for (let i = 0; i < tableGeo.attributes.position.count; i++) {
    const x = tableGeo.attributes.position.getX(i), z = tableGeo.attributes.position.getZ(i);
    const u = z / 0.8 + 0.4, n = Math.floor(u), f = u - n, edge = Math.min(f, 1 - f);
    const v = (0.88 + 0.12 * Math.sin(n * 12.99)) * (0.92 + 0.08 * kit.noise3(x * 0.6, n * 5.1, z * 7, 5)) * (0.6 + 0.4 * Math.min(1, edge / 0.03));
    tc[i * 3] = v; tc[i * 3 + 1] = v * 0.97; tc[i * 3 + 2] = v * 0.93;
  }
  tableGeo.setAttribute('color', new THREE.BufferAttribute(tc, 3));
  const table = new THREE.Mesh(tableGeo, clay(0xb98a5e, { scale: 2.2, detail: 1, prints: 0.4, vertexColors: true }));
  table.position.set(0, 0.012, 1.0); table.receiveShadow = true; scene.add(table);

  // The oven: a stone plinth, a plastered dome hollowed out with an arched mouth, a brick arch rolled round it.
  const oven = new THREE.Group(); scene.add(oven);
  oven.add(piece(sd.box(0, 0.24, 0, 1.12, 0.24, 0.98, 0.08), [-1.22, -0.02, -1.08, 1.22, 0.52, 1.08], 0x9f8b78, { seed: 1, lumps: 0.8, dents: 3, detail: 34 }));
  const dome = sd.ellipsoid(0, 0.48, 0, 1.0, 0.95, 0.92);
  const hollow = sd.ellipsoid(0, 0.48, 0, 0.8, 0.76, 0.72);
  const mouth = sd.ellipsoid(0, 0.48, 0.9, 0.56, 0.72, 0.62);
  const shell = op.carve(0.04, op.carve(0.03, op.intersect(dome, sd.box(0, 1.0, 0, 1.2, 0.52, 1.2, 0.01)), hollow), mouth);
  oven.add(piece(shell, [-1.05, 0.46, -0.97, 1.05, 1.47, 0.97], 0xead2ad, { seed: 2, lumps: 1.1, dents: 4, detail: 44, floor: 0.48 }));
  // brick arch: a coil laid round the mouth, on the dome's surface
  const arch = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI, x = Math.cos(a) * 0.55, y = 0.48 + Math.sin(a) * 0.7;
    const zz = 0.92 * Math.sqrt(Math.max(0, 1 - x * x / 1 - ((y - 0.48) / 0.95) ** 2));
    arch.push([x, y, zz - 0.09]);
  }
  let bricks = sd.coil(arch, 0.11);
  oven.add(piece(bricks, [-0.75, 0.48, 0.15, 0.75, 1.36, 1.05], 0xb9623f, { seed: 3, lumps: 0.6, dents: 2, detail: 70, floor: 0.48 }));
  // chimney
  oven.add(piece(op.carve(0.02, sd.cylinder(0, 1.5, 0, 0.13, 0.18, 0.05), sd.cylinder(0, 1.7, 0, 0.08, 0.1, 0.02)), [-0.18, 1.2, -0.18, 0.18, 1.7, 0.18], 0xb9623f, { seed: 4, lumps: 0.6, detail: 70, floor: null }));
  // embers at the back
  const emberMat = clay(0x7a3420, { shine: 0.4, wax: 1, boil: 0.006 });
  emberMat.emissive = new THREE.Color(0xff5010); emberMat.emissiveIntensity = 0.35;
  const ember = piece(sd.ellipsoid(0, 0.05, 0, 0.12, 0.06, 0.09), [-0.15, -0.02, -0.12, 0.15, 0.12, 0.12], emberMat, { seed: 5, lumps: 1.2, detail: 90, floor: null });
  for (const [x, z, r] of [[-0.5, -0.25, 0.3], [-0.42, -0.42, 1.4], [0.45, -0.38, 2.6], [0.52, -0.2, 4]]) { const e = ember.clone(); e.position.set(x, 0.46, z); e.rotation.y = r; oven.add(e); }
  const glow = new THREE.PointLight(0xffa860, 3.2, 2.6, 1.4); glow.position.set(0, 1.0, 0.1); oven.add(glow);

  // The loaf: a fat oval with three slashes, a paler crumb showing in each slash. Origin on the oven floor.
  const loafShape = op.intersect(sd.ellipsoid(0, 0.08, 0, 0.36, 0.24, 0.22), sd.box(0, 0.2, 0, 0.5, 0.2, 0.4, 0.01));
  const slash = (i) => sd.capsule([-0.2 + i * 0.15, 0.3, -0.14], [-0.1 + i * 0.15, 0.3, 0.14], 0.05);
  let scored = loafShape; for (let i = 0; i < 3; i++) scored = op.carve(0.03, scored, slash(i));
  const loaf = new THREE.Group();
  loaf.add(piece(scored, [-0.4, -0.01, -0.26, 0.4, 0.34, 0.26], 0xc4864a, { seed: 6, lumps: 1, dents: 2, detail: 110 }));
  loaf.add(piece(op.intersect(op.inflate(loafShape, -0.012), op.union(slash(0), slash(1), slash(2))), [-0.35, 0.12, -0.22, 0.35, 0.34, 0.22], 0xf3dfb4, { seed: 7, lumps: 0.6, dents: 0, detail: 140, floor: null }));
  loaf.position.set(0, 0.48, 0.5); loaf.rotation.y = 0.3; loaf.userData.base = 1.25; oven.add(loaf);

  // Smoke puffs from the chimney.
  const smokeMat = clay(0xf4efe8, { shine: 0.2, detail: 1.5, boil: 0.006, vertexColors: true }); smokeMat.transparent = true; smokeMat.opacity = 0.85;
  const puffs = [];
  for (let k = 0; k < 6; k++) { const m = piece(sd.sphere(0, 0, 0, 0.1), [-0.15, -0.15, -0.15, 0.15, 0.15, 0.15], smokeMat, { seed: 20 + k, lumps: 2.5, dents: 1, detail: 150, floor: null }); m.castShadow = false; oven.add(m); puffs.push(m); }

  // Props: a wooden peel leaning on the right, a flour sack on the left, logs in front, a jar of wheat behind.
  const wood = 0xc79a62;
  const peel = new THREE.Group();
  peel.add(piece(op.blend(0.05, op.intersect(sd.box(0, -0.02, 0, 0.36, 0.36, 0.03, 0.025), sd.ellipsoid(0, -0.1, 0, 0.5, 0.56, 0.2)), sd.capsule([0, 0.3, 0], [0, 1.45, 0], 0.045)), [-0.36, -0.4, -0.06, 0.36, 1.52, 0.06], wood, { seed: 8, lumps: 0.6, dents: 2, detail: 70, floor: null }));
  peel.position.set(1.45, 0.38, 0.1); peel.rotation.set(0, -0.5, -0.22); scene.add(peel);
  const sackBody = op.blend(0.12, sd.ellipsoid(0, 0.3, 0, 0.42, 0.34, 0.36), sd.ellipsoid(0.08, 0.2, 0.05, 0.4, 0.22, 0.36), sd.cylinder(0, 0.5, 0, 0.33, 0.12, 0.06));
  const rimPts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; rimPts.push([Math.cos(a) * 0.33, 0.6 + 0.02 * Math.sin(a * 3), Math.sin(a) * 0.33]); }
  const sack = op.blend(0.04, op.carve(0.03, sackBody, sd.cylinder(0, 0.66, 0, 0.27, 0.08, 0.04)), sd.coil(rimPts, 0.06));
  const sackG = new THREE.Group();
  sackG.add(piece(op.intersect(sack, sd.box(0, 0.6, 0, 0.6, 0.6, 0.6, 0.01)), [-0.5, -0.01, -0.44, 0.52, 0.7, 0.45], 0xd9c29a, { seed: 9, lumps: 1.6, dents: 5, detail: 50, material: { detail: 1.6, scale: 6 } }));
  sackG.add(piece(sd.ellipsoid(0, 0.6, 0, 0.27, 0.1, 0.27), [-0.3, 0.5, -0.3, 0.3, 0.72, 0.3], 0xf7f2e6, { seed: 10, lumps: 1.2, dents: 2, detail: 90, floor: null }));
  sackG.position.set(-1.75, 0, 0.2); sackG.rotation.y = 0.4; scene.add(sackG);
  const log = piece(op.rotateZ(sd.cylinder(0, 0, 0, 0.1, 0.42, 0.04), Math.PI / 2), [-0.46, -0.12, -0.12, 0.46, 0.12, 0.12], 0x8e6440, { seed: 11, lumps: 1, dents: 2, detail: 60, floor: null });
  const logs = new THREE.Group();
  [[0, 0.1, 0, 0.1], [0.05, 0.1, 0.21, -0.1], [0.02, 0.27, 0.1, 0.05]].forEach(([x, y, z, r]) => { const l = log.clone(); l.position.set(x, y, z); l.rotation.y = r; logs.add(l); });
  logs.position.set(1.3, 0, 1.45); logs.rotation.y = -0.6; scene.add(logs);
  const jar = new THREE.Group();
  jar.add(piece(op.carve(0.03, sd.cylinder(0, 0.3, 0, 0.2, 0.3, 0.06), sd.cylinder(0, 0.62, 0, 0.15, 0.06, 0.03)), [-0.24, -0.01, -0.24, 0.24, 0.62, 0.24], 0x8fa6b0, { seed: 12, detail: 60 }));
  const stalk = piece(op.union(sd.capsule([0, 0, 0], [0, 0.6, 0], 0.015), sd.ellipsoid(0, 0.7, 0, 0.04, 0.12, 0.04)), [-0.06, -0.02, -0.06, 0.06, 0.84, 0.06], 0xd8b45e, { seed: 13, lumps: 0.3, dents: 0, detail: 120, floor: null });
  for (let i = 0; i < 6; i++) { const s = stalk.clone(); s.position.set(Math.cos(i * 1.1) * 0.06, 0.45, Math.sin(i * 1.1) * 0.06); s.rotation.set(0.25 * Math.sin(i * 2), 0, 0.3 * Math.cos(i * 1.7)); jar.add(s); }
  jar.position.set(-1.1, 0, -1.4); scene.add(jar);
  // A couple of buns in the near left corner, out of focus.
  const bun = piece(op.intersect(sd.ellipsoid(0, 0.06, 0, 0.2, 0.15, 0.18), sd.box(0, 0.15, 0, 0.3, 0.15, 0.3, 0.01)), [-0.22, -0.01, -0.2, 0.22, 0.22, 0.2], 0xc98443, { seed: 14, lumps: 1, detail: 70 });
  const b1 = bun.clone(); b1.position.set(-0.75, 0, 1.75); scene.add(b1);
  const b2 = bun.clone(); b2.position.set(-0.4, 0, 1.95); b2.rotation.y = 1.4; b2.scale.setScalar(0.9); scene.add(b2);

  return {
    resize: fit,
    update(t) {
      // The loaf proves in held steps: swell for 3 s, settle back a little for 1 s. Poses change every 3 frames.
      const q = Math.floor(t * 4) / 16;   // 0 .. 1 over the 4 s loop, in 16 held steps
      const rise = q < 0.75 ? kit.ease.out(q / 0.75) : 1 - kit.ease.inOut((q - 0.75) / 0.25);
      const s = 0.86 + 0.24 * rise;
      const B = loaf.userData.base; loaf.scale.set(B * (1 + 0.08 * rise), B * s, B * (1 + 0.06 * rise));
      glow.intensity = 2 + 0.4 * Math.sin(t * Math.PI * 2);   // embers breathe once a second
      puffs.forEach((m, k) => {
        const life = ((t / 2 + k / 6) % 1);   // each puff takes 2 s to rise, six in turn
        m.position.set(0.04 + Math.sin(life * 5 + k) * 0.06 * life - life * 0.25, 1.72 + life * 0.9, Math.cos(life * 4 + k) * 0.04);
        m.scale.setScalar((0.5 + 1.0 * Math.sin(Math.min(life * 1.4, 1) * Math.PI * 0.6)) * (life > 0.82 ? (1 - life) / 0.18 : 1));
        m.visible = life > 0.04;
      });
    },
  };
}
