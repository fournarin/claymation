// "A clay snow globe on a wooden table with a little penguin in a red scarf beside a snowy pine tree and tiny warm cottage: the globe gets a shake, the snow swirls up, and everything settles back down."
// A vertical 9:16 loop built for phones: the glass dome uses a subtle rim shader and one curved highlight so the
// clay figures inside stay crisp, and every snowflake stays inside the dome and settles back to rest to close the loop.
export const meta = {
  size: [1080, 1920], fps: 12, seconds: 6, loop: true, light: 'snow',
  set: { backdrop: 0xbdd2e4, size: 8, back: 4.5, shadowSize: 4.0 },
  lens: { focus: 0.57, band: 0.28, blur: 2.2 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece, eye } = kit;
  const woodCol = 0x7a4f38, brassCol = 0xd6ac5c, snowCol = 0xf7fafe;
  const penguinCol = 0x41607c, bellyCol = 0xf6f0e4, beakCol = 0xf0933b, scarfCol = 0xd44545;
  const pineCol = 0x4d7b60, cabinCol = 0xd9896f, doorCol = 0x5c3c28, winCol = 0xffd27a;

  // On 9:16 phones, TikTok/Reels/Shorts cover the top 288 px, bottom 672 px and right 192 px of 1080x1920.
  const fit = (a) => kit.frame(camera, a, {
    target: a < 1 ? [0.22, 0.82, 0] : [0, 1.38, 0],
    dir: a < 1 ? [0.06, 0.2, 1] : [0.08, 0.24, 1],
    width: a < 1 ? 3.85 : 6.2,
    height: a < 1 ? 6.7 : 4.3,
    fov: 30, tallFov: 30,
  });
  fit(aspect);

  // Soft winter tabletop mat grounding the globe base.
  const mat = piece(
    sd.cylinder(0, 0.025, 0, 1.48, 0.025, 0.022),
    [-1.56, -0.02, -1.56, 1.56, 0.08, 1.56],
    0xeadcd1,
    { seed: 2, lumps: 0.35, dents: 1, detail: 30, floor: 0, material: { shine: 0.16, wax: 0.45 } },
  );
  scene.add(mat);

  // Soft foreground props tucked near the bottom edges of 9:16 only (hidden on wide 16:9 views).
  const fgGroup = new THREE.Group();
  const fgShape = op.noise(op.blend(0.1,
    sd.ellipsoid(-0.2, 0.08, 0, 0.56, 0.15, 0.36),
    sd.ellipsoid(0.32, 0.07, 0.08, 0.44, 0.13, 0.3)), 5.5, 0.02, 51);
  const fgLeft = piece(fgShape, [-0.88, -0.04, -0.5, 0.88, 0.3, 0.5], 0xe2eaf2, {
    seed: 51, lumps: 0.5, dents: 1, detail: 28, floor: 0, material: { shine: 0.15, wax: 0.35, fast: true },
  });
  fgLeft.position.set(-1.12, 0, 3.35);
  fgLeft.rotation.y = 0.32;
  fgLeft.scale.set(1.45, 1.0, 1.35);
  const fgRight = fgLeft.clone();
  fgRight.position.set(1.02, 0, 3.5);
  fgRight.rotation.y = -2.65;
  fgRight.scale.set(1.3, 0.9, 1.25);
  fgGroup.add(fgLeft, fgRight);
  fgGroup.visible = aspect < 1;
  scene.add(fgGroup);

  // Two glossy holly berries resting on the mat beside the wooden base.
  const berryMat = kit.bead(0xc83a3e, { gloss: 0.82 });
  const berryGeo = new THREE.SphereGeometry(0.085, 16, 12);
  [[-1.12, 0.085, 0.68], [-0.96, 0.072, 0.82]].forEach(([bx, by, bz], idx) => {
    const b = new THREE.Mesh(berryGeo, berryMat);
    b.position.set(bx, by, bz);
    if (idx) b.scale.setScalar(0.84);
    b.castShadow = true;
    scene.add(b);
  });

  // The globe group pivots at its base centre so shaking rocks and lifts it cleanly off the mat.
  const globe = new THREE.Group();
  globe.position.set(0, 0.04, 0);
  scene.add(globe);

  // Turned wooden pedestal base with a pressed brass plaque on the front.
  const baseH = 0.68;
  const baseShape = op.blend(0.055,
    sd.cylinder(0, 0.14, 0, 1.0, 0.14, 0.045),
    sd.cylinder(0, 0.39, 0, 0.86, 0.22, 0.045),
    sd.cylinder(0, 0.62, 0, 0.94, 0.08, 0.045));
  const baseMesh = piece(baseShape, [-1.08, -0.02, -1.08, 1.08, baseH + 0.06, 1.08], woodCol, {
    seed: 5, lumps: 0.45, dents: 2, detail: 44, floor: 0, material: { shine: 0.28, wax: 0.5 },
  });
  const plaque = piece(
    sd.box(0, 0.36, 0.86, 0.28, 0.11, 0.05, 0.03),
    [-0.36, 0.2, 0.76, 0.36, 0.52, 0.98],
    brassCol,
    { seed: 6, lumps: 0.3, dents: 0, detail: 56, floor: null, material: { shine: 0.55, wax: 0.3 } },
  );
  globe.add(baseMesh, plaque);

  // Rolled glass seating ring where the dome meets the wooden base.
  const R = 1.08;
  const domeCenterY = baseH + R * 0.72; // 1.458 -> bottom sits snugly inside the top rim of the base
  const collarPts = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    return [Math.cos(a) * 0.81, baseH + 0.02, Math.sin(a) * 0.81];
  });
  collarPts.push(collarPts[0]);
  const collar = piece(sd.coil(collarPts, 0.048), [-0.94, baseH - 0.06, -0.94, 0.94, baseH + 0.12, 0.94], 0xcfe3ee, {
    seed: 7, lumps: 0.3, dents: 0, detail: 48, floor: null, material: { shine: 0.72, wax: 0.6 },
  });
  globe.add(collar);

  // Fluffy snow mound filling the lower interior of the globe.
  const moundY = baseH + 0.06;
  const moundShape = op.intersect(
    op.noise(op.blend(0.14,
      sd.ellipsoid(0, moundY + 0.05, 0, 0.84, 0.22, 0.84),
      sd.ellipsoid(-0.34, moundY + 0.12, -0.18, 0.42, 0.2, 0.4),
      sd.ellipsoid(0.32, moundY + 0.1, -0.22, 0.4, 0.18, 0.38)), 6.0, 0.018, 9),
    sd.cylinder(0, moundY + 0.22, 0, 0.82, 0.34, 0.02),
  );
  const mound = piece(moundShape, [-0.92, moundY - 0.16, -0.92, 0.92, moundY + 0.44, 0.92], snowCol, {
    seed: 9, lumps: 0.55, dents: 2, detail: 44, floor: null, material: { shine: 0.18, wax: 0.85 },
  });
  globe.add(mound);

  // Little cozy cabin perched on top of the snow mound so the door and warm glowing window both show clearly.
  const cabin = new THREE.Group();
  cabin.position.set(0.42, moundY + 0.25, -0.2);
  cabin.rotation.y = -0.32;
  const wallBox = piece(sd.box(0, 0.21, 0, 0.24, 0.21, 0.19, 0.035), [-0.31, -0.04, -0.26, 0.31, 0.46, 0.26], cabinCol, {
    seed: 12, lumps: 0.4, dents: 1, detail: 56, floor: null,
  });
  const roofShape = op.intersect(
    op.rotateZ(sd.box(0, 0, 0, 0.24, 0.24, 0.24, 0.04), Math.PI / 4),
    sd.box(0, 0.12, 0, 0.39, 0.16, 0.3, 0.02),
  );
  const roof = piece(roofShape, [-0.43, -0.08, -0.32, 0.43, 0.34, 0.32], snowCol, {
    seed: 13, lumps: 0.55, dents: 1, detail: 56, floor: null, material: { shine: 0.18, wax: 0.9 },
  });
  roof.position.y = 0.37;
  const door = piece(sd.box(-0.08, 0.12, 0.185, 0.068, 0.12, 0.03, 0.015), [-0.19, -0.02, 0.12, 0.04, 0.27, 0.25], doorCol, {
    seed: 14, lumps: 0.2, dents: 0, detail: 70, floor: null,
  });
  const winGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 12, 10),
    new THREE.MeshBasicMaterial({ color: winCol, toneMapped: false }),
  );
  winGlow.scale.set(1.0, 1.0, 0.4);
  winGlow.position.set(0.11, 0.25, 0.188);
  const cabinLight = new THREE.PointLight(0xffb454, 0.36, 1.6, 2);
  cabinLight.position.set(0.1, 0.28, 0.36);
  cabin.add(wallBox, roof, door, winGlow, cabinLight);
  globe.add(cabin);

  // Tiny snow-dusted pine tree behind left inside the globe.
  const pine = new THREE.Group();
  pine.position.set(-0.42, moundY + 0.12, -0.2);
  const trunk = piece(sd.cylinder(0, 0.12, 0, 0.065, 0.12, 0.02), [-0.12, -0.04, -0.12, 0.12, 0.28, 0.12], woodCol, {
    seed: 16, lumps: 0.4, dents: 0, detail: 60, floor: null,
  });
  const tiers = [
    [0.16, 0.28, 0.32],
    [0.36, 0.23, 0.28],
    [0.54, 0.16, 0.26],
  ].map(([ty, rb, h], idx) =>
    op.move(sd.cone(0, 0, 0, rb, 0.035, h, 0.03), 0, ty, 0));
  const pineBody = piece(op.blend(0.04, ...tiers), [-0.36, 0.08, -0.36, 0.36, 0.88, 0.36], pineCol, {
    seed: 17, lumps: 0.55, dents: 1, detail: 56, floor: null,
  });
  const snowCap = piece(sd.cone(0, 0.62, 0, 0.13, 0.03, 0.19, 0.028), [-0.19, 0.56, -0.19, 0.19, 0.86, 0.19], snowCol, {
    seed: 18, lumps: 0.4, dents: 0, detail: 60, floor: null, material: { shine: 0.18, wax: 0.9 },
  });
  pine.add(trunk, pineBody, snowCap);
  globe.add(pine);

  // Cute chunky clay penguin living in the globe, wearing a bright red scarf; feet rest visibly on the snow mound.
  const penguinBaseY = moundY + 0.26;
  const penguin = new THREE.Group();
  penguin.position.set(-0.14, penguinBaseY, 0.22);
  penguin.rotation.y = 0.22;
  const pTorso = sd.ellipsoid(0, 0.34, 0, 0.27, 0.35, 0.25);
  const pBody = piece(pTorso, [-0.34, -0.04, -0.32, 0.34, 0.74, 0.32], penguinCol, {
    seed: 21, lumps: 0.55, dents: 2, detail: 64, floor: null,
  });
  // Keep the belly below the scarf line so the red band wraps unbroken across the chest.
  const pBelly = piece(
    op.skin(pTorso, sd.ellipsoid(0, 0.21, 0.24, 0.18, 0.17, 0.2), 0.026, 0.022),
    [-0.28, 0.02, 0.04, 0.28, 0.44, 0.34],
    bellyCol,
    { seed: 22, lumps: 0.35, dents: 0, detail: 68, floor: null },
  );
  const pFeet = piece(
    op.union(sd.ellipsoid(-0.11, 0.035, 0.1, 0.085, 0.042, 0.12), sd.ellipsoid(0.11, 0.035, 0.1, 0.085, 0.042, 0.12)),
    [-0.25, -0.03, -0.05, 0.25, 0.12, 0.26],
    beakCol,
    { seed: 23, lumps: 0.35, dents: 0, detail: 72, floor: null },
  );
  const beak = piece(sd.capsule([0, 0.45, 0.22], [0, 0.43, 0.31], 0.048, 0.018), [-0.09, 0.36, 0.16, 0.09, 0.53, 0.37], beakCol, {
    seed: 24, lumps: 0.25, dents: 0, detail: 90, floor: null,
  });
  const scarfPts = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    return [Math.cos(a) * 0.258, 0.385 + 0.01 * Math.sin(a * 2), Math.sin(a) * 0.255];
  });
  scarfPts.push(scarfPts[0]);
  const scarf = piece(
    op.union(sd.coil(scarfPts, 0.044), sd.capsule([0.11, 0.38, 0.23], [0.16, 0.21, 0.27], 0.04, 0.03)),
    [-0.33, 0.12, -0.33, 0.33, 0.48, 0.36],
    scarfCol,
    { seed: 25, lumps: 0.45, dents: 1, detail: 72, floor: null },
  );
  const flippers = [-1, 1].map((side) => {
    const fg = new THREE.Group();
    fg.position.set(side * 0.24, 0.37, 0.02);
    const fm = piece(
      sd.ellipsoid(side * 0.06, -0.1, 0.0, 0.065, 0.16, 0.095),
      [side < 0 ? -0.18 : -0.06, -0.32, -0.15, side < 0 ? 0.06 : 0.18, 0.1, 0.15],
      penguinCol,
      { seed: 26 + side, lumps: 0.4, dents: 0, detail: 70, floor: null },
    );
    fg.add(fm);
    penguin.add(fg);
    return fg;
  });
  const pEyes = [-1, 1].map((side) => {
    const e = eye(0.064, { pupilSize: 0.65 });
    e.position.set(side * 0.095, 0.515, 0.205);
    e.rotation.y = side * 0.16;
    penguin.add(e);
    return e;
  });
  penguin.add(pBody, pBelly, pFeet, beak, scarf);
  globe.add(penguin);

  // Snowflakes: 32 soft matte flakes confined strictly within R - 0.14 of the dome centre on every frame.
  const flakeGeo = new THREE.SphereGeometry(1, 8, 6);
  const flakeMat = new THREE.MeshBasicMaterial({ color: snowCol });
  const flakes = Array.from({ length: 32 }, (_, i) => {
    const seed = i * 1.6180339;
    const rad = 0.18 + ((i * 0.37) % 1) * 0.64;
    const ang = i * 2.39996;
    const maxSwirlY = domeCenterY + 0.2 + ((i * 0.53) % 1) * 0.72;
    const restY = moundY + 0.14 + ((i * 0.29) % 1) * 0.06;
    const size = 0.022 + ((i * 0.71) % 1) * 0.02;
    const delay = ((i * 0.41) % 1) * 0.65;
    const mesh = new THREE.Mesh(flakeGeo, flakeMat);
    mesh.scale.setScalar(size);
    globe.add(mesh);
    return { mesh, rad, ang, maxSwirlY, restY, delay, seed, size };
  });

  // Subtle Fresnel rim shell for the glass dome: clear across the centre so the clay inside reads crisply.
  const glassMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { color: { value: new THREE.Color(0xeaf6ff) } },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 color;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float fres = pow(1.0 - max(0.0, dot(vNormal, vView)), 2.8);
        gl_FragColor = vec4(color, fres * 0.55);
      }`,
  });
  const glass = new THREE.Mesh(new THREE.SphereGeometry(R, 36, 26), glassMat);
  glass.position.set(0, domeCenterY, 0);
  glass.renderOrder = 10;
  globe.add(glass);

  // One tapered highlight ribbon mesh on the upper-left glass face (single transparent pass, no doubled cap discs).
  const hiPts = Array.from({ length: 14 }, (_, i) => {
    const a = 0.5 + (i / 13) * 0.66;
    const az = -0.58;
    const hr = R - 0.01;
    return new THREE.Vector3(Math.sin(az) * Math.sin(a) * hr, domeCenterY + Math.cos(a) * hr, Math.cos(az) * Math.sin(a) * hr);
  });
  const hiCurve = new THREE.CatmullRomCurve3(hiPts);
  const hiSegs = 24, hiRadSegs = 8, hiR = 0.048;
  const hiGeo = new THREE.TubeGeometry(hiCurve, hiSegs, 1, hiRadSegs, false);
  const posAttr = hiGeo.attributes.position, center = new THREE.Vector3();
  for (let i = 0; i <= hiSegs; i++) {
    const u = i / hiSegs;
    const r = hiR * Math.sin(u * Math.PI) ** 0.55;
    hiCurve.getPointAt(u, center);
    for (let j = 0; j <= hiRadSegs; j++) {
      const idx = i * (hiRadSegs + 1) + j;
      const dx = posAttr.getX(idx) - center.x, dy = posAttr.getY(idx) - center.y, dz = posAttr.getZ(idx) - center.z;
      posAttr.setXYZ(idx, center.x + dx * r, center.y + dy * r, center.z + dz * r);
    }
  }
  hiGeo.computeVertexNormals();
  const hiMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.62, depthWrite: false });
  const highlight = new THREE.Mesh(hiGeo, hiMat);
  highlight.renderOrder = 11;
  globe.add(highlight);

  // Helper to clamp any snowflake strictly inside the dome sphere (with safety margin).
  const safeR = R - 0.14;
  const clampInDome = (x, y, z) => {
    const dy = y - domeCenterY;
    const d = Math.hypot(x, dy, z);
    if (d <= safeR) return [x, y, z];
    const s = safeR / d;
    return [x * s, domeCenterY + dy * s, z * s];
  };

  const clamp = (v) => Math.max(0, Math.min(1, v));
  // Frame-aligned timing constants (6 s loop at 12 fps): calm -> shake -> swirl/fall -> calm settle.
  const SHAKE_START = 0.5, SHAKE_END = 1.5;

  return {
    resize: (a) => { fit(a); fgGroup.visible = a < 1; },
    update(time) {
      const t = ((time % 6) + 6) % 6;

      // Globe shake (0.5..1.5 s) lifted high enough that the tilted base edge stays strictly above the mat (y = 0.05).
      if (t >= SHAKE_START && t < SHAKE_END) {
        const u = (t - SHAKE_START) / (SHAKE_END - SHAKE_START);
        const env = Math.sin(u * Math.PI);
        const rot = 0.22 * env * Math.sin(u * Math.PI * 5);
        globe.rotation.z = rot;
        globe.position.set(0.14 * env * Math.sin(u * Math.PI * 5), 0.04 + 0.26 * env + Math.abs(Math.sin(rot)) * 1.0, 0);
      } else if (t >= SHAKE_END && t < 2.0) {
        const dt = t - SHAKE_END;
        const decay = Math.exp(-dt * 8) * (1 - clamp((t - 1.82) / 0.18));
        const rot = 0.06 * Math.sin(dt * Math.PI * 6) * decay;
        globe.rotation.z = rot;
        globe.position.set(0.03 * Math.sin(dt * Math.PI * 6) * decay, 0.04 + Math.abs(Math.sin(rot)) * 1.0, 0);
      } else {
        globe.rotation.z = 0;
        globe.position.set(0, 0.04, 0);
      }

      // Penguin reacts excitedly during the shake, watches the snow drift, and blinks near t = 3.2.
      const excited = t >= SHAKE_START && t < 2.2 ? Math.sin(clamp((t - SHAKE_START) / 1.7) * Math.PI) : 0;
      const flap = excited * 0.48 * Math.sin(t * Math.PI * 6);
      flippers[0].rotation.z = -0.14 - Math.abs(flap) * 0.6 - flap * 0.4;
      flippers[1].rotation.z = 0.14 + Math.abs(flap) * 0.6 - flap * 0.4;
      const h = t >= 0.75 && t < 1.5 ? kit.hop(t - 0.75, 0.75, 0.14) : { y: 0, s: 1 };
      penguin.position.y = penguinBaseY + h.y;
      kit.squash(penguin, h.s);
      const blink = t >= 3.2 && t < 3.36;
      for (const e of pEyes) e.scale.y = blink ? 0.12 : 1;

      // Snowflakes burst up during the shake, swirl slowly down, and settle cleanly back on the mound by t = 5.4.
      for (const f of flakes) {
        let fx, fy, fz;
        const rx = Math.cos(f.ang) * f.rad, rz = Math.sin(f.ang) * f.rad;
        if (t < SHAKE_START) {
          fx = rx; fy = f.restY; fz = rz;
        } else if (t < SHAKE_END) {
          const u = (t - SHAKE_START) / (SHAKE_END - SHAKE_START);
          const lift = kit.ease.out(u);
          const swirlA = f.ang + u * 2.8;
          // Envelope is 0 at u=0 and u=1 so flakes never jump across the shake start/end boundaries.
          const sr = f.rad * (1 - 0.35 * Math.sin(u * Math.PI) * (0.5 + 0.5 * Math.sin(f.seed)));
          fx = Math.cos(swirlA) * sr;
          fz = Math.sin(swirlA) * sr;
          fy = f.restY + (f.maxSwirlY - f.restY) * lift;
        } else {
          const fallStart = SHAKE_END + f.delay * 0.4;
          const fallDur = 3.1 + f.delay * 0.4;
          const u = clamp((t - fallStart) / fallDur);
          const fall = kit.ease.inOut(u);
          const wobble = (1 - fall) * 0.16 * clamp((t - SHAKE_END) / 0.5);
          const swirlA = f.ang + 2.8 * (1 - fall);
          fx = Math.cos(swirlA) * f.rad + Math.sin(t * 2.2 + f.seed) * wobble;
          fz = Math.sin(swirlA) * f.rad + Math.cos(t * 1.9 + f.seed) * wobble;
          fy = f.maxSwirlY - (f.maxSwirlY - f.restY) * fall;
        }
        const [cx, cy, cz] = clampInDome(fx, fy, fz);
        f.mesh.position.set(cx, cy, cz);
      }
    },
  };
}
