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

const clay = async () => ({
  kit: await import('../skills/claymation/assets/lib/index.js'),
  THREE: await import(pathToFileURL(createRequire(path.join(skill, 'package.json')).resolve('three')).href),
});

// A scene posed by hand, exported with its shapes, and the file read back: { json, play(t), mesh(name) }.
async function shapesBack(scene, pose, meta, options = {}) {
  const require = createRequire(path.join(skill, 'package.json'));
  globalThis.self = globalThis;
  const { GLTFLoader } = await import(pathToFileURL(require.resolve('three/addons/loaders/GLTFLoader.js')).href);
  const { kit: { toGLB }, THREE } = await clay();
  const buf = await toGLB(scene, { stage: { scene, pose, camera: null, meta: { fps: 12, loop: true, still: 0, ...meta } }, shapes: true, ...options });
  const json = JSON.parse(Buffer.from(buf).toString('utf8', 20, 20 + Buffer.from(buf).readUInt32LE(12)));
  const gltf = await new Promise((res, rej) => new GLTFLoader().parse(buf, '', res, rej)), mixer = new THREE.AnimationMixer(gltf.scene);
  for (const clip of gltf.animations) mixer.clipAction(clip).play();
  return { json, bytes: buf.byteLength, play: (t) => mixer.setTime(t), mesh: (name) => gltf.scene.getObjectByName(name) };
}
// The farthest any point of the mesh in the file is from where the scene had it.
function apart(mesh, points) {
  const v = mesh.position.clone(); let most = 0;
  assert.equal(mesh.geometry.attributes.position.count * 3, points.length);
  for (let i = 0; i < points.length / 3; i++) { mesh.getVertexPosition(i, v); most = Math.max(most, Math.abs(v.x - points[i * 3]), Math.abs(v.y - points[i * 3 + 1]), Math.abs(v.z - points[i * 3 + 2])); }
  return most;
}
const targetsOf = (json, name) => json.meshes[json.nodes.find((n) => n.name === name).mesh].primitives[0].targets?.length ?? 0;
const held = (t) => [{}, { squash: 0.8, bend: 0.2 }, { squash: 0.8, bend: 0.2 }, { twist: 0.6 }, {}, { squash: 0.8, bend: 0.2 }][Math.round(t * 12) % 6];

for (const gpu of [false, true]) test(`shapes: a doodle that bends ${gpu ? 'on the graphics card ' : ''}plays back bent, with one target for each new shape`, async () => {
  const { kit, THREE } = await clay();
  const scene = new THREE.Scene(), d = kit.doodle([{ points: Array.from({ length: 33 }, (_, i) => [Math.sin(i * Math.PI / 16) * 0.5, 0.75 + Math.cos(i * Math.PI / 16) * 0.5]), color: 0x3b84cc }], { seed: 3, gpu });
  const rock = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshStandardMaterial()); rock.name = 'rock';
  d.body.mesh.name = 'body'; scene.add(d.group, rock);
  const pose = (t) => d.pose(held(t)), body = d.body.mesh, was = body.geometry.morphAttributes;
  const file = await shapesBack(scene, pose, { seconds: 0.5 });
  assert.equal(targetsOf(file.json, 'body'), 2, 'three shapes in six frames, and the file rests in one of them');
  assert.equal(targetsOf(file.json, 'rock'), 0, 'a mesh that keeps its shape gets none');
  for (const s of file.json.animations[0].samplers) assert.equal(s.interpolation, 'STEP');
  for (let f = 0; f < 6; f++) {
    file.play((f + 0.5) / 12); pose(f / 12); d.group.userData.clayBake?.();
    assert.ok(apart(file.mesh('body'), body.geometry.attributes.position.array) < 1e-4, `frame ${f} is the shape the scene had`);
  }
  file.play(0.5 / 12); assert.ok(apart(file.mesh('body'), body.geometry.attributes.position.array) > 0.01, 'and the frames differ');
  assert.equal(body.geometry.morphAttributes, was); assert.equal(body.geometry.morphTargetsRelative, false);
  assert.ok(!('morphTargetInfluences' in body) && !('morphTargetDictionary' in body), 'the scene is as it was');
  assert.equal(targetsOf((await shapesBack(scene, pose, { seconds: 0.5 }, { shapes: false })).json, 'body'), 0, 'only when asked for');
});

test('shapes: the waves of a sea play back, normals too, in a file that rests between two frames', async () => {
  const { kit, THREE } = await clay();
  const scene = new THREE.Scene(), sea = kit.sea({}); sea.mesh.name = 'sea'; scene.add(sea.mesh);
  const file = await shapesBack(scene, (t) => sea.pose(t), { seconds: 0.5, still: 0.21, loop: false });
  assert.equal(targetsOf(file.json, 'sea'), 6);
  assert.ok(file.json.meshes[0].primitives[0].targets.every((t) => t.POSITION != null && t.NORMAL != null));
  for (let f = 0; f < 5; f++) { file.play((f + 0.5) / 12); sea.pose(f / 12); assert.ok(apart(file.mesh('sea'), sea.mesh.geometry.attributes.position.array) < 1e-4, `frame ${f}`); }
});

test('shapes: a piece that is hidden in the resting pose is in its own shape when it shows', async () => {
  const { kit, THREE } = await clay();
  const scene = new THREE.Scene(), lump = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshStandardMaterial()), group = new THREE.Group();
  lump.name = 'lump'; group.add(lump); scene.add(group);
  const p = lump.geometry.attributes.position, round = p.array.slice(), flat = round.map((x, i) => (i % 3 === 1 ? x / 2 : x));
  const pose = (t) => { const f = Math.round(t * 12); group.visible = f > 0; p.array.set(f === 0 ? round.map((x) => x * (1 + t)) : flat); };
  const file = await shapesBack(scene, pose, { seconds: 0.25 });
  assert.equal(targetsOf(file.json, 'lump'), 1);
  for (const f of [1, 2]) { file.play((f + 0.5) / 12); assert.ok(apart(file.mesh('lump'), flat) < 1e-6); }
});

test('shapes: a scene that bends nothing gives the same file, and new geometry each frame gives one pose', async () => {
  const { kit, THREE } = await clay(), { toGLB } = kit;
  const scene = new THREE.Scene(), ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshStandardMaterial()); scene.add(ball);
  const hop = { scene, pose: (t) => { ball.position.y = Math.round(t * 12) % 2; }, meta: { seconds: 0.5, fps: 12, loop: true } };
  const [without, bending] = [await toGLB(scene, { stage: hop }), await toGLB(scene, { stage: hop, shapes: true })];
  assert.ok(Buffer.from(without).equals(Buffer.from(bending)));
  const file = await shapesBack(scene, (t) => { ball.geometry = new THREE.SphereGeometry(0.2 + t, 12, 8 + Math.round(t * 12)); }, { seconds: 0.25 });
  assert.equal(file.json.meshes[0].primitives[0].targets, undefined);
});

test('shapes: an export that fails part way leaves no targets behind', async () => {
  const { kit, THREE } = await clay();
  const scene = new THREE.Scene(), sea = kit.sea({}), g = sea.mesh.geometry, was = g.morphAttributes; scene.add(sea.mesh);
  const camera = new THREE.PerspectiveCamera(); camera.userData.self = camera;       // camera.clone() cannot copy that
  await assert.rejects(kit.toGLB(scene, { stage: { scene, pose: (t) => sea.pose(t), meta: { seconds: 0.5, fps: 12, loop: true } }, shapes: true, camera }));
  assert.equal(g.morphAttributes, was); assert.deepEqual(Object.keys(was), []); assert.equal(g.morphTargetsRelative, false);
  assert.ok(!('morphTargetInfluences' in sea.mesh) && !('morphTargetDictionary' in sea.mesh)); assert.ok(scene.children.includes(sea.mesh));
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

test('a scene saved as plain .js in a project with no "type" renders without Node warning about it', async () => {
  const { spawnSync } = await import('node:child_process'), dir = fs.mkdtempSync(path.join(tmp, 'typeless-'));
  fs.writeFileSync(path.join(dir, 'package.json'), '{ "name": "mine" }'); fs.copyFileSync(path.join(skill, 'assets/scenes/bunny.js'), path.join(dir, 'bunny.js'));
  const r = spawnSync(process.execPath, [render, path.join(dir, 'bunny.js'), '--still', '0.5', '--width', '320', '--out', path.join(dir, 'bunny')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr); assert.ok(fs.existsSync(path.join(dir, 'bunny.png')));
  assert.doesNotMatch(r.stderr, /MODULE_TYPELESS|Reparsing as ES module/);
});

test('weather stays out of an export, and the piece it falls on comes along', async () => {
  const require = createRequire(path.join(skill, 'package.json'));
  const THREE = await import(pathToFileURL(require.resolve('three')).href);
  const { toOBJ, toGLB } = await import('../skills/claymation/assets/lib/clayexport.js'), { weather } = await import('../skills/claymation/assets/lib/clayfx.js');
  const scene = new THREE.Scene(), hat = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()), sky = weather('snow', { seconds: 2 }); hat.name = 'hat'; hat.add(sky); scene.add(hat);
  assert.deepEqual(toOBJ(scene).obj.match(/^o .*/gm), ['o hat_0']);
  const glb = Buffer.from(await toGLB(scene)), json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString());
  assert.equal(json.meshes.length, 1); assert.equal(json.extensionsRequired, undefined); assert.equal(sky.children[0].visible, true);
});

test('OBJ keeps line breaks, colours and face indices across large and mirrored pieces', async () => {
  const require = createRequire(path.join(skill, 'package.json'));
  const THREE = await import(pathToFileURL(require.resolve('three')).href);
  const { toOBJ } = await import('../skills/claymation/assets/lib/clayexport.js');
  const scene = new THREE.Scene();
  const geo = new THREE.BufferGeometry();
  const count = 4101;
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3));
  const flat = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xff0000 }));
  flat.name = 'red piece';
  scene.add(flat);
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3));
  tri.setAttribute('color', new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1], 3));
  tri.setIndex([0, 1, 2]);
  tri.computeVertexNormals();
  const coloured = new THREE.Mesh(tri, new THREE.MeshBasicMaterial({ vertexColors: true }));
  coloured.scale.x = -1;
  scene.add(coloured);
  const { obj, mtl } = toOBJ(scene, { name: 'test', scale: 2 });
  const lines = obj.split('\n');
  assert.equal(lines.length, 2 + 2 + count + count / 3 + 2 + 3 + 3 + 1 + 1);
  assert.equal(lines[2], 'o red_piece_0');
  assert.ok(lines.slice(4, 4 + count).every(l => l === 'v 0.00000 0.00000 0.00000 1.0000 0.0000 0.0000'));
  assert.equal(lines.at(-11), 'f 4099 4100 4101');
  assert.equal(lines.at(-7), 'v -2.00000 0.00000 0.00000 0.0000 1.0000 0.0000');
  assert.deepEqual(lines.slice(-2), ['f 4102//1 4104//3 4103//2', '']);
  assert.ok(mtl.endsWith('illum 2\n'));
});
