import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createClaySounds, MUTE_KEY } from '../skills/claymation/assets/games/pad-hop/sound.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

// A stand-in Web Audio context that records what the sounds ask it to do.
function fakeAudio({ state = 'running' } = {}) {
  const oscs = [], sources = [], gains = [], filters = [];
  const param = () => ({
    value: 0, calls: [],
    setValueAtTime(v, t) { this.value = v; this.calls.push(['setValueAtTime', v, t]); },
    exponentialRampToValueAtTime(v, t) { this.value = v; this.calls.push(['exponentialRampToValueAtTime', v, t]); },
  });
  const ctx = {
    state, currentTime: 0, sampleRate: 8000, destination: {},
    resumes: 0, buffers: 0,
    resume() { this.resumes++; this.state = 'running'; return Promise.resolve(); },
    createGain() { const g = { gain: param(), connects: [], connect(n) { this.connects.push(n); } }; gains.push(g); return g; },
    createOscillator() {
      const o = { type: '', frequency: param(), started: [], stopped: [], connect() {}, start(t) { this.started.push(t); }, stop(t) { this.stopped.push(t); } };
      oscs.push(o); return o;
    },
    createBiquadFilter() { const f = { type: '', frequency: param(), connect() {} }; filters.push(f); return f; },
    createBufferSource() { const s = { buffer: null, started: [], connect() {}, start(t) { this.started.push(t); }, stop() {} }; sources.push(s); return s; },
    createBuffer(channels, length) {
      this.buffers++;
      return { getChannelData: () => new Float32Array(length) };
    },
  };
  return { ctx, oscs, sources, gains, filters };
}

function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return { map, getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)) };
}

test('no context is created and no sound plays before the first unlock', () => {
  let created = 0;
  const fake = fakeAudio();
  const sound = createClaySounds({ createContext: () => { created++; return fake.ctx; }, storage: memoryStorage() });
  assert.equal(sound.plop(), false);
  assert.equal(sound.splash(), false);
  assert.equal(created, 0, 'audio stays uncreated until a key press or tap unlocks it');
  assert.equal(fake.oscs.length, 0);
});

test('unlock creates the context once and resumes a suspended one', () => {
  let created = 0;
  const fake = fakeAudio({ state: 'suspended' });
  const sound = createClaySounds({ createContext: () => { created++; return fake.ctx; }, storage: memoryStorage() });
  assert.equal(sound.unlock(), true);
  assert.equal(sound.unlock(), true);
  assert.equal(created, 1);
  assert.equal(fake.ctx.resumes, 1);
  assert.equal(sound.unlocked, true);
});

test('plop sweeps a soft sine down, and splash adds filtered noise', () => {
  const fake = fakeAudio();
  const sound = createClaySounds({ createContext: () => fake.ctx, storage: memoryStorage() });
  sound.unlock();
  assert.equal(sound.plop(), true);
  assert.equal(fake.oscs.length, 1);
  const [started, target] = fake.oscs[0].frequency.calls;
  assert.equal(started[0], 'setValueAtTime');
  assert.equal(target[0], 'exponentialRampToValueAtTime');
  assert.ok(target[1] < started[1], 'the plop pitch falls, like a soft clay blob settling');
  assert.equal(fake.oscs[0].started.length, 1);

  assert.equal(sound.splash(), true);
  assert.equal(fake.sources.length, 1, 'a splash plays a noise burst');
  assert.equal(fake.sources[0].started.length, 1);
  assert.equal(fake.filters[0].type, 'bandpass');
  assert.ok(fake.oscs.length >= 2, 'and a low blip under it');
});

test('muted is remembered in storage and silences every sound', () => {
  const storage = memoryStorage({ [MUTE_KEY]: '1' });
  const fake = fakeAudio();
  const sound = createClaySounds({ createContext: () => fake.ctx, storage });
  assert.equal(sound.muted, true, 'a stored mute is picked up on load');
  sound.unlock();
  assert.equal(sound.plop(), false);
  assert.equal(sound.splash(), false);
  assert.equal(fake.oscs.length, 0);

  assert.equal(sound.toggle(), false);
  assert.equal(storage.map.get(MUTE_KEY), '0', 'unmuting is remembered');
  assert.equal(sound.plop(), true);

  assert.equal(sound.toggle(), true);
  assert.equal(storage.map.get(MUTE_KEY), '1', 'muting is remembered');
  assert.equal(sound.plop(), false);
});

test('a missing or throwing AudioContext or storage never breaks the game', () => {
  const throwingStorage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); } };
  const noAudio = createClaySounds({ createContext: () => null, storage: throwingStorage });
  assert.equal(noAudio.unlock(), false);
  assert.equal(noAudio.plop(), false);
  assert.equal(noAudio.toggle(), true, 'the mute choice still flips in memory');

  const broken = createClaySounds({ createContext: () => { throw new Error('no audio'); }, storage: throwingStorage });
  assert.equal(broken.unlock(), false);
  assert.equal(broken.splash(), false);
});

test('the page wires the m key, the HUD button and the hop and splash sounds', () => {
  const html = readFileSync(path.resolve(here, '..', 'skills/claymation/assets/games/pad-hop/index.html'), 'utf8');
  assert.match(html, /id="mute"/, 'a small HUD mute button');
  assert.match(html, /createClaySounds\(\)/, 'the page uses the sound module');
  assert.match(html, /e\.code === 'KeyM'/, 'the m key toggles');
  assert.match(html, /sound\.unlock\(\)/, 'audio waits for a press or tap');
  assert.match(html, /sound\.plop\(\)/, 'a plop on each accepted hop');
  assert.match(html, /sound\.splash\(\)/, 'a splash when the frog falls in');
});

test('the pure game rules stay free of browser audio APIs', () => {
  const logic = readFileSync(path.resolve(here, '..', 'skills/claymation/assets/games/pad-hop/logic.js'), 'utf8');
  assert.doesNotMatch(logic, /AudioContext|localStorage/, 'sounds are triggered from the page, not the rules');
});
