// render.mjs --light: a name from the light rigs, or a clear message instead of a black picture.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { LIGHTS, claySet } from '../skills/claymation/assets/lib/claykit.js';

const skill = path.resolve(import.meta.dirname, '..', 'skills', 'claymation');
const { PNG } = createRequire(path.join(skill, 'package.json'))('pngjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-light-'));
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
const THREE = createRequire(path.join(skill, 'package.json'))('three');
const run = (...a) => execFileSync(process.execPath, [path.join(skill, 'scripts/render.mjs'), path.join(skill, 'assets/scenes/bunny.js'), '--size', '160x160', '--ss', '1', ...a], { encoding: 'utf8', stdio: 'pipe' });

test('underwater uses an overhead blue-green key and restrained cool fill', () => {
  const [keyColor, keyIntensity, direction, skyColor, , fillIntensity, , rimIntensity] = LIGHTS.underwater;
  const channels = (color) => [(color >> 16) & 255, (color >> 8) & 255, color & 255];
  assert.deepEqual(direction, [0, 5, 0]);
  assert.ok(keyIntensity < LIGHTS.studio[1]);
  assert.ok(fillIntensity < LIGHTS.studio[5]);
  assert.ok(rimIntensity < LIGHTS.studio[7]);
  for (const color of [keyColor, skyColor]) {
    const [red, green, blue] = channels(color);
    assert.ok(green > red && blue > red, 'key and fill are blue-green');
  }
});

test('dusk sits between golden and night with a cool violet-blue fill and warm pink-orange key and rim', () => {
  const [keyColor, keyIntensity, direction, skyColor, , fillIntensity, rimColor] = LIGHTS.dusk;
  const channels = (color) => [(color >> 16) & 255, (color >> 8) & 255, color & 255];
  assert.ok(keyIntensity < LIGHTS.golden[1] && keyIntensity > LIGHTS.night[1]);
  assert.ok(fillIntensity <= LIGHTS.golden[5] && fillIntensity >= LIGHTS.night[5]);
  assert.ok(direction[1] < LIGHTS.golden[2][1], 'low key angle');
  const [kr, kg, kb] = channels(keyColor);
  assert.ok(kr > kg && kr > kb, 'warm pink-orange key');
  const [rr, rg, rb] = channels(rimColor);
  assert.ok(rr > rg && rr > rb, 'warm pink-orange rim');
  const [sr, sg, sb] = channels(skyColor);
  assert.ok(sb > sr && sb > sg, 'cool violet-blue sky fill');
});

test('a misspelt scene light stops with a clear error listing the known presets', () => {
  assert.throws(() => claySet(new THREE.Scene(), { light: 'goldn' }), (err) => {
    assert.match(err.message, new RegExp(`Unknown light preset "goldn"\\. Use ${Object.keys(LIGHTS).join(', ')}\\.`));
    return true;
  });
});

test('scene lights keep the default, named presets and custom numeric arrays', () => {
  const defaultSet = claySet(new THREE.Scene());
  assert.equal(defaultSet.exposure, LIGHTS.studio[8]);

  const namedSet = claySet(new THREE.Scene(), { light: 'golden' });
  assert.equal(namedSet.exposure, LIGHTS.golden[8]);

  const custom = [...LIGHTS.studio];
  custom[8] = 0.75;
  const customSet = claySet(new THREE.Scene(), { light: custom });
  assert.equal(customSet.exposure, 0.75);
  assert.equal(customSet.key.intensity, custom[1]);
});

test('a misspelt --light stops before rendering and lists the names it knows', () => {
  const out = path.join(tmp, 'typo');
  assert.throws(() => run('--still', '0', '--light', 'goldn', '--out', out), (e) => {
    assert.equal(e.status, 1);
    assert.match(e.stderr, new RegExp(`Unknown --light goldn\\. Use ${Object.keys(LIGHTS).join(', ')}\\.`));
    assert.doesNotMatch(e.stderr, /THREE\.Color/);
    return true;
  });
  assert.equal(fs.existsSync(out + '.png'), false, 'no picture is written');
});

test('a known --light still renders', () => {
  run('--still', '0', '--light', 'golden', '--out', path.join(tmp, 'golden'));
  assert.ok(fs.statSync(path.join(tmp, 'golden.png')).size > 0);
});

test('white clay in the snow light is white where it is lit, blue in the shade and never burnt out', () => {
  const scene = path.join(tmp, 'snowball.mjs');
  fs.writeFileSync(scene, `export const meta = { size: [160, 160], seconds: 1, light: 'snow', set: { backdrop: 0xdfe8f2 } };
export function build({ kit, scene, camera, aspect }) {
  kit.frame(camera, aspect, { target: [0, 0.6, 0], dir: [0, 0, 1], width: 1.4, height: 1.4 });
  scene.add(kit.piece(kit.sd.sphere(0, 0.6, 0, 0.6), [-0.7, -0.1, -0.7, 0.7, 1.3, 0.7], 0xfafafa));
}`);
  const out = path.join(tmp, 'snowball');
  execFileSync(process.execPath, [path.join(skill, 'scripts/render.mjs'), scene, '--still', '0', '--ss', '1', '--nolens', '--out', out], { stdio: 'pipe' });
  const png = PNG.sync.read(fs.readFileSync(out + '.png'));
  const mean = (x0, y0, side = 12) => {              // the average colour of a small square
    const sum = [0, 0, 0];
    for (let y = y0; y < y0 + side; y++) for (let x = x0; x < x0 + side; x++) for (let c = 0; c < 3; c++) sum[c] += png.data[(y * png.width + x) * 4 + c];
    return sum.map((v) => v / side ** 2);
  };
  const [lit, shade] = [mean(50, 45), mean(100, 125)];   // up on the left faces the lamp, down on the right faces away
  assert.ok(Math.min(...lit) > 220, `bright: ${lit}`);
  let burnt = 0;
  for (let i = 0; i < png.data.length; i += 4) if (Math.min(png.data[i], png.data[i + 1], png.data[i + 2]) >= 252) burnt++;
  assert.equal(burnt, 0, 'no pixel is burnt out');
  assert.ok(Math.abs(lit[0] - lit[2]) < 10, `white, not beige: ${lit}`);
  assert.ok(shade[2] - shade[0] > 15, `blue in the shade: ${shade}`);
});

test('the key lamp has a size of its own, unless the set or fast clay asks for hard shadows', () => {
  const bias = (options, data = {}) => claySet(Object.assign(new THREE.Scene(), { userData: data }), options).key.shadow.normalBias;
  assert.equal(bias({}), bias({ lampSize: 0.09 }));
  assert.notEqual(bias({}), bias({ lampSize: 0 }));
  assert.equal(bias({}, { fastClay: true }), bias({ lampSize: 0 }));
  assert.equal(bias({ lampSize: 0.05 }, { fastClay: true }), bias({ lampSize: 0.05 }), 'a set that asks for a size gets it');
});
