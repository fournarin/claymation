// The stage's clock: every frame of a loop is shot once, in order, whatever the frame rate; and option
// overrides (a lens, a set) change only the fields they name.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..', 'skills', 'claymation');
const require = createRequire(path.join(root, 'package.json'));
const THREE = await import(pathToFileURL(require.resolve('three')).href);
const { createStage } = await import(pathToFileURL(path.join(root, 'assets', 'lib', 'claystage.js')).href);
const gl = require('gl')(64, 36, { preserveDrawingBuffer: true });
const canvas = { width: 64, height: 36, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl };
const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: false });

const recorder = (meta) => {
  const seen = [];
  return { seen, mod: { meta, build: () => ({ update: (t, frame) => seen.push(frame) }) } };
};

for (const fps of [8, 12, 15, 24, 30]) {
  test(`shooting a ${fps} fps loop frame by frame poses each frame once (twice round)`, async () => {
    const seconds = 4, n = seconds * fps;
    const { seen, mod } = recorder({ fps, seconds, loop: true, lens: false });
    const stage = await createStage(mod, { renderer, width: 64, height: 36, headless: true });
    seen.length = 0;
    for (let i = 0; i < 2 * n; i++) stage.pose(i / fps);
    assert.deepEqual(seen, Array.from({ length: 2 * n }, (_, i) => i % n));
  });
}

test('the last frame of a loop is one step before the first, and time past the end wraps', async () => {
  const { seen, mod } = recorder({ fps: 12, seconds: 3, loop: true, lens: false });
  const stage = await createStage(mod, { renderer, width: 64, height: 36, headless: true });
  seen.length = 0;
  for (const t of [3 - 1 / 12, 3, 3 + 1 / 12, -1 / 12, 7.25]) stage.pose(t);
  assert.deepEqual(seen, [35, 0, 1, 35, 15]);
});

test('playing in real time steps through the loop without repeats or gaps', async () => {
  const { seen, mod } = recorder({ fps: 15, seconds: 2, loop: true, lens: false });
  const stage = await createStage(mod, { renderer, width: 64, height: 36, headless: true });
  seen.length = 0;
  for (let i = 0; i < 60 * 4; i++) stage.step(1 / 60);       // four seconds of a 60 Hz screen
  assert.deepEqual(seen, Array.from({ length: 60 }, (_, i) => (i + 1) % 30));
});

test('overriding one lens or set option keeps the scene\'s others', async () => {
  const { mod } = recorder({ lens: { focus: 0.3, band: 0.1 }, set: { backdrop: 0x123456, size: 5 } });
  const stage = await createStage(mod, { renderer, width: 64, height: 36, headless: true, overrides: { lens: { blur: 4 }, set: { size: 8 } } });
  assert.deepEqual(stage.meta.lens, { focus: 0.3, band: 0.1, blur: 4 });
  assert.deepEqual(stage.meta.set, { backdrop: 0x123456, size: 8 });
  const off = await createStage(mod, { renderer, width: 64, height: 36, headless: true, overrides: { lens: false } });
  assert.equal(off.lens, null);
});
