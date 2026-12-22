// "A red-and-white clay lighthouse on a rock at night, its beam sweeping round while waves roll in and burst on the rock. A 4 second loop for a 9:16 reel."
export const meta = {
  size: [1080, 1920], fps: 12, seconds: 4, loop: true, light: 'night',
  set: { backdrop: 0x34446a, size: 7, back: 4, shadowSize: 3 },
  lens: { focus: 0.55, band: 0.2, blur: 3 },
};

export function build({ THREE, kit, scene, camera, aspect }) {
  const { sd, op, piece } = kit;
  const fit = (a) => kit.frame(camera, a, {
    target: [0, 1.0, 0], dir: [0, 0.35, 1], width: 5, height: 3,
    tallTarget: [0, 1.35, 0.2], tallDir: [0.05, 0.28, 1], tallWidth: 2.6, tallHeight: 4.2, fov: 30, tallFov: 32,
  });
  fit(aspect);

  // --- The sea: one slab pushed into swells rolling towards the camera, foam ringing the rock.
  const ocean = kit.sea({ width: 14, depth: 9, loop: meta.seconds, seed: 4, foam: 0.75,
    swells: [{ dir: [0.1, 1], length: 1.6, height: 0.2, sharp: 0.8, lean: 0.6, turns: 2 },
             { dir: [-0.5, 1], length: 1.0, height: 0.08, turns: 3 },
             { dir: [0.6, 1], length: 0.7, height: 0.04, turns: 4 }],
    shores: [{ x: 0, z: -1.0, r: 0.9 }, { x: -0.95, z: 1.0, r: 0.42 }, { x: 0.9, z: 1.25, r: 0.33 }],
    colors: { deep: 0x15263f, mid: 0x2b4a6e, crest: 0x6f93b0, foam: 0xdfe6ea } });
  ocean.mesh.position.z = 0.5;
  scene.add(ocean.mesh);

  // --- The rock: a few lumps melted together, chalky and dark.
  const rockF = op.blend(0.12,
    sd.ellipsoid(0, 0.15, 0, 0.9, 0.48, 0.75), sd.ellipsoid(-0.55, 0.22, 0.2, 0.42, 0.4, 0.42),
    sd.ellipsoid(0.55, 0.12, 0.05, 0.45, 0.38, 0.5), sd.ellipsoid(0.1, 0.42, -0.1, 0.5, 0.25, 0.45),
    sd.ellipsoid(-0.2, 0.05, 0.6, 0.35, 0.28, 0.3), sd.ellipsoid(0.75, 0.0, 0.5, 0.3, 0.25, 0.28));
  const rock = piece(op.intersect(rockF, sd.box(0, 0.4, 0, 2, 0.75, 2, 0.01)), [-1.15, -0.4, -1.0, 1.15, 0.85, 1.05], 0xa89688,
    { seed: 3, lumps: 1.6, dents: 6, detail: 66, floor: null, material: { wax: 0.2, shine: 0.1, detail: 1.6 } });
  rock.position.z = -0.5; scene.add(rock);
  const lh = new THREE.Group(); lh.position.set(0, 0.55, -0.55); scene.add(lh);

  // --- The tower: a tapered cone painted in red and white bands.
  const H = 1.7;
  const towerF = op.carve(0.03, sd.cone(0, 0, 0, 0.32, 0.22, H, 0.04), sd.box(0, 0.18, 0.3, 0.08, 0.16, 0.08, 0.06));
  const band = (y) => { const u = (y / H) * 4; return 0.5 + 0.5 * Math.cos(u * Math.PI * 2); };
  const red = new THREE.Color(0xc2433b), white = new THREE.Color(0xeee5d6);
  const tower = piece(towerF, [-0.4, -0.1, -0.4, 0.4, H + 0.06, 0.4], 0xffffff, { seed: 5, lumps: 0.8, dents: 2, detail: 70, floor: null, material: { shine: 0.12 },
    paint: (x, y) => { const s = THREE.MathUtils.smoothstep(band(y), 0.42, 0.58); return white.clone().lerp(red, s); } });
  lh.add(tower);
  const door = piece(sd.box(0, 0.17, 0.27, 0.06, 0.14, 0.05, 0.04), [-0.1, 0, 0.18, 0.1, 0.35, 0.36], 0x3a2a24, { seed: 6, lumps: 0.3, dents: 0, detail: 140, floor: null });
  lh.add(door);
  // Gallery: a pressed disc with a rolled railing coil.
  const deck = piece(sd.cylinder(0, H + 0.02, 0, 0.36, 0.035, 0.02), [-0.42, H - 0.05, -0.42, 0.42, H + 0.09, 0.42], 0x2f3138, { seed: 7, lumps: 0.5, dents: 1, detail: 90, floor: null });
  const ring = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; ring.push([Math.cos(a) * 0.34, H + 0.17 + 0.006 * Math.sin(a * 5), Math.sin(a) * 0.34]); }
  const posts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; posts.push(sd.capsule([Math.cos(a) * 0.34, H + 0.04, Math.sin(a) * 0.34], [Math.cos(a) * 0.34, H + 0.17, Math.sin(a) * 0.34], 0.016)); }
  const rail = piece(op.blend(0.01, sd.coil(ring, 0.022), ...posts), [-0.4, H, -0.4, 0.4, H + 0.22, 0.4], 0x2f3138, { seed: 8, lumps: 0.3, dents: 0, detail: 150, floor: null });
  lh.add(deck, rail);
  // Lantern room: glowing glass between dark mullions, a red cap and a bead on top.
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.26, 24), new THREE.MeshBasicMaterial({ color: 0xffd98a, toneMapped: false }));
  glass.position.y = H + 0.2; lh.add(glass);
  const mull = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.26; mull.push(sd.capsule([Math.cos(a) * 0.175, H + 0.05, Math.sin(a) * 0.175], [Math.cos(a) * 0.175, H + 0.34, Math.sin(a) * 0.175], 0.018)); }
  const frameF = op.union(...mull, sd.cylinder(0, H + 0.35, 0, 0.2, 0.025, 0.015));
  lh.add(piece(frameF, [-0.24, H + 0.02, -0.24, 0.24, H + 0.4, 0.24], 0x2f3138, { seed: 9, lumps: 0.2, dents: 0, detail: 160, floor: null }));
  const cap = piece(sd.cone(0, H + 0.36, 0, 0.24, 0.03, 0.24, 0.03), [-0.28, H + 0.32, -0.28, 0.28, H + 0.64, 0.28], 0xb63c35, { seed: 10, lumps: 0.6, dents: 1, detail: 120, floor: null });
  lh.add(cap);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), kit.bead(0x2f3138)); knob.position.y = H + 0.62; lh.add(knob);
  const lamp = new THREE.PointLight(0xffc070, 0.15, 1.4, 2); lamp.position.set(0, H + 0.3, 0.45); lh.add(lamp);
  // The beam: two soft glowing cones turning round the lamp.
  const beamGeo = new THREE.ConeGeometry(0.5, 3.2, 32, 8, true); beamGeo.translate(0, -1.6, 0);
  const fade = [], bp = beamGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) { const f = (1 + bp.getY(i) / 3.2) ** 2; fade.push(f, f, f); }
  beamGeo.setAttribute('color', new THREE.Float32BufferAttribute(fade, 3));
  const beamMat = kit.glow(0xffe6a8, { strength: 0.6, edge: 2.5, vertexColors: true });
  const spin = new THREE.Group(); spin.position.y = H + 0.2; lh.add(spin);
  for (const s of [1, -1]) { const b = new THREE.Mesh(beamGeo, beamMat); b.rotation.z = s * Math.PI / 2; spin.add(b); }
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16), kit.glow(0xffd590, { strength: 0.45, edge: 2.5 })); halo.position.y = H + 0.2; lh.add(halo);

  // --- Behind: a pale far headland, a moon and stars on the backdrop.
  const farMat = kit.clay(0x6a7894, { wax: 0.3, detail: 0.6, scale: 1.5, vertexColors: false });
  for (const [x, z, r, h] of [[-2.4, -3.8, 1.5, 0.55], [-1.0, -4.0, 1.1, 0.35], [2.5, -3.9, 1.3, 0.45]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), farMat);
    m.scale.set(r, h, r * 0.5); m.position.set(x, 0, z); m.receiveShadow = true; scene.add(m);
  }
  const moon = piece(sd.cylinder(0, 0, 0, 0.22, 0.03, 0.03), [-0.4, -0.1, -0.4, 0.4, 0.1, 0.4], 0xf1e7c8, { seed: 12, lumps: 0.6, dents: 3, detail: 60, floor: null, material: { wax: 0.2 } });
  moon.rotation.x = Math.PI / 2; moon.position.set(0.7, 2.75, -5.4); moon.material.emissive = new THREE.Color(0x8a7f60); scene.add(moon);
  const moonGlow = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 16), kit.glow(0xc8d4ff, { strength: 0.3, edge: 3 })); moonGlow.position.copy(moon.position); scene.add(moonGlow);
  const starMat = new THREE.MeshBasicMaterial({ color: 0xf4ecd0, toneMapped: false });
  const stars = [];
  for (let i = 0; i < 45; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.015 + 0.02 * kit.noise3(i, 0, 0, 3), 8, 6), starMat);
    s.position.set(-3 + 6 * kit.noise3(i * 3.1, 1, 0, 9), 1.9 + 3.6 * kit.noise3(i * 2.7, 2, 0, 11), -5.6); scene.add(s); stars.push(s);
  }

  // --- In front: two small dark rocks in the surf, blurred by the lens.
  for (const [x, z, s, seed] of [[-0.95, 1.5, 0.5, 21], [0.9, 1.75, 0.4, 22]]) {
    const f = op.blend(0.08, sd.ellipsoid(0, 0.05, 0, 1, 0.6, 0.8), sd.ellipsoid(0.4, 0.2, 0.1, 0.5, 0.5, 0.5));
    const r = piece(f, [-1.1, -0.6, -0.9, 1.1, 0.75, 0.9], 0x4a4650, { seed, lumps: 1.3, dents: 3, detail: 22, floor: null, material: { wax: 0.2 } });
    r.scale.setScalar(s); r.position.set(x, 0.02, z + 0.5 - 0.5); scene.add(r);
  }

  // --- Spray: white puffs thrown up when a crest hits the front of the rock.
  const puffs = [], drop = [];
  for (let v = 0; v < 3; v++) drop.push(kit.sculpt(kit.handmade(sd.ellipsoid(0, 0, 0, 0.075, 0.09, 0.075), { seed: 40 + v, amount: 0.012 }), [-0.12, -0.12, -0.12, 0.12, 0.12, 0.12], { detail: 120, ao: 0 }));
  const sprayMat = kit.clay(0xeef2f4, { shine: 0.5, wax: 0.6 }); sprayMat.emissive = new THREE.Color(0x3a4450);
  for (let i = 0; i < 30; i++) {
    const p = new THREE.Mesh(drop[i % 3], sprayMat); p.castShadow = false; scene.add(p);
    puffs.push({ m: p, a: -0.9 + 1.8 * kit.noise3(i * 1.9, 4, 0, 2), up: 0.5 + 0.55 * kit.noise3(i * 2.3, 5, 0, 3), out: 0.15 + 0.3 * kit.noise3(i * 3.7, 6, 0, 4), s: 0.4 + 0.5 * kit.noise3(i, 7, 0, 5), d: 0.05 * (i % 4) });
  }
  // Find when the main crest reaches the rock's front (z = 0.35 in world) inside each half loop.
  const hitZ = 0.35 - 0.5;
  let best = 0, bestH = -1; for (let k = 0; k < 48; k++) { const t = k / 24; const h = ocean.heightAt(0, hitZ, t); if (h > bestH) { bestH = h; best = t; } }

  return {
    resize: fit,
    update(t) {
      ocean.pose(t);
      spin.rotation.y = -t / meta.seconds * Math.PI * 2;
      // two bursts per loop (the main swell turns twice), each lasting 0.75 s
      for (const P of puffs) {
        const u = ((((t - best) % 2) + 2) % 2) / 0.9 - P.d;
        if (u < 0 || u > 1) { P.m.visible = false; continue; }
        P.m.visible = true;
        const r = 0.68 + P.out * u;
        P.m.position.set(Math.sin(P.a) * r, 0.2 + P.up * 4 * u * (1 - u), -0.5 + Math.cos(P.a) * r * 0.85);
        P.m.scale.setScalar(P.s * (u < 0.15 ? 0.5 + u / 0.3 : u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3 * 0.8));
      }
      for (let i = 0; i < stars.length; i++) stars[i].scale.setScalar(0.7 + 0.3 * (Math.floor(t * 3 + i * 1.7) % 2));
    },
  };
}
