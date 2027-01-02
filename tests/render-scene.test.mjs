// render.mjs: a mistyped scene path or option is one readable line; a broken scene keeps Node's diagnostic.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const render = path.join(root, 'skills', 'claymation', 'scripts', 'render.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-scene-'));
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

const run = (...args) => spawnSync(process.execPath, [render, ...args], { encoding: 'utf8' });

test('a mistyped scene path prints one line with the missing path and exits 1', () => {
  const missing = path.join(tmp, 'nope.js');
  const result = run(missing, '--still', '0');
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.equal(result.stderr.trim(), `Scene file not found: ${missing}`);
});

test('a syntax error in an existing scene keeps the full Node diagnostic', () => {
  const broken = path.join(tmp, 'broken-scene.js');
  fs.writeFileSync(broken, 'export const meta = {\n');
  const result = run(broken, '--still', '0');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /SyntaxError/);
  assert.match(result.stderr, /broken-scene\.js/);
  assert.doesNotMatch(result.stderr, /Scene file not found/);
});

test('a frame-counted scene cuts on --still and keeps its declared duration', () => {
  const scene = path.join(tmp, 'sequence.mjs');
  const out = path.join(tmp, 'sequence-still');
  fs.writeFileSync(scene, `
    export const meta = { size: [64, 36], fps: 2, loop: false, lens: false, set: { sweep: false } };
    export const shots = [
      { frames: 1, build({ THREE, scene }) { scene.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial({ color: 0xff0000 }))); } },
      { frames: 1, build({ THREE, scene }) { scene.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial({ color: 0x00ff00 }))); } },
    ];
  `);
  const result = run(scene, '--still', 'end', '--seconds', '9', '--size', '64x36', '--nolens', '--fast', '--out', out);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /at 0\.500 s/);
  assert.ok(fs.existsSync(`${out}.png`));
});

test('a misspelled option stops with one line and a suggestion', () => {
  const scene = path.join(root, 'skills', 'claymation', 'assets', 'scenes', 'bunny.js');
  for (const [typo, meant] of [['--szie', '--size'], ['--sill', '--still']]) {
    const result = run(scene, typo, '4k');
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr.trim(), `Unknown option ${typo}. Did you mean ${meant}?`);
  }
  const far = run(scene, '--banana');
  assert.equal(far.status, 1);
  assert.equal(far.stderr.trim(), 'Unknown option --banana.');
});

test('known options, negative numbers and 1280x720 are not rejected', () => {
  // A missing scene proves option checking passed: it fails later, on the path.
  const missing = path.join(tmp, 'nope.js');
  const result = run(missing, '--still', '-1', '--size', '1280x720', '--grain', '-0.5', '--crop', '0,0,10,10');
  assert.equal(result.status, 1);
  assert.equal(result.stderr.trim(), `Scene file not found: ${missing}`);
  const eqForm = run(missing, '--size=4k', '--still=0');
  assert.equal(eqForm.stderr.trim(), `Scene file not found: ${missing}`);
});
