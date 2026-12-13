// node --test site-penguin/game/logic.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, makeSegment, autopilot, speedAt, distAt, timeAt, JUMP_TIME, BUFFER, SEG } from './logic.js';

const run = (seed, seconds, player) => {
  const g = new Game(seed);
  for (let f = 0; f <= seconds * 12; f++) { const t = f / 12; const c = player(g, t); if (c) g.input(c, t); g.step(t); if (g.state === 'over') break; }
  return g;
};

test('distance and time are inverses, speed rises to a cap', () => {
  for (const t of [0, 1, 10, 60, 200]) assert.ok(Math.abs(timeAt(distAt(t)) - t) < 1e-6);
  assert.ok(speedAt(0) < speedAt(30) && speedAt(1000) === speedAt(2000));
});

test('the same seed builds the same hill', () => {
  assert.deepEqual(makeSegment(5, 7), makeSegment(5, 7));
  assert.notDeepEqual(makeSegment(5, 7), makeSegment(5, 8));
});

test('every gap leaves room to land and jump again at the speed reached there', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const all = [];
    for (let k = 0; k < 60; k++) all.push(...makeSegment(k, seed).obstacles);
    for (let i = 1; i < all.length; i++) {
      const v = speedAt(timeAt(all[i].x));
      assert.ok(all[i].x - all[i - 1].x >= v * (JUMP_TIME + BUFFER), `seed ${seed} gap at ${all[i].x.toFixed(1)}`);
    }
  }
});

test('a penguin that never jumps hits the first obstacle', () => {
  const g = run(1, 30, (g) => (g.state === 'ready' ? 'jump' : null));
  assert.equal(g.state, 'over');
  const first = [0, 1, 2].flatMap((k) => makeSegment(k, 1).obstacles)[0];
  assert.equal(g.hit.x, first.x);
});

test('a press in the air is ignored, unless it is just before landing', () => {
  const g = new Game(1); g.input('jump', 0); g.step(0);
  assert.equal(g.input('jump', 1), true); assert.ok(g.airborne(1));
  assert.equal(g.input('jump', 1.1), false);
  assert.equal(g.input('jump', 1 + JUMP_TIME - 0.05), true);
  g.step(1 + JUMP_TIME + 0.01); assert.ok(g.airborne(1 + JUMP_TIME + 0.01));
});

test('the autopilot slides a long way and collects fish on several seeds', () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const g = run(seed, 240, autopilot);
    assert.equal(g.state, 'playing', `seed ${seed} crashed at ${g.x(g.t).toFixed(0)}`);
    assert.ok(g.fish > 5 && g.x(g.t) > 1200, `seed ${seed}`);
  }
});

test('a run that crashed stops moving', () => {
  const g = run(2, 30, (g) => (g.state === 'ready' ? 'jump' : null));
  const x = g.x(g.overAt + 0.1); assert.equal(g.x(g.overAt + 5), x);
});
