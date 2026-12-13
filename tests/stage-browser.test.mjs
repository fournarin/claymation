// Runs the browser page's stage.js under a stand-in DOM with a real (headless) WebGL context, so the page's
// own code path is tested: loading a scene by URL, the frame clock, pause, resize, orbit and reduced motion.
// Run with: npm test (no display needed)
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', 'skills', 'claymation');
const require = createRequire(path.join(root, 'package.json'));
const createGL = require('gl');

function fakePage({ width = 320, height = 180, reducedMotion = false } = {}) {
  const gl = createGL(width * 2, height * 2, { preserveDrawingBuffer: true });
  const listeners = {}, frames = [], observers = [];
  const canvas = {
    clientWidth: width, clientHeight: height, width: 0, height: 0, style: {},
    getContext: (name) => (name === 'webgl2' ? null : gl),
    addEventListener() {}, removeEventListener() {}, setPointerCapture() {}, releasePointerCapture() {},
    getRootNode() { return globalThis.document; },
    toBlob(cb) { cb({}); },
  };
  globalThis.self = globalThis.window = globalThis;
  globalThis.document = {
    baseURI: pathToFileURL(path.join(root, 'assets', 'stage') + '/').href,
    body: { prepend() {}, style: {} },
    createElement: (tag) => (tag === 'canvas' ? canvas : { click() {}, set href(v) {}, set download(v) {} }),
    addEventListener() {}, removeEventListener() {},
  };
  globalThis.innerWidth = width; globalThis.innerHeight = height; globalThis.devicePixelRatio = 2;
  globalThis.matchMedia = () => ({ matches: reducedMotion });
  globalThis.requestAnimationFrame = (cb) => { frames.push(cb); return frames.length; };
  globalThis.cancelAnimationFrame = () => { frames.length = 0; };
  globalThis.ResizeObserver = class { constructor(cb) { this.cb = cb; observers.push(this); } observe() {} disconnect() {} };
  globalThis.addEventListener = (type, fn) => { (listeners[type] ||= []).push(fn); };
  globalThis.removeEventListener = (type, fn) => { listeners[type] = (listeners[type] || []).filter((f) => f !== fn); };
  globalThis.URL.createObjectURL = () => 'blob:x';
  let now = 0;
  globalThis.performance = { now: () => now };
  // Run animation frames: advance the fake clock by ms, one 60 Hz tick at a time.
  const run = (ms, step = 1000 / 60) => { for (let t = 0; t < ms; t += step) { now += step; const cbs = frames.splice(0); cbs.forEach((cb) => cb(now)); } };
  const flush = async () => { for (let i = 0; i < 5; i++) { const cbs = frames.splice(0); cbs.forEach((cb) => cb(now)); await new Promise((r) => setTimeout(r, 0)); } };
  const key = (k) => (listeners.keydown || []).forEach((fn) => fn({ key: k, code: k === ' ' ? 'Space' : 'Key' + k.toUpperCase(), target: {}, preventDefault() {} }));
  // Run the waiting frames with a timestamp from before now, as a browser can after a long task.
  const stale = (ms) => { const cbs = frames.splice(0); cbs.forEach((cb) => cb(now - ms)); };
  return { gl, canvas, run, flush, key, observers, stale };
}

async function mount(page, params = '', scene = '../scenes/starter.js', options = {}) {
  const { mountStage } = await import(pathToFileURL(path.join(root, 'assets', 'stage', 'stage.js')).href);
  const p = mountStage({ scene, params: new URLSearchParams(params), ...options });
  await page.flush();
  return p;
}

test('the page loads a scene by URL and plays it on twos', async () => {
  const page = fakePage();
  const stage = await mount(page);
  assert.equal(stage.meta.fps, 12);
  const f0 = stage.clock.frame;
  page.run(1000);
  assert.ok(stage.clock.frame - f0 >= 11 && stage.clock.frame - f0 <= 13, `about 12 new frames a second, got ${stage.clock.frame - f0}`);
  stage.dispose();
});

test('space pauses and plays; a paused page does not move', async () => {
  const page = fakePage();
  const stage = await mount(page);
  page.key(' ');
  const f = stage.clock.frame; page.run(500);
  assert.equal(stage.clock.frame, f);
  page.key(' '); page.run(500);
  assert.ok(stage.clock.frame > f);
  stage.dispose();
});

test('?t= holds one frame and ?fps= changes the frame rate', async () => {
  const page = fakePage();
  const held = await mount(page, 't=1.25');
  const f = held.clock.frame; page.run(800);
  assert.equal(held.clock.frame, f);
  assert.equal(held.clock.t, 1.25 - (1.25 % (1 / 12)));
  held.dispose();
  const page2 = fakePage();
  const eight = await mount(page2, 'fps=8');
  assert.equal(eight.meta.fps, 8);
  eight.dispose();
});

test('reduced motion starts paused', async () => {
  const page = fakePage({ reducedMotion: true });
  const stage = await mount(page);
  const f = stage.clock.frame; page.run(600);
  assert.equal(stage.clock.frame, f);
  stage.dispose();
});

test('a stale frame timestamp after sculpting never runs time backwards', async () => {
  const page = fakePage();
  const stage = await mount(page);
  const t = stage.clock.real;
  page.stale(3000);
  assert.ok(stage.clock.real >= t, `clock went from ${t} to ${stage.clock.real}`);
  page.run(500);
  assert.ok(stage.clock.t >= 0);
  stage.dispose();
});

test('a resize to a tall screen reframes the camera and keeps the lens in step', async () => {
  const page = fakePage();
  const stage = await mount(page);
  const wideZ = stage.camera.position.z;
  page.canvas.clientWidth = 180; page.canvas.clientHeight = 320;
  page.observers.forEach((o) => o.cb());
  assert.ok(Math.abs(stage.camera.aspect - 180 / 320) < 1e-9);
  assert.ok(stage.camera.position.z > wideZ, 'a tall view backs the camera off to keep the set in frame');
  assert.equal(stage.lens.composer.renderTarget1.width, 180 * 2, 'lens buffers follow CSS size x pixel ratio');
  stage.dispose();
});

test('?orbit adds controls that redraw without moving time', async () => {
  const page = fakePage();
  const stage = await mount(page, 'orbit&t=0.5');
  assert.ok(stage.controls);
  const f = stage.clock.frame;
  stage.controls.dispatchEvent({ type: 'change' });
  assert.equal(stage.clock.frame, f);
  stage.dispose();
});

test('a frame never has more than maxPixels, however sharp the screen', async () => {
  const page = fakePage();
  const stage = await mount(page, '', '../scenes/starter.js', { maxPixels: 320 * 180 });
  assert.equal(stage.renderer.getPixelRatio(), 1, 'a 320x180 view on a 2x screen is drawn at 320x180 under that cap');
  stage.dispose();
});

test('frames that run long lower the resolution, a step at a time', async () => {
  const page = fakePage();
  const stage = await mount(page);
  const before = stage.renderer.getPixelRatio();
  page.run(500);
  assert.equal(stage.quality(), 1, 'smooth refreshes keep full resolution');
  page.run(2000, 70);   // every refresh 70 ms apart: the GPU is not keeping up
  assert.ok(stage.quality() < 1 && stage.quality() >= 0.55, `quality ${stage.quality()}`);
  assert.ok(stage.renderer.getPixelRatio() < before);
  stage.dispose();
});

test('orbit redraws once per screen refresh and keeps the shadows it has', async () => {
  const page = fakePage();
  const stage = await mount(page, 'orbit&t=0.5');
  let draws = 0; const redraw = stage.redraw; stage.redraw = () => { draws++; redraw(); };
  for (let i = 0; i < 5; i++) stage.controls.dispatchEvent({ type: 'change' });
  page.run(1000 / 60);
  assert.equal(draws, 1);
  assert.equal(stage.renderer.shadowMap.needsUpdate, false, 'moving the camera does not redo the shadows');
  stage.dispose();
});

test('the game mounts on the same stage, takes presses on its frame clock and draws the hop', async () => {
  const page = fakePage();
  const stage = await mount(page, '', '../games/pad-hop/scene.js');
  const live = stage.live;
  assert.equal(live.game.state, 'ready');
  assert.ok(live.press('left'));
  assert.equal(live.game.state, 'playing');
  page.run(200);
  const frog = stage.scene.getObjectByName('frog');
  assert.ok(frog && frog.position.y > 0.5, 'mid-hop the frog is off the ground (the shore grass is at 0.3)');
  page.run(600);
  assert.ok(Math.abs(live.game.at.x + 1) < 1e-9, 'one step left on the shore');
  stage.dispose();
});

test('?demo lets the frog play itself', async () => {
  const page = fakePage();
  const stage = await mount(page, 'demo', '../games/pad-hop/scene.js');
  page.run(8000);
  assert.ok(stage.live.game.score >= 2, `demo got to row ${stage.live.game.score}`);
  stage.dispose();
});

test('a page can embed the stage in its own canvas and read the backdrop colour', async () => {
  const page = fakePage();
  const { mountStage } = await import(pathToFileURL(path.join(root, 'assets', 'stage', 'stage.js')).href);
  const pending = mountStage({ scene: '../scenes/balloon-hill.js', canvas: page.canvas, overrides: { lens: { vignette: 0 } } });
  await page.flush();
  const stage = await pending;
  assert.equal(stage.meta.lens.vignette, 0);
  assert.equal(document.body.style.background, undefined, 'an embedded stage leaves the page background alone');
  const m = /^rgb\((\d+) (\d+) (\d+)\)$/.exec(stage.sample(0.5, 0.06));
  assert.ok(m, 'a CSS colour');
  const [r, g, b] = m.slice(1).map(Number);
  assert.ok(b > r && g > r, `the balloon scene's sky is blue, got ${r} ${g} ${b}`);
  stage.dispose();
});

// The landing page's own inline script, run as written: hero canvas, sky colour, play only on screen, a pause button.
async function landing({ reducedMotion = false } = {}) {
  const fs = await import('node:fs'), os = await import('node:os');
  const page = fakePage({ reducedMotion });
  const dir = path.join(root, 'assets', 'pages', 'landing');
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const code = /<script type="module">([\s\S]*?)<\/script>/.exec(html)[1]
    .replace("'../../stage/stage.js'", JSON.stringify(pathToFileURL(path.join(root, 'assets', 'stage', 'stage.js')).href))
    .replace('const stage = await mountStage', 'const stage = globalThis.__stage = await mountStage');
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'landing-')), 'page.mjs');
  fs.writeFileSync(file, code);
  const button = { textContent: '', attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, onclick: null };
  const css = {}, io = [];
  document.baseURI = pathToFileURL(dir + '/').href;
  document.getElementById = (id) => ({ hero: page.canvas, toggle: button })[id];
  document.documentElement = { style: { setProperty: (k, v) => { css[k] = v; } } };
  globalThis.location = { search: '' };
  globalThis.IntersectionObserver = class { constructor(cb) { io.push(cb); } observe() {} };
  const done = import(pathToFileURL(file).href);
  await page.flush();
  await done;
  const stage = globalThis.__stage;
  const show = (on) => io.forEach((cb) => cb([{ isIntersecting: on }]));
  const moving = () => { const f = stage.clock.frame; page.run(400); return stage.clock.frame !== f; };
  return { stage, button, css, show, moving };
}

test('the landing page matches its sky, plays on screen only, and can be paused', async () => {
  const { stage, button, css, show, moving } = await landing();
  assert.match(css['--sky'], /^rgb\(\d+ \d+ \d+\)$/);
  assert.equal(stage.meta.lens.vignette, 0);
  assert.ok(moving(), 'plays in view');
  show(false); assert.ok(!moving(), 'rests off screen');
  show(true); assert.ok(moving(), 'plays again in view');
  button.onclick(); assert.ok(!moving(), 'the button pauses it');
  assert.equal(button.attrs['aria-label'], 'Play the animation');
  show(false); show(true); assert.ok(!moving(), 'scrolling back does not undo a pause');
  button.onclick(); assert.ok(moving(), 'and plays it again');
  stage.dispose();
});

test('the landing page holds a still frame for reduced motion until asked to play', async () => {
  const { stage, button, show, moving } = await landing({ reducedMotion: true });
  show(true); assert.ok(!moving(), 'still');
  assert.equal(button.attrs['aria-label'], 'Play the animation');
  button.onclick(); assert.ok(moving(), 'plays on request');
  stage.dispose();
});
