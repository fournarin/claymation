// "A striped lighthouse turns its warm beam over a rock and small clay waves under a deep night sky."
export const meta = {
  size: [1080, 1920], seconds: 4, loop: true, light: 'night',
  set: { backdrop: 0x111c37, size: 8, back: 5 },
  lens: { focus: 0.57, band: 0.3, blur: 2.2 },
};

export function build({ THREE, kit, scene, set, camera, aspect }) {
  const { sd, op, piece } = kit;
  const fit = (a) => kit.frame(camera, a, {
    target: [0, 1.9, 0], dir: [0, 0.32, 1],
    width: 5.8, height: 3.8, tallWidth: 2.7, tallHeight: 4.0,
    tallTarget: [0, 1.92, 0], tallDir: [0, 0.38, 1], safe: true, fov: 32, tallFov: 34,
  });
  fit(aspect);

  const ocean = kit.sea({
    width: 10, depth: 9, spacing: 0.09, loop: meta.seconds,
    swells: [
      { dir: [0.18, 1], length: 2.8, height: 0.09, sharp: 0.45, lean: 0.35, turns: 1 },
      { dir: [-0.7, 1], length: 1.8, height: 0.045, sharp: 0.35, lean: 0.25, turns: 2 },
    ],
    shores: [{ x: 0, z: 0, r: 0.82 }],
    colors: { deep: 0x152f50, mid: 0x244c70, crest: 0x6c94ad, foam: 0xc8d6d8 },
    material: { shine: 0.65, scale: 2.8 },
  });
  ocean.mesh.position.y = 0.12;
  scene.add(ocean.mesh);

  const rockShape = op.noise(op.blend(0.16,
    sd.ellipsoid(0, 0.38, 0, 0.84, 0.49, 0.72),
    sd.ellipsoid(-0.48, 0.27, 0.08, 0.42, 0.31, 0.48),
    sd.ellipsoid(0.5, 0.3, -0.12, 0.38, 0.34, 0.42),
  ), 7, 0.035, 4);
  const rock = piece(rockShape, [-1.05, -0.03, -0.92, 1.02, 0.96, 0.85], 0x566174,
    { seed: 3, detail: 48, dents: 5, lumps: 1, floor: 0 });
  scene.add(rock);

  const tower = new THREE.Group();
  tower.position.y = 0.68;
  scene.add(tower);
  const courses = 6, height = 2.28, bottom = 0.34, top = 0.235;
  for (let i = 0; i < courses; i++) {
    const y = i * height / courses, h = height / courses + 0.025;
    const r0 = bottom + (top - bottom) * (y / height), r1 = bottom + (top - bottom) * ((y + h) / height);
    const band = piece(sd.cone(0, y, 0, r0, r1, h, 0.035),
      [-r0 - 0.05, y - 0.04, -r0 - 0.05, r0 + 0.05, y + h + 0.04, r0 + 0.05],
      i % 2 === 0 ? 0xd86f62 : 0xf0dfc1,
      { seed: 10 + i, detail: 72, dents: 2, lumps: 0.55, floor: null });
    tower.add(band);
  }

  const gallery = piece(sd.cylinder(0, height + 0.04, 0, 0.39, 0.075, 0.04),
    [-0.45, height - 0.05, -0.45, 0.45, height + 0.14, 0.45], 0xeee0c6,
    { seed: 20, detail: 72, dents: 2, floor: null });
  tower.add(gallery);

  const lanternY = height + 0.17;
  tower.add(piece(sd.cylinder(0, lanternY + 0.16, 0, 0.255, 0.16, 0.025),
    [-0.29, lanternY - 0.03, -0.29, 0.29, lanternY + 0.36, 0.29], 0x29445a,
    { seed: 21, detail: 72, dents: 1, lumps: 0.25, floor: null, material: { shine: 0.58 } }));
  tower.add(piece(sd.cylinder(0, lanternY - 0.015, 0, 0.285, 0.035, 0.02),
    [-0.32, lanternY - 0.06, -0.32, 0.32, lanternY + 0.03, 0.32], 0xf0dfc1,
    { seed: 22, detail: 72, dents: 1, floor: null }));
  tower.add(piece(sd.cone(0, lanternY + 0.34, 0, 0.34, 0.08, 0.31, 0.035),
    [-0.4, lanternY + 0.29, -0.4, 0.4, lanternY + 0.72, 0.4], 0xd86f62,
    { seed: 23, detail: 72, dents: 2, floor: null }));
  tower.add(piece(sd.sphere(0, lanternY + 0.7, 0, 0.07),
    [-0.1, lanternY + 0.6, -0.1, 0.1, lanternY + 0.8, 0.1], 0xf0dfc1,
    { seed: 24, detail: 100, dents: 0, floor: null }));

  const panes = [];
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const pane = piece(sd.box(0, 0, 0, 0.065, 0.115, 0.028, 0.022),
      [-0.1, -0.14, -0.06, 0.1, 0.14, 0.06], 0xf2be72,
      { seed: 30 + i, detail: 100, dents: 0, floor: null });
    pane.position.set(Math.sin(angle) * 0.245, lanternY + 0.16, Math.cos(angle) * 0.245);
    pane.rotation.y = angle;
    tower.add(pane);
    panes.push(pane);
  }

  const beamGeo = new THREE.ConeGeometry(0.22, 2.7, 24, 5, true).rotateX(-Math.PI / 2).translate(0, 0, 1.35);
  const beamFade = new Float32Array(beamGeo.attributes.position.count * 3);
  const beamPositions = beamGeo.attributes.position;
  for (let i = 0; i < beamPositions.count; i++) {
    const fade = Math.max(0, 1 - Math.abs(beamPositions.getZ(i)) / 2.7) ** 1.5;
    beamFade[i * 3] = beamFade[i * 3 + 1] = beamFade[i * 3 + 2] = fade;
  }
  beamGeo.setAttribute('color', new THREE.BufferAttribute(beamFade, 3));
  const beam = new THREE.Mesh(beamGeo, kit.glow(0xffd78a, { strength: 0.55, edge: 2.4, vertexColors: true }));
  beam.position.set(0, lanternY + 0.16, 0);
  beam.castShadow = false;
  tower.add(beam);

  const lamp = new THREE.PointLight(0xffc978, 1.2, 3, 2);
  lamp.position.set(0, lanternY + 0.16, 0);
  tower.add(lamp);

  const windows = [];
  for (const [y, s] of [[0.82, -1], [1.7, 1]]) {
    const window = piece(sd.box(0, 0, 0, 0.075, 0.12, 0.045, 0.035),
      [-0.12, -0.16, -0.08, 0.12, 0.16, 0.08], 0x28394d,
      { seed: 40 + y, detail: 92, dents: 0, floor: null });
    const radius = bottom + (top - bottom) * (y / height);
    window.position.set(s * 0.035, y, radius + 0.015);
    tower.add(window);
    windows.push(window);
  }

  const stars = [];
  for (const [x, y, z, r] of [
    [-1.05, 3.82, -1.25, 0.035], [0.98, 4.05, -1.6, 0.03],
    [1.18, 2.9, -1.35, 0.026], [-0.93, 2.55, -1.1, 0.024],
    [0.72, 4.55, -1.9, 0.022], [-1.34, 4.45, -1.8, 0.025],
  ]) {
    const star = piece(sd.sphere(0, 0, 0, r), [-r * 1.5, -r * 1.5, -r * 1.5, r * 1.5, r * 1.5, r * 1.5],
      0xd5c9ad, { seed: 50 + stars.length, detail: 90, dents: 0, lumps: 0.25, floor: null });
    star.position.set(x, y, z);
    star.castShadow = false;
    scene.add(star);
    stars.push(star);
  }

  return {
    resize: fit,
    subject: [rock, tower],
    update(t) {
      const a = (t / meta.seconds) * Math.PI * 2;
      ocean.pose(t);
      beam.rotation.y = a;
      lamp.position.set(Math.sin(a) * 0.15, lanternY + 0.16, Math.cos(a) * 0.15);
      panes.forEach((pane, i) => { pane.material.emissive.set(0xffb84e); pane.material.emissiveIntensity = 0.16 + 0.025 * Math.sin(a + i); });
      windows.forEach((window, i) => { window.material.emissive.set(0xffaa50); window.material.emissiveIntensity = 0.12 + 0.025 * Math.sin(a * 2 + i); });
    },
  };
}
