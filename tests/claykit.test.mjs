// Sculpting checks that need no WebGL: the mesh sculpt() builds from a distance field.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const lib = path.resolve(import.meta.dirname, '..', 'skills', 'claymation', 'assets', 'lib', 'claykit.js');
const { sd, sculpt, sea, reach, frame, piece, paintGeometry, critter, overlap, baked } = await import(pathToFileURL(lib).href);
// three as the kit sees it (installed under skills/claymation, not at the repository root)
const THREE = await import(pathToFileURL(createRequire(lib).resolve('three')).href);

// Every edge of a closed mesh is shared by exactly two triangles. Returns how many edges are not.
function openEdges(geometry) {
  const idx = geometry.index.array, count = new Map();
  for (let t = 0; t < idx.length; t += 3) {
    for (const [a, b] of [[idx[t], idx[t + 1]], [idx[t + 1], idx[t + 2]], [idx[t + 2], idx[t]]]) {
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      count.set(key, (count.get(key) || 0) + 1);
    }
  }
  let open = 0;
  for (const n of count.values()) if (n !== 2) open++;
  return open;
}

const lowestY = (g) => { const p = g.attributes.position.array; let m = Infinity; for (let i = 1; i < p.length; i += 3) m = Math.min(m, p[i]); return m; };

test('a shape inside its bounds sculpts to a closed mesh', () => {
  const g = sculpt(sd.sphere(0, 0.3, 0, 0.25), [-0.35, 0, -0.35, 0.35, 0.6, 0.35], { detail: 40, ao: 0 });
  assert.ok(g.index.count > 1000);
  assert.equal(openEdges(g), 0);
});

test('a shape cut by its bounds is closed with a flat face, not left open', () => {
  // A foot pressed flat on the floor: the ellipsoid dips below y = 0, where its bounds stop.
  const g = sculpt(sd.ellipsoid(0, 0.07, 0, 0.17, 0.09, 0.22), [-0.25, 0, -0.3, 0.25, 0.2, 0.3], { detail: 60, ao: 0 });
  assert.equal(openEdges(g), 0);
  // The closing face lies on the bounds, so the piece still stands on the floor.
  assert.ok(Math.abs(lowestY(g)) < 0.01, `lowest point ${lowestY(g)}`);
});

test('a shape larger than its bounds on every side becomes a closed block, not nothing', () => {
  const g = sculpt(sd.box(0, 0, 0, 0.5, 0.5, 0.5, 0.1), [-0.3, -0.3, -0.3, 0.3, 0.3, 0.3], { detail: 30, ao: 0 });
  assert.ok(g.index.count > 0);
  assert.equal(openEdges(g), 0);
});

test('a cone stands flat inside its base and height, with a soft point', () => {
  const f = sd.cone(0, 0, 0, 0.3, 0, 0.6);
  assert.ok(f(0, 0.01, 0) < 0, 'inside just above the base');
  assert.ok(f(0, -0.01, 0) > 0, 'nothing below the base');
  assert.ok(f(0, 0.61, 0) > 0, 'nothing above the tip');
  assert.ok(f(0.31, 0.02, 0) > 0, 'no wider than its base');
  assert.ok(f(0, 0.55, 0) < 0, 'reaches up to its point');
  // The base is flat: across most of its radius the surface sits on y = 0.
  for (const x of [0, 0.1, 0.2]) assert.ok(Math.abs(f(x, 0, 0)) < 1e-9, `base at x=${x}: ${f(x, 0, 0)}`);
  // A distance field must never claim more room than there is, or sculpting skips past the surface.
  let worst = 0;
  for (let i = 0; i < 4000; i++) {
    const p = [Math.random() - 0.5, Math.random() - 0.2, Math.random() - 0.5], q = p.map((v) => v + (Math.random() - 0.5) * 0.1);
    worst = Math.max(worst, Math.abs(f(...p) - f(...q)) / Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]));
  }
  assert.ok(worst < 1.001, `distance grows ${worst} times faster than position`);
  const g = sculpt(f, [-0.35, 0, -0.35, 0.35, 0.65, 0.35], { detail: 60, ao: 0 });
  assert.equal(openEdges(g), 0);
  assert.ok(Math.abs(lowestY(g)) < 0.01, `lowest point ${lowestY(g)}`);
});

test('a drop is the soft tapered blob the cone used to be', () => {
  const f = sd.drop(0, 0, 0, 0.09, 0.02, 0.2);
  assert.ok(f(0, -0.04, 0) < 0, 'its round base dips below cy');
  assert.ok(Math.abs(f(0, 0.2, 0)) < 1e-9, 'its tip ends at cy + h');
});

test('a sea closes its loop and keeps its foam round the rocks', () => {
  const s = sea({ width: 4, depth: 3, spacing: 0.1, loop: 4, shores: [{ x: 0, z: 0, r: 0.5 }] });
  const pos = s.mesh.geometry.attributes.position, col = s.mesh.geometry.attributes.color;
  const snap = () => Float32Array.from(pos.array);
  s.pose(0); const a = snap();
  s.pose(1.3); const b = snap();
  s.pose(4); const c = snap();
  let moved = 0, drift = 0;
  for (let i = 0; i < a.length; i++) { moved = Math.max(moved, Math.abs(a[i] - b[i])); drift = Math.max(drift, Math.abs(a[i] - c[i])); }
  assert.ok(moved > 0.02, 'the waves move');
  assert.ok(drift < 1e-4, `t = loop matches t = 0 (off by ${drift})`);
  // the vertex nearest the rock's edge is foam-white, one far out in a trough is not
  let ring = 0, far = 1;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), d = Math.hypot(x, z), lum = (col.getX(i) + col.getY(i) + col.getZ(i)) / 3;
    if (Math.abs(d - 0.52) < 0.06) ring = Math.max(ring, lum);
    if (d > 1.6) far = Math.min(far, lum);
  }
  assert.ok(ring > 0.8 && far < 0.4, `foam ${ring.toFixed(2)} by the rock, ${far.toFixed(2)} in the troughs`);
  // heightAt follows the pose it is asked about
  assert.equal(s.heightAt(0.7, -0.4, 2), (s.pose(2), s.heightAt(0.7, -0.4)));
});

test('reach measures how far ahead a camera sees, and a camera behind a runner sees further on a phone', () => {
  const side = new THREE.PerspectiveCamera(30, 9 / 16, 0.1, 100), behind = side.clone();
  frame(side, 9 / 16, { target: [1, 0.5, 0], dir: [0, 0.4, 1], width: 4, height: 3 });
  frame(behind, 9 / 16, { target: [1.5, 0.3, 0], dir: [-1, 0.6, 0.4], width: 3, height: 3 });
  const a = reach(side, [0, 0.2, 0], [1, 0, 0]), b = reach(behind, [0, 0.2, 0], [1, 0, 0]);
  assert.ok(a > 0.5 && a < 5, `side-on sees ${a}`);
  assert.ok(b > 2 * a, `behind sees ${b}, side-on ${a}`);
  assert.equal(reach(side, [0, 50, 0], [1, 0, 0]), 0, 'a start point out of the picture sees nothing');
});

test('paint colours one piece in patches on top of its baked shading', () => {
  const plain = piece(sd.sphere(0, 0.3, 0, 0.25), [-0.3, 0, -0.3, 0.3, 0.6, 0.3], 0xffffff, { detail: 40, lumps: 0 });
  const two = piece(sd.sphere(0, 0.3, 0, 0.25), [-0.3, 0, -0.3, 0.3, 0.6, 0.3], 0xffffff, { detail: 40, lumps: 0, paint: (x) => (x < 0 ? 0xff0000 : 0x0000ff) });
  const pos = two.geometry.attributes.position, col = two.geometry.attributes.color, ao = plain.geometry.attributes.color;
  for (let i = 0; i < pos.count; i += 97) {
    const left = pos.getX(i) < 0;
    assert.ok(left ? col.getZ(i) === 0 && col.getX(i) > 0 : col.getX(i) === 0 && col.getZ(i) > 0);
    assert.ok(Math.abs((left ? col.getX(i) - ao.getX(i) : col.getZ(i) - ao.getZ(i))) < 1e-6, 'occlusion is kept');
  }
  // a clone painted again leaves the original alone
  const g = paintGeometry(plain.geometry.clone(), () => 0x00ff00);
  assert.equal(g.attributes.color.getX(0), 0);
  assert.ok(plain.geometry.attributes.color.getX(0) > 0);
});

test('a critter stands on its paws in every pose, with a head that can turn', () => {
  for (const pose of ['stand', 'sit', 'loaf', 'curl']) {
    const c = critter({ pose, ears: 'fox', tail: 'brush', detail: 40, colors: { points: 0x222222 } });
    const box = new THREE.Box3().setFromObject(c.group);
    assert.ok(Math.abs(box.min.y) < 0.02, `${pose} rests on the ground (min y ${box.min.y.toFixed(3)})`);
    assert.ok(box.max.x - box.min.x > 0.6 && box.max.x - box.min.x < 2, `${pose} is about a unit long`);
    assert.ok(c.body.geometry.index.count / 3 > 2000 && c.head.children.length >= 3, `${pose} has a body and a head with a nose and eyes`);
  }
  // the standing animal has four legs: count separate bits of body in a slice just above the ground
  const s = critter({ pose: 'stand', tail: 'none', detail: 60 }), p = s.body.geometry.attributes.position, xs = [];
  for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - 0.15) < 0.01) xs.push([p.getX(i), p.getZ(i)]);
  const quarters = new Set(xs.map(([x, z]) => `${Math.sign(x)}${Math.sign(z)}`));
  assert.equal(quarters.size, 4, 'a leg in each corner');
  assert.ok(!xs.some(([x, z]) => Math.abs(x) < 0.1 || Math.abs(z) < 0.02), 'and daylight between them');
});

test('a critter sits down and gets up again without moving a paw', () => {
  const at = new THREE.Vector3(), place = (o) => o.getWorldPosition(at).clone();
  for (const tail of ['thin', 'brush']) for (const legs of [0, 0.5, 1]) for (const plump of [1, 1.3]) {
    const c = critter({ legs, tail, plump, detail: 40 }), p = c.body.geometry.attributes.position, what = `${tail} tail, legs ${legs}, plump ${plump}`;
    const look = (sit) => { c.pose({ sit }); c.group.updateMatrixWorld(true); return { paws: ['FL', 'FR', 'BL', 'BR'].map((n) => place(c.bones[n + '3'])), rump: place(c.bones.rump), neck: place(c.bones.neck) }; };
    const stand = look(0); let low = 0, sat;
    for (let i = 1; i <= 10; i++) {
      sat = look(i / 10);
      sat.paws.forEach((q, k) => assert.ok(q.distanceTo(stand.paws[k]) < 0.005, `${what}: paw ${k} stays at sit ${i / 10}`));
      for (let k = 0; k < p.count; k++) low = Math.min(low, p.getY(k));
    }
    assert.ok(low > -0.02, `${what}: nothing goes into the ground (${low.toFixed(3)})`);
    assert.ok(sat.rump.y < 0.31 && sat.rump.y < stand.rump.y - 0.05, `${what}: the rump comes down`);
    assert.ok(sat.neck.y - sat.rump.y > 0.06 + 0.15 * legs, `${what}: and the chest stays up`);
    assert.ok(look(0).rump.distanceTo(stand.rump) < 1e-6, `${what}: up again`);
  }
  // A tail held low is lifted off the ground little by little, not at the first bit of sitting.
  const low = critter({ legs: 0, plump: 1.3, tail: 'brush', detail: 40 }), q = low.body.geometry.attributes.position; let was = null, jump = 0;
  for (let i = 0; i <= 50; i++) {
    low.pose({ sit: i / 50, tail: -1 }); const now = Float32Array.from(q.array);
    if (was) for (let k = 0; k < now.length; k++) jump = Math.max(jump, Math.abs(now[k] - was[k]));
    was = now;
  }
  assert.ok(jump < 0.05, `the tail does not jump (${jump.toFixed(3)})`);
  assert.throws(() => critter({ pose: 'loaf', detail: 16 }).pose({ sit: 1 }), /can sit down/);
});

test('a critter\'s ears lean out, and its eyes can have a colour', () => {
  for (const ears of ['cat', 'fox']) {
    const p = critter({ ears, eyes: 'none', detail: 60 }).head.children[0].geometry.attributes.position; let tip = 0;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > p.getY(tip)) tip = i;
    assert.ok(Math.abs(p.getZ(tip)) > 0.08, `${ears}: the tip is further out than the foot of the ear (${p.getZ(tip).toFixed(3)})`);
  }
  const eyes = (colors) => critter({ colors, detail: 30 }).head.children.slice(2);
  assert.deepEqual(eyes({ iris: 0x88aa33 }).map((e) => [e.material.color.getHex(), e.children.length]), [[0x88aa33, 1], [0x88aa33, 1]]);
  assert.ok(eyes({}).every((e) => !e.children.length), 'plain beads without one');
});

test('overlap is how much of the one behind the one in front hides, and a higher camera hides less', () => {
  const box = () => new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4));
  const front = box(), back = box(); front.position.set(0, 0.2, 0.4); back.position.set(0, 0.2, -0.4);
  const low = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100), high = low.clone();
  frame(low, 16 / 9, { target: [0, 0.2, 0], dir: [0, 0.1, 1], width: 3, height: 1.7 });
  frame(high, 16 / 9, { target: [0, 0.2, 0], dir: [0, 1.2, 1], width: 3, height: 1.7 });
  const a = overlap(low, front, back), b = overlap(high, front, back);
  assert.ok(a > 0.6, `low camera hides ${a.toFixed(2)}`);
  assert.ok(b < a / 2, `high camera hides ${b.toFixed(2)}`);
  back.position.x = 3;
  assert.equal(overlap(low, front, back), 0);
});

test('baked bread is darker on top than down the side, and pale in its cuts', () => {
  const cut = sd.capsule([-0.2, 0.3, 0], [0.2, 0.3, 0], 0.05), paint = baked({ cut, flour: 0 });
  const top = paint(0.0, 0.2, 0.25, new THREE.Vector3(0, 1, 0)).clone(), side = paint(0.3, 0.05, 0, new THREE.Vector3(1, 0, 0)).clone();
  const inCut = paint(0, 0.26, 0, new THREE.Vector3(0, 1, 0)).clone();
  const lum = (c) => c.r + c.g + c.b;
  assert.ok(lum(top) < lum(side), 'the top is browner than the side');
  assert.ok(lum(inCut) > lum(side), 'the crumb is paler than the crust');
});
