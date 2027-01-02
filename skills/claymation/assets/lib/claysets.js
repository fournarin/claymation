// claysets.js: places for clay figures to be in. Props and rooms the size of a kit.person() (about 1.2 tall), so a
// scene has something behind, beside and in front of its subject from the first render.
//
//   const home = kit.house({ wall: 0xe6c58a }); home.position.set(1.4, 0, -2); scene.add(home);
//   scene.add(kit.scatter([kit.tuft(), kit.flower()], { count: 24, area: [-3, -2, 3, 1.6], avoid: [[0, 0, 0.6]] }));
//
// Every prop is a Group standing on y = 0 about its own middle, its front towards +z. Clone it, scale it, turn it.

import * as THREE from 'three';
import { sd, op, piece, clay, bead, noise3 } from './claykit.js';
import { sure } from './claypose.js';

const TAU = Math.PI * 2, A = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const random = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const shade = (c, k) => new THREE.Color(c).multiplyScalar(k);
const made = (name, ...parts) => { const g = new THREE.Group(); g.name = name; for (const p of parts) if (p) g.add(p); return g; };

// ---- out of doors ---------------------------------------------------------------------------------------------------

// Ground with gentle rises and patches of a second colour. heightAt(x, z) says where to stand things; it is level
// within `level` of the middle, so a walk there needs no climbing, and in front, under the camera. It lies just over the studio floor and hides it.
export function ground({ color = 0x9fb56c, patch = 0x86a05a, width = 14, depth = 16, rise = 0.25, level = 1.8, y = 0.02, seed = 1, z = 1.5, ...odd } = {}) {
  sure('ground', odd);
  const nx = Math.round(width * 9), nz = Math.round(depth * 9), g = new THREE.PlaneGeometry(width, depth, nx, nz).rotateX(-Math.PI / 2), p = g.attributes.position, c = new THREE.Color(), a = new THREE.Color(color), b = new THREE.Color(patch), col = new Float32Array(p.count * 3);
  const heightAt = (x, q) => { const far = Math.max(0, Math.hypot(x, q * 1.15) - level), k = Math.min(1, far / 2); return y + k * k * (3 - 2 * k) * THREE.MathUtils.smoothstep(-q, -1.5, 0.5) * rise * Math.max(0, 0.4 + noise3(x * 0.55 + 9, 0, q * 0.55, seed)); };
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), q = p.getZ(i) + z; p.setZ(i, q); p.setY(i, heightAt(x, q) + 0.008 * (noise3(x * 5, 0, q * 5, seed + 3) - 0.5)); c.copy(a).lerp(b, THREE.MathUtils.smoothstep(noise3(x * 1.3, 3, q * 1.3, seed + 7), 0.36, 0.72) * 0.7); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, clay(0xffffff, { vertexColors: true, scale: 2.6, wax: 0.3, offset: seed })); m.receiveShadow = true;
  const out = made('ground', m); out.userData.heightAt = heightAt; return out;
}

// A far hill: cheap, for the back of the set. Farther ones paler.
export function hill({ color = 0xa9bd86, width = 5, height = 1.6, depth = 2, ...odd } = {}) {
  sure('hill', odd);
  const g = new THREE.SphereGeometry(1, 48, 24, 0, TAU, 0, Math.PI / 2).scale(width / 2, height, depth / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + 0.09 * (noise3(p.getX(i) * 0.9, p.getY(i), p.getZ(i), 5) - 0.5); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, clay(color, { scale: 2, wax: 0.3 })); m.receiveShadow = true; return made('hill', m);
}

// kind: 'round' (a cloud of leaves), 'pine' (tiers), 'palm' (arching fronds) or 'bare' (branches only).
export function tree({ kind = 'round', color = null, trunk = 0x7a5138, height = 2, seed = 1, detail = 34, ...odd } = {}) {
  sure('tree', odd);
  const r = random(seed), h = height, lean = (r() - 0.5) * 0.12 * h;
  if (kind === 'palm') {
    const x = Math.sign(lean || 1) * h * 0.13 + lean, y = h * 0.84;
    const stem = sd.coil([[0, 0, 0], [x * 0.15, h * 0.3, 0], [x * 0.55, h * 0.6, 0], [x, y, 0]], h * 0.052, h * 0.028);
    const wood = piece(stem, [-h * 0.26, 0, -h * 0.08, h * 0.26, h * 0.9, h * 0.08], trunk, { seed, detail: Math.max(detail, 90 / h) });
    // Bend one flat leaf along an arch, then fan copies out from the tip of the trunk.
    const blade = sd.ellipsoid(h * 0.19, 0, 0, h * 0.21, h * 0.026, h * 0.085);
    const frond = piece((u, v, w) => blade(u, v - u * (0.9 - 3.4 * u / h), w),
      [-h * 0.05, -h * 0.23, -h * 0.12, h * 0.43, h * 0.12, h * 0.12], color ?? 0x629547, { seed, detail: Math.max(detail, 170 / h), lumps: 0.4, dents: 0, floor: null });
    return made('tree', wood, ...A(9, (i) => {
      const leaf = frond.clone();
      leaf.position.set(x, y, 0);
      leaf.rotation.y = i * 2.4 + 0.35;
      leaf.rotation.z = i * 0.075 - 0.16 + r() * 0.06;
      return leaf;
    }));
  }
  if (kind === 'pine') {
    const leaf = piece(op.blend(0.03, ...A(3, (i) => sd.cone(lean * (0.3 + i * 0.3), h * (0.17 + i * 0.24), 0, h * (0.27 - i * 0.065), h * 0.02, h * (0.36 - i * 0.02), 0.04))), [-h * 0.36, h * 0.1, -h * 0.36, h * 0.36, h * 1.05, h * 0.36], color ?? 0x5d8262, { seed, detail, lumps: 1.5, dents: 4, floor: null });
    return made('tree', piece(sd.capsule([0, 0, 0], [lean * 0.3, h * 0.3, 0], h * 0.055, h * 0.045), [-h * 0.1, 0, -h * 0.1, h * 0.1, h * 0.38, h * 0.1], trunk, { seed: seed + 1, detail }), leaf);
  }
  const limbs = A(kind === 'bare' ? 7 : 3, (i) => { const a = i * 2.4 + r(), y = h * (0.42 + 0.06 * i), l = h * (kind === 'bare' ? 0.3 - i * 0.02 : 0.2); return sd.coil([[lean * 0.6, y, 0], [lean + Math.cos(a) * l * 0.6, y + l * 0.4, Math.sin(a) * l * 0.6], [lean + Math.cos(a) * l, y + l * 0.95, Math.sin(a) * l]], h * 0.03, h * 0.02); });
  const wood = piece(op.blend(0.05, sd.coil([[0, 0, 0], [lean * 0.3, h * 0.25, 0], [lean, h * (kind === 'bare' ? 0.95 : 0.6), 0]], h * 0.062, h * (kind === 'bare' ? 0.018 : 0.036)), ...A(4, (i) => sd.capsule([0, h * 0.06, 0], [Math.cos(i * 1.57 + 0.5) * h * 0.1, 0, Math.sin(i * 1.57 + 0.5) * h * 0.1], h * 0.04, h * 0.022)), ...limbs), [-h * 0.42, 0, -h * 0.42, h * 0.42, h * 1.1, h * 0.42], trunk, { seed, detail: Math.max(detail, 90 / h), lumps: 1.2 });
  if (kind === 'bare') return made('tree', wood);
  const balls = A(9, (i) => { const a = i * 2.4 + r(), q = i === 0 ? 0 : h * (0.13 + 0.07 * r()); return sd.sphere(lean + Math.cos(a) * q, h * (0.68 + (i === 0 ? 0.14 : 0.16 * (r() - 0.35))), Math.sin(a) * q * 0.9, h * (0.14 + 0.05 * r())); });
  return made('tree', wood, piece(op.blend(0.05, ...balls), [-h * 0.48, h * 0.38, -h * 0.45, h * 0.48, h * 1.08, h * 0.45], color ?? 0x7fa35c, { seed: seed + 2, detail, lumps: 1.8, dents: 9, floor: null }));
}

export function bush({ color = 0x6f9457, berries = null, width = 0.7, seed = 1, ...odd } = {}) {
  sure('bush', odd);
  const r = random(seed), w = width, B = A(8, (i) => { const a = i * 2.4, q = i ? w * (0.16 + 0.14 * r()) : 0; return [Math.cos(a) * q * 1.15, w * (0.16 + 0.16 * r() + (i ? 0 : 0.12)), Math.sin(a) * q * 0.8, w * (0.17 + 0.05 * r())]; }), f = op.blend(0.04, ...B.map((b) => sd.sphere(...b)));
  const g = made('bush', piece(f, [-w * 0.72, 0, -w * 0.6, w * 0.72, w * 0.75, w * 0.6], color, { seed, detail: 30 / w, lumps: 1.5, dents: 6 }));
  if (berries != null) { const m = bead(berries, { gloss: 0.6 }), s = new THREE.SphereGeometry(w * 0.032, 12, 10); for (let i = 0; i < 12; i++) { const b = B[i % 8], a = r() * 3.1, y = 0.1 + r() * 0.8, k = Math.sqrt(1 - y * y), q = new THREE.Mesh(s, m); q.position.set(b[0] + Math.cos(a) * k * b[3], b[1] + y * b[3], b[2] + Math.sin(a) * k * b[3]); if (f(q.position.x, q.position.y, q.position.z) > -0.02) { q.castShadow = true; g.add(q); } } }
  return g;
}

export function tuft({ color = 0x7f9a4e, height = 0.24, blades = 7, seed = 1, ...odd } = {}) {
  sure('tuft', odd);
  const r = random(seed), h = height, root = sd.ellipsoid(0, 0, 0, h * 0.34, h * 0.1, h * 0.3);
  return made('tuft', piece(op.blend(0.015, root, ...A(blades, (i) => { const a = i * 2.4, q = h * (0.06 + 0.2 * r()), x = Math.cos(a) * q, z = Math.sin(a) * q; return sd.coil([[x, 0, z], [x * 1.5, h * 0.5, z * 1.4], [x * 2.6, h * (0.72 + 0.28 * r()), z * 2.2]], Math.max(0.017, h * 0.1), Math.max(0.011, h * 0.045)); })), [-h * 0.9, 0, -h * 0.9, h * 0.9, h * 1.15, h * 0.9], color, { seed, detail: Math.max(70, 24 / h), lumps: 0.5, dents: 0 }));
}

// kind: 'daisy' or 'tulip'
export function flower({ kind = 'daisy', color = 0xf6efe2, heart = 0xf0b43c, height = 0.34, stem = 0x6f8f4a, seed = 1, ...odd } = {}) {
  sure('flower', odd);
  const h = height, r = random(seed), lean = (r() - 0.5) * 0.25 * h, green = piece(op.blend(0.012, sd.coil([[0, 0, 0], [lean * 0.2, h * 0.5, 0], [lean, h, 0]], 0.017, 0.014), ...[1, -1].map((s) => sd.coil([[0, h * 0.06, 0], [s * h * 0.17, h * 0.3, 0.02], [s * h * 0.3, h * 0.36, 0.03]], 0.022, 0.01))), [-h * 0.5, 0, -0.08, h * 0.5, h * 1.06, 0.1], stem, { seed, detail: 90, lumps: 0.3, dents: 0 });
  const head = new THREE.Group(); head.position.set(lean, h, 0);
  if (kind === 'tulip') head.add(piece(op.carve(0.01, op.blend(0.015, sd.ellipsoid(0, 0.06, 0, 0.06, 0.07, 0.058), ...A(4, (i) => sd.drop(Math.cos(i * 1.57) * 0.035, 0.07, Math.sin(i * 1.57) * 0.035, 0.033, 0.01, 0.075))), sd.ellipsoid(0, 0.14, 0, 0.034, 0.05, 0.034)), [-0.09, -0.03, -0.09, 0.09, 0.19, 0.09], color, { seed, detail: 110, lumps: 0.5, dents: 0, floor: null }));
  else { head.rotation.x = 0.9; head.add(piece(op.union(...A(7, (i) => op.rotateY(sd.ellipsoid(0.075, 0.012, 0, 0.055, 0.016, 0.033), (i / 7) * TAU))), [-0.15, -0.02, -0.15, 0.15, 0.045, 0.15], color, { seed, detail: 110, lumps: 0.3, dents: 0, floor: null }), piece(sd.ellipsoid(0, 0.02, 0, 0.04, 0.026, 0.04), [-0.06, -0.02, -0.06, 0.06, 0.06, 0.06], heart, { seed, detail: 110, lumps: 0.4, dents: 0, floor: null })); }
  return made('flower', green, head);
}

export function rock({ color = 0xa39a8e, width = 0.5, seed = 1, ...odd } = {}) {
  sure('rock', odd);
  const r = random(seed), w = width; return made('rock', piece(op.blend(w * 0.12, sd.ellipsoid(0, w * 0.2, 0, w * 0.48, w * 0.32, w * 0.38), sd.ellipsoid(w * (r() - 0.5) * 0.5, w * 0.32, w * 0.08, w * 0.26, w * 0.24, w * 0.26)), [-w * 0.62, 0, -w * 0.55, w * 0.62, w * 0.72, w * 0.55], color, { seed, detail: 24 / w, lumps: 1.6, flats: 8, material: { wax: 0.2 } }));
}

export function cloud({ color = 0xfbf8f2, width = 1.6, seed = 1, ...odd } = {}) {
  sure('cloud', odd);
  const r = random(seed), w = width, m = piece(op.blend(0.06 * w, ...A(6, (i) => sd.sphere((i - 2.5) * w * 0.145, w * (0.04 + 0.07 * r()) * (i % 2 ? 1.6 : 1), w * 0.06 * (r() - 0.5), w * (0.11 + 0.06 * (1 - Math.abs(i - 2.5) / 2.5) + 0.02 * r())))), [-w * 0.6, -w * 0.08, -w * 0.3, w * 0.6, w * 0.42, w * 0.3], color, { seed, detail: 26 / w, lumps: 1.3, dents: 5, floor: null });
  m.castShadow = false; return made('cloud', m);
}

export function fence({ color = 0xf1e6d2, length = 2.4, height = 0.5, seed = 1, ...odd } = {}) {
  sure('fence', odd);
  const n = Math.max(2, Math.round(length / 0.22)), r = random(seed), h = height;
  return made('fence', piece(op.union(...A(n, (i) => { const x = -length / 2 + ((i + 0.5) * length) / n, t = h * (0.94 + 0.1 * r()); return op.blend(0.01, sd.box(x, t * 0.44, 0, 0.055, t * 0.45, 0.024, 0.02), sd.cone(x, t * 0.84, 0, 0.055, 0.015, t * 0.17, 0.012)); }), ...[0.3, 0.68].map((y) => sd.box(0, h * y, -0.032, length / 2, 0.034, 0.018, 0.014))), [-length / 2 - 0.03, 0, -0.08, length / 2 + 0.03, h * 1.1, 0.07], color, { seed, detail: 62, lumps: 0.8, dents: 1 }));
}

// A park bench: boards for a seat and a back, on a leg and a post at each end, and one more pair where it is long.
// It says how high it is, as a chair does: two people sit on it with kit.sitting(bench.userData.seat).
export function bench({ color = 0xa9713f, width = 1.1, height = 0.24, seed = 1, ...odd } = {}) {
  sure('bench', odd);
  const w = width / 2, h = height, n = Math.max(2, Math.round(width / 0.9) + 1), board = (y, z, hy, hz) => sd.box(0, y, z, w, hy, hz, 0.013);
  const stand = (x) => op.blend(0.015, sd.capsule([x, 0, 0.16], [x, h - 0.04, 0.14], 0.026, 0.03), sd.capsule([x, 0, -0.17], [x, h + 0.38, -0.235], 0.028, 0.024), sd.box(x, h - 0.045, -0.01, 0.024, 0.02, 0.17, 0.014));
  const g = made('bench', piece(op.union(...[-0.115, 0.005, 0.125].map((z) => board(h - 0.022, z, 0.022, 0.052)), board(h + 0.17, -0.19, 0.05, 0.022), board(h + 0.31, -0.207, 0.05, 0.022), ...A(n, (i) => stand((w - 0.09) * ((2 * i) / (n - 1) - 1)))), [-w - 0.03, 0, -0.3, w + 0.03, h + 0.45, 0.22], color, { seed, detail: 66, lumps: 0.8, dents: 2 })); g.userData.seat = h; return g;
}

// A lamp post. lit: true puts a warm light in it, for dusk and night.
export function lamp({ color = 0x3d4a4c, height = 1.9, lit = false, ...odd } = {}) {
  sure('lamp', odd);
  const h = height, glass = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), lit ? new THREE.MeshBasicMaterial({ color: 0xffe2a4, toneMapped: false }) : clay(0xf6ecd2, { shine: 0.8 })); glass.position.y = h - 0.14; glass.scale.y = 1.15;
  const g = made('lamp', piece(op.blend(0.02, sd.cone(0, 0, 0, 0.14, 0.07, 0.17, 0.02), sd.capsule([0, 0, 0], [0, h - 0.28, 0], 0.045, 0.036), sd.cylinder(0, h - 0.27, 0, 0.09, 0.02, 0.012)), [-0.18, 0, -0.18, 0.18, h - 0.2, 0.18], color, { detail: 50, lumps: 0.6 }), piece(sd.cone(0, h - 0.055, 0, 0.14, 0.03, 0.1, 0.02), [-0.18, h - 0.1, -0.18, 0.18, h + 0.1, 0.18], color, { detail: 60, lumps: 0.5, floor: null }), glass);
  if (lit) { const p = new THREE.PointLight(0xffb868, 1.6, 4, 1.7); p.position.set(0, h - 0.15, 0.22); g.add(p); } return g;
}

// A little house: walls with real window and door holes, a gabled roof, a chimney. door: -1 to 1 along the front.
// lit: true lights the windows from inside. userData.door is the middle of the doorstep, to walk to or from.
export function house({ wall = 0xe6c392, roof = 0xb4553c, trim = 0xf6ecd8, doorColor = 0x4f7d82, width = 2, height = 1.5, depth = 1.3, door = -0.45, open = false, windows = 1, chimney = true, lit = false, seed = 1, ...odd } = {}) {
  sure('house', odd);
  const w = width / 2, h = height, d = depth / 2, dx = door * (w - 0.34), slots = [], left = dx - 0.34 + w, right = w - dx - 0.34;
  for (let i = 0; i < windows; i++) { const onRight = right > left, a = onRight ? dx + 0.34 : -w + 0.14, b = onRight ? w - 0.14 : dx - 0.34; slots.push([a + ((i + 0.5) * (b - a)) / windows, Math.min(0.3, ((b - a) / windows) * 0.38)]); }
  const pitch = 0.62, run = w + 0.2, under = (s) => op.move(op.rotateZ(sd.box(0, -4, 0, 6, 4, 4, 0.01), -s * Math.atan(pitch)), 0, h + run * pitch + 0.03, 0);
  const hole = sd.box(dx, 0.55, d, 0.25, 0.57, 0.14, 0.07), panes = slots.map(([x, s]) => sd.box(x, 0.78, d, s, 0.27, 0.14, 0.04));
  const g = made('house', piece(op.carve(0.025, op.intersect(sd.box(0, h, 0, w, h, d, 0.05), op.intersect(under(1), under(-1))), op.union(hole, ...panes)), [-w - 0.06, 0, -d - 0.06, w + 0.06, h + run * pitch + 0.1, d + 0.06], wall, { seed, detail: 34, lumps: 1, dents: 6 }));
  const slope = Math.hypot(run, run * pitch) / 2, slab = (s) => op.move(op.rotateZ(sd.box(0, 0, 0, slope + 0.03, 0.055, d + 0.16, 0.045), -s * Math.atan(pitch)), (s * run) / 2, h + 0.06 + (run * pitch) / 2, 0);
  g.add(piece(op.blend(0.03, slab(1), slab(-1)), [-run - 0.1, h - 0.1, -d - 0.25, run + 0.1, h + run * pitch + 0.25, d + 0.25], roof, { seed: seed + 1, detail: 34, lumps: 1.4, dents: 8, floor: null }));
  g.add(piece(op.union(...slots.flatMap(([x, s]) => [sd.coil([[x - s, 0.51, d], [x + s, 0.51, d], [x + s, 1.05, d], [x - s, 1.05, d], [x - s, 0.51, d]], 0.032), sd.coil([[x, 0.51, d], [x, 1.05, d]], 0.02), sd.box(x, 0.475, d + 0.04, s + 0.06, 0.03, 0.06, 0.02)]), sd.coil([[dx - 0.25, 0, d], [dx - 0.25, 1.1, d], [dx + 0.25, 1.1, d], [dx + 0.25, 0, d]], 0.035)), [-w, 0, d - 0.06, w, 1.16, d + 0.13], trim, { seed: seed + 2, detail: 52, lumps: 0.7, dents: 0 }));
  const pane = lit ? new THREE.MeshBasicMaterial({ color: 0xffc875, toneMapped: false }) : clay(0x8fb0b8, { shine: 0.9, prints: 0.2 }); for (const [x, s] of slots) { const q = new THREE.Mesh(new THREE.BoxGeometry(s * 2, 0.56, 0.02), pane); q.position.set(x, 0.78, d - 0.1); g.add(q); }
  const hinge = new THREE.Group(); hinge.position.set(dx - 0.24, 0, d - 0.03); hinge.add(piece(op.carve(0.012, sd.box(0.24, 0.55, 0, 0.235, 0.54, 0.03, 0.025), op.union(sd.box(0.24, 0.8, 0.04, 0.14, 0.17, 0.022, 0.02), sd.box(0.24, 0.35, 0.04, 0.14, 0.2, 0.022, 0.02))), [-0.02, 0, -0.06, 0.5, 1.13, 0.06], doorColor, { seed: seed + 3, detail: 60, lumps: 0.6 }));
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.027, 14, 12), bead(0xe3b34f)); knob.position.set(0.41, 0.55, 0.045); hinge.add(knob); hinge.rotation.y = open === true ? -1.9 : -(open || 0); g.add(hinge); g.userData.hinge = hinge;
  if (open !== false) { const dark = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.1), lit ? pane : clay(0x4a352b, { wax: 0 })); dark.position.set(dx, 0.55, d - 0.12); g.add(dark); }
  g.add(piece(sd.box(dx, 0.02, d + 0.14, 0.33, 0.045, 0.15, 0.03), [dx - 0.4, 0, d - 0.04, dx + 0.4, 0.09, d + 0.33], 0xb9ab98, { seed: seed + 4, detail: 50 }));
  if (chimney) g.add(piece(op.union(sd.box(w * 0.5, h + run * pitch * 0.62, -d * 0.2, 0.12, 0.34, 0.12, 0.03), sd.box(w * 0.5, h + run * pitch * 0.62 + 0.33, -d * 0.2, 0.155, 0.045, 0.155, 0.025)), [w * 0.5 - 0.2, h + run * pitch * 0.62 - 0.4, -d * 0.2 - 0.2, w * 0.5 + 0.2, h + run * pitch * 0.62 + 0.42, -d * 0.2 + 0.2], shade(wall, 0.72), { seed: seed + 5, detail: 44, floor: null }));
  if (lit) { const p = new THREE.PointLight(0xffb060, 1.2, 2.6, 1.8); p.position.set(slots[0]?.[0] ?? 0, 0.75, d + 0.35); g.add(p); }
  g.userData.door = new THREE.Vector3(dx, 0, d + 0.3); return g;
}

// ---- indoors ----------------------------------------------------------------------------------------------------------

// An open-fronted room: a back wall, a side wall at the left (right: true for the other side too), a skirting board and
// boards on the floor. window: { x, y, width, height, view } cuts a window in the back wall with a pane of `view`.
export function room({ wall = 0xd9c7ae, floor = 0xb98a5e, trim = 0xf3e8d4, width = 5, depth = 3.4, height = 2.5, right = false, window: win = null, seed = 1, ...odd } = {}) {
  sure('room', odd);
  const w = width / 2, back = -depth / 2, g = made('room'), B = win && { x: 0.6, y: 1.35, width: 1.1, height: 0.9, view: 0xbfd8e2, ...win };
  const wallF = sd.box(0, height / 2, back - 0.1, w + 0.15, height / 2, 0.1, 0.02);
  g.add(piece(B ? op.carve(0.02, wallF, sd.box(B.x, B.y, back, B.width / 2, B.height / 2, 0.4, 0.05)) : wallF, [-w - 0.2, 0, back - 0.24, w + 0.2, height + 0.04, back + 0.04], wall, { seed, detail: 26, lumps: 0.7, dents: 8, material: { wax: 0.4, scale: 2.5 } }));
  const side = (s) => piece(sd.box(s * (w + 0.1), height / 2, 0, 0.1, height / 2, depth / 2, 0.02), [s * (w + 0.1) - 0.14, 0, -depth / 2 - 0.04, s * (w + 0.1) + 0.14, height + 0.04, depth / 2 + 0.04], shade(wall, 0.94), { seed: seed + 1, detail: 26, lumps: 0.7, material: { wax: 0.4, scale: 2.5 } }); g.add(side(-1)); if (right) g.add(side(1));
  const n = Math.round(depth / 0.34), tones = A(3, (i) => shade(floor, [1, 0.93, 1.06][i])); g.add(...A(n, (i) => piece(sd.box(0, 0, back + ((i + 0.5) * depth) / n, w + 0.1, 0.035, depth / n / 2 - 0.006, 0.014), [-w - 0.14, -0.04, back + (i * depth) / n - 0.02, w + 0.14, 0.06, back + ((i + 1) * depth) / n + 0.02], tones[(i * 7) % 3], { seed: seed + 10 + i, detail: 24, lumps: 0.35, dents: 0 })));
  g.add(piece(sd.box(0, 0.1, back + 0.02, w, 0.075, 0.03, 0.02), [-w - 0.03, 0, back - 0.02, w + 0.03, 0.2, back + 0.08], trim, { seed: seed + 2, detail: 40, lumps: 0.5 }));
  if (B) { const x = B.x, y = B.y, a = B.width / 2, b = B.height / 2, z = back + 0.01; const pane = new THREE.Mesh(new THREE.PlaneGeometry(B.width + 0.2, B.height + 0.2), new THREE.MeshBasicMaterial({ color: B.view })); pane.position.set(x, y, back - 0.19); pane.userData.view = true; g.add(pane);
    g.add(piece(op.union(sd.coil([[x - a, y - b, z], [x + a, y - b, z], [x + a, y + b, z], [x - a, y + b, z], [x - a, y - b, z]], 0.045), sd.coil([[x, y - b, z - 0.06], [x, y + b, z - 0.06]], 0.025), sd.coil([[x - a, y, z - 0.06], [x + a, y, z - 0.06]], 0.025), sd.box(x, y - b - 0.05, z + 0.06, a + 0.1, 0.03, 0.11, 0.02)), [x - a - 0.14, y - b - 0.12, z - 0.12, x + a + 0.14, y + b + 0.08, z + 0.2], trim, { seed: seed + 3, detail: 46, lumps: 0.6, dents: 0, floor: null })); g.userData.sill = new THREE.Vector3(x, y - b - 0.02, z + 0.07); }
  g.userData.floor = 0.035; return g;
}

// Seats say how high they are: person.pose({ ...kit.sitting(chair.userData.seat) }) at the chair's own place.
export function chair({ color = 0xa9713f, height = 0.24, seed = 1, ...odd } = {}) {
  sure('chair', odd);
  const h = height, leg = (x, z) => sd.capsule([x, 0, z], [x * 0.92, h, z * 0.92], 0.026, 0.03);
  const g = made('chair', piece(op.blend(0.015, sd.box(0, h - 0.025, 0, 0.19, 0.027, 0.18, 0.022), leg(0.16, 0.15), leg(-0.16, 0.15), leg(0.16, -0.15), leg(-0.16, -0.15), ...[-0.16, 0, 0.16].map((x) => sd.capsule([x, h, -0.16], [x, h + 0.36, -0.21], 0.024, 0.02)), sd.coil([[-0.18, h + 0.36, -0.21], [0, h + 0.4, -0.225], [0.18, h + 0.36, -0.21]], 0.034)), [-0.25, 0, -0.3, 0.25, h + 0.47, 0.22], color, { seed, detail: 66, lumps: 0.8, dents: 1 })); g.userData.seat = h; return g;
}

// An armchair, or a sofa with a bigger width.
export function sofa({ color = 0x6f8f97, width = 0.95, cushion = null, seed = 1, ...odd } = {}) {
  sure('sofa', odd);
  const w = width / 2, h = 0.25; const g = made('sofa', piece(op.blend(0.035, sd.box(0, 0.13, 0, w, 0.1, 0.27, 0.05), sd.box(0, 0.38, -0.24, w - 0.02, 0.3, 0.09, 0.08), ...[1, -1].map((s) => sd.capsule([s * (w - 0.02), 0.32, -0.2], [s * (w - 0.02), 0.32, 0.25], 0.085, 0.085)), ...[1, -1].map((s) => sd.box(s * (w - 0.02), 0.18, 0.02, 0.075, 0.15, 0.25, 0.04))), [-w - 0.13, 0, -0.4, w + 0.13, 0.76, 0.38], color, { seed, detail: 44, lumps: 1.2, dents: 5 }));
  const n = Math.max(1, Math.round(width / 0.65)); g.add(piece(op.union(...A(n, (i) => sd.box(-w + 0.1 + ((i + 0.5) * (width - 0.2)) / n, h - 0.03, 0.045, (width - 0.2) / n / 2 - 0.008, 0.05, 0.235, 0.045))), [-w, 0.12, -0.25, w, 0.32, 0.34], cushion ?? shade(color, 1.12), { seed: seed + 1, detail: 50, lumps: 1, dents: 3, floor: null })); g.userData.seat = h + 0.01; return g;
}

export function table({ color = 0xb07c4c, width = 1, depth = 0.6, height = 0.42, round = false, cloth = null, seed = 1, ...odd } = {}) {
  sure('table', odd);
  const w = width / 2, d = depth / 2, h = height, top = round ? sd.cylinder(0, h - 0.03, 0, w, 0.03, 0.022) : sd.box(0, h - 0.03, 0, w, 0.032, d, 0.025), R = round ? w * 0.62 : 0;
  const legs = round ? [sd.capsule([0, 0.05, 0], [0, h - 0.06, 0], 0.055, 0.045), sd.cone(0, 0, 0, w * 0.42, 0.05, 0.1, 0.02)] : [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => sd.capsule([x * (w - 0.07), 0, z * (d - 0.07)], [x * (w - 0.08), h - 0.06, z * (d - 0.08)], 0.034, 0.04));
  const Z = round ? w : d, g = made('table', piece(op.blend(0.015, top, ...legs), [-w - 0.05, 0, -Z - 0.05, w + 0.05, h + 0.05, Z + 0.05], color, { seed, detail: 50, lumps: 0.8, dents: 2 }));
  if (cloth != null) g.add(piece(round ? op.carve(0.01, sd.cone(0, h - 0.13, 0, w + 0.06, w + 0.015, 0.155, 0.02), sd.cylinder(0, h - 0.14, 0, w + 0.012, 0.11, 0.01)) : op.carve(0.01, sd.box(0, h - 0.05, 0, w + 0.03, 0.065, d + 0.03, 0.02), sd.box(0, h - 0.11, 0, w + 0.006, 0.1, d + 0.006, 0.01)), [-w - 0.1, h - 0.17, -Z - 0.1, w + 0.1, h + 0.06, Z + 0.1], cloth, { seed: seed + 1, detail: 62, lumps: 0.6, floor: null }));
  g.userData.top = h + (cloth != null ? 0.02 : 0.005); return g;
}

// A bed along z, the pillow at the back. Lay a person in it with lying() and hide the legs under the blanket.
export function bed({ wood = 0xa06a40, sheet = 0xf4ecdd, blanket = 0x6d8fae, width = 0.85, length = 1.5, seed = 1, ...odd } = {}) {
  sure('bed', odd);
  const w = width / 2, l = length / 2, B = 0.24; const g = made('bed', piece(op.union(sd.box(0, 0.14, 0, w, 0.055, l, 0.03), sd.box(0, 0.34, -l, w + 0.03, 0.33, 0.045, 0.05), sd.box(0, 0.22, l, w + 0.03, 0.2, 0.045, 0.05)), [-w - 0.08, 0, -l - 0.1, w + 0.08, 0.73, l + 0.1], wood, { seed, detail: 40, lumps: 0.8 }), piece(sd.box(0, B, 0, w - 0.02, 0.07, l - 0.04, 0.05), [-w, 0.14, -l, w, 0.35, l], sheet, { seed: seed + 1, detail: 40, floor: null }), piece(sd.ellipsoid(0, B + 0.1, -l + 0.2, w * 0.66, 0.075, 0.15), [-w * 0.75, B, -l, w * 0.75, B + 0.22, -l + 0.4], sheet, { seed: seed + 2, detail: 60, lumps: 1.4, dents: 3, floor: null }));
  // The blanket lies over whoever is in the bed: a low mound down the middle.
  g.add(piece(op.blend(0.08, sd.box(0, B + 0.03, 0.17, w + 0.025, 0.085, l - 0.17, 0.06), sd.ellipsoid(0, B + 0.09, 0.1, w * 0.52, 0.15, l * 0.62), sd.capsule([-w * 0.9, B + 0.1, -l * 0.3 + 0.05], [w * 0.9, B + 0.1, -l * 0.3 + 0.05], 0.045)), [-w - 0.1, 0.1, -l * 0.3 - 0.06, w + 0.1, B + 0.33, l + 0.06], blanket, { seed: seed + 3, detail: 50, lumps: 1.5, dents: 5, floor: null })); g.userData.top = B + 0.07; g.userData.head = -l + 0.27; return g;
}

export function rug({ color = 0xc4604a, edge = 0xf0dfbf, width = 1.8, depth = 1.1, round = true, y = 0.055, seed = 1, ...odd } = {}) {
  sure('rug', odd);
  const w = width / 2, d = depth / 2, a = new THREE.Color(color), b = new THREE.Color(edge), c = new THREE.Color(), in1 = (x, z) => round ? Math.hypot(x / w, z / d) : Math.max(Math.abs(x) / w, Math.abs(z) / d);
  return made('rug', piece(round ? op.scale(sd.cylinder(0, 0, 0, 1, 0.02, 0.015), w, 1, d) : sd.box(0, 0, 0, w, 0.02, d, 0.015), [-w - 0.03, -0.04, -d - 0.03, w + 0.03, 0.04, d + 0.03], color, { seed, detail: 44, lumps: 0.3, dents: 0, floor: null, paint: (x, _, z) => { const k = in1(x, z); return c.copy(a).lerp(b, THREE.MathUtils.smoothstep(k, 0.76, 0.79) * (1 - THREE.MathUtils.smoothstep(k, 0.87, 0.9))); } }).translateY(y));
}

// A picture for a bare wall. Hang it at the back wall: position.set(x, 1.5, back + 0.03).
export function picture({ frame = 0xc99b4e, sky = 0xbcd6dc, land = 0x8fa869, width = 0.5, height = 0.38, seed = 1, ...odd } = {}) {
  sure('picture', odd);
  const w = width / 2, h = height / 2; return made('picture', piece(sd.coil([[-w, -h, 0], [w, -h, 0], [w, h, 0], [-w, h, 0], [-w, -h, 0]], 0.032), [-w - 0.05, -h - 0.05, -0.05, w + 0.05, h + 0.05, 0.05], frame, { seed, detail: 80, floor: null, lumps: 0.6 }), piece(sd.box(0, 0, 0, w, h, 0.012, 0.005), [-w - 0.02, -h - 0.02, -0.03, w + 0.02, h + 0.02, 0.03], sky, { seed, detail: 130, floor: null, lumps: 0.2, paint: (x, y) => y < -0.03 + 0.05 * Math.sin(x * 11 + seed) ? land : Math.hypot(x - w * 0.5, y - h * 0.45) < h * 0.24 ? 0xf3c04f : sky }));
}

export function mug({ color = 0xe7dfd0, height = 0.13, drink = 0x6b4430, seed = 1, ...odd } = {}) {
  sure('mug', odd);
  const h = height, r = h * 0.42; const g = made('mug', piece(op.carve(0.008, op.blend(0.01, sd.cylinder(0, h / 2, 0, r, h / 2, 0.015), sd.coil([[r * 0.9, h * 0.75, 0], [r * 1.75, h * 0.68, 0], [r * 1.7, h * 0.35, 0], [r * 0.9, h * 0.28, 0]], h * 0.085)), sd.cylinder(0, h * 0.9, 0, r * 0.74, h * 0.3, 0.008)), [-r * 1.3, 0, -r * 1.3, r * 2.2, h * 1.06, r * 1.3], color, { seed, detail: 16 / h, lumps: 0.5, dents: 1 }), piece(sd.cylinder(0, h * 0.72, 0, r * 0.78, h * 0.05, 0.005), [-r, h * 0.6, -r, r, h * 0.82, r], drink, { seed, detail: 12 / h, lumps: 0.1, dents: 0, floor: null, material: { shine: 0.9 } })); g.userData.upright = h * 0.5; return g;
}

// ---- putting things about -----------------------------------------------------------------------------------------------

// Many copies of a few props, each turned and sized a little differently, kept apart from each other and from `avoid`
// ([x, z, radius] circles: where the action is, a path). area is [x0, z0, x1, z1]. on is a kit.ground() to stand on.
export function scatter(props, { count = 20, area = [-3, -2, 3, 1.5], avoid = [], gap = 0.25, size = [0.8, 1.3], turn = Math.PI, on = null, seed = 1, ...odd } = {}) {
  sure('scatter', odd);
  const r = random(seed + 77), list = [props].flat(), spots = [], g = new THREE.Group(); g.name = 'scatter'; on?.updateMatrix(); const back = on?.matrix.clone().invert(), p = new THREE.Vector3();
  for (let tries = 0; spots.length < count && tries < count * 30; tries++) {
    const x = area[0] + r() * (area[2] - area[0]), z = area[1] + r() * (area[3] - area[1]);
    if (avoid.some(([a, b, q]) => Math.hypot(x - a, z - b) < q) || spots.some(([a, b]) => Math.hypot(x - a, z - b) < gap)) continue;
    spots.push([x, z]); const m = list[spots.length % list.length].clone(); if (on) { p.set(x, 0, z).applyMatrix4(back); p.y = on.userData.heightAt(p.x, p.z); p.applyMatrix4(on.matrix); m.position.set(p.x, p.y - 0.01, p.z); } else m.position.set(x, 0, z); m.rotation.y = (r() - 0.5) * 2 * turn; m.scale.multiplyScalar(size[0] + r() * (size[1] - size[0])); g.add(m);
  }
  return g;
}
