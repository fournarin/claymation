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
  const listeners = {}, frames = [], observers = [], views = [];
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
  globalThis.IntersectionObserver = class { constructor(cb) { this.cb = cb; views.push(this); } observe() {} disconnect() { views.splice(views.indexOf(this), 1); } };
  globalThis.addEventListener = (type, fn) => { (listeners[type] ||= []).push(fn); };
  globalThis.removeEventListener = (type, fn) => { listeners[type] = (listeners[type] || []).filter((f) => f !== fn); };
  globalThis.URL.createObjectURL = () => 'blob:x';
  let now = 0;
  globalThis.performance = { now: () => now };
  // Run animation frames: advance the fake clock by ms, one 60 Hz tick at a time.
  const run = (ms, step = 1000 / 60) => { for (let t = 0; t < ms; t += step) { now += step; const cbs = frames.splice(0); cbs.forEach((cb) => cb(now)); } };
  // Run the waiting frames for five turns, and on until `loading` is there: on a slow computer the files of a page take
  // longer than five turns. It gives up after 20 seconds.
  const flush = async (loading) => {
    let waits = Boolean(loading); const there = () => { waits = false; }; loading?.then(there, there);
    for (let i = 0, t0 = Date.now(); i < 5 || (waits && Date.now() - t0 < 20000); i++) { const cbs = frames.splice(0); cbs.forEach((cb) => cb(now)); await new Promise((r) => setTimeout(r, 0)); }
  };
  const key = (k, options = {}) => (listeners.keydown || []).forEach((fn) => fn({ key: k, code: k === ' ' ? 'Space' : 'Key' + k.toUpperCase(), target: {}, preventDefault() {}, ...options }));
  // Run the waiting frames with a timestamp from before now, as a browser can after a long task.
  const stale = (ms) => { const cbs = frames.splice(0); cbs.forEach((cb) => cb(now - ms)); };
  const show = (on) => views.forEach((v) => v.cb([{ isIntersecting: on }]));      // scrolled into view, or away
  return { gl, canvas, run, flush, key, observers, views, show, stale };
}

async function mount(page, params = '', scene = '../scenes/starter.js', options = {}) {
  const { mountStage } = await import(pathToFileURL(path.join(root, 'assets', 'stage', 'stage.js')).href);
  const p = mountStage({ scene, params: new URLSearchParams(params), ...options });
  await page.flush(p);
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

test('comma and period pause and step once around the loop unless the key is already in use', async () => {
  const page = fakePage();
  const stage = await mount(page, 'fps=8');
  stage.shoot(0);
  const last = Math.round(stage.meta.seconds * 8) - 1;
  page.key(',');
  page.run(500);
  assert.equal(stage.clock.frame, last);
  page.key('.');
  assert.equal(stage.clock.frame, 0);
  page.key('.');
  assert.equal(stage.clock.frame, 1);
  page.key('.', { defaultPrevented: true }); // the playground already stepped
  page.key(',', { target: { closest: (selector) => selector.includes('input') } });
  assert.equal(stage.clock.frame, 1);
  stage.dispose();
});

test('a scene that runs on steps forward past its seconds, and never back', async () => {
  const page = fakePage();
  const stage = await mount(page, '', '../games/pad-hop/scene.js');
  assert.equal(stage.meta.loop, false);
  const past = Math.round(stage.meta.seconds * stage.meta.fps) + 3;
  stage.shoot(past / stage.meta.fps);
  page.key('.');
  assert.equal(stage.clock.frame, past + 1);
  page.key(',');
  assert.equal(stage.clock.frame, past + 1);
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
  const page3 = fakePage();
  const zeroT = await mount(page3, 't=0');
  const f0 = zeroT.clock.frame; page3.run(800);
  assert.equal(zeroT.clock.frame, f0);
  assert.equal(zeroT.clock.t, 0);
  zeroT.dispose();
});

test('non-numeric ?t= and non-positive ?fps= are ignored so the scene still plays', async () => {
  for (const query of ['fps=abc', 'fps=0', 'fps=-3', 't=abc']) {
    const page = fakePage();
    const stage = await mount(page, query);
    assert.equal(stage.meta.fps, 12, query);
    const f = stage.clock.frame; page.run(500);
    assert.ok(stage.clock.frame > f, `${query} should still play`);
    assert.ok(Number.isFinite(stage.clock.t), `${query} clock.t should be finite`);
    stage.dispose();
  }
});

test('a canvas rests while it is off screen, and carries on unless it was paused', async () => {
  const page = fakePage(), stage = await mount(page);
  const moving = () => { const f = stage.clock.frame; page.run(400); return stage.clock.frame !== f; };
  assert.ok(moving(), 'plays in view');
  page.show(false); assert.ok(!moving(), 'rests off screen');
  page.show(true); assert.ok(moving(), 'carries on');
  page.show(false); stage.pause(); page.show(true); assert.ok(!moving(), 'coming back does not undo a pause');
  stage.play(); page.show(false); page.canvas.isConnected = false; assert.ok(moving(), 'a canvas in no page is not off screen: something else may be showing it');
  stage.dispose();
});

test('dispose() stops the stage, and only a canvas that has left the page loses its context', async () => {
  for (const connected of [true, false]) {
    const page = fakePage(), stage = await mount(page);
    let lost = 0; stage.renderer.forceContextLoss = () => { lost++; };
    const f = stage.clock.frame; stage.dispose(); stage.dispose();
    page.canvas.isConnected = connected;      // some frameworks take it out just after
    await new Promise((r) => setTimeout(r, 5));
    page.run(400); assert.equal(stage.clock.frame, f); assert.equal(page.views.length, 0);
    assert.equal(stage.renderer.info.memory.geometries, 0); assert.equal(stage.renderer.info.memory.textures, 0);
    assert.equal(lost, connected ? 0 : 1);
  }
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

// A canvas as a browser measures it: by its CSS, or by its pixels where there is none. The window is 320x180.
function measured(canvas) {
  const wide = () => { const w = canvas.style.width; return !w ? canvas.width : w.endsWith('px') ? parseFloat(w) : 320; };
  const tall = () => { const [w, h] = (canvas.style.aspectRatio || '').split(' / '); return canvas.style.height ? 180 : h ? wide() * h / w : canvas.height; };
  Object.defineProperties(canvas, { clientWidth: { get: wide }, clientHeight: { get: tall } });
}

test('a canvas without a size in CSS keeps one size, whatever its pixels', async () => {
  const { mountStage } = await import(pathToFileURL(path.join(root, 'assets', 'stage', 'stage.js')).href);
  for (const [passed, pixels, css] of [[false, [300, 150], [320, 180]], [true, [200, 100], [200, 100]]]) {
    const page = fakePage(), { canvas } = page;
    measured(canvas);
    [canvas.width, canvas.height] = pixels;
    const pending = mountStage({ scene: '../scenes/starter.js', ...(passed && { canvas }) });
    await page.flush();
    const stage = await pending;
    for (let i = 0; i < 3; i++) page.observers.forEach((o) => o.cb());
    assert.deepEqual([canvas.clientWidth, canvas.clientHeight], css);
    assert.deepEqual([canvas.width, canvas.height], css.map((n) => n * 2), 'two pixels for each CSS pixel');
    stage.dispose();
  }
});

test('a canvas with a size in CSS keeps its style, even when its pixels match it', async () => {
  const page = fakePage();
  Object.assign(page.canvas, { width: 320, height: 180 });
  const stage = await mount(page);
  assert.deepEqual(page.canvas.style, {});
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
  await page.flush(pending);
  const stage = await pending;
  assert.equal(stage.meta.lens.vignette, 0);
  assert.equal(document.body.style.background, undefined, 'an embedded stage leaves the page background alone');
  const m = /^rgb\((\d+) (\d+) (\d+)\)$/.exec(stage.sample(0.5, 0.06));
  assert.ok(m, 'a CSS colour');
  const [r, g, b] = m.slice(1).map(Number);
  assert.ok(b > r && g > r, `the balloon scene's sky is blue, got ${r} ${g} ${b}`);
  stage.dispose();
});

// The viewer's own inline script, run as written with a stand-in stage: which classes the page wears when it mounts.
async function viewer(search) {
  const fs = await import('node:fs'), os = await import('node:os');
  const html = fs.readFileSync(path.join(root, 'assets', 'stage', 'index.html'), 'utf8');
  const code = /<script type="module">([\s\S]*?)<\/script>/.exec(html)[1]
    .replace("import { mountStage } from './stage.js';", 'const mountStage = globalThis.__mount;');
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'viewer-')), 'page.mjs');
  fs.writeFileSync(file, code);
  fakePage();
  const worn = new Set(['waiting']);
  document.body.classList = { add: (c) => worn.add(c), remove: (c) => worn.delete(c) };
  document.getElementById = () => ({ remove() {} });
  globalThis.location = { search, href: 'http://localhost/stage/' + search, origin: 'http://localhost' };
  let atMount = null;
  globalThis.__mount = async () => { atMount = [...worn]; };
  await import(pathToFileURL(file).href);
  return { html, atMount };
}

test('?safezone puts the guide on before the stage measures its canvas, and it is off without it', async () => {
  assert.deepEqual((await viewer('?scene=../scenes/snail-log.js')).atMount, ['waiting']);
  assert.deepEqual((await viewer('?scene=../scenes/snail-log.js&safezone')).atMount, ['waiting', 'safezone']);
});

test('the safe-zone guide is hidden by default and never takes a press', async () => {
  const { html } = await viewer('');
  assert.match(html, /\n\s*#safe \{ display: none;/);
  assert.match(html, /\.safezone #safe \{ display: block;[^}]*pointer-events: none/);
  for (const side of ['top', 'right', 'bottom']) assert.ok(html.includes(`<div class="${side}">`), side);
});

// The landing page's own inline script, run as written: hero canvas, no paper behind it, play only on screen, a pause button.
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
  document.baseURI = pathToFileURL(dir + '/').href;
  document.getElementById = (id) => ({ hero: page.canvas, toggle: button })[id];
  page.canvas.parentElement = { classList: { add() {} } };
  globalThis.location = { search: '' };
  const done = import(pathToFileURL(file).href);
  await page.flush(done);
  await done;
  const stage = globalThis.__stage;
  const moving = () => { const f = stage.clock.frame; page.run(400); return stage.clock.frame !== f; };
  return { stage, button, show: page.show, moving };
}

test('the landing page lets its own sky through, plays on screen only, and can be paused', async () => {
  const { stage, button, show, moving } = await landing();
  assert.equal(stage.set.backdrop.visible, false, 'no paper behind the island'); assert.ok(stage.meta.lens.clear);
  assert.ok(stage.live.bleeds.length && stage.live.bleeds.every((o) => !o.visible), 'nothing is cut by the edge of the canvas');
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
