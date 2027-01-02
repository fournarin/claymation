import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const html = readFileSync(path.resolve(here, '..', 'skills/claymation/assets/games/pad-hop/index.html'), 'utf8');

function makePad({ index = 0, connected = true, buttons = {}, axes = [0, 0] } = {}) {
  const btns = Array.from({ length: 16 }, (_, i) => ({ pressed: Boolean(buttons[i]) }));
  return { index, connected, buttons: btns, axes };
}

function mountPage({ demo = false, navigator = undefined } = {}) {
  const makeButton = () => ({ textContent: '', hidden: false, attrs: {}, addEventListener() {}, setAttribute(k, v) { this.attrs[k] = v; }, blur() {} });
  const elements = {
    card: { hidden: true },
    cardText: { innerHTML: '' },
    score: { textContent: '' },
    best: { textContent: '' },
    pause: makeButton(),
    mute: makeButton(),
  };
  const calls = { pause: 0, play: 0, hops: [], restarts: 0, unlock: 0, plop: 0 };
  const live = {
    demo,
    game: { state: 'playing', score: 0, t: 2, overAt: 0, cause: 'splash' },
    press(cmd) { calls.hops.push(cmd); return true; },
    restart() { calls.restarts++; this.game.state = 'playing'; },
  };
  const stage = {
    live,
    renderer: { domElement: { addEventListener() {} } },
    play() { calls.play++; },
    pause() { calls.pause++; },
  };
  const sound = { muted: false, toggle() { this.muted = !this.muted; return this.muted; }, unlock() { calls.unlock++; }, plop() { calls.plop++; }, splash() {}, thud() {} };
  const document = { hidden: false, getElementById: (id) => elements[id] ?? null, addEventListener() {} };
  let nextFrame = null;
  const scriptMatch = html.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch, 'module script exists');
  const body = scriptMatch[1]
    .replace(/import\s+\{[^}]+\}\s+from\s+'[^']+';\s*/g, '')
    .replace(/stage = await mountStage\([^;]*\);/, 'stage = __stage;');
  const context = {
    __stage: stage,
    createClaySounds: () => sound,
    URLSearchParams,
    location: { search: '' },
    document,
    localStorage: { getItem: () => null, setItem() {} },
    matchMedia: () => ({ matches: false }),
    addEventListener() {},
    requestAnimationFrame: (fn) => { nextFrame = fn; return 1; },
    setTimeout: () => 0,
  };
  if (navigator !== undefined) context.navigator = navigator;
  const fn = vm.runInNewContext(`(async () => { ${body} })`, context);
  return fn().then(() => ({
    elements,
    calls,
    live,
    frame() { const cb = nextFrame; nextFrame = null; if (cb) cb(); },
  }));
}

test('without navigator.getGamepads nothing changes and frames run cleanly', async () => {
  const page = await mountPage();
  page.frame();
  page.frame();
  assert.deepEqual(page.calls.hops, []);
  assert.equal(page.calls.pause, 0);
  assert.equal(page.calls.play, 1);

  const blocked = await mountPage({ navigator: { getGamepads() { throw new Error('blocked'); } } });
  blocked.frame();
  assert.deepEqual(blocked.calls.hops, []);
});

test('D-pad hops once per press and ignores held buttons', async () => {
  let pads = [];
  const page = await mountPage({ navigator: { getGamepads: () => pads } });

  for (const [btn, expected] of [[12, 'up'], [13, 'down'], [14, 'left'], [15, 'right']]) {
    pads = [makePad({ buttons: { [btn]: true } })];
    page.frame();
    page.frame();
    page.frame();
    pads = [makePad()];
    page.frame();
    assert.equal(page.calls.hops.at(-1), expected);
  }
  assert.deepEqual(page.calls.hops, ['up', 'down', 'left', 'right']);
  assert.equal(page.calls.unlock, 4);
  assert.equal(page.calls.plop, 4);
});

test('left stick hops once per push with deadzone hysteresis', async () => {
  let pads = [];
  const page = await mountPage({ navigator: { getGamepads: () => pads } });

  // Inside deadzone: no hop.
  pads = [makePad({ axes: [0.4, -0.2] })];
  page.frame();
  assert.deepEqual(page.calls.hops, []);

  // Push up past threshold: one hop; small jitter between release and engage thresholds must not repeat.
  pads = [makePad({ axes: [0.1, -0.8] })];
  page.frame();
  pads = [makePad({ axes: [0, -0.4] })];
  page.frame();
  pads = [makePad({ axes: [0, -0.9] })];
  page.frame();
  assert.deepEqual(page.calls.hops, ['up']);

  // Return to neutral, push right, then roll straight to down without centring: still one hop until released.
  pads = [makePad({ axes: [0, 0.1] })];
  page.frame();
  pads = [makePad({ axes: [0.85, 0.2] })];
  page.frame();
  pads = [makePad({ axes: [0.1, 0.9] })];
  page.frame();
  assert.deepEqual(page.calls.hops, ['up', 'right']);

  // Noisy diagonal hold must hop only once across many frames.
  pads = [makePad({ axes: [0, 0] })];
  page.frame();
  for (let i = 0; i < 60; i++) {
    const jitter = i % 2 === 0 ? 0.01 : -0.01;
    pads = [makePad({ axes: [0.7 + jitter, -0.7 + jitter] })];
    page.frame();
  }
  assert.equal(page.calls.hops.length, 3, 'noisy diagonal hold fires only once');
  pads = [makePad({ axes: [0, 0] })];
  page.frame();
  pads = [makePad({ axes: [0.1, 0.9] })];
  page.frame();
  assert.equal(page.calls.hops.at(-1), 'down');
});

test('A button hops forward and restarts after a splash; Start pauses like P', async () => {
  let pads = [];
  const page = await mountPage({ navigator: { getGamepads: () => pads } });

  // A hops forward once per press.
  pads = [makePad({ buttons: { 0: true } })];
  page.frame();
  page.frame();
  assert.deepEqual(page.calls.hops, ['up']);
  pads = [makePad()];
  page.frame();

  // Start pauses, held Start does not toggle back, A is ignored while paused, Start resumes.
  pads = [makePad({ buttons: { 9: true } })];
  page.frame();
  page.frame();
  assert.equal(page.calls.pause, 1);
  assert.equal(page.calls.play, 1);
  pads = [makePad({ buttons: { 0: true } })];
  page.frame();
  assert.deepEqual(page.calls.hops, ['up']);
  // Resuming with Start while A is still held (or pressed together) must not hop on the same frame.
  pads = [makePad({ buttons: { 0: true, 9: true } })];
  page.frame();
  assert.equal(page.calls.play, 2);
  assert.equal(page.calls.hops.length, 1, 'A held during pause must not hop when Start resumes');
  pads = [makePad()];
  page.frame();

  // After game over, A is ignored within the 0.6s grace window, then restarts once past it.
  page.live.game.state = 'over';
  page.live.game.overAt = 1.0;
  page.live.game.t = 1.3;
  pads = [makePad({ buttons: { 0: true } })];
  page.frame();
  assert.equal(page.calls.restarts, 0);
  pads = [makePad()];
  page.frame();
  page.live.game.t = 2.0;
  pads = [makePad({ buttons: { 0: true } })];
  page.frame();
  page.frame();
  assert.equal(page.calls.restarts, 1);
  assert.equal(page.elements.card.hidden, true);
});

test('controller disconnect clears held state and demo mode ignores inputs', async () => {
  let pads = [];
  const page = await mountPage({ navigator: { getGamepads: () => pads } });

  pads = [makePad({ index: 1, buttons: { 12: true } })];
  page.frame();
  pads = [null];
  page.frame();
  pads = [makePad({ index: 1, buttons: { 12: true } })];
  page.frame();
  assert.deepEqual(page.calls.hops, ['up', 'up']);

  const demo = await mountPage({ demo: true, navigator: { getGamepads: () => [makePad({ buttons: { 0: true, 9: true, 12: true } })] } });
  demo.frame();
  assert.deepEqual(demo.calls.hops, []);
  assert.equal(demo.calls.pause, 0);
});

test('diagonal D-pad push hops once and latches until released', async () => {
  let pads = [];
  const page = await mountPage({ navigator: { getGamepads: () => pads } });

  // Simultaneous up + right triggers only one hop and holds that direction.
  pads = [makePad({ buttons: { 12: true, 15: true } })];
  page.frame();
  page.frame();
  assert.deepEqual(page.calls.hops, ['up']);

  // Releasing up while right stays down must not fire a second hop.
  pads = [makePad({ buttons: { 15: true } })];
  page.frame();
  assert.deepEqual(page.calls.hops, ['up']);

  // Releasing all D-pad buttons clears the latch, so the next press hops.
  pads = [makePad()];
  page.frame();
  pads = [makePad({ buttons: { 15: true } })];
  page.frame();
  assert.deepEqual(page.calls.hops, ['up', 'right']);
});

test('Start on any controller toggles pause once and suppresses hops across all controllers', async () => {
  let pads = [];
  const page = await mountPage({ navigator: { getGamepads: () => pads } });

  // Pause first.
  pads = [makePad({ index: 0, buttons: { 9: true } }), makePad({ index: 1 })];
  page.frame();
  assert.equal(page.calls.pause, 1);
  pads = [makePad({ index: 0 }), makePad({ index: 1 })];
  page.frame();

  // Start on pad 0 + A on pad 1 while paused: resumes once, no hop.
  pads = [makePad({ index: 0, buttons: { 9: true } }), makePad({ index: 1, buttons: { 0: true } })];
  page.frame();
  assert.equal(page.calls.play, 2);
  assert.deepEqual(page.calls.hops, []);
  pads = [makePad({ index: 0 }), makePad({ index: 1 })];
  page.frame();

  // Both pads pressing Start on the same frame toggles pause only once.
  pads = [makePad({ index: 0, buttons: { 9: true } }), makePad({ index: 1, buttons: { 9: true } })];
  page.frame();
  assert.equal(page.calls.pause, 2);
  pads = [makePad({ index: 0 }), makePad({ index: 1 })];
  page.frame();

  // Reverse order: A on pad 0 + Start on pad 1 while paused: resumes once, no hop.
  pads = [makePad({ index: 0, buttons: { 0: true } }), makePad({ index: 1, buttons: { 9: true } })];
  page.frame();
  assert.equal(page.calls.play, 3);
  assert.deepEqual(page.calls.hops, []);
});
