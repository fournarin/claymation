import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const html = readFileSync(path.resolve(here, '..', 'skills/claymation/assets/games/pad-hop/index.html'), 'utf8');

function mountPage({ demo = false, touch = false } = {}) {
  const buttonListeners = { pause: new Map(), mute: new Map() };
  const makeButton = (name) => ({
    textContent: '',
    hidden: false,
    blurred: 0,
    attrs: {},
    addEventListener(type, fn) { buttonListeners[name].set(type, fn); },
    setAttribute(k, v) { this.attrs[k] = v; },
    blur() { this.blurred++; },
  });
  const elements = {
    card: { hidden: true },
    cardText: { innerHTML: '' },
    score: { textContent: '' },
    best: { textContent: '' },
    pause: makeButton('pause'),
    mute: makeButton('mute'),
  };
  const calls = { pause: 0, play: 0, hops: [], restarts: 0, unlock: 0, plop: 0, toggles: 0 };
  const live = {
    demo,
    game: { state: 'playing', score: 0, t: 1, overAt: 0, cause: 'splash' },
    press(cmd) { calls.hops.push(cmd); return true; },
    restart() { calls.restarts++; this.game.state = 'playing'; },
  };
  const listeners = new Map(), onCanvas = new Map(), onDocument = new Map();
  const stage = {
    live,
    renderer: { domElement: { addEventListener: (type, fn) => onCanvas.set(type, fn) } },
    play() { calls.play++; },
    pause() { calls.pause++; },
  };
  const sound = {
    muted: false,
    toggle() { calls.toggles++; this.muted = !this.muted; return this.muted; },
    unlock() { calls.unlock++; },
    plop() { calls.plop++; },
    splash() {},
    thud() {},
  };
  const document = { hidden: false, getElementById: (id) => elements[id] ?? null, addEventListener: (type, fn) => onDocument.set(type, fn) };
  const scriptMatch = html.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch, 'module script exists');
  const body = scriptMatch[1]
    .replace(/import\s+\{[^}]+\}\s+from\s+'[^']+';\s*/g, '')
    .replace('stage = await mountStage({ scene: \'./scene.js\', params: q, keys: false });', 'stage = __stage;');
  const context = {
    __stage: stage,
    createClaySounds: () => sound,
    URLSearchParams,
    location: { search: '' },
    document,
    localStorage: { getItem: () => null, setItem() {} },
    matchMedia: () => ({ matches: touch }),
    addEventListener: (type, fn) => listeners.set(type, fn),
    requestAnimationFrame: () => 0,
    setTimeout: () => 0,
  };
  const fn = vm.runInNewContext(`(async () => { ${body} })`, context);
  return fn().then(() => {
    const keydown = (code, extra = {}) => {
      const state = { prevented: false, stopped: false };
      const event = {
        code,
        repeat: false,
        metaKey: false,
        ctrlKey: false,
        altKey: false,
        preventDefault() { state.prevented = true; },
        stopImmediatePropagation() { state.stopped = true; },
        ...extra,
      };
      listeners.get('keydown')(event);
      return state;
    };
    const setHidden = (hidden) => { document.hidden = hidden; onDocument.get('visibilitychange')?.(); };
    const tap = () => { for (const type of ['pointerdown', 'pointerup']) onCanvas.get(type)({ clientX: 100, clientY: 100 }); };
        const clickButton = (name) => {
      const btn = elements[name];
      buttonListeners[name].get('click')?.({ currentTarget: btn });
    };
        return { elements, calls, live, keydown, setHidden, tap, clickButton };
  });
}

test('P pauses and resumes, restores the card, ignores hop keys while paused, and lists P in help text', async () => {
  const { elements, calls, keydown } = await mountPage();
  assert.equal(calls.play, 1);
  assert.match(elements.cardText.innerHTML, /<b>P<\/b> pauses/);
  const initialCard = elements.cardText.innerHTML;

  // Pause from the title card, then resume and verify the card comes back.
  const firstPause = keydown('KeyP');
  assert.equal(firstPause.prevented, true);
  assert.equal(firstPause.stopped, true);
  assert.equal(calls.pause, 1);
  assert.equal(elements.card.hidden, false);
  assert.match(elements.cardText.innerHTML, /Paused/);

  // Key repeat, hop keys, and Space do nothing while paused (and Space does not leak to stage.js).
  keydown('KeyP', { repeat: true });
  assert.equal(calls.pause, 1);
  assert.equal(calls.play, 1);
  for (const code of ['ArrowUp', 'KeyW', 'Space']) {
    const s = keydown(code);
    assert.equal(s.prevented, true);
    assert.equal(s.stopped, true);
  }
  assert.deepEqual(calls.hops, []);

  // Resume restores the title card and starts the stage again.
  keydown('KeyP');
  assert.equal(calls.play, 2);
  assert.equal(elements.cardText.innerHTML, initialCard);
  assert.equal(elements.card.hidden, false);

  // Mid-run pause shows the Paused card and resuming clears it cleanly.
  keydown('ArrowUp');
  assert.deepEqual(calls.hops, ['up']);
  assert.equal(elements.card.hidden, true);
  keydown('KeyP');
  assert.equal(calls.pause, 2);
  assert.match(elements.cardText.innerHTML, /Paused/);
  keydown('KeyP');
  assert.equal(calls.play, 3);
  assert.equal(elements.card.hidden, true);

  // Modifier shortcuts like Ctrl+P / Cmd+P are left to the browser.
  keydown('KeyP', { ctrlKey: true });
  keydown('KeyP', { metaKey: true });
  assert.equal(calls.pause, 2);
});

test('P does nothing in demo mode or after game over', async () => {
  const demo = await mountPage({ demo: true });
  demo.keydown('KeyP');
  assert.equal(demo.calls.pause, 0);

  const over = await mountPage();
  over.live.game.state = 'over';
  over.keydown('KeyP');
  assert.equal(over.calls.pause, 0);
});

test('hiding the page mid-run pauses it, and coming back waits for P', async () => {
  const { elements, calls, keydown, setHidden } = await mountPage();
  keydown('ArrowUp');
  setHidden(true);
  assert.equal(calls.pause, 1);
  assert.match(elements.cardText.innerHTML, /Paused.*<b>P<\/b> to carry on/);
  setHidden(false);
  assert.equal(calls.play, 1);
  assert.match(elements.cardText.innerHTML, /Paused/);
  keydown('KeyP');
  assert.equal(calls.play, 2);
  assert.equal(elements.card.hidden, true);

  // Already paused with P: hiding the page neither resumes it nor pauses it twice.
  keydown('KeyP');
  setHidden(true); setHidden(false);
  assert.equal(calls.pause, 2);
  assert.equal(calls.play, 2);
  keydown('KeyP');
  assert.equal(elements.card.hidden, true);
});

test('hiding the page leaves the title card, the end card and the demo alone', async () => {
  for (const [state, demo] of [['ready', false], ['over', false], ['playing', true]]) {
    const page = await mountPage({ demo });
    page.live.game.state = state;
    const card = page.elements.cardText.innerHTML;
    page.setHidden(true); page.setHidden(false);
    assert.equal(page.calls.pause, 0, state);
    assert.equal(page.elements.cardText.innerHTML, card, state);
  }
});

test('on a touch screen a tap carries on, without a hop', async () => {
  const { elements, calls, setHidden, tap } = await mountPage({ touch: true });
  tap();
  setHidden(true); setHidden(false);
  assert.match(elements.cardText.innerHTML, /Paused.*Tap to carry on/);
  tap();
  assert.equal(calls.play, 2);
  assert.equal(elements.card.hidden, true);
  assert.deepEqual(calls.hops, ['up']);
});

test('pause button toggles pause, blurs itself, hides in demo mode, and uses touch copy on phones', async () => {
  const { elements, calls, clickButton } = await mountPage({ touch: true });
  assert.equal(elements.pause.hidden, false);
  assert.equal(elements.pause.textContent, '❚❚');
  assert.equal(elements.pause.attrs['aria-pressed'], 'false');
  assert.equal(elements.pause.attrs['aria-label'], 'Pause (p)');

  clickButton('pause');
  assert.equal(calls.pause, 1);
  assert.equal(elements.pause.blurred, 1);
  assert.equal(elements.pause.textContent, '▶');
  assert.equal(elements.pause.attrs['aria-pressed'], 'true');
  assert.equal(elements.pause.attrs['aria-label'], 'Resume (p)');
  assert.match(elements.cardText.innerHTML, /Tap to carry on\./);

  clickButton('pause');
  assert.equal(calls.play, 2);
  assert.equal(elements.pause.blurred, 2);
  assert.equal(elements.pause.textContent, '❚❚');
  assert.equal(elements.pause.attrs['aria-pressed'], 'false');
  assert.equal(elements.pause.attrs['aria-label'], 'Pause (p)');

  const demo = await mountPage({ demo: true });
  assert.equal(demo.elements.pause.hidden, true);
});
