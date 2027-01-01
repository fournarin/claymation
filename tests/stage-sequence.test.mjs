import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..', 'skills', 'claymation');
const require = createRequire(path.join(root, 'package.json'));
const THREE = await import('three');
const { createStage } = await import(pathToFileURL(path.join(root, 'assets', 'lib', 'claystage.js')).href);
const gl = require('gl')(64, 36, { preserveDrawingBuffer: true });
const canvas = { width: 64, height: 36, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl };
const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: false });

const sequence = (overrides = {}) => ({
  meta: { fps: 2, loop: false, lens: false, ...overrides },
  shots: [
    { frames: 2, build: () => ({ update: (_t, frame) => seen.push(['a', frame]) }) },
    { frames: 3, build: () => ({ update: (_t, frame) => seen.push(['b', frame]) }) },
  ],
});
let seen;

test('shot boundaries use integer frame counts and local frame clocks', async () => {
  seen = [];
  const stage = await createStage(sequence(), { renderer, width: 64, height: 36, headless: true });
  assert.equal(stage.meta.seconds, 2.5);
  stage.pose(0.5);
  assert.deepEqual(seen, [['a', 1]]);
  stage.pose(1);
  assert.deepEqual(seen.at(-1), ['b', 0]);
  assert.equal(stage.clock.frame, 2);
  stage.pose(1.5);
  assert.deepEqual(seen.at(-1), ['b', 1]);
  stage.dispose();
});

test('stateless non-looping shots seek directly to their local frame', async () => {
  seen = [];
  let builds = 0;
  const mod = sequence();
  for (const shot of mod.shots) {
    const build = shot.build;
    shot.build = (...args) => { builds++; return build(...args); };
  }
  const stage = await createStage(mod, { renderer, width: 64, height: 36, headless: true });
  stage.pose(1.5);
  const priorCount = seen.length;
  stage.pose(0.5);
  assert.deepEqual(seen.slice(priorCount), [['a', 1]]);
  assert.equal(builds, 3, 'initial first shot, next shot, then first shot after seeking back');
  stage.dispose();
});

test('stateful shots replay from local frame zero after a backward seek', async () => {
  seen = [];
  const mod = sequence();
  mod.shots[1].stateful = true;
  const stage = await createStage(mod, { renderer, width: 64, height: 36, headless: true });
  stage.pose(2);
  assert.deepEqual(seen, [['b', 0], ['b', 1], ['b', 2]]);
  stage.pose(1.5);
  assert.deepEqual(seen.slice(3), [['b', 0], ['b', 1]]);
  stage.dispose();
});

test('looping seeks wrap deterministically across shot boundaries', async () => {
  seen = [];
  const stage = await createStage(sequence({ loop: true }), { renderer, width: 64, height: 36, headless: true });
  stage.pose(1);
  assert.deepEqual(seen.at(-1), ['b', 0]);
  stage.pose(2.5);
  assert.deepEqual(seen.at(-1), ['a', 0]);
  stage.pose(-0.5);
  assert.deepEqual(seen.at(-1), ['b', 2]);
  stage.dispose();
});

test('camera and scene lighting state reset before building the next shot', async () => {
  let baselineKey, baselineShadowEnabled, observed;
  const mod = {
    meta: { fps: 2, loop: false, lens: false },
    shots: [
      { frames: 1, build({ camera, set, stageScene, renderer: render, THREE: three }) {
        baselineKey = set.key.position.clone();
        baselineShadowEnabled = render.shadowMap.enabled;
        camera.position.set(9, 8, 7); camera.fov = 70;
        set.key.position.set(6, 5, 4); set.exposure = 12;
        render.toneMappingExposure = 8; render.shadowMap.enabled = false;
        stageScene.background = new three.Color(0xff0000);
      } },
      { frames: 1, build({ camera, set, stageScene, renderer: render }) {
        observed = {
          position: camera.position.clone(), fov: camera.fov, key: set.key.position.clone(),
          exposure: set.exposure, toneMappingExposure: render.toneMappingExposure,
          shadowEnabled: render.shadowMap.enabled, background: stageScene.background,
        };
      } },
    ],
  };
  const stage = await createStage(mod, { renderer, width: 64, height: 36, headless: true });
  stage.pose(0.5);
  assert.deepEqual(observed.position.toArray(), [0, 0, 0]);
  assert.equal(observed.fov, 30);
  assert.deepEqual(observed.key.toArray(), baselineKey.toArray());
  assert.equal(observed.exposure, 1);
  assert.equal(observed.toneMappingExposure, 1);
  assert.equal(observed.shadowEnabled, baselineShadowEnabled);
  assert.equal(observed.background, null);
  stage.dispose();
});

test('real-time stepping changes shots at the frame boundary', async () => {
  seen = [];
  const stage = await createStage(sequence({ loop: true }), { renderer, width: 64, height: 36, headless: true });
  seen.length = 0;
  assert.equal(stage.step(1), true);
  assert.deepEqual(seen, [['b', 0]]);
  stage.dispose();
});

test('shot cleanup disposes owned resources but preserves shared assets until stage disposal', async () => {
  let sharedGeometry, sharedMaterial, firstGeometry, firstLiveDisposed = 0, sharedDisposed = 0;
  let firstGeometryDisposals = 0, sharedGeometryDisposals = 0, sharedMaterialDisposals = 0;
  let firstMaterialDisposals = 0, firstTextureDisposals = 0, shadowTargetDisposals = 0;
  const mod = {
    meta: { fps: 2, loop: true, lens: false },
    buildShared({ THREE: three, scene }) {
      sharedGeometry = new three.BoxGeometry();
      sharedMaterial = new three.MeshBasicMaterial();
      sharedGeometry.addEventListener('dispose', () => sharedGeometryDisposals++);
      sharedMaterial.addEventListener('dispose', () => sharedMaterialDisposals++);
      scene.add(new three.Mesh(sharedGeometry, sharedMaterial));
      return { material: sharedMaterial, dispose() { sharedDisposed++; } };
    },
    shots: [0, 1].map((n) => ({
      frames: 1,
      build({ THREE: three, scene, shared }) {
        const geometry = new three.SphereGeometry();
        if (n === 0) {
          firstGeometry = geometry;
          geometry.addEventListener('dispose', () => firstGeometryDisposals++);
        }
        const material = n === 0 ? new three.MeshBasicMaterial({ map: new three.Texture() }) : shared.material;
        const mesh = new three.Mesh(geometry, material);
        scene.add(mesh);
        if (n === 0) {
          material.map.addEventListener('dispose', () => firstTextureDisposals++);
          material.addEventListener('dispose', () => firstMaterialDisposals++);
          const light = new three.DirectionalLight();
          const shadowTarget = new three.WebGLRenderTarget(8, 8);
          light.shadow.map = shadowTarget;
          shadowTarget.addEventListener('dispose', () => shadowTargetDisposals++);
          scene.add(light);
        }
        return { dispose() { if (n === 0) firstLiveDisposed++; } };
      },
    })),
  };
  const stage = await createStage(mod, { renderer, width: 64, height: 36, headless: true });
  stage.pose(0.5);
  assert.equal(firstGeometryDisposals, 1);
  assert.equal(firstMaterialDisposals, 1);
  assert.equal(firstTextureDisposals, 1);
  assert.equal(shadowTargetDisposals, 1);
  assert.equal(firstLiveDisposed, 1);
  assert.equal(sharedGeometryDisposals, 0);
  assert.equal(sharedMaterialDisposals, 0);
  stage.dispose();
  assert.equal(sharedGeometryDisposals, 1);
  assert.equal(sharedMaterialDisposals, 1);
  assert.equal(sharedDisposed, 1);
  assert.ok(firstGeometry, 'first shot created its own geometry');
});
