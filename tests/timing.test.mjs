// The timing experiment in evals/timing: node --test tests/timing.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { handled, holds } from '../evals/timing/timing.js';

test('quiet poses may stand longer, fast ones never do, and the film keeps its length', () => {
  const moves = Array.from({ length: 48 }, (_, f) => (f % 12 < 7 ? 0.01 : 0.5)), poses = holds(moves);
  assert.equal(poses.length, 48); assert.equal(poses[0], 0); assert.deepEqual(holds(moves), poses, 'the same every time');
  let run = 1, held = 0;
  poses.forEach((p, f) => {
    if (!f) return;
    if (p === poses[f - 1]) { run++; held++; assert.ok(moves[f - 1] < 0.1, `frame ${f} holds a fast pose`); } else { run = 1; assert.equal(p, f, 'on time again after a hold'); }
    assert.ok(run <= 3);
  });
  assert.ok(held > 5);
});

const three = createRequire(new URL('../skills/claymation/package.json', import.meta.url)).resolve('three');
const THREE = await import(pathToFileURL(three.replace('three.cjs', 'three.module.js')).href);

test('drift stays a hair wide, never adds up, leaves the ground alone and flips nothing over', async () => {
  const o = new THREE.Object3D(), plain = new THREE.Object3D(); o.position.y = 1;
  const turn = (x, f) => { x.rotation.y = f / 50 * Math.PI * 2; x.rotation.z = 0.2; };       // all the way round, and never a word about x
  const { scene, hand } = handled({ meta: {}, build: () => ({ update: (t, f) => turn(o, f) }) }), live = await scene.build({}), at = [];
  hand.picked = [o];
  for (let f = 0; f < 500; f++) {
    live.update(0, f % 50); turn(plain, f % 50); at.push(o.position.x);
    assert.ok(Math.hypot(o.position.x, o.position.z) < 0.018); assert.equal(o.position.y, 1); assert.ok(o.quaternion.angleTo(plain.quaternion) < 0.02, `frame ${f}`);
  }
  assert.equal(at[3], at[453], 'the loop closes'); assert.notEqual(at[3], at[4]);
});
