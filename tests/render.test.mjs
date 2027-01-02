// Headless renderer, parallel sculpting, and post-processing regression tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import readline from 'node:readline';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const skill = path.join(root, 'skills', 'claymation');
const req = createRequire(path.join(skill, 'package.json'));
const { PNG } = req('pngjs');
const load = (f) => import(pathToFileURL(f).href);
const THREE = await load(req.resolve('three').replace(/three\.cjs$/, 'three.module.js'));
const kit = await load(path.join(skill, 'assets', 'lib', 'claykit.js'));
const { clayLens } = await load(path.join(skill, 'assets', 'lib', 'claypost.js'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-render-test-'));
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

const render = (scene, ...args) => execFileSync(
  process.execPath,
  [path.join(skill, 'scripts/render.mjs'), scene, ...args],
  { encoding: 'utf8', stdio: 'pipe' },
);
const bunny = path.join(skill, 'assets/scenes/bunny.js');
test('--stats counts every copy of an instanced mesh, none of a hidden one, and sizes the nearest', () => {
  const sky = path.join(tmp, 'sky.mjs');
  fs.writeFileSync(sky, `
export const meta = { seconds: 4, size: [960, 540] };
export function build({ kit, scene, camera }) {
  scene.add(kit.weather('snow', { seconds: 4, size: 10 }));
  const hail = kit.weather('hail', { seconds: 4 }); hail.visible = false; scene.add(hail);
  camera.position.set(0, 2, 50); camera.lookAt(0, 2, 0);
  return { update() {} };
}
`);
  const out = render(sky, '--stats'), drawn = out.slice(out.indexOf('most triangles drawn:'));
  assert.match(drawn, /k tris +snow .*\(x220\)/); assert.doesNotMatch(drawn, /hail/, 'hidden, so not drawn');
  assert.doesNotMatch(out, /finer than the screen/, 'the flakes are ten times the size of the mesh they are copies of');
});
test('a file without build() and a directory both give one clear scene error', () => {
  const noBuild = path.join(tmp, 'not-a-scene.mjs');
  fs.writeFileSync(noBuild, 'export const meta = { seconds: 1 };\n');

  for (const [target, expected] of [
    [noBuild, `Not a claymation scene: ${noBuild}. A scene must export function build(ctx).`],
    [tmp, `Scene path is a directory, not a scene file: ${tmp}. A scene must export function build(ctx).`],
  ]) {
    let err;
    try {
      render(target, '--still', '0', '--out', path.join(tmp, 'invalid-scene'));
    } catch (e) {
      err = e;
    }
    assert.ok(err, `expected ${target} to fail`);
    assert.equal(err.status, 1);
    assert.equal(err.stderr, `${expected}\n`);
  }
});


test('--nolens renders tone-mapped sRGB brightness, not dark linear values', () => {
  const withLens = path.join(tmp, 'with-lens'), noLens = path.join(tmp, 'no-lens');
  render(bunny, '--size', '160x120', '--still', '0.5', '--grain', '0', '--out', withLens);
  render(bunny, '--size', '160x120', '--still', '0.5', '--nolens', '--out', noLens);
  const a = PNG.sync.read(fs.readFileSync(`${withLens}.png`));
  const b = PNG.sync.read(fs.readFileSync(`${noLens}.png`));
  const mean = (p) => { let s = 0; for (let i = 0; i < p.data.length; i += 4) s += p.data[i] + p.data[i + 1] + p.data[i + 2]; return s / (p.data.length / 4) / 3; };
  const ma = mean(a), mb = mean(b);
  assert.ok(Math.abs(ma - mb) < 10, `expected --nolens mean (${mb.toFixed(1)}) near lens mean (${ma.toFixed(1)})`);
  for (let i = 3; i < b.data.length; i += 4) assert.equal(b.data[i], 255);
});

test('a scene with meta.lens = false keeps the lens off on WebGL2', () => {
  const sceneFile = path.join(tmp, 'nolens-scene.mjs');
  fs.writeFileSync(sceneFile, `
export const meta = { size: [160, 120], seconds: 1, lens: false, set: { backdrop: 0xf3c871 } };
export function build({ kit, scene, camera, aspect }) {
  kit.frame(camera, aspect, { target: [0, 0.4, 0], dir: [0, 0.2, 1], width: 2, height: 1.5 });
  scene.add(kit.piece(kit.sd.sphere(0, 0.4, 0, 0.3), [-0.4, 0, -0.4, 0.4, 0.8, 0.4], 0xf58aa5, { detail: 24, lumps: 0 }));
}
`);
  const aOut = path.join(tmp, 'meta-nolens'), bOut = path.join(tmp, 'flag-nolens');
  render(sceneFile, '--still', '0', '--out', aOut);
  render(sceneFile, '--still', '0', '--nolens', '--out', bOut);
  const a = PNG.sync.read(fs.readFileSync(`${aOut}.png`)).data;
  const b = PNG.sync.read(fs.readFileSync(`${bOut}.png`)).data;
  assert.deepEqual(a, b, 'meta.lens = false matches explicit --nolens');
});

test('--sheet 4 zero-fills unused cells and --crop without --still does not crash', () => {
  const out = path.join(tmp, 'sheet4');
  render(bunny, '--size', '180x120', '--sheet', '4', '--crop', '0,0,50,50', '--out', out);
  const img = PNG.sync.read(fs.readFileSync(`${out}-sheet.png`));
  // Bottom-right cell (col 2, row 1) is unused for n=4 (3x2 grid) and must be all zero bytes.
  const tw = Math.floor(180 / 3), th = Math.floor(120 / 3);
  for (let y = th; y < img.height; y++) {
    for (let x = tw * 2; x < img.width; x++) {
      const o = (y * img.width + x) * 4;
      assert.equal(img.data[o] | img.data[o + 1] | img.data[o + 2] | img.data[o + 3], 0, 'unused sheet cell is zero');
    }
  }
});

test('--frames writes PNG sequence without mp4, and --workers 2 matches --workers 1', () => {
  const f1 = path.join(tmp, 'w1'), f2 = path.join(tmp, 'w2');
  render(bunny, '--size', '160x120', '--seconds', '0.75', '--fps', '12', '--grain', '0', '--frames', '--workers', '1', '--out', f1);
  render(bunny, '--size', '160x120', '--seconds', '0.75', '--fps', '12', '--grain', '0', '--frames', '--workers', '2', '--out', f2);
  assert.ok(!fs.existsSync(`${f1}.mp4`), '--frames alone does not write an mp4');
  for (let i = 0; i < 9; i++) {
    const name = `f${String(i).padStart(4, '0')}.png`;
    const a = PNG.sync.read(fs.readFileSync(path.join(`${f1}-frames`, name))).data;
    const b = PNG.sync.read(fs.readFileSync(path.join(`${f2}-frames`, name))).data;
    assert.deepEqual(a, b, `frame ${i} matches across --workers 1 and --workers 2`);
  }
});

test('invalid --ss, --workers, --fps, --mp4-fps, --seconds, --grain, and --sheet exit with an error', () => {
  for (const bad of [['--ss', '0'], ['--ss', '1.5'], ['--ss', '9'], ['--workers', '0'], ['--fps', 'abc'], ['--fps'], ['--mp4-fps', '0'], ['--mp4-fps', '29.97'], ['--mp4-fps', 'abc'], ['--mp4-fps'], ['--seconds', '0'], ['--seconds'], ['--grain', 'abc'], ['--grain'], ['--sheet', '0']]) {
    assert.throws(() => render(bunny, '--size', '160x120', '--still', '0', ...bad, '--out', path.join(tmp, 'bad')));
  }
});

test('invalid --at, --scale, and --gif-width stop before writing anything and name the option', () => {
  for (const [args, flag] of [
    [['--obj', '--at', 'abc'], '--at'],
    [['--obj', '--at'], '--at'],
    [['--obj', '--at', 'NaN'], '--at'],
    [['--obj', '--scale', 'abc'], '--scale'],
    [['--obj', '--scale', '0'], '--scale'],
    [['--obj', '--scale', '-1'], '--scale'],
    [['--obj', '--scale'], '--scale'],
    [['--still', '0', '--gif-width', 'abc'], '--gif-width'],
    [['--still', '0', '--gif-width'], '--gif-width'],
    [['--still', '0', '--width', 'abc'], '--width'],
  ]) {
    const outDir = path.join(tmp, `bad-${flag.slice(2)}-${Math.random().toString(36).slice(2, 8)}`);
    const out = path.join(outDir, 'model');
    let err;
    try {
      render(bunny, '--size', '160x120', ...args, '--out', out);
    } catch (e) {
      err = e;
    }
    assert.ok(err, `expected ${args.join(' ')} to fail`);
    assert.equal(err.status, 1, `expected exit code 1 for ${args.join(' ')}`);
    assert.match(err.stderr, new RegExp(`^${flag} must be`));
    assert.equal(fs.existsSync(outDir), false, `expected nothing written for ${args.join(' ')}`);
  }
});

test('--clear --frames writes transparent PNG frames without webp or mp4', () => {
  const out = path.join(tmp, 'clear-frames');
  render(bunny, '--size', '120x90', '--seconds', '0.25', '--fps', '8', '--clear', '--frames', '--out', out);
  assert.ok(!fs.existsSync(`${out}.webp`), '--clear --frames does not write a webp');
  assert.ok(!fs.existsSync(`${out}.mp4`), '--clear --frames does not write an mp4');
  const frame0 = PNG.sync.read(fs.readFileSync(path.join(`${out}-frames`, 'f0000.png')));
  // Top-left corner is empty background and must be transparent.
  assert.equal(frame0.data[3], 0, 'background corner alpha is 0');
});

test('sculpt() WASM SIMD128 and JS JIT+parallel match uncompiled closure across all ops', async () => {
  const { sd, op, handmade, sculpt, sculpted, sea } = kit;
  const openEdges = (g) => {
    const idx = g.index.array, count = new Map();
    for (let t = 0; t < idx.length; t += 3) {
      for (const [a, b] of [[idx[t], idx[t + 1]], [idx[t + 1], idx[t + 2]], [idx[t + 2], idx[t]]]) {
        const key = a < b ? `${a},${b}` : `${b},${a}`;
        count.set(key, (count.get(key) || 0) + 1);
      }
    }
    let open = 0;
    for (const n of count.values()) if (n !== 2) open++;
    return open;
  };
  const assertSameGeo = (f, bounds, opts, label) => {
    const plain = (x, y, z) => f(x, y, z);
    const prevWasm = process.env.CLAY_SCULPT_WASM, prevCache = process.env.CLAY_SCULPT_CACHE;
    process.env.CLAY_SCULPT_CACHE = '0';
    try {
      // 1. JS JIT + parallel fallback matches uncompiled closure bit-for-bit.
      process.env.CLAY_SCULPT_WASM = '0';
      const gJs = sculpt(f, bounds, opts);
      const gPlain = sculpt(plain, bounds, opts);
      for (const attr of Object.keys(gPlain.attributes)) {
        assert.deepEqual(gJs.attributes[attr].array, gPlain.attributes[attr].array, `${label} (JS): ${attr}`);
      }
      assert.deepEqual(gJs.index.array, gPlain.index.array, `${label} (JS): index`);

      // 2. WASM SIMD128 (f32x4) matches FP64 topology (no open holes) and stays within FP32 tolerance.
      delete process.env.CLAY_SCULPT_WASM;
      const gWasm = sculpt(f, bounds, opts);
      assert.equal(openEdges(gWasm), openEdges(gPlain), `${label} (WASM): topology edge counts match reference`);
      assert.equal(Boolean(gWasm.attributes.color), Boolean(gPlain.attributes.color), `${label} (WASM): color attribute presence`);
      assert.ok(Math.abs(gWasm.attributes.position.count - gPlain.attributes.position.count) <= Math.max(4, gPlain.attributes.position.count * 0.005), `${label} (WASM): vertex count`);
      if (gWasm.attributes.position.count === gPlain.attributes.position.count) {
        const pA = gWasm.attributes.position.array, pB = gPlain.attributes.position.array;
        const nA = gWasm.attributes.normal.array, nB = gPlain.attributes.normal.array;
        let maxP = 0, maxN = 0;
        for (let i = 0; i < pA.length; i++) {
          maxP = Math.max(maxP, Math.abs(pA[i] - pB[i]));
          maxN = Math.max(maxN, Math.abs(nA[i] - nB[i]));
        }
        assert.ok(maxP < 2e-4, `${label} (WASM): max pos diff ${maxP}`);
        assert.ok(maxN < 3e-3, `${label} (WASM): max normal diff ${maxN}`);
        if (gPlain.attributes.color) {
          const cA = gWasm.attributes.color.array, cB = gPlain.attributes.color.array;
          let maxC = 0;
          for (let i = 0; i < cA.length; i++) maxC = Math.max(maxC, Math.abs(cA[i] - cB[i]));
          assert.ok(maxC < 2e-3, `${label} (WASM): max ao diff ${maxC}`);
        }
      }
    } finally {
      if (prevWasm === undefined) delete process.env.CLAY_SCULPT_WASM; else process.env.CLAY_SCULPT_WASM = prevWasm;
      if (prevCache === undefined) delete process.env.CLAY_SCULPT_CACHE; else process.env.CLAY_SCULPT_CACHE = prevCache;
    }
  };

  // Exercise parallel pool (>150k grid cells), ao=1, handmade + dents + flats, and carve with ellipsoid.
  const fMain = handmade(
    op.carve(0.03,
      op.blend(0.06,
        op.union(sd.sphere(0, 0.25, 0, 0.22), sd.ellipsoid(0.18, 0.25, 0, 0.16, 0.12, 0.14)),
        sd.capsule([-0.2, 0.2, 0], [0.2, 0.35, 0], 0.08, 0.05),
      ),
      op.union(sd.box(0, 0.32, 0.18, 0.1, 0.06, 0.06, 0.015), sd.ellipsoid(0, 0.22, -0.15, 0.12, 0.08, 0.08)),
    ),
    { seed: 7, size: 0.25, amount: 0.01, dents: 2, dentSize: 0.1, flats: 2, bounds: [-0.45, 0, -0.45, 0.45, 0.6, 0.45] },
  );
  assertSameGeo(fMain, [-0.45, 0, -0.45, 0.45, 0.6, 0.45], { detail: 64, ao: 1, floor: 0 }, 'main+parallel');

  // Exercise every remaining AST primitive, transform, and modifier (pure WASM + ext closure + ao=0).
  const fAllPure = op.union(
    op.move(op.rotateX(op.rotateY(op.rotateZ(
      op.intersect(sd.torus(0, 0.2, 0, 0.16, 0.05), sd.cylinder(0, 0.02, 0, 0.22, 0.36, 0.02)),
      0.15), -0.2), 0.3), 0.05, 0.02, -0.03),
    op.scale(op.squash(op.inflate(op.skin(sd.cone(0, 0.02, 0, 0.14, 0.04, 0.32, 0.01), sd.sphere(0, 0.16, 0, 0.18), 0.02, 0.02), 0.01), 0.9, 0.02), 1.05, 0.95, 1.0),
    op.noise(op.folds(sd.drop(0.15, 0.05, 0, 0.1, 0.03, 0.22), [1, 0, 0], 0.12, 0.01, 3), 14, 0.008, 5),
    sd.coil([[-0.18, 0.05, 0], [-0.14, 0.15, 0.06], [-0.1, 0.25, -0.04]], 0.028, 0.018),
    sd.spiral(0, 0.22, 0.15, 0.02, 0.1, 0.018),
  );
  assertSameGeo(fAllPure, [-0.35, 0, -0.35, 0.35, 0.45, 0.35], { detail: 28, ao: 0 }, 'all-ops-pure');
  const extLeaf = (x, y, z) => Math.hypot(x - 0.1, y - 0.2, z) - 0.08;
  assertSameGeo(op.union(fAllPure, extLeaf), [-0.35, 0, -0.35, 0.35, 0.45, 0.35], { detail: 28, ao: 0 }, 'all-ops+ext');

  // Rotation of op.intersect must preserve exact Euclidean AABB pruning in union/blend/carve/inflate.
  const ia = sd.box(0, 0, 0, 1, 10, 10, 0.01), ib = sd.box(0, 0, 0, 10, 1, 10, 0.01);
  const rotI = op.rotateZ(op.intersect(ia, ib), Math.PI / 4);
  assertSameGeo(op.union(sd.sphere(2.18, 0, 0, 0.05), op.inflate(rotI, 0.5)), [-2.4, -2.4, -1.2, 2.4, 2.4, 1.2], { detail: 16, ao: 0 }, 'rotate-intersect-union');
  assertSameGeo(op.blend(0.5, sd.sphere(2.2, 0, 0, 0.1), rotI), [-2.4, -2.4, -1.2, 2.4, 2.4, 1.2], { detail: 16, ao: 1 }, 'rotate-intersect-blend');
  assertSameGeo(op.carve(0.5, sd.sphere(2.2, 0, 0, 0.2), rotI), [-2.4, -2.4, -1.2, 2.4, 2.4, 1.2], { detail: 16, ao: 0 }, 'rotate-intersect-carve');

  // Reversed-radii spiral, negative-k blend, k=0 hard seams, zero-length capsule, and fractional noise seed.
  assertSameGeo(op.union(sd.sphere(-0.22, 0, 0, 0.05), sd.spiral(0, 0, 0, 0.3, 0.05, 0.03)), [-0.4, -0.1, -0.4, 0.4, 0.1, 0.4], { detail: 24, ao: 0 }, 'spiral-reversed-radii');
  assertSameGeo(op.blend(-0.5, sd.sphere(-0.3, 0, 0, 0.2), sd.sphere(0.3, 0, 0, 0.2)), [-0.6, -0.3, -0.3, 0.6, 0.3, 0.3], { detail: 20, ao: 0 }, 'blend-neg-k');
  assertSameGeo(
    op.skin(
      op.carve(0, op.blend(0, sd.sphere(0, 0, 0, 0.22), sd.capsule([0.1, 0, 0], [0.1, 0, 0], 0.14)), sd.box(0.15, 0, 0, 0.08, 0.08, 0.08, 0.01)),
      sd.sphere(0, 0, 0, 0.25), 0.02, 0,
    ),
    [-0.35, -0.35, -0.35, 0.35, 0.35, 0.35], { detail: 24, ao: 0 }, 'k0-and-zero-capsule',
  );
  assertSameGeo(op.noise(sd.sphere(0, 0, 0, 0.2), 10, 0.015, 1.5), [-0.3, -0.3, -0.3, 0.3, 0.3, 0.3], { detail: 24, ao: 0 }, 'fractional-noise-seed');

  // Empty mesh on single-threaded WASM with ao > 0 must still attach a 0-length color attribute (matching JS/parallel).
  const gEmpty = sculpt(sd.sphere(10, 10, 10, 0.2), [-0.3, -0.3, -0.3, 0.3, 0.3, 0.3], { detail: 20, ao: 1 });
  assert.equal(gEmpty.attributes.position.count, 0);
  assert.ok(gEmpty.attributes.color && gEmpty.attributes.color.count === 0, 'empty WASM mesh keeps color attribute when ao > 0');

  // Opt-in CLAY_SCULPT_CACHE=1 returns isolated copies and separates keys by params/backend while skipping ext closures.
  const prevCacheEnv = process.env.CLAY_SCULPT_CACHE;
  process.env.CLAY_SCULPT_CACHE = '1';
  try {
    const sph = sd.sphere(0, 0, 0, 0.2);
    const bSph = [-0.3, -0.3, -0.3, 0.3, 0.3, 0.3];
    const ga = sculpt(sph, bSph, { detail: 20, ao: 1 });
    ga.attributes.position.array[0] = 999; // mutate returned buffer
    const gb = sculpt(sph, bSph, { detail: 20, ao: 1 });
    assert.notEqual(gb.attributes.position.array[0], 999, 'cache hit returns isolated TypedArray copy');
    const gc = sculpt(sph, bSph, { detail: 20, ao: 0 });
    assert.equal(gc.attributes.color, undefined, 'cache separates ao=0 vs ao=1');
    let extCalls = 0;
    const extCounted = (x, y, z) => { extCalls++; return Math.hypot(x, y, z) - 0.2; };
    sculpt(extCounted, bSph, { detail: 12, ao: 0 });
    const afterFirst = extCalls;
    sculpt(extCounted, bSph, { detail: 12, ao: 0 });
    assert.ok(extCalls > afterFirst, 'ext closure is never cached by sculptCache');
  } finally {
    if (prevCacheEnv === undefined) delete process.env.CLAY_SCULPT_CACHE; else process.env.CLAY_SCULPT_CACHE = prevCacheEnv;
  }

  // Float32 reciprocal overflow (tiny capsule/carve/blend) must fall back to JS cleanly with finite vertices.
  const tinyCap = sculpt(sd.capsule([0, 0, 0], [1e-22, 0, 0], 0.2), [-0.3, -0.3, -0.3, 0.3, 0.3, 0.3], { detail: 16, ao: 0 });
  assert.ok(tinyCap.attributes.position.count > 100);
  assert.equal(openEdges(tinyCap), 0);
  for (const v of tinyCap.attributes.position.array) assert.ok(Number.isFinite(v), 'tiny capsule position finite');
  const tinyCarve = sculpt(op.carve(1e-40, sd.sphere(0, 0, 0, 0.22), sd.sphere(0.14, 0, 0, 0.14)), [-0.3, -0.3, -0.3, 0.3, 0.3, 0.3], { detail: 16, ao: 0 });
  assert.ok(tinyCarve.attributes.position.count > 100);
  for (const v of tinyCarve.attributes.position.array) assert.ok(Number.isFinite(v), 'tiny carve position finite');

  // Shared-node DAG (> 2000 expanded nodes) must hit node budget in isPureAst without hanging JSON.stringify.
  let dag = sd.sphere(0, 0, 0, 0.2);
  for (let i = 0; i < 12; i++) dag = op.union(dag, op.move(dag, 0.001, 0, 0));
  const prevDagCache = process.env.CLAY_SCULPT_CACHE;
  process.env.CLAY_SCULPT_CACHE = '1';
  try {
    const tDag0 = performance.now();
    const gDag = sculpt(dag, [-0.3, -0.3, -0.3, 0.3, 0.3, 0.3], { detail: 4, ao: 0 });
    assert.ok(performance.now() - tDag0 < 1000, 'DAG hits node budget without hang');
    assert.ok(gDag.attributes.position.count > 0);
  } finally {
    if (prevDagCache === undefined) delete process.env.CLAY_SCULPT_CACHE; else process.env.CLAY_SCULPT_CACHE = prevDagCache;
  }

  // Meshes with <= 65535 vertices must use Uint16Array indices (WebGL1 compatible) in both WASM and JS.
  const gSmallWasm = sculpt(sd.sphere(0, 0, 0, 0.2), [-0.3, -0.3, -0.3, 0.3, 0.3, 0.3], { detail: 24, ao: 0 });
  assert.ok(gSmallWasm.index.array instanceof Uint16Array, 'WASM small mesh uses Uint16Array index');
  assert.ok(gSmallWasm.attributes.position.count > 100);
  const gSmallPlain = sculpt((x, y, z) => Math.hypot(x, y, z) - 0.2, [-0.3, -0.3, -0.3, 0.3, 0.3, 0.3], { detail: 24, ao: 0 });
  assert.ok(gSmallPlain.index.array instanceof Uint16Array, 'JS small mesh uses Uint16Array index');

  // Large vidCells (> 3.1M fixed region) followed by a normal sculpt must never corrupt fixed vid table.
  const gHuge = sculpt(sd.sphere(0, 0, 0, 0.3), [-0.5, -0.5, -0.5, 0.5, 0.5, 0.5], { detail: 148, maxSamples: 3.6e6, ao: 0 });
  assert.ok(gHuge.attributes.position.count > 10000);
  const gAfterHuge = sculpt(sd.sphere(0, 0, 0, 0.2), [-0.3, -0.3, -0.3, 0.3, 0.3, 0.3], { detail: 28, ao: 0 });
  assert.equal(openEdges(gAfterHuge), 0, 'post-huge sculpt has intact topology');
  for (let i = 0; i < gAfterHuge.index.array.length; i++) {
    assert.ok(gAfterHuge.index.array[i] < gAfterHuge.attributes.position.count, 'post-huge index in bounds');
  }

  // Non-numeric / injection-like parameters must never execute code.
  globalThis.__clayInjected = false;
  try {
    const poisoned = sd.sphere('0); globalThis.__clayInjected = true; (0', 0, 0, 0.2);
    sculpt(poisoned, [-0.3, -0.3, -0.3, 0.3, 0.3, 0.3], { detail: 12, ao: 0 });
    assert.equal(globalThis.__clayInjected, false);
  } finally {
    delete globalThis.__clayInjected;
  }

  // async sculpted() records across await, replays cleanly, and isolates concurrent calls.
  const b1 = [-0.25, -0.25, -0.25, 0.25, 0.25, 0.25];
  const b2 = [-0.3, -0.3, -0.3, 0.3, 0.3, 0.3];
  const w1 = {}, w2 = {};
  const [g1, g2] = await Promise.all([
    sculpted(w1, async () => {
      await new Promise((r) => setTimeout(r, 10));
      return sculpt(sd.sphere(0, 0, 0, 0.15), b1, { detail: 16, ao: 0 });
    }),
    sculpted(w2, async () => {
      await new Promise((r) => setTimeout(r, 2));
      return sculpt(sd.box(0, 0, 0, 0.14, 0.14, 0.14, 0.02), b2, { detail: 16, ao: 0 });
    }),
  ]);
  assert.equal(w1.pieces.length, 1);
  assert.equal(w2.pieces.length, 1);
  assert.notDeepEqual(w1.pieces[0].key, w2.pieces[0].key);
  const g1Replay = sculpted({ from: w1.pieces }, () => sculpt(sd.sphere(0, 0, 0, 0.15), b1, { detail: 16, ao: 0 }));
  assert.deepEqual(g1Replay.attributes.position.array, g1.attributes.position.array);
  assert.deepEqual(g1Replay.index.array, g1.index.array);
  assert.ok(g2.attributes.position.count > 0);

  // Custom thenable without .finally must not throw or leak state.
  const wThen = {};
  await sculpted(wThen, () => {
    const g = sculpt(sd.sphere(0, 0, 0, 0.15), b1, { detail: 14, ao: 0 });
    return { then(resolve) { setTimeout(() => resolve(g), 1); } };
  });
  assert.equal(wThen.pieces.length, 1);

  // sea() with shores exercises precomputed shoreDists and pose(t) deterministically with finite values.
  const seaOpts = { width: 3, depth: 3, spacing: 0.3, shores: [{ x: 0, z: 0, r: 0.6 }] };
  const s1 = sea(seaOpts), s2 = sea(seaOpts);
  s1.pose(0.4); s2.pose(0.4);
  for (const attr of ['position', 'normal', 'color']) {
    const a = s1.mesh.geometry.attributes[attr].array, b = s2.mesh.geometry.attributes[attr].array;
    assert.deepEqual(a, b, `sea ${attr}`);
    for (let i = 0; i < a.length; i++) assert.ok(Number.isFinite(a[i]), `sea ${attr}[${i}] finite`);
  }
  // Shore vertices should carry brighter foam than deep corner vertices.
  const sPos = s1.mesh.geometry.attributes.position, sCol = s1.mesh.geometry.attributes.color;
  let nearMax = 0, farMin = 1;
  for (let i = 0; i < sPos.count; i++) {
    const r = Math.hypot(sPos.getX(i), sPos.getZ(i)), lum = sCol.getX(i) + sCol.getY(i) + sCol.getZ(i);
    if (r < 0.7) nearMax = Math.max(nearMax, lum);
    if (r > 1.8) farMin = Math.min(farMin, lum);
  }
  assert.ok(nearMax > farMin + 0.3, 'sea shore foam is brighter than open water');
});

test('video ffmpeg pipeline writes valid mp4/webp/gif and propagates fatal encoder errors', (t) => {
  try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); } catch { t.skip('ffmpeg not installed'); return; }
  const out = path.join(tmp, 'vid');
  render(bunny, '--size', '160x120', '--seconds', '0.25', '--fps', '8', '--mp4', '--webp', '--gif', '--out', out);
  const mp4 = fs.readFileSync(`${out}.mp4`);
  const webp = fs.readFileSync(`${out}.webp`);
  const gif = fs.readFileSync(`${out}.gif`);
  assert.ok(mp4.length > 500 && mp4.subarray(4, 8).toString('ascii') === 'ftyp', 'valid mp4 output');
  assert.ok(webp.length > 200 && webp.subarray(0, 4).toString('ascii') === 'RIFF', 'valid webp output');
  assert.ok(gif.length > 200 && gif.subarray(0, 6).toString('ascii') === 'GIF89a', 'valid gif output');

  // One row of pixels leaves nothing once it is rounded to even; render.mjs must exit non-zero and remove the partial mp4.
  const badOut = path.join(tmp, 'flat-mp4');
  assert.throws(() => render(bunny, '--size', '160x1', '--seconds', '0.25', '--fps', '8', '--mp4', '--out', badOut));
  assert.ok(!fs.existsSync(`${badOut}.mp4`), 'partial mp4 cleaned up after fatal ffmpeg error');
});

test('--mp4 takes an odd --size and rounds it down to an even one', (t) => {
  try { for (const bin of ['ffmpeg', 'ffprobe']) execFileSync(bin, ['-version'], { stdio: 'ignore' }); } catch { t.skip('ffmpeg or ffprobe not installed'); return; }
  for (const [size, want] of [['161x121', '160,120'], ['160x121', '160,120'], ['161x120', '160,120']]) {
    const out = path.join(tmp, `odd-${size}`);
    render(bunny, '--size', size, '--seconds', '0.25', '--fps', '8', '--mp4', '--out', out);
    const got = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', `${out}.mp4`], { encoding: 'utf8' });
    assert.equal(got.trim(), want, size);
  }
});

// A ball that jumps to a new place on every pose, so that a frame blended from two poses would match neither.
const hopper = path.join(tmp, 'hopper.mjs');
fs.writeFileSync(hopper, `
export const meta = { seconds: 0.6, fps: 15, loop: true };
export function build({ THREE, scene, camera }) {
  camera.position.set(0, 0, 9); camera.lookAt(0, 0, 0);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 16), new THREE.MeshStandardMaterial({ color: 0xd04020 }));
  scene.add(ball);
  return { update(t, frame) { ball.position.set(((frame * 5) % 9 - 4) * 0.6, ((frame * 2) % 9 - 4) * 0.35, 0); } };
}
`);
const framePixels = (out, i) => PNG.sync.read(fs.readFileSync(path.join(`${out}-frames`, `f${String(i).padStart(4, '0')}.png`))).data;

const swatchColors = [[230, 35, 95], [110, 45, 125], [20, 95, 105], [135, 145, 40]];
const swatchScene = path.join(tmp, 'swatches.mjs');
fs.writeFileSync(swatchScene, `
export const meta = { seconds: 0.25, fps: 12, loop: true, lens: false };
export function build({ THREE, scene, camera }) {
  camera.position.set(0, 0, 9); camera.lookAt(0, 0, 0);
  ${JSON.stringify(swatchColors)}.forEach((color, index) => {
    const material = new THREE.MeshBasicMaterial({ color: 'rgb(' + color + ')', toneMapped: false, fog: false });
    const swatch = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 4), material);
    swatch.position.set((index - 1.5) * 1.2, 0, 4);
    scene.add(swatch);
  });
  return {};
}
`);

test('an mp4 plays in the colors that were drawn', (t) => {
  try { for (const bin of ['ffmpeg', 'ffprobe']) execFileSync(bin, ['-version'], { stdio: 'ignore' }); } catch { t.skip('ffmpeg or ffprobe not installed'); return; }
  const width = 320, height = 180;
  const out = path.join(tmp, 'swatches');
  render(swatchScene, '--size', `${width}x${height}`, '--mp4', '--out', out);

  const probe = execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', `${out}.mp4`], { encoding: 'utf8' });
  const [stream] = JSON.parse(probe).streams;
  assert.deepEqual([stream.color_space, stream.color_primaries, stream.color_transfer, stream.color_range], ['bt709', 'bt709', 'bt709', 'tv']);

  const readAsHd = 'scale=in_color_matrix=bt709:in_range=tv';
  const pixels = execFileSync('ffmpeg', ['-v', 'error', '-i', `${out}.mp4`, '-vf', readAsHd, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'], { stdio: 'pipe' });
  swatchColors.forEach((drawnColor, index) => {
    const row = height / 4;
    const column = (index + 0.5) * (width / swatchColors.length);
    const offset = (row * width + column) * 3;
    const playedColor = [...pixels.subarray(offset, offset + 3)];
    const matches = drawnColor.every((value, channel) => Math.abs(value - playedColor[channel]) <= 4);
    assert.ok(matches, `drawn as ${drawnColor}, plays as ${playedColor}`);
  });
});

test('--mp4-fps 30 holds 12 and 15 fps poses as whole frames, the same with any --workers', (t) => {
  try { for (const bin of ['ffmpeg', 'ffprobe']) execFileSync(bin, ['-version'], { stdio: 'ignore' }); } catch { t.skip('ffmpeg or ffprobe not installed'); return; }
  const W = 160, H = 120;
  const off = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (W * H * 3); };
  for (const [name, rate, seconds, holds] of [
    ['on-twos', ['--fps', '15', '--mp4-fps', '30'], 0.6, [2, 2, 2, 2, 2, 2, 2, 2, 2]],
    ['twelve', ['--fps', '12', '--mp4-fps=30'], 2 / 3, [3, 2, 3, 2, 3, 2, 3, 2]],
    ['default', ['--fps', '12', '--mp4'], 2 / 3, [2, 2, 2, 2, 2, 2, 2, 2]],
  ]) {
    const outs = ['1', '2'].map((workers) => {
      const out = path.join(tmp, `${name}-w${workers}`);
      render(hopper, '--size', `${W}x${H}`, '--seconds', String(seconds), ...rate, '--frames', '--workers', workers, '--out', out);
      return out;
    });
    const file = `${outs[0]}.mp4`, mp4 = fs.readFileSync(file);
    assert.ok(mp4.equals(fs.readFileSync(`${outs[1]}.mp4`)), `${name}: --workers 2 writes the same mp4 as --workers 1`);
    assert.ok(mp4.indexOf('moov') < mp4.indexOf('mdat'), `${name}: +faststart puts the index first`);

    const fps = name === 'default' ? 24 : 30, count = holds.reduce((a, b) => a + b);
    const { streams: [s] } = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', file], { encoding: 'utf8' }));
    assert.deepEqual([s.codec_name, s.pix_fmt, s.r_frame_rate, s.avg_frame_rate, Number(s.nb_read_frames)], ['h264', 'yuv420p', `${fps}/1`, `${fps}/1`, count], name);
    assert.ok(Math.abs(Number(s.duration) - seconds) < 1e-3, `${name}: ${s.duration} s long, not ${seconds}`);

    const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'rawvideo', '-pix_fmt', 'rgba', 'pipe:1'], { maxBuffer: 1 << 28, stdio: 'pipe' });
    const poses = holds.map((_, i) => framePixels(outs[0], i));
    const shown = holds.flatMap((n, pose) => Array(n).fill(pose));
    shown.forEach((pose, f) => {
      const errs = poses.map((p) => off(raw.subarray(f * W * H * 4, (f + 1) * W * H * 4), p));
      const next = Math.min(...errs.filter((_, i) => i !== pose));
      // Half of one pose and half of another would be about as far from both.
      assert.ok(errs[pose] < next / 2, `${name}: video frame ${f} is pose ${pose} alone (off by ${errs[pose].toFixed(2)}, the next nearest by ${next.toFixed(2)})`);
    });
  }
});

test('a caption is in the film while it is said, inside the safe window, and one that no font can draw stops the render', (t) => {
  try { assert.match(execFileSync('ffmpeg', ['-hide_banner', '-h', 'filter=ass'], { encoding: 'utf8', stdio: 'pipe' }), /^Filter ass/); } catch { t.skip('ffmpeg with libass not installed'); return; }
  const W = 270, H = 480, scene = path.join(tmp, 'said.mjs'), out = path.join(tmp, 'said');
  const say = (words, look = {}, ...more) => fs.writeFileSync(scene, `export const meta = { seconds: 2, fps: 4, loop: false, lens: false };
    export const build = ({ THREE, scene }) => { scene.clear(); scene.background = new THREE.Color(0x808080); return { captions: ${words ? JSON.stringify([[0.5, words, { length: 1, ...look }], ...more]) : '[]'} }; };`);
  const PIE = 'WHO TOOK MY PIE? IT WAS RIGHT HERE!', black = { color: 0, edge: 0, length: 0.5 }, wide = {};
  say(PIE);
  render(scene, '--size', `${W}x${H}`, '--mp4', '--gif', '--frames', '--out', out);
  // Longer than the film is wide, and ffmpeg measures only what is inside the picture. In black, because it measures on black.
  say('https://github.com/fournarin/claymation', black, [1, PIE, black]); render(scene, '--size', `${W}x${H}`, '--gif', '--out', `${out}-long`);
  for (const kind of ['.mp4', '.gif', '-long.gif']) {
    const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', out + kind, '-vf', 'fps=4', '-f', 'rawvideo', '-pix_fmt', 'rgba', 'pipe:1'], { maxBuffer: 1 << 28, stdio: 'pipe' });
    for (let f = 0; f < 8; f++) {
      const bare = framePixels(out, f), xs = [], ys = [];      // --frames writes the same picture without the words
      let white = 0, dark = 255;
      for (let i = 0; i < W * H; i++) { const now = raw[(f * W * H + i) * 4]; if (Math.abs(now - bare[i * 4]) > 60) { xs.push(i % W); ys.push(Math.floor(i / W)); white = Math.max(white, now); dark = Math.min(dark, now); } }
      if (f < 2 || f > 5) { assert.equal(xs.length, 0, `${kind}: nothing is said in frame ${f}`); continue; }
      const [left, right, top, bottom] = [Math.min(...xs) / W, Math.max(...xs) / W, Math.min(...ys) / H, Math.max(...ys) / H];
      assert.ok(left > 0.107 && right < 0.823 && right - left > 0.4 && top > 0.5 && bottom < 0.65, `${kind}, frame ${f}: the words reach from ${left.toFixed(3)}, ${top.toFixed(3)} to ${right.toFixed(3)}, ${bottom.toFixed(3)}`);
      assert.ok((kind === '-long.gif' ? white < 128 : white > 245) && dark < 40, `${kind}, frame ${f}: the lightest is ${white} and the darkest ${dark}`);
      wide[kind + f] = right - left;
    }
  }
  assert.ok(Math.abs(wide['-long.gif5'] - wide['.gif5']) < 0.02, `a long word makes only its own caption smaller, and not the next one: ${JSON.stringify(wide)}`);
  assert.equal(fs.readFileSync(`${out}.srt`, 'utf8'), '1\n00:00:00,500 --> 00:00:01,500\nWHO TOOK MY PIE?\nIT WAS RIGHT HERE!\n\n');
  // Without captions the words of the last time are still there. They may be somebody's own, so they stay.
  say(''); assert.match(render(scene, '--size', `${W}x${H}`, '--mp4', '--out', out), /said\.mp4\n.*said\.srt is from before/);
  assert.ok(fs.existsSync(`${out}.srt`));
  const stops = (words, look) => { let why; say(words, look); assert.throws(() => render(scene, '--size', `${W}x${H}`, '--mp4', '--out', `${out}-not`), (e) => Boolean(why = e.message)); return why; };
  assert.match(stops('Pie \u{10fffd}'), /finds no font here/);
  const other = /finds no font called "No Such Font" here, and would take (\w+)/.exec(stops('Pie', { font: 'No Such Font' }))?.[1];
  assert.match(stops('Pie', { font: other.slice(0, -1) }), /finds no font called/, `${other} is not the font that was asked for, although the name is in it`);
  say('Pie', { font: other }); render(scene, '--size', `${W}x${H}`, '--gif', '--out', `${out}-other`);      // and this one is there
  for (const kind of ['mp4', 'srt']) assert.ok(!fs.existsSync(`${out}-not.${kind}`));
});

test('a loop: false scene poses every frame once and in order, the same on every run', () => {
  // Each pose is worked out from the one before it, so a frame skipped, repeated or out of order moves all the rest.
  const sim = path.join(tmp, 'sim.mjs');
  fs.writeFileSync(sim, fs.readFileSync(hopper, 'utf8').replace('loop: true', 'loop: false')
    .replace('return { update(t, frame) {', 'let x = 0.3; return { update(t, frame) { x = 3.7 * x * (1 - x); ball.scale.setScalar(0.4 + x);'));
  for (const fps of ['12', '15']) {
    const [a, b, still] = ['a', 'b', 'still'].map((k) => path.join(tmp, `sim-${fps}-${k}`));
    const size = ['--size', '160x120', '--fps', fps];
    render(sim, ...size, '--seconds', '0.8', '--frames', '--workers', '1', '--out', a);
    render(sim, ...size, '--seconds', '0.8', '--frames', '--workers', '2', '--out', b);
    const n = Math.round(0.8 * fps);
    assert.equal(fs.readdirSync(`${a}-frames`).length, n);
    for (let i = 0; i < n; i++) assert.ok(framePixels(a, i).equals(framePixels(b, i)), `${fps} fps: frame ${i} is the same on both runs`);
    // A still steps through the frames before it by itself, and has to arrive at the same pose.
    render(sim, ...size, '--still', String((n - 1) / fps), '--out', still);
    assert.ok(PNG.sync.read(fs.readFileSync(`${still}.png`)).data.equals(framePixels(a, n - 1)), `${fps} fps: --still matches the last video frame`);
  }
});

test('--still --crop draws at ss resolution and --loopcheck succeeds on looping scene', () => {
  const cropOut = path.join(tmp, 'crop');
  render(bunny, '--size', '160x120', '--still', '0.5', '--ss', '2', '--crop', '20,10,40,30', '--out', cropOut);
  const img = PNG.sync.read(fs.readFileSync(`${cropOut}-crop.png`));
  assert.equal(img.width, 80);
  assert.equal(img.height, 60);
  for (let i = 3; i < img.data.length; i += 4) assert.equal(img.data[i], 255);

  const lcOut = render(bunny, '--size', '120x90', '--loopcheck', '--out', path.join(tmp, 'lc'));
  assert.match(lcOut, /loop closes/);
});

test('--fast PNG, --serve warm renderer, and --watch match cold --still and handle edge cases', async () => {
  const coldOut = path.join(tmp, 'serve-cold'), fastOut = path.join(tmp, 'serve-fast'), coldNoLens = path.join(tmp, 'serve-cold-nolens');
  render(bunny, '--size', '160x120', '--still', '0', '--grain', '0', '--out', coldOut);
  render(bunny, '--size', '160x120', '--still', '0', '--grain', '0', '--fast', '--out', fastOut);
  render(bunny, '--size', '160x120', '--still', '0', '--nolens', '--out', coldNoLens);
  const coldPx = PNG.sync.read(fs.readFileSync(`${coldOut}.png`)).data;
  const fastPx = PNG.sync.read(fs.readFileSync(`${fastOut}.png`)).data;
  const coldNoLensPx = PNG.sync.read(fs.readFileSync(`${coldNoLens}.png`)).data;
  assert.deepEqual(fastPx, coldPx, '--fast stored PNG matches default PNG pixel-for-pixel');

  // --watch without --still must fail fast.
  assert.throws(() => render(bunny, '--size', '160x120', '--watch', '--out', path.join(tmp, 'bad-watch')));

  // Noisy scene with console.log must not corrupt --serve JSON-lines stdout.
  const chattyScene = path.join(tmp, 'chatty-scene.mjs');
  fs.writeFileSync(chattyScene, `
export const meta = { size: [160, 120], seconds: 1, set: { backdrop: 0xf3c871 } };
export function build({ kit, scene, camera, aspect }) {
  console.log('scene debug noise');
  kit.frame(camera, aspect, { target: [0, 0.3, 0], dir: [0, 0.2, 1], width: 2, height: 1.5 });
  scene.add(kit.piece(kit.sd.sphere(0, 0.3, 0, 0.25), [-0.35, 0, -0.35, 0.35, 0.65, 0.35], 0xd94b3d, { detail: 20, lumps: 0 }));
}
`);

  const srv = spawn(process.execPath, [path.join(skill, 'scripts/render.mjs'), '--serve', '--size', '160x120', '--fast'], { stdio: ['pipe', 'pipe', 'pipe'] });
  const rl = readline.createInterface({ input: srv.stdout });
  const queue = [];
  rl.on('line', (l) => { const fn = queue.shift(); if (fn) fn(JSON.parse(l)); });
  const ask = (req) => new Promise((resolve) => { queue.push(resolve); srv.stdin.write(JSON.stringify(req) + '\n'); });
  try {
    // Omitting size in request inherits --serve --size (160x120 here, not scene meta.size 1280x720).
    const srvOut = path.join(tmp, 'serve-hot');
    const r1 = await ask({ scene: bunny, still: 0, grain: 0, out: srvOut });
    assert.equal(r1.ok, true);
    assert.equal(r1.width, 160);
    assert.equal(r1.height, 120);
    const srvPx = PNG.sync.read(fs.readFileSync(r1.file)).data;
    assert.deepEqual(srvPx, coldPx, '--serve still inherits --size and matches cold --still pixel-for-pixel');

    // --serve with nolens must match cold --nolens (ss=2 + GPU resolve) pixel-for-pixel.
    const rNL = await ask({ scene: bunny, size: '160x120', still: 0, nolens: true, out: path.join(tmp, 'serve-nolens') });
    assert.equal(rNL.ok, true);
    const srvNoLensPx = PNG.sync.read(fs.readFileSync(rNL.file)).data;
    assert.deepEqual(srvNoLensPx, coldNoLensPx, '--serve nolens matches cold --nolens pixel-for-pixel');

    // Scene console.log/info must go to stderr, leaving stdout clean JSON.
    const rChat = await ask({ scene: chattyScene, size: '160x120', still: 0, out: path.join(tmp, 'serve-chatty') });
    assert.equal(rChat.ok, true);

    // Broken initial import must NOT poison --serve: fixing the file and re-requesting must succeed.
    const brokenScene = path.join(tmp, 'initially-broken.mjs');
    fs.writeFileSync(brokenScene, 'export const meta = {; // syntax error\n');
    const rBroken = await ask({ scene: brokenScene, size: '120x90', still: 0, out: path.join(tmp, 'serve-fixed') });
    assert.equal(rBroken.ok, false);
    fs.writeFileSync(brokenScene, `
export const meta = { size: [120, 90], seconds: 1, set: { backdrop: 0x3b82f6 } };
export function build({ kit, scene, camera, aspect }) {
  kit.frame(camera, aspect, { target: [0, 0.3, 0], dir: [0, 0.2, 1], width: 2, height: 1.5 });
  scene.add(kit.piece(kit.sd.sphere(0, 0.3, 0, 0.2), [-0.3, 0, -0.3, 0.3, 0.6, 0.3], 0x3b82f6, { detail: 16, lumps: 0 }));
}
`);
    const rFixed = await ask({ scene: brokenScene, size: '120x90', still: 0, out: path.join(tmp, 'serve-fixed') });
    assert.equal(rFixed.ok, true, '--serve recovers after first-load syntax error is fixed');

    // Editing a previously loaded scene triggers reload and reflects updated pixels.
    const fixedPx1 = Buffer.from(PNG.sync.read(fs.readFileSync(rFixed.file)).data);
    fs.writeFileSync(brokenScene, `
export const meta = { size: [120, 90], seconds: 1, set: { backdrop: 0xd94b3d } };
export function build({ kit, scene, camera, aspect }) {
  kit.frame(camera, aspect, { target: [0, 0.3, 0], dir: [0, 0.2, 1], width: 2, height: 1.5 });
  scene.add(kit.piece(kit.sd.sphere(0, 0.3, 0, 0.2), [-0.3, 0, -0.3, 0.3, 0.6, 0.3], 0xd94b3d, { detail: 16, lumps: 0 }));
}
`);
    const rReload = await ask({ scene: brokenScene, size: '120x90', still: 0, reload: true, nocache: true, out: path.join(tmp, 'serve-fixed') });
    assert.equal(rReload.ok, true);
    const fixedPx2 = Buffer.from(PNG.sync.read(fs.readFileSync(rReload.file)).data);
    assert.notDeepEqual(fixedPx1, fixedPx2, '--serve reload reflects edited scene');

    // Invalid requests return ok:false without killing the server.
    fs.writeFileSync(path.join(tmp, 'serve-no-build.mjs'), 'export const meta = {};\n');
    for (const badReq of [
      { scene: path.join(tmp, 'missing.js'), out: path.join(tmp, 'nope') },
      { scene: tmp, out: path.join(tmp, 'nope') },
      { scene: path.join(tmp, 'serve-no-build.mjs'), out: path.join(tmp, 'nope') },
      { scene: bunny, size: 'constructor', out: path.join(tmp, 'nope') },
      { scene: bunny, size: '100x200x300', out: path.join(tmp, 'nope') },
      { scene: bunny, grain: -1, out: path.join(tmp, 'nope') },
      { scene: bunny, ss: 9, out: path.join(tmp, 'nope') },
      { scene: bunny, still: true, out: path.join(tmp, 'nope') },
      { scene: bunny, still: '', out: path.join(tmp, 'nope') },
      { scene: bunny, fps: true, out: path.join(tmp, 'nope') },
      { scene: bunny, grain: false, out: path.join(tmp, 'nope') },
      { scene: bunny, ss: true, out: path.join(tmp, 'nope') },
      { scene: bunny, out: 123 },
    ]) {
      const rErr = await ask(badReq);
      assert.equal(rErr.ok, false);
      if (badReq.scene === tmp) {
        assert.equal(rErr.error, `Scene path is a directory, not a scene file: ${tmp}. A scene must export function build(ctx).`);
      } else if (badReq.scene.endsWith('serve-no-build.mjs')) {
        assert.equal(rErr.error, `Not a claymation scene: ${badReq.scene}. A scene must export function build(ctx).`);
      }
    }

    // Resize dynamically and render clear PNG on the same warm context.
    const r2 = await ask({ scene: bunny, size: '120x90', still: 0.25, grain: 0, clear: true, out: path.join(tmp, 'serve-clear') });
    assert.equal(r2.ok, true);
    const img2 = PNG.sync.read(fs.readFileSync(r2.file));
    assert.equal(img2.width, 120);
    assert.equal(img2.height, 90);
    assert.equal(img2.data[3], 0, '--serve clear background corner alpha is 0');
  } finally {
    srv.stdin.end();
    await new Promise((r) => srv.once('close', r));
  }

  // --watch reloads on atomic file rename, recomputing overrides when meta.lens toggles under --clear.
  const watchScene = path.join(tmp, 'watch-scene.mjs');
  const writeWatch = (col, lensProp = 'false') => {
    const tmpFile = `${watchScene}.tmp`;
    fs.writeFileSync(tmpFile, `
export const meta = { size: [120, 90], seconds: 1, lens: ${lensProp}, set: { backdrop: ${col} } };
export function build({ kit, scene, camera, aspect }) {
  kit.frame(camera, aspect, { target: [0, 0.3, 0], dir: [0, 0.2, 1], width: 2, height: 1.5 });
  scene.add(kit.piece(kit.sd.sphere(0, 0.3, 0, 0.2), [-0.3, 0, -0.3, 0.3, 0.6, 0.3], ${col}, { detail: 16, lumps: 0 }));
}
`);
    fs.renameSync(tmpFile, watchScene);
  };
  writeWatch('0xd94b3d', 'false');
  const watchOut = path.join(tmp, 'watched');
  const wp = spawn(process.execPath, [path.join(skill, 'scripts/render.mjs'), watchScene, '--size', '120x90', '--still', '0', '--grain', '0', '--clear', '--fast', '--watch', '--out', watchOut], { stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    await new Promise((resolve, reject) => {
      let buf = '';
      const to = setTimeout(() => reject(new Error('watch initial render timeout')), 15000);
      wp.stdout.on('data', (d) => { buf += d; if (buf.includes('watching ')) { clearTimeout(to); resolve(); } });
      wp.once('exit', (c) => { clearTimeout(to); reject(new Error(`watch exited early (${c})`)); });
    });
    const pxBefore = Buffer.from(PNG.sync.read(fs.readFileSync(`${watchOut}.png`)).data);
    assert.equal(pxBefore[3], 0, '--watch --clear initial corner transparent');
    await new Promise((resolve, reject) => {
      let buf = '';
      const to = setTimeout(() => reject(new Error('watch reload timeout')), 15000);
      wp.stdout.on('data', (d) => { buf += d; if (buf.includes('watch ')) { clearTimeout(to); resolve(); } });
      writeWatch('0x3b82f6', '{ blur: 0 }');
    });
    const pxAfter = Buffer.from(PNG.sync.read(fs.readFileSync(`${watchOut}.png`)).data);
    assert.equal(pxAfter[3], 0, '--watch --clear keeps corner transparent after toggling meta.lens on');
    assert.notDeepEqual(pxBefore, pxAfter, '--watch re-rendered updated scene after atomic rename');
  } finally {
    wp.kill('SIGTERM');
    await new Promise((r) => wp.once('close', r));
  }
});

test('single-threaded WASM mem.grow() overflow and CSP-blocked WASM fallback stay intact', () => {
  // 1. Force single-threaded WASM (CLAY_SCULPT_THREADS=1) with dense surface triggering vertsSlab overflow + mem.grow().
  const out = execFileSync(process.execPath, ['-e', `
    import { sd, op, sculpt } from ${JSON.stringify(pathToFileURL(path.join(skill, 'assets/lib/claykit.js')).href)};
    const s = [];
    for (let x = -0.36; x <= 0.361; x += 0.12)
      for (let y = -0.36; y <= 0.361; y += 0.12)
        for (let z = -0.36; z <= 0.361; z += 0.12)
          s.push(sd.sphere(x, y, z, 0.045));
    const g = sculpt(op.union(...s), [-0.45, -0.45, -0.45, 0.45, 0.45, 0.45], { detail: 56, ao: 0 });
    console.log(g.attributes.position.count, g.index.count, g.index.array.constructor.name);
  `], { env: { ...process.env, CLAY_SCULPT_THREADS: '1', CLAY_SCULPT_CACHE: '0' }, encoding: 'utf8' }).trim();
  const [verts, indices] = out.split(' ').map(Number);
  assert.ok(verts > 35000, `expected >35k verts after single-threaded mem.grow() overflow, got ${out}`);
  assert.ok(indices > 100000, `expected >100k indices after mem.grow(), got ${out}`);

  // 2. Simulate strict CSP blocking WebAssembly.Module; sculpt() must fall back cleanly to JS with 0 errors.
  const cspOut = execFileSync(process.execPath, ['-e', `
    const OrigMod = WebAssembly.Module;
    let calls = 0;
    WebAssembly.Module = function() { calls++; throw new WebAssembly.CompileError('CSP blocked'); };
    const { sd, sculpt } = await import(${JSON.stringify(pathToFileURL(path.join(skill, 'assets/lib/claykit.js')).href)});
    const g1 = sculpt(sd.sphere(0, 0, 0, 0.2), [-0.3, -0.3, -0.3, 0.3, 0.3, 0.3], { detail: 16, ao: 0 });
    const g2 = sculpt(sd.sphere(0, 0, 0, 0.2), [-0.3, -0.3, -0.3, 0.3, 0.3, 0.3], { detail: 16, ao: 0 });
    console.log(g1.attributes.position.count, g2.attributes.position.count, calls);
  `], { env: { ...process.env, CLAY_SCULPT_CACHE: '0' }, encoding: 'utf8' }).trim();
  const [v1, v2, calls] = cspOut.split(' ').map(Number);
  assert.ok(v1 > 50 && v1 === v2, `CSP fallback produced valid mesh: ${cspOut}`);
  assert.equal(calls, 1, `CSP compile block latched after 1 attempt, got ${calls}`);
});

test('clayLens preserves EffectComposer contract on WebGL2 (renderToScreen, deltaTime, MaskPass, setSize, reset, dispose, samples=0)', async (t) => {
  let glMod;
  try { glMod = await load(req.resolve('gl')); } catch { t.skip('headless gl unavailable'); return; }
  const saved = {
    WebGLRenderingContext: globalThis.WebGLRenderingContext,
    WebGL2RenderingContext: globalThis.WebGL2RenderingContext,
    self: globalThis.self,
    cancelAnimationFrame: globalThis.cancelAnimationFrame,
  };
  let gl = null, renderer = null;
  try {
    if (glMod.WebGLRenderingContext) globalThis.WebGLRenderingContext = glMod.WebGLRenderingContext;
    if (glMod.WebGL2RenderingContext) globalThis.WebGL2RenderingContext = glMod.WebGL2RenderingContext;
    gl = glMod.default(64, 48, { alpha: true, preserveDrawingBuffer: true, antialias: false, stencil: true }, { contextType: 'webgl2' });
    if (!gl) { t.skip('WebGL2 context unavailable'); return; }
    globalThis.self = globalThis;
    globalThis.cancelAnimationFrame ??= () => {};
    const canvas = { width: 64, height: 48, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl };
    renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: false });
    renderer.setSize(64, 48, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x4080c0);
    const cam = new THREE.PerspectiveCamera(40, 64 / 48, 0.1, 10);
    cam.position.z = 3;

    const lens = clayLens(renderer, scene, cam, { samples: 4, grain: 0 });
    const msaa = renderer.capabilities.isWebGL2 ? 4 : 0;
    assert.equal(lens.composer.renderTarget1.samples, msaa);
    assert.equal(lens.composer.renderTarget2.samples, msaa);

    // Custom pass omitting enabled (default enabled) sees numeric deltaTime, and renderToScreen=false leaves output in renderTarget1/2.
    let seenDelta = -1;
    lens.composer.addPass({
      needsSwap: false,
      setSize() {},
      render(_r, _wb, rb, dt) { seenDelta = dt; assert.ok(rb); },
    });
    lens.composer.renderToScreen = false;
    lens.render(1);
    assert.ok(Number.isFinite(seenDelta) && seenDelta >= 0);
    assert.ok(lens.composer.readBuffer === lens.composer.renderTarget1 || lens.composer.readBuffer === lens.composer.renderTarget2);

    // Offscreen renderToScreen=false followed by disabling RenderPass preserves readBuffer content without clobbering.
    const cachedBuf = lens.composer.readBuffer;
    lens.composer.passes[0].enabled = false;
    lens.composer.renderToScreen = true;
    lens.render(2);
    assert.ok(lens.composer.readBuffer === lens.composer.renderTarget1 || lens.composer.readBuffer === lens.composer.renderTarget2);
    assert.ok(cachedBuf);
    lens.composer.passes[0].enabled = true;

    renderer.setSize(80, 60, false);
    lens.setSize();
    assert.equal(lens.composer.renderTarget1.width, 80);
    assert.equal(lens.composer.renderTarget2.width, 80);

    lens.composer.reset();
    assert.equal(lens.composer.renderTarget2.samples, msaa);
    const customRT = new THREE.WebGLRenderTarget(32, 24, { type: THREE.UnsignedByteType, samples: 0 });
    lens.composer.reset(customRT);
    assert.equal(lens.composer.renderTarget2.texture.type, THREE.UnsignedByteType);
    lens.render(3);
    lens.composer.dispose();

    // Appending a second depth-tested 3D RenderPass keeps full depth testing at samples=4.
    const threeDir = path.dirname(req.resolve('three').replace(/three\.cjs$/, 'three.module.js'));
    const { RenderPass } = await load(path.join(threeDir, '../examples/jsm/postprocessing/RenderPass.js'));
    const { MaskPass, ClearMaskPass } = await load(path.join(threeDir, '../examples/jsm/postprocessing/MaskPass.js'));
    const { ShaderPass } = await load(path.join(threeDir, '../examples/jsm/postprocessing/ShaderPass.js'));
    const runOverlay = (samples) => {
      renderer.setSize(32, 32, false);
      const ovScene = new THREE.Scene();
      const front = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ color: 0xff0000 }));
      front.position.z = 0.5;
      const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ color: 0x0000ff }));
      back.position.z = -0.5;
      ovScene.add(front, back);
      const l = clayLens(renderer, scene, cam, { samples, blur: 2.5, vignette: 0, grain: 0 });
      const ovPass = new RenderPass(ovScene, cam);
      ovPass.clear = false; ovPass.clearDepth = true;
      l.composer.insertPass(ovPass, 3);
      l.render(0);
      const px = new Uint8Array(4);
      gl.readPixels(16, 16, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      l.composer.dispose();
      return [...px];
    };
    const ov4 = runOverlay(4), ov0 = runOverlay(0);
    assert.ok(ov4[0] > 200 && ov4[2] < 30, `overlay depth test preserves front red at samples=4 (got ${ov4})`);
    assert.deepEqual(ov4, ov0);

    // MaskPass subclass + transition from fastPost=true -> false keeps MSAA stable across frames with 0 flicker.
    class SubMaskPass extends MaskPass {}
    const runMasked = (samples) => {
      renderer.setSize(32, 32, false);
      const maskScene = new THREE.Scene();
      maskScene.add(new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial()));
      const maskCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
      maskCam.position.z = 1;
      const boxScene = new THREE.Scene();
      boxScene.background = new THREE.Color(0x202020);
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), new THREE.MeshBasicMaterial({ color: 0xffaa44 }));
      box.rotation.set(0.4, 0.5, 0.2);
      boxScene.add(box);
      const l = clayLens(renderer, boxScene, cam, { samples, blur: 0, vignette: 0, grain: 0 });
      const stencilRT = new THREE.WebGLRenderTarget(32, 32, { type: THREE.UnsignedByteType, samples: renderer.capabilities.isWebGL2 ? samples : 0, stencilBuffer: true });
      l.composer.reset(stencilRT);
      // Warm one frame, then splice a subclassed MaskPass + swapping pass without calling reset().
      l.render(0);
      const noop = new ShaderPass({
        uniforms: { tDiffuse: { value: null } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tDiffuse, vUv); }',
      });
      l.composer.passes.splice(1, 0, new SubMaskPass(maskScene, maskCam), noop, new ClearMaskPass());
      const shoot = () => { l.render(1); const b = new Uint8Array(32 * 32 * 4); gl.readPixels(0, 0, 32, 32, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
      const f1 = shoot(), f2 = shoot();
      assert.deepEqual(f1, f2, `samples=${samples}: consecutive frames under MaskPass have zero MSAA flicker`);
      assert.ok(l.composer.readBuffer === l.composer.renderTarget1 || l.composer.readBuffer === l.composer.renderTarget2);
      l.composer.dispose();
      return f1;
    };
    const m4 = runMasked(4), m0 = runMasked(0);
    if (renderer.capabilities.isWebGL2) assert.notDeepEqual(m4, m0, 'samples=4 keeps real MSAA edges under MaskPass');

    // GPU uFlipY=1 in FINISH pass matches uFlipY=0 + CPU Y-flip pixel-for-pixel (including vignette & grain > 0).
    renderer.setSize(64, 48, false);
    const flipScene = new THREE.Scene();
    flipScene.background = new THREE.Color(0x224466);
    const topBox = new THREE.Mesh(new THREE.BoxGeometry(1, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: 0xff4422 }));
    topBox.position.y = 0.6;
    const botBox = new THREE.Mesh(new THREE.BoxGeometry(1, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: 0x33cc66 }));
    botBox.position.y = -0.6;
    flipScene.add(topBox, botBox);
    const lFlip = clayLens(renderer, flipScene, cam, { samples: 4, blur: 1.5, vignette: 0.35, grain: 0.04 });
    lFlip.render(7);
    const raw0 = Buffer.allocUnsafe(64 * 48 * 4), cpuFlipped = Buffer.allocUnsafe(64 * 48 * 4);
    gl.readPixels(0, 0, 64, 48, gl.RGBA, gl.UNSIGNED_BYTE, raw0);
    for (let y = 0; y < 48; y++) {
      raw0.copy(cpuFlipped, y * 64 * 4, (47 - y) * 64 * 4, (48 - y) * 64 * 4);
      for (let i = 3; i < 64 * 4; i += 4) cpuFlipped[y * 64 * 4 + i] = 255;
    }
    lFlip.composer.passes.at(-1).uniforms.uFlipY.value = 1;
    lFlip.render(7);
    const gpuFlipped = Buffer.allocUnsafe(64 * 48 * 4);
    gl.readPixels(0, 0, 64, 48, gl.RGBA, gl.UNSIGNED_BYTE, gpuFlipped);
    lFlip.composer.dispose();
    assert.deepEqual(gpuFlipped, cpuFlipped, 'FINISH uFlipY=1 matches CPU Y-flip with vignette and grain');

    // Normal on-screen fastPost frame followed by disabling RenderPass preserves the rendered frame (not blank).
    const testFreeze = (samples) => {
      renderer.setSize(32, 32, false);
      const redScene = new THREE.Scene();
      redScene.background = new THREE.Color(0xff0000);
      const l = clayLens(renderer, redScene, cam, { samples, blur: 0, vignette: 0, grain: 0 });
      l.render(0);
      l.composer.passes[0].enabled = false;
      l.render(1);
      const px = new Uint8Array(4);
      gl.readPixels(16, 16, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      l.composer.dispose();
      return [...px];
    };
    const fr4 = testFreeze(4), fr0 = testFreeze(0);
    assert.ok(fr4[0] > 200 && fr4[1] < 30, `disabling RenderPass after fastPost keeps rendered frame (got ${fr4})`);
    assert.deepEqual(fr4, fr0);

    // reset(customRT) followed by no-arg reset() keeps customTarget sticky and preserves NearestFilter.
    const filtLens = clayLens(renderer, scene, cam, { samples: 4, grain: 0 });
    filtLens.composer.reset(new THREE.WebGLRenderTarget(32, 24, { type: THREE.HalfFloatType, samples: msaa, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }));
    filtLens.composer.reset();
    assert.equal(filtLens.composer.renderTarget1.texture.minFilter, THREE.NearestFilter);
    assert.equal(filtLens.composer.renderTarget2.texture.minFilter, THREE.NearestFilter);
    filtLens.render(0);
    filtLens.composer.dispose();

    // samples: 0 disables MSAA targets cleanly.
    const lens0 = clayLens(renderer, scene, cam, { samples: 0, grain: 0 });
    assert.equal(lens0.composer.renderTarget1.samples, 0);
    lens0.render(0);
    lens0.composer.dispose();
  } finally {
    renderer?.dispose();
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete globalThis[k];
      else globalThis[k] = v;
    }
  }
});
