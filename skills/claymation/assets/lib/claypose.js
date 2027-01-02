// claypose.js: what lets a clay figure act. Bones that bend one skin of clay (no joints to see), feet that stay
// where they were put down, paths to walk along, and acting from pose to pose.
//
//   rig(group, bones, meshes)   bend meshes with a small skeleton; limb() reaches for a point with two bones
//   path(points)                a smooth walk through [x, z] points, measured, so feet never slide
//   gait(d, leg, plan)          where one foot is when the body has come distance d
//   act(t, keys)                hold poses and snap between them, with a wind-up and a settle
//
// kit.person() and kit.critter() are built on this; use it directly for a creature of your own.

import * as THREE from 'three';
import { frame } from './claykit.js';

const smooth = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const V = (a) => new THREE.Vector3(...a);

// Distance from a point to a capsule's surface.
function toCapsule(x, y, z, a, b, r) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const l = bx * bx + by * by + bz * bz, h = l > 0 ? Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / l)) : 0;
  return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - r;
}

// bones: { name: { at: [x, y, z], parent: 'name', flesh: [[from, to, radius], ...] } }, parents before children.
// flesh is the clay that goes with the bone, as rolled coils in the figure's resting shape. Each point of a mesh goes
// with the bone whose flesh is nearest, shared with that bone's neighbours within `soft`, so an elbow is a soft bend.
// Returns { bones, update(), limb() }: bones are Object3Ds at the joints (hang a hat or a cup on one), unturned at
// rest. Turn them, then call update() to bend the clay. The meshes move into the
// figure, and must be unmoved themselves.
export function rig(group, spec, meshes = [], { soft = 0.06, even = 4 } = {}) {
  const names = Object.keys(spec), bones = {}, rest = {}, root = new THREE.Group();
  group.add(root);
  for (const n of names) {
    const s = spec[n], o = new THREE.Group(), p = s.parent ? spec[s.parent].at : [0, 0, 0];
    if (s.parent && !bones[s.parent]) throw new Error(`rig: bone "${n}" comes before its parent "${s.parent}"`);
    o.position.set(s.at[0] - p[0], s.at[1] - p[1], s.at[2] - p[2]); rest[n] = o.position.clone(); o.name = n;
    (s.parent ? bones[s.parent] : root).add(o); bones[n] = o;
  }
  const near = names.map((n, i) => names.map((m, j) => i === j || spec[n].parent === m || spec[m].parent === n));
  const skins = [];
  const add = (mesh, only = null) => {          // only: the names of the bones it may go with (an apron must not follow an arm)
    root.add(mesh);
    const g = mesh.geometry, pos = Float32Array.from(g.attributes.position.array), nrm = Float32Array.from(g.attributes.normal.array);
    const n = pos.length / 3, B = names.length; let w = new Float32Array(n * B);
    const d = new Float64Array(B);
    for (let i = 0; i < n; i++) {
      let best = 0;
      for (let b = 0; b < B; b++) {
        d[b] = Infinity; if (only && !only.includes(names[b])) continue;
        for (const [a, c, r] of spec[names[b]].flesh ?? []) d[b] = Math.min(d[b], toCapsule(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], a, c, r));
        if (d[b] < d[best]) best = b;
      }
      let sum = 0;
      for (let b = 0; b < B; b++) if (near[best][b]) { const k = Math.max(0, 1 - (d[b] - d[best]) / soft); sum += w[i * B + b] = k * k; }
      for (let b = 0; b < B; b++) w[i * B + b] /= sum;
    }
    // Even the shares out along the surface, so no crease shows where one bone hands over to another.
    const idx = g.index?.array;
    if (idx) for (let k = 0; k < even; k++) {
      const out = Float32Array.from(w), cnt = new Uint16Array(n).fill(1);
      for (let i = 0; i < idx.length; i += 3) for (let e = 0; e < 3; e++) {
        const p = idx[i + e], q = idx[i + (e + 1) % 3]; cnt[p]++;
        for (let b = 0; b < B; b++) out[p * B + b] += w[q * B + b];
      }
      for (let i = 0; i < n; i++) for (let b = 0; b < B; b++) out[i * B + b] /= cnt[i];
      w = out;
    }
    g.setAttribute('rest', new THREE.BufferAttribute(pos, 3));      // finger marks stay on the clay as it bends
    skins.push({ mesh, g, pos, nrm, w, B });
    return mesh;
  };
  for (const m of meshes) Array.isArray(m) ? add(...m) : add(m);

  const mats = names.map(() => new THREE.Matrix4()), inv = names.map((n) => new THREE.Matrix4().makeTranslation(-spec[n].at[0], -spec[n].at[1], -spec[n].at[2]));
  // A bone's place and turn inside the figure, whatever the figure itself is doing.
  const inFigure = (n, out = new THREE.Matrix4()) => { out.identity(); for (let o = bones[n]; o && o !== root; o = o.parent) { o.updateMatrix(); out.premultiply(o.matrix); } return out; };
  const M = new Float64Array(12);
  function update() {
    names.forEach((n, i) => inFigure(n, mats[i]).multiply(inv[i]));
    const E = mats.map((m) => m.elements);
    for (const s of skins) {
      const P = s.g.attributes.position, N = s.g.attributes.normal, pa = P.array, na = N.array, B = s.B;
      for (let i = 0, j = 0; i < s.pos.length; i += 3, j += B) {
        M.fill(0);
        for (let b = 0; b < B; b++) { const k = s.w[j + b]; if (k > 0.002) { const e = E[b]; M[0] += k * e[0]; M[1] += k * e[1]; M[2] += k * e[2]; M[3] += k * e[4]; M[4] += k * e[5]; M[5] += k * e[6]; M[6] += k * e[8]; M[7] += k * e[9]; M[8] += k * e[10]; M[9] += k * e[12]; M[10] += k * e[13]; M[11] += k * e[14]; } }
        const x = s.pos[i], y = s.pos[i + 1], z = s.pos[i + 2], u = s.nrm[i], v = s.nrm[i + 1], w = s.nrm[i + 2];
        pa[i] = M[0] * x + M[3] * y + M[6] * z + M[9]; pa[i + 1] = M[1] * x + M[4] * y + M[7] * z + M[10]; pa[i + 2] = M[2] * x + M[5] * y + M[8] * z + M[11];
        const a = M[0] * u + M[3] * v + M[6] * w, b = M[1] * u + M[4] * v + M[7] * w, c = M[2] * u + M[5] * v + M[8] * w, l = Math.hypot(a, b, c) || 1;
        na[i] = a / l; na[i + 1] = b / l; na[i + 2] = c / l;
      }
      P.needsUpdate = N.needsUpdate = true; s.g.computeBoundingSphere(); s.g.boundingBox = null;
    }
  }

  // Two bones that reach: turn `upper` and `lower` so that the joint at `end` lands on target (in the figure's own
  // space), bending towards `pole`. A target out of reach is pointed at with a nearly straight limb. Returns how far
  // the end was left from the target.
  const q = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), pq = new THREE.Quaternion(), tmp = new THREE.Vector3(), one = new THREE.Vector3(), mat = new THREE.Matrix4();
  function limb(upper, lower, end, target, pole) {
    const A = V(spec[upper].at), J = V(spec[lower].at), T = V(end), l1 = A.distanceTo(J), l2 = J.distanceTo(T);
    bones[upper].quaternion.identity(); bones[lower].quaternion.identity();
    inFigure(upper, mat).decompose(tmp, pq, one);
    const from = tmp.clone(), to = V(target).sub(from), want = to.length(), L = Math.min(Math.max(want, Math.abs(l1 - l2) + 0.02), (l1 + l2) * 0.998);
    const dir = want > 1e-6 ? to.divideScalar(want) : new THREE.Vector3(0, -1, 0);
    const side = V(pole); side.addScaledVector(dir, -side.dot(dir)); if (side.lengthSq() < 1e-8) side.set(dir.z, 0, -dir.x + 1e-3); side.normalize();
    const c = Math.min(1, Math.max(-1, (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L))), s = Math.sqrt(1 - c * c);
    const d1 = dir.clone().multiplyScalar(c).addScaledVector(side, s), d2 = dir.clone().multiplyScalar(L).addScaledVector(d1, -l1).normalize();
    const r1 = J.clone().sub(A).normalize().applyQuaternion(pq), r2 = T.clone().sub(J).normalize();
    q1.setFromUnitVectors(r1, d1).multiply(pq);                                  // where the upper bone ends up, in the figure
    q2.setFromUnitVectors(r2.applyQuaternion(q1), d2).multiply(q1);
    bones[upper].quaternion.copy(q.copy(pq).invert().multiply(q1));
    bones[lower].quaternion.copy(q.copy(q1).invert().multiply(q2));
    return Math.abs(want - L);
  }
  // Turn a bone to face a given way in the figure's own space, whatever its parents do.
  function face(name, quat) {
    const p = bones[name].parent === root ? null : bones[name].parent;
    if (!p) { bones[name].quaternion.copy(quat); return; }
    inFigure(p.name, mat).decompose(tmp, pq, one); bones[name].quaternion.copy(pq.invert().multiply(quat));
  }
  const reset = () => { for (const n of names) { bones[n].position.copy(rest[n]); bones[n].quaternion.identity(); bones[n].scale.set(1, 1, 1); } };
  return { root, bones, add, update, limb, face, reset, inFigure };
}

// A walk through [x, z] points, rounded at the corners. at(d) is the place after distance d: { x, z, dir: [x, z] }.
// Past either end it carries straight on, so a walker can come from off stage.
export function path(points, { closed = false } = {}) {
  const P = points.map((p) => [p[0], p.length > 2 ? p[2] : p[1]]).filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]), n = P.length, line = [];
  if (n < 2) throw new Error(points.length < 2 ? 'path: give at least two points, [x, z] each' : 'path: all its points are in the same place');
  const at = (i) => closed ? P[((i % n) + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < 24; k++) {
    const t = k / 24, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    line.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
  }
  line.push(closed ? P[0] : P[n - 1]);
  const sum = [0]; for (let i = 1; i < line.length; i++) sum.push(sum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const length = sum[sum.length - 1];
  const point = (d) => {
    if (closed) d = ((d % length) + length) % length;
    let i = 1; while (i < line.length - 1 && sum[i] < d) i++;
    const a = line[i - 1], b = line[i], l = sum[i] - sum[i - 1] || 1, f = (d - sum[i - 1]) / l;
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  };
  return { length, closed, at(d) {
    const p = point(d), e = Math.min(0.08, length / 8), b = point(d + e); let a = point(d - e);
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < e * 0.01) a = p;                 // turning straight back: face the way ahead
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { x: p[0], z: p[1], dir: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
  } };
}

// Where one foot is once the body has come distance d. A foot is either down, and stays exactly where it was put, or
// on its way to its next place. cycle: distance covered by one step of each foot. off: this foot's turn (0..1).
// down: share of the cycle it spends on the ground. end: the length of the walk, where the feet come together.
// Returns { at, lift, u }: the foot's place along the walk, how high it is (0..1), and how far through its step.
export function gait(d, { cycle, off = 0, down = 0.6, start = 0, end = Infinity }) {
  const o = { cycle, off, down, start, end }, near = Math.min(0.22, down / 2) * cycle;
  if (d <= end - near) return stride(d, o);
  // The foot that would stay a little behind makes one short step more, and stands beside the other.
  const from = stride(end, o).at, go = end - from; if (go < 1e-6) return stride(Math.min(d, end), o); if (d >= end) return { at: end, lift: 0, u: 1 };
  const u = (d - end + near) / near; return { at: from + go * smooth(u), lift: Math.sin(Math.PI * u) * Math.min(1, go / cycle), u };
}
function stride(d, { cycle, off, down, start, end }) {
  const held = (x) => Math.min(end, Math.max(start, x));
  const c = d / cycle + off, k = Math.floor(c), up = (1 - down) * cycle;
  const s0 = (k - off) * cycle, s1 = s0 + up;                                     // it swings while the body goes s0 to s1
  const from = held(s0 - (down * cycle) / 2), to = held(s1 + (down * cycle) / 2);
  const a = held(s0), b = held(s1);
  if (d >= s1 || b - a < 1e-6) return { at: d >= s1 ? to : from, lift: 0, u: d >= s1 ? 1 : 0 };
  const u = Math.min(1, Math.max(0, (d - a) / (b - a)));
  return { at: from + (to - from) * smooth(u), lift: Math.sin(Math.PI * u) * Math.min(1, (to - from) / cycle), u };
}

// Blend two poses: numbers and lists move between them, names (a mood, a mouth, a hand) switch half way. What only
// one of them gives is taken from there.
export function mix(a, b, k) {
  const out = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[key], y = b[key];
    if (x === undefined || y === undefined || x === null || y === null) { const v = k < 0.5 ? x : y; if (v != null) out[key] = v; else if (x != null || y != null) out[key] = undefined; }
    else if (typeof x === 'number' && typeof y === 'number') out[key] = x + (y - x) * k;
    else if (Array.isArray(x) && Array.isArray(y)) out[key] = x.map((v, i) => v + ((y[i] ?? v) - v) * k);
    else out[key] = k < 0.5 ? x : y;
  }
  for (const key of Object.keys(out)) if (out[key] === undefined) delete out[key];
  return out;
}

// Pose to pose, the way an animator works: hold, a small wind-up the other way, a quick move, a little too far, and
// settle. keys: [[time, pose], [time, pose, { move: 0.33, snap: 1 }], ...] in order. At its time the figure sets off
// for that pose. A pose can be a function of the seconds since its time, for something that goes on (a wave, a nod).
// move is how long the change takes, snap how strong the wind-up and overshoot are (0 for a soft, slow change).
// loop: the scene's seconds. Before the first key it then holds the last one, so the loop closes.
export function act(t, keys, { loop = 0, base = null } = {}) {
  if (!keys.length) return base ?? {};
  if (loop) t = ((t % loop) + loop) % loop;
  let i = keys.length - 1; while (i >= 0 && keys[i][0] > t + 1e-6) i--;
  let since, prev, prevAt;
  if (i < 0) { if (!loop) { i = 0; t = keys[0][0]; } else { i = keys.length - 1; t += loop; } }
  since = t - keys[i][0];
  const at = (k, s) => { const p = typeof k[1] === 'function' ? k[1](s) : k[1]; return base ? { ...base, ...p } : p; };
  const now = at(keys[i], since), { move = 0.33, snap = 1 } = keys[i][2] ?? {};
  if (since >= move * 1.6 || (i === 0 && !loop) || keys.length < 2) return now;
  prev = keys[(i - 1 + keys.length) % keys.length]; prevAt = prev[0] - (i === 0 ? loop : 0);
  const p = since / move;
  let k;
  if (p < 0.25) k = -0.12 * snap * Math.sin((p / 0.25) * Math.PI);
  else if (p < 1) k = smooth((p - 0.25) / 0.75) * (1 + 0.12 * snap);
  else k = 1 + 0.12 * snap * Math.max(0, 1 - (p - 1) / 0.4);
  return mix(at(prev, t - prevAt), now, k);
}

// The animator's touch. Every time a figure is moved, hands leave it a hair off from where it was meant to be; while it
// is held, nobody touches it. touch(pose) gives n small numbers, -1 to 1, that change only when the pose does.
const QUIET = new Set(['blink', 'mouth', 'gaze', 'lids']);
export function touch(pose, n) {
  let h = 2166136261;
  const add = (x) => { h = Math.imul(h ^ x, 16777619); };
  const take = (v) => { if (typeof v === 'number') add(Math.round(v * 400) | 0); else if (Array.isArray(v)) v.forEach(take); else if (typeof v === 'string') for (let i = 0; i < v.length; i++) add(v.charCodeAt(i)); };
  for (const k of Object.keys(pose).sort()) if (!QUIET.has(k) && pose[k] != null) { take(k); take(pose[k]); }
  return Array.from({ length: n }, (_, i) => { let x = Math.imul(h ^ (i * 0x9e3779b9), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 2147483648 - 1; });
}

// When to blink: true for the sixth of a second a blink takes, at uneven moments, about every 2.5 seconds. `loop` is
// the length of the film, so that the blinks close with it. Give each figure its own `seed` or they blink together.
// pose({ blink: blink(t, 4) })
export function blink(t, loop = 4, seed = 0) {
  const n = Math.max(1, Math.round(loop / 2.5)), s = ((t % loop) + loop) % loop;
  for (let i = 0; i < n; i++) {
    const r = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453, at = ((i + 0.2 + 0.6 * (r - Math.floor(r))) * loop) / n;
    if (s >= at - 1e-6 && s < at + 1 / 6 - 1e-6) return true;
  }
  return false;
}

// An option nobody knows is a slip of the pen, and a silent one costs a render to find: say it at once.
export function sure(name, odd) { const k = Object.keys(odd); if (k.length) throw new Error(`${name}: there is no option called ${k.join(', ')}`); }

// A film in several shots. Each is [when, what kit.frame takes, and: move (seconds to glide there, 0 is a cut), push
// (1.15 creeps in by 15% while it lasts), focus and band (the sharp part of the picture, in heights of the screen)].
// Call what it returns with the time, in every update. The paper behind the set turns with the camera, as on a real set,
// so a close-up from the side never looks past its end. Return its `resize` from build() for a page that changes shape.
export function shots(camera, aspect, list, { set = null, seconds = null } = {}) {
  let views, last = list[0][0];
  const V = (a) => new THREE.Vector3(...a), know = ['target', 'dir', 'tallDir', 'width', 'height', 'fov', 'tallFov', 'tallTarget', 'tallWidth', 'tallHeight', 'safe', 'move', 'push', 'focus', 'band'];
  const plan = (aspect) => { views = list.map(([at, o], i) => {
    const bad = Object.keys(o).find((k) => !know.includes(k)); if (bad) throw new Error(`shots: no option called "${bad}". There is ${know.join(', ')}`);
    const { move = 0, push = 1, focus = 0.5, band = 0.34, ...window } = o; frame(camera, aspect, window);
    const t = aspect < 1 && window.tallTarget ? window.tallTarget : window.target ?? [0, 0, 0];
    return { at, move, push, focus, band, pos: camera.position.clone(), quat: camera.quaternion.clone(), fov: camera.fov, target: V(t), till: list[i + 1]?.[0] ?? seconds ?? at + 3 };
  }); };
  const mixed = (a, b, e) => a + (b - a) * e;
  // Where the camera is at time t of shot i. A glide sets off from where the shot before had got to.
  const seen = (i, t) => {
    const s = views[i], q = Math.max(0, Math.min(1, (t - s.at) / Math.max(0.1, s.till - s.at))), k = s.move && i ? Math.min(1, (t - s.at) / s.move) : 1;
    const to = { pos: s.pos.clone().sub(s.target).multiplyScalar(1 / (1 + (s.push - 1) * q)).add(s.target), quat: s.quat.clone(), fov: s.fov, focus: s.focus, band: s.band }; if (k >= 1) return to;
    const a = seen(i - 1, s.at), e = k * k * (3 - 2 * k); return { pos: a.pos.lerp(to.pos, e), quat: a.quat.slerp(to.quat, e), fov: mixed(a.fov, to.fov, e), focus: mixed(a.focus, to.focus, e), band: mixed(a.band, to.band, e) };
  };
  const show = (t) => {
    last = t; let i = 0; while (i + 1 < views.length && t >= views[i + 1].at - 1e-6) i++; const { pos, quat, fov, focus, band } = seen(i, t);
    camera.position.copy(pos); camera.quaternion.copy(quat); camera.fov = fov; camera.updateProjectionMatrix(); camera.userData.lens = { focus, band };
    if (set?.backdrop) { const d = new THREE.Vector3(0, 0, 1).applyQuaternion(quat); const a = Math.atan2(d.x, d.z), m = set.backdrop.material; set.backdrop.rotation.y = a; if (m.emissive) { m.emissive.copy(m.color); m.emissiveIntensity = 0.22 * Math.min(1, Math.abs(a)); } }        // and keeps its light
    return i;
  };
  show.resize = (aspect) => { plan(aspect); show(last); };
  show.resize(aspect); return show;
}
