// "A lighthouse on a rock with waves rolling in, at night, 9:16 reel."
// A striped lighthouse on a lump of rock in a dark sea. The lantern glows and its beam swings round once a loop.
// Clay wave crests with foam roll in and burst into spray on the rock, three to a loop. Moon, stars, far cliffs.

export const meta = {
  size: [1080, 1920], fps: 12, seconds: 4, loop: true, light: 'night',
  set: { backdrop: 0x2c3b5a, size: 6, back: 4, pool: 0.6 },
  lens: { focus: 0.5, band: 0.26, blur: 2.4 },
};

export function build({ THREE, kit, scene, camera, aspect, set }) {
  const { sd, op, piece, clay, bead } = kit;
  const fit = (a) => kit.frame(camera, a, { target: [0, 1.25, 0.3], dir: [0.2, 0.3, 1], tallDir: [0.2, 0.32, 1], width: a >= 1 ? 6 : 3.1, height: 4.2, fov: 30, tallFov: 36 });
  fit(aspect);
  set.fill.intensity *= 1.6; set.rim.intensity *= 1.2;   // a little more moonlight on the white tower

  // The sea: a big glossy slab, darker far away.
  const seaGeo = new THREE.PlaneGeometry(16, 14, 80, 70).rotateX(-Math.PI / 2);
  const sc = new Float32Array(seaGeo.attributes.position.count * 3);
  for (let i = 0; i < seaGeo.attributes.position.count; i++) {
    const z = seaGeo.attributes.position.getZ(i), x = seaGeo.attributes.position.getX(i);
    const v = 0.75 + 0.25 * Math.min(1, Math.max(0, (z + 5) / 9)) + 0.06 * kit.noise3(x * 1.5, 0, z * 1.5, 3);
    sc[i * 3] = v; sc[i * 3 + 1] = v; sc[i * 3 + 2] = v;
  }
  seaGeo.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const sea = new THREE.Mesh(seaGeo, clay(0x35557a, { shine: 0.8, scale: 2, detail: 1.3, prints: 0.15, vertexColors: true }));
  sea.position.set(0, 0.12, 1); sea.receiveShadow = true; scene.add(sea);

  // The rock: lumps pressed together, cut level below the waterline.
  const rockF = op.blend(0.15, sd.ellipsoid(0, 0.25, 0, 0.75, 0.42, 0.62), sd.ellipsoid(0.45, 0.12, 0.3, 0.45, 0.28, 0.4), sd.ellipsoid(-0.5, 0.1, 0.25, 0.4, 0.25, 0.35), sd.ellipsoid(-0.2, 0.05, -0.45, 0.5, 0.25, 0.35));
  scene.add(piece(op.intersect(rockF, sd.box(0, 0.4, 0, 1.4, 0.4, 1.4, 0.01)), [-1.0, -0.01, -0.85, 1.0, 0.7, 0.8], 0x6a6e7c, { seed: 1, lumps: 1.6, dents: 6, detail: 46, material: { wax: 0.4, detail: 1.6 } }));
  const pebble = piece(sd.ellipsoid(0, 0.08, 0, 0.18, 0.12, 0.14), [-0.2, -0.01, -0.16, 0.2, 0.22, 0.16], 0x5d6170, { seed: 2, lumps: 1.2, dents: 2, detail: 70 });
  [[0.95, 0.5, 1], [-0.95, 0.45, 0.8], [0.7, -0.6, 1.2], [1.25, 0.1, 0.7]].forEach(([x, z, s], i) => { const p = pebble.clone(); p.position.set(x, 0.05, z); p.scale.setScalar(s); p.rotation.y = i * 1.7; scene.add(p); });

  // The lighthouse: a tapering white tower with red bands, a gallery with a rolled rail, a glowing lantern, a roof.
  const lh = new THREE.Group(); lh.position.set(0, 0.55, 0); scene.add(lh);
  const tower = op.intersect(sd.capsule([0, -0.3, 0], [0, 2.0, 0], 0.34, 0.22), sd.box(0, 0.9, 0, 0.5, 0.9, 0.5, 0.01));
  const doorCut = sd.capsule([0, 0, 0.35], [0, 0.22, 0.35], 0.08);
  const towerC = op.carve(0.02, tower, doorCut);
  lh.add(piece(towerC, [-0.38, -0.01, -0.38, 0.38, 1.81, 0.38], 0xf1ebe0, { seed: 3, lumps: 0.8, dents: 4, detail: 70, floor: 0 }));
  const bands = (x, y, z) => { const u = y / 0.45, f = Math.abs(u - Math.floor(u) - 0.5) - 0.25; return Math.max(f * 0.45, 0.3 - y, y - 1.7); };
  lh.add(piece(op.skin(towerC, bands, 0.02, 0.015), [-0.38, 0.25, -0.38, 0.38, 1.75, 0.38], 0xc4473d, { seed: 4, lumps: 0.5, dents: 0, detail: 90, floor: null }));
  // little windows up the tower
  for (const [y, a] of [[0.7, 0.3], [1.25, -0.5]]) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), new THREE.MeshStandardMaterial({ color: 0x3a2a1a, emissive: 0xffb050, emissiveIntensity: 1.2 })); const r = 0.34 - 0.12 * (y / 2.3); w.position.set(Math.sin(a) * r, y, Math.cos(a) * r); w.scale.set(1, 1.4, 0.5); w.lookAt(0, y, 0); lh.add(w); }
  // gallery, rail, lantern, roof
  lh.add(piece(sd.cylinder(0, 1.84, 0, 0.36, 0.045, 0.03), [-0.4, 1.78, -0.4, 0.4, 1.9, 0.4], 0x3b3f48, { seed: 5, lumps: 0.4, dents: 1, detail: 80, floor: null }));
  const rail = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; rail.push([Math.cos(a) * 0.34, 2.0, Math.sin(a) * 0.34]); }
  const posts = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i / 8 * Math.PI * 2; return sd.capsule([Math.cos(a) * 0.34, 1.86, Math.sin(a) * 0.34], [Math.cos(a) * 0.34, 2.0, Math.sin(a) * 0.34], 0.014); });
  lh.add(piece(op.union(sd.coil(rail, 0.018), ...posts), [-0.38, 1.84, -0.38, 0.38, 2.04, 0.38], 0x3b3f48, { seed: 6, lumps: 0.2, dents: 0, detail: 160, floor: null }));
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc560, emissiveIntensity: 1.6, roughness: 0.4 });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.3, 24), glassMat); glass.position.y = 2.05; lh.add(glass);
  const bars = [0, 1, 2, 3, 4, 5].map((i) => { const a = i / 6 * Math.PI * 2; return sd.capsule([Math.cos(a) * 0.195, 1.9, Math.sin(a) * 0.195], [Math.cos(a) * 0.195, 2.2, Math.sin(a) * 0.195], 0.016); });
  lh.add(piece(op.union(...bars), [-0.23, 1.86, -0.23, 0.23, 2.24, 0.23], 0x2e323a, { seed: 7, lumps: 0.2, dents: 0, detail: 160, floor: null }));
  lh.add(piece(op.blend(0.03, sd.cone(0, 2.2, 0, 0.26, 0.02, 0.28), sd.sphere(0, 2.5, 0, 0.045)), [-0.3, 2.18, -0.3, 0.3, 2.57, 0.3], 0xa8382f, { seed: 8, lumps: 0.5, dents: 1, detail: 110, floor: null }));
  const lamp = new THREE.PointLight(0xffc068, 3, 4, 1.4); lamp.position.y = 2.05; lh.add(lamp);
  // the beam: a long faint cone that swings round
  // additive, so black adds nothing: vertex colours fade it from bright at the lantern to nothing at the far end
  const beamCone = (r, len, peak) => {
    const g = new THREE.ConeGeometry(r, len, 24, 10, true).rotateZ(Math.PI / 2).translate(len / 2, 0, 0);
    const c = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < g.attributes.position.count; i++) { const f = Math.pow(1 - g.attributes.position.getX(i) / len, 2.4) * peak; c[i * 3] = f; c[i * 3 + 1] = f * 0.88; c[i * 3 + 2] = f * 0.62; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.FrontSide, blending: THREE.AdditiveBlending, fog: false }));
  };
  const beam = new THREE.Group(); beam.add(beamCone(0.42, 2.8, 0.14), beamCone(0.2, 2.6, 0.2));
  beam.position.y = 2.05; lh.add(beam);

  // Sky: a moon and stars pressed onto the backdrop, far cliffs in silhouette.
  const moon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 24), clay(0xf3ead2, { detail: 0.8, shine: 0.2, wax: 0.2 }));
  moon.material.emissive = new THREE.Color(0xd8cfb4); moon.material.emissiveIntensity = 0.6; moon.position.set(1.0, 3.3, -6); scene.add(moon);
  const starMat = new THREE.MeshBasicMaterial({ color: 0xfff4d8 });
  for (let i = 0; i < 46; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.02 + 0.015 * ((i * 7) % 3), 6, 4), starMat); s.position.set((kit.noise3(i, 1, 0, 5)) * 5, 2.4 + (kit.noise3(i, 2, 0, 5) + 1) * 2.8, -6.4); scene.add(s); }
  const cliffMat = clay(0x26324a, { detail: 0.4, prints: 0, wax: 0.3, shine: 0.1 });
  for (const [x, z, r, h] of [[-3.2, -5, 2.2, 1.4], [3.4, -5.5, 2.6, 1.9], [-1.0, -6, 1.6, 0.9]]) { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), cliffMat); c.scale.y = h / r; c.position.set(x, 0.1, z); scene.add(c); }

  // Waves: a rolled crest of sea-blue clay with a foam coil on top, sculpted once, cloned three times.
  const crestPts = []; for (let i = 0; i <= 20; i++) { const u = i / 20 - 0.5; crestPts.push([u * 2.0, (0.16 - 0.14 * Math.abs(u) * 2) / 1.5, 0.45 * u * u * 4]); }
  // a fat roll, taller than wide, leaning forward: the curl of a wave about to break
  const crestF = op.blend(0.06, op.scale(sd.coil(crestPts, 0.13, 0.13), 1, 1.5, 1), op.move(op.scale(sd.coil(crestPts, 0.08, 0.08), 1, 1.2, 1), 0, 0.12, 0.08));
  const crest = new THREE.Group();
  crest.add(piece(crestF, [-1.3, -0.12, -0.25, 1.3, 0.42, 0.7], 0x4a6f96, { seed: 9, lumps: 1, dents: 3, detail: 44, floor: null, material: { shine: 0.8 } }));
  crest.add(piece(op.skin(crestF, (x, y, z) => 0.2 - y, 0.04, 0.035), [-1.3, 0.05, -0.25, 1.3, 0.44, 0.7], 0xf6f8fa, { seed: 10, lumps: 1.8, dents: 2, detail: 50, floor: null }));
  const waves = [0, 1, 2].map((k) => { const w = crest.clone(); w.userData.k = k; scene.add(w); return w; });
  // Spray: white puffs thrown up where a crest meets the rock.
  const sprayMat = clay(0xffffff, { shine: 0.3, detail: 1.4, boil: 0.006, vertexColors: true });
  const spray = Array.from({ length: 15 }, (_, k) => { const p = piece(sd.sphere(0, 0, 0, 0.055), [-0.09, -0.09, -0.09, 0.09, 0.09, 0.09], sprayMat, { seed: 20 + k, lumps: 2.5, detail: 130, floor: null }); p.castShadow = false; scene.add(p); return p; });
  // Foam ring lying round the rock.
  const ringPts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; ringPts.push([Math.cos(a) * 1.22 * (1 + 0.06 * Math.sin(a * 5)), 0.17 / 0.5, Math.sin(a) * 1.02 * (1 + 0.06 * Math.cos(a * 4))]); }   // y divided by the 0.5 squash below
  const foam = piece(op.scale(sd.coil(ringPts, 0.06), 1, 0.5, 1), [-1.45, 0.09, -1.2, 1.45, 0.25, 1.2], 0xeef2f5, { seed: 30, lumps: 1.2, dents: 2, detail: 60, floor: null });
  scene.add(foam);

  return {
    resize: fit,
    update(t) {
      beam.rotation.y = -(t / 4) * Math.PI * 2;                      // one turn a loop
      glassMat.emissiveIntensity = 1.5 + 0.3 * Math.cos((t / 4) * Math.PI * 2);
      // each crest takes 4/3 s to roll in from z = 3 to the rock, rising, then sinks into foam
      waves.forEach((w) => {
        const p = ((t * 0.75 + w.userData.k / 3) % 1);
        const z = 2.4 - p * 1.35;
        w.position.set(0.2 * Math.sin(w.userData.k * 2), -0.04 + 0.06 * Math.sin(p * Math.PI) - (p > 0.85 ? (p - 0.85) * 1.2 : 0), z);
        w.scale.set(0.75 * (1 - p * 0.3), 0.7 * (0.6 + 0.6 * Math.sin(p * Math.PI * 0.9)), 0.75);
      });
      // spray bursts when a crest arrives (p near 0.9)
      spray.forEach((s, k) => {
        const p = ((t * 0.75 + (k % 3) / 3) % 1), q = (p - 0.84) / 0.16, j = Math.floor(k / 3);
        s.visible = q > 0 && q < 1;
        const a = (j / 4) * Math.PI * 0.9 + 0.15;
        s.position.set(Math.cos(a) * (0.25 + q * 0.6), 0.18 + (1.2 + 0.3 * (j % 2)) * q - 1.5 * q * q, 1.05 + 0.3 * q * Math.sin(a));
        s.scale.setScalar((0.7 + 0.5 * (j % 2)) * (1 - 0.4 * q));
      });
      foam.scale.set(1 + 0.04 * Math.sin(t * Math.PI * 1.5), 1, 1 + 0.04 * Math.sin(t * Math.PI * 1.5));
    },
  };
}
