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
