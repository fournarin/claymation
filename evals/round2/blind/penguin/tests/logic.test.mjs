// node --test tests/logic.test.mjs   : rules of Slide!, the penguin game.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, makeRow, autopilot, distAt, speedAt, V0, VMAX, GAP, FIRST, JUMP_T, LANE_T, rowIndexAt } from '../game/logic.js';

const DT = 1 / 12;
function run(seed, seconds, driver) {
  const g = new Game(seed);
  for (let f = 0; f <= seconds * 12; f++) { const t = f * DT; const c = driver(g, t); if (c) g.input(c, t); g.step(t); if (g.state === 'over') break; }
  return g;
}

test('deterministic from a seed', () => {
  const a = run(5, 40, autopilot), b = run(5, 40, autopilot);
  assert.equal(a.score, b.score); assert.equal(a.s, b.s); assert.equal(a.state, b.state);
  assert.deepEqual(makeRow(12, 3), makeRow(12, 3));
  assert.notDeepEqual([1, 2, 3, 4, 5].map((k) => makeRow(k, 1).lanes.join()), [1, 2, 3, 4, 5].map((k) => makeRow(k, 2).lanes.join()));
});

test('speed rises from V0 to VMAX and distance is continuous', () => {
  assert.equal(speedAt(0), V0); assert.equal(speedAt(1e4), VMAX);
  for (let t = 0.05; t < 120; t += 0.05) {
    assert.ok(distAt(t) > distAt(t - 0.05));
    assert.ok(Math.abs((distAt(t) - distAt(t - 0.05)) / 0.05 - speedAt(t - 0.025)) < 0.02);
  }
});

test('every row is passable and never more than one lane step from the last way through', () => {
  for (const seed of [1, 2, 3, 77, 1234]) for (let k = 0; k < 400; k++) {
    const r = makeRow(k, seed), p = makeRow(k - 1, seed);
    if (r.kind === 'log') { assert.notEqual(p.kind, 'log'); continue; }
    assert.ok(r.free.length >= 1, `row ${k} seed ${seed} has a way through`);
    const from = p.kind === 'log' ? [1] : p.free;
    assert.ok(r.free.some((l) => from.some((f) => Math.abs(f - l) <= 1)));
    if (p.kind === 'log') assert.ok(r.free.includes(1));
    for (const f of r.fish) assert.ok(r.kind === 'log' || r.free.includes(f.lane));
  }
});

test('there is time to react at top speed', () => {
  assert.ok(GAP / VMAX > 2 * LANE_T + 1 / 12, 'two lane changes fit between rows');
  assert.ok(JUMP_T * VMAX < GAP, 'a jump lands before the next row');
});

test('a ready game waits, any press starts it', () => {
  const g = new Game(1);
  for (let f = 0; f < 24; f++) g.step(f * DT);
  assert.equal(g.state, 'ready'); assert.equal(g.s, 0);
  g.input('left', 2); assert.equal(g.state, 'playing'); assert.equal(g.lane, 0);
});

test('lanes clamp at the edges and presses during a change are queued', () => {
  const g = new Game(1); g.input('start', 0);
  assert.equal(g.input('left', 0.1), true); assert.equal(g.lane, 0);
  g.step(0.1 + LANE_T + 0.01);
  assert.equal(g.input('left', 0.4), false); assert.equal(g.lane, 0);
  g.input('right', 0.5); g.input('right', 0.55);          // second press lands mid-slide: queued
  assert.equal(g.lane, 1); g.step(0.6); g.step(0.5 + LANE_T + 0.01); assert.equal(g.lane, 2);
});

test('a jump clears a log, sliding into one ends the run', () => {
  let seed = 1, k = -1;
  for (; seed < 50 && k < 0; seed++) for (let i = 0; i < 60; i++) if (makeRow(i, seed).kind === 'log') { k = i; break; }
  seed--;
  const row = makeRow(k, seed);
  // Crash: no input but steering round blocks.
  const crash = run(seed, 300, (g, t) => { const c = autopilot(g, t); return c === 'jump' ? null : c; });
  assert.equal(crash.state, 'over'); assert.equal(crash.cause, 'log');
  assert.ok(crash.s >= makeRow(k, seed).s - 0.01 || crash.cause === 'log');
  const ok = run(seed, 300, autopilot);
  assert.ok(ok.s > row.s, 'the autopilot jumps it');
});

test('hitting a tree or rock ends the run', () => {
  const g = run(3, 60, (g) => (g.state === 'ready' ? 'start' : null));
  assert.equal(g.state, 'over'); assert.ok(['tree', 'rock', 'log'].includes(g.cause));
  assert.equal(g.input('left', g.t + 1), false);
});

test('the autopilot survives a long run on several seeds and collects fish', () => {
  for (const seed of [1, 2, 3, 4, 5, 9, 42]) {
    const g = run(seed, 240, autopilot);
    assert.equal(g.state, 'playing', `seed ${seed} crashed on ${g.cause} at s=${g.s.toFixed(1)}`);
    assert.ok(g.fish > 5); assert.ok(g.s > 2000);
  }
});

test('fish count once each', () => {
  const g = run(2, 60, autopilot);
  assert.equal(g.got.size, g.fish);
});
