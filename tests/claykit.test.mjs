// Sculpting checks that need no WebGL: the mesh sculpt() builds from a distance field.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const lib = path.resolve(import.meta.dirname, '..', 'skills', 'claymation', 'assets', 'lib', 'claykit.js');
const { sd, sculpt } = await import(pathToFileURL(lib).href);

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
