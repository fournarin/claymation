// GLB and OBJ export, run the way people will run it: render.mjs on real scenes, then the files read back.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const skill = path.resolve(import.meta.dirname, '..', 'skills', 'claymation');
const render = path.join(skill, 'scripts', 'render.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-export-'));
const run = (...a) => execFileSync(process.execPath, [render, ...a], { encoding: 'utf8' });

// The JSON chunk of a .glb, after checking the container is well formed.
function readGLB(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('utf8', 0, 4), 'glTF');
  assert.equal(b.readUInt32LE(4), 2, 'glTF 2.0');
  assert.equal(b.readUInt32LE(8), b.length, 'the header gives the file length');
  const jsonLen = b.readUInt32LE(12);
  assert.equal(b.toString('utf8', 16, 20), 'JSON');
  const json = JSON.parse(b.toString('utf8', 20, 20 + jsonLen));
  const binLen = b.readUInt32LE(20 + jsonLen);
  assert.equal(json.buffers[0].byteLength, binLen);
  return { json, b };
}

test('--glb writes a glTF with every piece, the camera and the loop as stop-motion keys', () => {
  const out = path.join(tmp, 'starter');
  assert.match(run(path.join(skill, 'assets/scenes/starter.js'), '--glb', '--out', out), /2 s of motion at 12 fps/);
  const { json } = readGLB(`${out}.glb`);
  assert.ok(json.meshes.length >= 10, 'the pieces are there');
  assert.ok(!json.extensionsUsed?.includes('KHR_lights_punctual'), 'no lights');
  assert.equal(json.cameras?.length, 1, 'the camera the scene is framed with');
  assert.ok(json.materials.some((m) => m.extensions?.KHR_materials_sheen), 'clay keeps its sheen');
  assert.ok(json.meshes.some((m) => m.primitives[0].attributes.COLOR_0 != null), 'baked shadow as vertex colours');
  const [anim] = json.animations;
  assert.ok(anim.channels.length > 0);
  for (const s of anim.samplers) assert.equal(s.interpolation, 'STEP', 'moves on twos, never smoothly');
  const times = json.accessors[anim.samplers[0].input];
  assert.equal(times.count, 2 * 12 + 1, 'a key per frame, and one to close the loop');
  assert.ok(Math.abs(times.max[0] - 2) < 1e-6, 'the clip lasts the whole loop');
  // No working state of the scene leaks into the file.
  for (const n of json.nodes) assert.equal(n.extras, undefined);
});

test('--at exports one pose with no motion, and --set brings the backdrop', () => {
  const out = path.join(tmp, 'still');
  run(path.join(skill, 'assets/scenes/starter.js'), '--glb', '--at', '0.5', '--out', out);
  const still = readGLB(`${out}.glb`).json;
  assert.equal(still.animations, undefined);
  run(path.join(skill, 'assets/scenes/starter.js'), '--glb', '--at', '0.5', '--set', '--out', `${out}-set`);
  assert.equal(readGLB(`${out}-set.glb`).json.meshes.length, still.meshes.length + 1, 'one more mesh: the sweep');
});

test('a piece that is hidden at first is kept and shown by its keys (lily pond ripples)', () => {
  const out = path.join(tmp, 'lily');
  run(path.join(skill, 'assets/scenes/lily-pond.js'), '--glb', '--out', out);
  const { json, b } = readGLB(`${out}.glb`);
  const bin = b.subarray(20 + b.readUInt32LE(12) + 8);
  // Some scale track must go to zero and back: that is how glTF hides a piece.
  const scaleSamplers = json.animations[0].channels.filter((c) => c.target.path === 'scale').map((c) => json.animations[0].samplers[c.sampler]);
  const hides = scaleSamplers.some((s) => {
    const acc = json.accessors[s.output], view = json.bufferViews[acc.bufferView];
    const v = new Float32Array(bin.buffer.slice(bin.byteOffset + (view.byteOffset || 0), bin.byteOffset + (view.byteOffset || 0) + view.byteLength));
    return v.some((x) => x === 0) && v.some((x) => x > 0);
  });
  assert.ok(hides);
});

test('the exported file loads back in three.js, posed as the scene was', async () => {
  const require = createRequire(path.join(skill, 'package.json'));
  globalThis.self = globalThis;
  const { GLTFLoader } = await import(pathToFileURL(require.resolve('three/addons/loaders/GLTFLoader.js')).href);
  const THREE = await import(pathToFileURL(require.resolve('three')).href);
  const file = fs.readFileSync(path.join(tmp, 'starter.glb'));
  const gltf = await new Promise((res, rej) => new GLTFLoader().parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '', res, rej));
  const mixer = new THREE.AnimationMixer(gltf.scene);
  mixer.clipAction(gltf.animations[0]).play();
  // The starter's bird hops: its group is higher at the top of the hop than at the start.
  const heights = [0, 0.5].map((t) => { mixer.setTime(t); gltf.scene.updateMatrixWorld(true); return new THREE.Box3().setFromObject(gltf.scene.children[0].children.find((c) => c.children.length >= 4) || gltf.scene).max.y; });
  assert.ok(heights[1] > heights[0] + 0.1, `the bird is up in the air at 0.5 s (${heights.map((h) => h.toFixed(2))})`);
});

test('--obj writes a posed frame with colours baked into the vertices and a material file', () => {
  const out = path.join(tmp, 'letters');
  run(path.join(skill, 'assets/scenes/clay-letters.js'), '--obj', '--at', '0', '--out', out);
  const obj = fs.readFileSync(`${out}.obj`, 'utf8'), mtl = fs.readFileSync(`${out}.mtl`, 'utf8');
  assert.match(obj, /^mtllib letters\.mtl$/m);
  const v = obj.split('\n').filter((l) => l.startsWith('v '));
  const vn = obj.split('\n').filter((l) => l.startsWith('vn '));
  const f = obj.split('\n').filter((l) => l.startsWith('f '));
  assert.ok(v.length > 10000 && f.length > 10000);
  assert.ok(v.every((l) => l.split(' ').length === 7), 'every vertex carries a colour');
  // Every face points at vertices and normals that exist.
  let maxV = 0, maxN = 0;
  for (const l of f) for (const c of l.slice(2).split(' ')) { const [a, , n] = c.split('/').map(Number); maxV = Math.max(maxV, a); maxN = Math.max(maxN, n); }
  assert.equal(maxV, v.length); assert.equal(maxN, vn.length);
  const used = new Set(obj.split('\n').filter((l) => l.startsWith('usemtl ')).map((l) => l.slice(7)));
  for (const m of used) assert.match(mtl, new RegExp(`^newmtl ${m}$`, 'm'));
  // The red H is in there: some vertex is clearly red.
  assert.ok(v.some((l) => { const [, , , , r, g, b] = l.split(' ').map(Number); return r > 0.6 && g < 0.4 && b < 0.4; }));
});
