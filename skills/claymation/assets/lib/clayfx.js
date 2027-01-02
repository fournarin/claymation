// clayfx.js: the small things that make an action land: a splash, a puff of dust, a glint, hearts, stars round a head.
// Each is a group with play(s): s is the seconds since it began. It shows nothing before 0 and when it is over.
//
//   const wet = kit.splash({ size: 0.8 }); wet.position.set(1, 0.05, 0); scene.add(wet);      // once, in build()
//   wet.play(t - 3.2);                                                                         // in update(t)
import * as THREE from 'three';
import { clay, piece, sd, op } from './claykit.js';
import { sure } from './claypose.js';

const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), odd1 = (k) => { const x = Math.sin(k * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
const pop = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2);         // grows, a little too far, settles
const group = (name, length, fn) => { const g = new THREE.Group(); g.name = name; g.visible = false; g.userData.fx = true; g.play = (s, n = length) => { g.visible = s >= 0 && s < n; if (g.visible) fn(s, s / n, n); return g; }; return g; };
const lump = (f, b, color, o = {}) => { const m = piece(f, b, color, { floor: null, dents: 0, lumps: 0.3, detail: 70, ...o, material: { prints: 0.15, ...o.material } }); m.userData.fx = true; return m; };
const copy = (m) => { const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = m.castShadow; c.receiveShadow = true; c.userData.fx = true; return c; };

// Water thrown up: a crown of tongues, drops on their own arcs, and two rings that widen and thin out.
export function splash({ color = 0xd9eef5, size = 1, length = 1.1, seed = 1, ...odd } = {}) {
  sure('splash', odd);
  const g = group('splash', length, (s, k, n) => {
    const up = Math.sin(Math.PI * clamp(s / 0.5)) ** 0.7; tongues.forEach((m, i) => { const q = up * (0.65 + 0.6 * odd1(seed + i)); m.visible = s < 0.5; m.scale.set(0.75 + 0.5 * k, Math.max(0.05, q), 0.75 + 0.5 * k).multiplyScalar(size); const r = (0.16 + 0.3 * clamp(s / 0.5)) * size; m.position.set(Math.cos(m.userData.a) * r, 0, Math.sin(m.userData.a) * r); });
    drops.forEach((m, i) => { const v = 2.1 + 1.5 * odd1(seed + i * 3), out = 0.35 + 0.75 * odd1(seed + i * 5), a = (i / drops.length) * TAU + odd1(i), y = v * s - 4.6 * s * s; m.visible = y > -0.02 && s > 0.04; m.position.set(Math.cos(a) * out * s * 1.5, y * 0.75, Math.sin(a) * out * s * 1.5).multiplyScalar(size); m.rotation.set(0, -a, -Math.atan2(out * 1.5, v - 9.2 * s)); });
    rings.forEach((m, i) => { const q = clamp((s - 0.12 * i) / (n - 0.12)); m.visible = q > 0 && q < 1; m.scale.set((0.35 + 1.5 * q) * size, Math.max(0.02, (1 - q) * 0.8) * size, (0.3 + 1.3 * q) * size); });
  });
  const mat = { shine: 0.8, wax: 1.4 }, tongue = lump(sd.capsule([0, -0.05, 0], [0.05, 0.3, 0], 0.075, 0.022), [-0.1, -0.14, -0.1, 0.14, 0.36, 0.1], color, { seed, material: mat }), drop = lump(op.blend(0.02, sd.sphere(0, 0, 0, 0.034), sd.capsule([0, 0, 0], [0, 0.065, 0], 0.026, 0.006)), [-0.05, -0.05, -0.05, 0.05, 0.09, 0.05], color, { seed: seed + 1, detail: 110, material: mat });
  const tongues = Array.from({ length: 11 }, (_, i) => { const m = copy(tongue); m.userData.a = (i / 11) * TAU + 0.3 * odd1(seed + i); m.rotation.y = -m.userData.a; g.add(m); return m; }), drops = Array.from({ length: 14 }, (_, i) => { const m = copy(drop); m.scale.setScalar(size * (0.6 + 0.7 * odd1(i + seed))); g.add(m); return m; });
  const ring = new THREE.TorusGeometry(0.5, 0.028, 8, 48).rotateX(Math.PI / 2), rmat = clay(color, { ...mat, detail: 0.5, prints: 0 }), rings = [0, 1].map(() => { const m = new THREE.Mesh(ring, rmat); m.receiveShadow = true; m.userData.fx = true; g.add(m); return m; });
  return g;
}

// A glint: a four-pointed star that bursts and turns, with small ones after it. It faces +z: turn it to the camera.
export function sparkle({ color = 0xfff3c4, size = 0.5, length = 0.9, count = 4, seed = 1, ...odd } = {}) {
  sure('sparkle', odd);
  const star = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = i % 2 ? 0.1 : 0.5; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const geo = new THREE.ExtrudeGeometry(star, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3 }), mat = clay(color, { detail: 0.4, prints: 0, shine: 0.9 }); mat.emissive = new THREE.Color(color); mat.emissiveIntensity = 0.75;
  const glowT = new THREE.DataTexture(new Uint8Array(64 * 64 * 4).map((_, i) => { const p = i >> 2, d = Math.hypot((p % 64) - 31.5, Math.floor(p / 64) - 31.5) / 32; return i % 4 === 3 ? 255 * Math.max(0, 1 - d) ** 2 : 255; }), 64, 64); glowT.magFilter = THREE.LinearFilter; glowT.needsUpdate = true;
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ color, map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.position.z = -0.02; glow.userData.fx = true;
  const g = group('sparkle', length, (s, k) => { const beat = k < 0.25 ? pop(k / 0.25) : 1 - ((k - 0.25) / 0.75) ** 2; stars[0].scale.setScalar(Math.max(0.01, size * beat * (1 + 0.1 * (Math.floor(s * 12) % 2)))); stars[0].rotation.z = 0.5 * k; glow.scale.setScalar(size * (0.6 + 0.8 * beat)); glow.material.opacity = 0.75 * beat; stars.slice(1).forEach((m, i) => { const q = clamp((k - 0.15 - 0.13 * i) / 0.35), a = odd1(seed + i) * TAU; m.visible = q > 0 && q < 1; m.scale.setScalar(Math.max(0.01, size * 0.34 * Math.sin(Math.PI * q))); m.position.set(Math.cos(a) * size * 0.75, Math.sin(a) * size * 0.6, 0.02); }); });
  const stars = Array.from({ length: 1 + count }, () => { const m = new THREE.Mesh(geo, mat); m.userData.fx = true; g.add(m); return m; }); g.add(glow); return g;
}

// Dust kicked up by a landing, a skid or a quick start.
export function puff({ color = 0xe9dcc6, size = 0.5, length = 0.7, count = 7, seed = 1, ...odd } = {}) {
  sure('puff', odd);
  const ball = lump(op.blend(0.05, sd.sphere(0, 0, 0, 0.16), sd.sphere(0.11, 0.05, 0, 0.11), sd.sphere(-0.1, 0.04, 0.04, 0.12)), [-0.3, -0.24, -0.24, 0.3, 0.24, 0.24], color, { seed, lumps: 1, detail: 40 });
  const g = group('puff', length, (s, k) => balls.forEach((m, i) => { const a = (i / count) * TAU + odd1(seed + i), r = size * (0.15 + 0.75 * (1 - (1 - k) ** 3)) * (0.7 + 0.5 * odd1(i + seed * 2)); m.position.set(Math.cos(a) * r, size * (0.1 + 0.5 * k * odd1(i * 3 + seed)), Math.sin(a) * r * 0.6); m.scale.setScalar(Math.max(0.01, size * (k < 0.3 ? 0.4 + 2 * k : 1 - ((k - 0.3) / 0.7) ** 1.5) * (0.8 + 0.5 * odd1(i + 7)))); m.rotation.y = a + k; }));
  const balls = Array.from({ length: count }, () => { const m = copy(ball); g.add(m); return m; }); return g;
}

const SIGNS = {
  heart: [0xd94f5c, () => op.blend(0.03, sd.capsule([0, -0.085, 0], [0.062, 0.045, 0], 0.022, 0.056), sd.capsule([0, -0.085, 0], [-0.062, 0.045, 0], 0.022, 0.056))],
  star: [0xf2c33c, () => op.blend(0.015, ...Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * TAU + Math.PI / 2; return sd.capsule([0, 0, 0], [Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0], 0.046, 0.014); }))],
  question: [0xf0e6d2, () => op.union(sd.coil([[-0.055, 0.07, 0], [-0.03, 0.12, 0], [0.03, 0.12, 0], [0.055, 0.07, 0], [0.01, 0.02, 0], [0, -0.03, 0]], 0.021, 0.019), sd.sphere(0, -0.09, 0, 0.024))],
  exclaim: [0xe25a3c, () => op.union(sd.capsule([0, 0.13, 0], [0, -0.015, 0], 0.034, 0.017), sd.sphere(0, -0.085, 0, 0.026))],
  note: [0x3d3550, () => op.union(sd.ellipsoid(-0.03, -0.08, 0, 0.042, 0.032, 0.028), sd.capsule([0.006, -0.07, 0], [0.006, 0.11, 0], 0.011), sd.coil([[0.006, 0.11, 0], [0.05, 0.08, 0], [0.055, 0.03, 0]], 0.015, 0.008))],
  z: [0xf0e6d2, () => op.union(sd.capsule([-0.055, 0.065, 0], [0.055, 0.065, 0], 0.018), sd.capsule([0.055, 0.065, 0], [-0.055, -0.065, 0], 0.018), sd.capsule([-0.055, -0.065, 0], [0.055, -0.065, 0], 0.018))],
  drop: [0xa9d8ec, () => op.blend(0.02, sd.sphere(0, -0.03, 0, 0.045), sd.capsule([0, -0.02, 0], [0, 0.075, 0], 0.034, 0.005))],
};
// Signs over a head: 'heart', 'star' (dizzy, they go round), 'question', 'exclaim', 'note', 'z' (asleep), 'drop' (sweat, tears).
export function sign(kind = 'heart', { color = null, size = 1, count = kind === 'star' ? 5 : kind === 'question' || kind === 'exclaim' ? 1 : 3, length = kind === 'star' ? 2 : 1.4, seed = 1, ...odd } = {}) {
  sure('sign', odd); if (!SIGNS[kind]) throw new Error(`sign: there is no "${kind}". There is ${Object.keys(SIGNS).join(', ')}`);
  const [def, f] = SIGNS[kind], one = lump(f(), [-0.17, -0.17, -0.08, 0.17, 0.2, 0.08], color ?? def, { seed, detail: 130, material: { shine: 0.5 } });
  const g = group(kind, length, (s, k, n) => marks.forEach((m, i) => {
    if (kind === 'star') { const a = s * 4.5 + (i / count) * TAU, end = pop(s / 0.2) * clamp((n - s) / 0.2); m.position.set(Math.cos(a) * 0.3 * size, 0.03 * Math.sin(a * 2), Math.sin(a) * 0.3 * size); m.scale.setScalar(Math.max(0.01, size * 0.7 * end)); m.rotation.y = 0.4 * Math.sin(a); return; }
    if (count === 1) { m.scale.setScalar(Math.max(0.01, size * 1.5 * pop(s / 0.25) * clamp((n - s) / 0.12))); m.rotation.z = 0.12 * Math.sin(Math.floor(s * 12) * 2.2); return; }
    const q = clamp((k - (i / count) * 0.5) / 0.5), side = (i % 2 ? 1 : -1) * (0.5 + odd1(seed + i)); m.visible = q > 0 && q < 1; m.scale.setScalar(Math.max(0.01, size * (0.6 + 0.5 * odd1(i + seed)) * pop(q * 4) * clamp((1 - q) * 5))); const y = kind === 'drop' ? 0.25 * q - 0.75 * q * q : 0.5 * q; m.position.set(size * (0.09 * side * (kind === 'drop' ? 3 * q : 1) + 0.05 * Math.sin(q * 6 + i)), y * size, 0.02 * i); m.rotation.z = -0.25 * side;
  }));
  const marks = Array.from({ length: count }, () => { const m = copy(one); g.add(m); return m; }); return g;
}
