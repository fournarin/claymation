// "A waffle cone stands in its paper cup while three scoops of ice cream land on it one by one, each squashing as the tower leans a little further, then a cherry plops on top before the whole stack tips away and the cone springs back ready for the next."
// A vertical 9:16 loop built for phones: the cone and leaning stack sit clear of the top, bottom and right social-app
// margins, and the stack lifts over the left rim and falls off-screen cleanly in both 9:16 and 16:9.
export const meta = {
  size: [1080, 1920], fps: 12, seconds: 6, loop: true, light: 'morning',
  set: { backdrop: 0xd2ebf0, size: 8, back: 4.5, shadowSize: 4.0 },
  lens: { focus: 0.6, band: 0.27, blur: 2.2 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece } = kit;
  const coneCol = 0xd6a26b, coneDark = 0xb9824c, rimCol = 0xe2b37d, cupCol = 0xf4e8d4, cupTrim = 0xe8b4a4;
  const vanillaCol = 0xf6ead2, strawCol = 0xed8ea1, mintCol = 0x8ec499, cherryCol = 0xc9303e, stemCol = 0x4f8a4c;
  const speckleDark = 0x5c3c28, seedCol = 0xf4d28b, chipCol = 0x462e23;

  // On 9:16 phones, TikTok/Reels/Shorts cover the top 288 px, bottom 672 px and right 192 px of 1080x1920.
  const fit = (a) => kit.frame(camera, a, {
    target: a < 1 ? [0.26, 0.88, 0] : [0, 1.48, 0],
    dir: a < 1 ? [0.06, 0.16, 1] : [0.08, 0.2, 1],
    width: a < 1 ? 3.8 : 6.2,
    height: a < 1 ? 6.5 : 4.4,
    fov: 30, tallFov: 30,
  });
  fit(aspect);

  // Sculpted clay mat and scalloped cream saucer keep the empty cone grounded with real contact shadows.
  const mat = piece(
    sd.cylinder(0, 0.025, 0, 1.28, 0.025, 0.022),
    [-1.36, -0.02, -1.36, 1.36, 0.09, 1.36],
    0xf3d8c7,
    { seed: 3, lumps: 0.4, dents: 1, detail: 34, floor: 0, material: { shine: 0.2, wax: 0.6 } },
  );
  const saucer = piece(
    op.blend(0.06,
      sd.cylinder(0, 0.055, 0, 0.68, 0.055, 0.04),
      ...Array.from({ length: 12 }, (_, i) => {
        const ang = (i / 12) * Math.PI * 2;
        return sd.sphere(Math.cos(ang) * 0.66, 0.055, Math.sin(ang) * 0.66, 0.1);
      })),
    [-0.86, -0.02, -0.86, 0.86, 0.22, 0.86],
    cupCol,
    { seed: 2, lumps: 0.45, dents: 2, detail: 46, floor: 0 },
  );
  saucer.position.y = 0.036;
  scene.add(mat, saucer);

  // Cone pivot at the saucer seat so the cone dips and recoils when scoops land or tip off.
  const conePivot = new THREE.Group();
  conePivot.position.set(0, 0.09, 0);
  scene.add(conePivot);

  // Waffle cone: inverted rounded cone with diagonal criss-cross grooves, shallow bowl top and rolled rim.
  const H = 1.08, rBot = 0.17, rTop = 0.44;
  const coneBase = sd.cone(0, 0, 0, rBot, rTop, H, 0.045);
  const grooves = [];
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * Math.PI * 2;
    for (const twist of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 6; k++) {
        const u = k / 6, y = 0.08 + u * (H - 0.14), r = rBot + (rTop - rBot) * u + 0.008;
        const a = a0 + twist * u * 1.15;
        pts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
      }
      grooves.push(sd.coil(pts, 0.016));
    }
  }
  const hollow = sd.sphere(0, H + 0.24, 0, 0.43);
  const coneShape = op.carve(0.015, op.carve(0.012, coneBase, op.union(...grooves)), hollow);
  const waffleDark = new THREE.Color(coneDark), waffleLight = new THREE.Color(coneCol), waffleOut = new THREE.Color();
  const wafflePaint = (x, y) => {
    const u = Math.max(0, Math.min(1, y / H));
    return waffleOut.copy(waffleDark).lerp(waffleLight, 0.35 + 0.65 * Math.sqrt(u));
  };
  const coneMesh = piece(coneShape, [-0.54, -0.06, -0.54, 0.54, H + 0.08, 0.54], coneCol, {
    seed: 5, lumps: 0.65, dents: 3, detail: 56, floor: null, paint: wafflePaint,
    material: { shine: 0.2, wax: 0.75 },
  });
  const rimPts = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return [Math.cos(a) * (rTop - 0.01), H, Math.sin(a) * (rTop - 0.01)];
  });
  rimPts.push(rimPts[0]);
  const coneRim = piece(sd.coil(rimPts, 0.048), [-0.54, H - 0.08, -0.54, 0.54, H + 0.09, 0.54], rimCol, {
    seed: 6, lumps: 0.5, dents: 0, detail: 56, floor: null,
  });

  // Solid cream paper cuff seated directly into the saucer, with a soft peach collar rolled around its top.
  const cuffH = 0.42, cuffTopR = rBot + 0.14;
  const cuffMesh = piece(
    sd.cone(0, -0.02, 0, rBot + 0.06, cuffTopR, cuffH + 0.02, 0.035),
    [-0.42, -0.06, -0.42, 0.42, cuffH + 0.08, 0.42],
    cupCol,
    { seed: 7, lumps: 0.38, dents: 2, detail: 54, floor: null, material: { shine: 0.16, wax: 0.45 } },
  );
  const cuffBandPts = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    return [Math.cos(a) * (cuffTopR - 0.01), cuffH - 0.03, Math.sin(a) * (cuffTopR - 0.01)];
  });
  cuffBandPts.push(cuffBandPts[0]);
  const cuffBand = piece(sd.coil(cuffBandPts, 0.03), [-0.42, cuffH - 0.1, -0.42, 0.42, cuffH + 0.06, 0.42], cupTrim, {
    seed: 8, lumps: 0.35, dents: 0, detail: 60, floor: null,
  });
  conePivot.add(coneMesh, coneRim, cuffMesh, cuffBand);

  // Reusable sculpted scoop shape: a plump dome melted into a ruffled skirt so every scoop reads as hand-scooped.
  const scoopGeoFor = (seed, r) => {
    const lobes = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + 0.18 * Math.sin(i * 2.1 + seed);
      const lr = r * (0.76 + 0.04 * Math.sin(i * 3.1));
      return sd.ellipsoid(Math.cos(a) * lr, r * 0.17, Math.sin(a) * lr, r * 0.24, r * 0.17, r * 0.24);
    });
    const dome = sd.ellipsoid(0, r * 0.58, 0, r * 0.93, r * 0.84, r * 0.93);
    const body = op.noise(op.blend(r * 0.12, dome, ...lobes), 7.5, 0.016, seed);
    // Dome bottom reaches -0.26r, so leave air below -0.36r to avoid slicing a flat disc off the base.
    const box = [-r * 1.24, -r * 0.36, -r * 1.24, r * 1.24, r * 1.54, r * 1.24];
    return { body, box };
  };

  // After lookAt(center), local z points radially along the normal, so flatten z to lay flecks flush on the clay.
  const makeSpecks = (count, r, color, seed, scale) => {
    const g = new THREE.Group();
    const beadGeo = new THREE.SphereGeometry(scale, 8, 6);
    const speckMat = kit.clay(color, { shine: 0.35, detail: 0.35 });
    for (let i = 0; i < count; i++) {
      const row = i % 3;
      const phi = 0.48 + row * 0.26 + 0.05 * Math.sin(i * 2.7 + seed);
      const theta = Math.PI * 0.5 + ((i + 0.5) / count - 0.5) * Math.PI * 1.15 + 0.1 * Math.sin(i * 2.1 + seed);
      const m = new THREE.Mesh(beadGeo, speckMat);
      m.position.set(
        Math.sin(phi) * Math.cos(theta) * r * 0.91,
        r * 0.58 + Math.cos(phi) * r * 0.81,
        Math.sin(phi) * Math.sin(theta) * r * 0.91,
      );
      m.scale.set(1.05, 1.05, 0.45);
      m.lookAt(0, r * 0.58, 0);
      g.add(m);
    }
    return g;
  };

  const buildScoop = (color, seed, r, speckColor, speckCount, speckSize) => {
    const { body, box } = scoopGeoFor(seed, r);
    const mesh = piece(body, box, color, {
      seed, lumps: 0.85, dents: 3, detail: 50, floor: null,
      material: { shine: 0.42, wax: 1.0, grip: 0.15 },
    });
    const g = new THREE.Group();
    g.add(mesh, makeSpecks(speckCount, r, speckColor, seed, speckSize));
    return g;
  };

  // Pivot positioned at the left rim lip so tipping lifts vanilla clear of the cone wall before exiting left.
  const rimHingeX = -rTop + 0.03;
  const tipPivot = new THREE.Group();
  tipPivot.position.set(rimHingeX, H, 0);
  conePivot.add(tipPivot);

  const stackRoot = new THREE.Group();
  stackRoot.position.set(-rimHingeX, 0.02, 0);
  tipPivot.add(stackRoot);

  const s1Pivot = new THREE.Group();
  const s1 = buildScoop(vanillaCol, 11, 0.43, speckleDark, 14, 0.021);
  s1Pivot.add(s1);
  stackRoot.add(s1Pivot);

  const s2Pivot = new THREE.Group();
  const s2 = buildScoop(strawCol, 17, 0.4, seedCol, 15, 0.024);
  s2Pivot.add(s2);
  s1Pivot.add(s2Pivot);

  const s3Pivot = new THREE.Group();
  const s3 = buildScoop(mintCol, 23, 0.37, chipCol, 13, 0.029);
  s3Pivot.add(s3);
  s2Pivot.add(s3Pivot);

  // Glossy cherry bead on top with a smooth curved green stem (enough points to avoid coil kinks).
  const cherryPivot = new THREE.Group();
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.145, 22, 18), kit.bead(cherryCol, { gloss: 0.92 }));
  cherry.position.set(0, 0.115, 0);
  cherry.castShadow = true;
  const stemPts = Array.from({ length: 10 }, (_, i) => {
    const u = i / 9;
    return [0.2 * u * u, 0.21 + 0.33 * Math.sin(u * Math.PI * 0.56), -0.03 * u];
  });
  const stem = piece(
    sd.coil(stemPts, 0.02, 0.013),
    [-0.06, 0.17, -0.09, 0.26, 0.6, 0.06],
    stemCol,
    { seed: 29, lumps: 0.25, dents: 0, detail: 90, floor: null },
  );
  cherryPivot.add(cherry, stem);
  s3Pivot.add(cherryPivot);

  // Outer-ring sprinkles strictly clear of both the scalloped saucer (r <= 0.78) and the wafer cookie.
  const waferPos = { x: -0.72, z: 0.78 };
  const sprinkleCols = [0xed8ea1, 0x8ec499, 0xf2c25b, 0x7ab4d8];
  const sprGeo = new THREE.CapsuleGeometry(0.024, 0.075, 4, 8);
  const sprMats = sprinkleCols.map((c) => kit.clay(c, { shine: 0.55, detail: 0.3 }));
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.25;
    const rad = 0.96 + (i % 3) * 0.08;
    const sx = Math.cos(a) * rad, sz = Math.sin(a) * rad * 0.94;
    if (Math.hypot(sx, sz) < 0.89 || Math.hypot(sx - waferPos.x, sz - waferPos.z) < 0.36) continue;
    const s = new THREE.Mesh(sprGeo, sprMats[i % sprMats.length]);
    s.position.set(sx, 0.074, sz);
    s.rotation.set(Math.PI / 2, 0, i * 1.37);
    s.castShadow = true;
    scene.add(s);
  }
  const wafer = piece(
    sd.capsule([-0.22, 0, 0], [0.22, 0, 0], 0.075, 0.072),
    [-0.35, -0.11, -0.11, 0.35, 0.11, 0.11],
    rimCol,
    { seed: 31, lumps: 0.7, dents: 2, detail: 60, floor: null },
  );
  wafer.position.set(waferPos.x, 0.12, waferPos.z);
  wafer.rotation.set(0, 0.48, 0);
  scene.add(wafer);

  // Large soft foreground shapes tucked near the bottom edges of 9:16 so the lower strip feels framed and blurred.
  // Hidden on wide 16:9 views where they would clip awkwardly at the bottom edge.
  const fgGroup = new THREE.Group();
  const fgShape = op.noise(op.blend(0.12,
    sd.ellipsoid(-0.2, 0.08, 0, 0.55, 0.16, 0.36),
    sd.ellipsoid(0.32, 0.07, 0.1, 0.42, 0.14, 0.3)), 5.5, 0.02, 51);
  const fgLeft = piece(fgShape, [-0.88, -0.04, -0.5, 0.88, 0.32, 0.5], 0xebd7cb, {
    seed: 51, lumps: 0.5, dents: 1, detail: 30, floor: 0, material: { shine: 0.18, wax: 0.4, fast: true },
  });
  fgLeft.position.set(-1.18, 0, 3.05);
  fgLeft.rotation.y = 0.35;
  fgLeft.scale.set(1.25, 1.0, 1.25);
  const fgRight = fgLeft.clone();
  fgRight.position.set(1.12, 0, 3.25);
  fgRight.rotation.y = -2.7;
  fgRight.scale.set(1.1, 0.9, 1.15);
  fgGroup.add(fgLeft, fgRight);
  fgGroup.visible = aspect < 1;
  scene.add(fgGroup);

  // Soft blended clay clouds positioned inside the top safe zone and well clear of the cherry and scoops.
  const cloudShape = op.noise(op.blend(0.11,
    sd.sphere(0, 0.04, 0, 0.44),
    sd.sphere(-0.4, -0.06, 0.02, 0.3),
    sd.sphere(0.42, -0.08, -0.02, 0.29),
    sd.sphere(0.14, 0.22, -0.02, 0.26)), 6.5, 0.02, 41);
  const cloudBase = piece(cloudShape, [-0.88, -0.45, -0.55, 0.88, 0.62, 0.55], 0xfefaf3, {
    seed: 42, lumps: 0.5, dents: 0, detail: 34, floor: null,
    material: { shine: 0.12, wax: 0.45, fast: true },
  });
  cloudBase.castShadow = false;
  cloudBase.receiveShadow = false;
  const cloud2 = cloudBase.clone();
  cloudBase.position.set(-1.45, 2.52, -2.8);
  cloudBase.scale.setScalar(0.58);
  cloud2.position.set(1.12, 2.02, -3.0);
  cloud2.scale.set(0.62, 0.58, 0.62);
  cloud2.rotation.y = Math.PI;
  scene.add(cloudBase, cloud2);
  const clouds = [cloudBase, cloud2];

  // Frame-aligned timing constants (12 fps = 1/12 s) with 6-7 frame falls so every drop reads clearly before squashing.
  const F = 1 / 12, EPS = 0.001;
  const START1 = 2 * F - EPS, LAND1 = 8 * F - EPS;
  const START2 = 13 * F - EPS, LAND2 = 19 * F - EPS;
  const START3 = 26 * F - EPS, LAND3 = 32 * F - EPS;
  const STARTC = 37 * F - EPS, LANDC = 44 * F - EPS;
  const ANT_START = 50 * F - EPS, TIP_START = 53 * F - EPS, TIP_END = 66 * F - EPS;

  const clamp = (v) => Math.max(0, Math.min(1, v));
  const dropPose = (t, start, landT, dropH) => {
    if (t < start) return { visible: false, y: dropH, s: 1 };
    const fall = landT - start;
    if (t < landT) {
      const u = clamp((t - start) / fall);
      return { visible: true, y: dropH * (1 - u * u), s: 1 + 0.16 * u };
    }
    const after = t - landT;
    if (after < 0.16) {
      const u = after / 0.16;
      return { visible: true, y: 0, s: 0.71 + 0.29 * u };
    }
    if (after < 0.34) {
      const u = (after - 0.16) / 0.18;
      return { visible: true, y: 0, s: 1 + 0.09 * Math.sin(u * Math.PI) };
    }
    return { visible: true, y: 0, s: 1 };
  };
  const damp = (t, start, amp, freq, decay) => {
    const dt = t - start;
    return dt <= 0 ? 0 : amp * Math.sin(dt * freq * Math.PI * 2) * Math.exp(-dt * decay);
  };
  const settle = (t, t0, t1) => 1 - kit.ease.inOut(clamp((t - t0) / (t1 - t0)));

  return {
    resize: (a) => { fit(a); fgGroup.visible = a < 1; },
    update(time) {
      const t = ((time % 6) + 6) % 6;
      const loopA = (t / 6) * Math.PI * 2;
      clouds[0].position.x = -1.45 + 0.08 * Math.sin(loopA);
      clouds[1].position.x = 1.12 + 0.08 * Math.sin(loopA + Math.PI);

      // Drop heights start strictly above both 9:16 and 16:9 frames with visible multi-frame falls.
      const p1 = dropPose(t, START1, LAND1, 4.1);
      const p2 = dropPose(t, START2, LAND2, 3.6);
      const p3 = dropPose(t, START3, LAND3, 3.1);
      const pc = dropPose(t, STARTC, LANDC, 2.6);

      const tipping = t >= TIP_START;
      const tipHide = t >= TIP_END;

      // Cone recoil and subtle landing dips; fades smoothly back to exact 0 before t = 6.0.
      const coneDip =
        damp(t, LAND1, -0.055, 2.4, 5.5) +
        damp(t, LAND2, -0.04, 2.6, 5.5) +
        damp(t, LAND3, -0.04, 2.8, 5.5);
      const coneRecoil = tipping ? damp(t, TIP_START, -0.12, 1.8, 3.6) * settle(t, 5.45, 5.9) : 0;
      const ant = t >= ANT_START && t < TIP_START ? -0.045 * Math.sin(((t - ANT_START) / (TIP_START - ANT_START)) * Math.PI) : 0;
      conePivot.rotation.z = (coneDip + coneRecoil + ant) * settle(t, 5.65, 5.92);
      conePivot.position.y = 0.09 + 0.025 * (damp(t, LAND1, -1, 3, 9) + damp(t, LAND2, -0.7, 3, 9) + damp(t, LAND3, -0.7, 3, 9)) * settle(t, 5.5, 5.9);

      // First lift clear over the left rim (0..0.32), then fall left in one smooth downward arc past both frame edges.
      tipPivot.visible = !tipHide;
      if (tipping && !tipHide) {
        const u = clamp((t - TIP_START) / (TIP_END - TIP_START));
        if (u < 0.32) {
          const p = u / 0.32;
          tipPivot.position.set(rimHingeX - 0.18 * p * p, H + 0.12 * Math.sin(p * Math.PI), 0);
          tipPivot.rotation.z = 1.15 * kit.ease.inOut(p);
        } else {
          // Smooth monotonic fall off-left (no mid-air bounce), keeping the lowest scoop above y = 0 until off screen.
          const p = (u - 0.32) / 0.68;
          const x = rimHingeX - 0.18 - 7.6 * p * (0.45 + 0.55 * p);
          const endY = 0.24;
          const arcY = H - (H - endY) * p * p;
          tipPivot.position.set(x, arcY, 0);
          tipPivot.rotation.z = 1.15 + 0.42 * kit.ease.out(p);
        }
      } else {
        tipPivot.position.set(rimHingeX, H, 0);
        tipPivot.rotation.z = t >= ANT_START && t < TIP_START ? -0.055 * Math.sin(((t - ANT_START) / (TIP_START - ANT_START)) * Math.PI) : 0;
      }

      // Accumulating lean left (+z rotation tilts top toward -x).
      const lean1 = t >= LAND2 ? 0.05 * kit.ease.out(clamp((t - LAND2) / 0.25)) : 0;
      const lean2 = t >= LAND3 ? 0.065 * kit.ease.out(clamp((t - LAND3) / 0.25)) : 0;
      const teeter = t >= LANDC && t < TIP_START ? damp(t, LANDC, 0.075, 2.6, 1.4) : 0;

      s1Pivot.visible = p1.visible && !tipHide;
      s1Pivot.position.set(0, p1.y, 0);
      s1Pivot.rotation.z = lean1 + damp(t, LAND2, 0.06, 2.5, 4.5) + teeter * 0.4;
      kit.squash(s1, p1.s);

      s2Pivot.visible = p2.visible && !tipHide;
      s2Pivot.position.set(-0.07, 0.5 + p2.y, 0.02);
      s2Pivot.rotation.z = lean2 + damp(t, LAND3, 0.085, 2.7, 4.2) + teeter * 0.65;
      kit.squash(s2, p2.s);

      s3Pivot.visible = p3.visible && !tipHide;
      s3Pivot.position.set(-0.085, 0.47 + p3.y, -0.015);
      s3Pivot.rotation.z = (t >= LAND3 ? 0.075 : 0) + damp(t, LAND3, 0.1, 2.8, 3.8) + teeter * 0.9;
      kit.squash(s3, p3.s);

      cherryPivot.visible = pc.visible && !tipHide;
      cherryPivot.position.set(-0.02, 0.49 + pc.y, 0.01);
      cherryPivot.rotation.z = damp(t, LANDC, 0.22, 3.0, 4.5);
      kit.squash(cherry, pc.s);
    },
  };
}
