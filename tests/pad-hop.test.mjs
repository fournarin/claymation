import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, makeRow, padAt, padX, wrap, EDGE, LOOP, REST, HOP_TIME, isBank } from '../skills/claymation/assets/games/pad-hop/logic.js';

const run = (g, from, to, dt = 1 / 12) => { for (let t = from; t <= to + 1e-9; t += dt) g.step(t); };

test('the same seed always builds the same pond', () => {
  assert.deepEqual(makeRow(5, 42), makeRow(5, 42));
  assert.notDeepEqual(makeRow(5, 42), makeRow(5, 43));
});

test('banks at row 0 and every REST rows; water rows have pads that fit the loop', () => {
  assert.ok(isBank(0) && isBank(REST) && isBank(REST * 3) && !isBank(1));
  for (let i = 1; i < 200; i++) {
    const r = makeRow(i, 7);
    if (r.bank) continue;
    assert.ok(r.pads.length >= 3 && r.pads.length <= 5);
    assert.ok(r.speed > 0.4 && r.speed < 1.9, `row ${i} speed ${r.speed}`);
    for (const p of r.pads) assert.ok(p.radius > 0.37 && p.radius < 0.67 && Math.abs(p.x0) <= LOOP / 2);
  }
});

test('pads drift, wrap and come back after a full loop', () => {
  const r = makeRow(3, 9), p = r.pads[0];
  const period = LOOP / r.speed;
  assert.ok(Math.abs(wrap(padX(r, p, period) - padX(r, p, 0))) < 1e-9);
  assert.ok(Math.abs(padX(r, p, 1) - padX(r, p, 0)) > 0.1);
});

test('hopping up onto a pad scores, rides the pad, and a miss is a splash', () => {
  const g = new Game(3);
  const row1 = g.row(1);
  // Find a moment when a pad sits right in front of the frog (x = 0) at landing time.
  let t = 0;
  while (!padAt(row1, 0, t + HOP_TIME, 0.5)) t += 1 / 12;
  assert.ok(g.input('up', t));
  run(g, t, t + HOP_TIME + 0.1);
  assert.equal(g.state, 'playing');
  assert.equal(g.score, 1);
  assert.ok(g.at.pad, 'standing on a pad');
  const x1 = g.standX(t + HOP_TIME + 0.2), x2 = g.standX(t + HOP_TIME + 0.7);
  assert.ok(Math.abs(x2 - x1 - row1.dir * row1.speed * 0.5) < 1e-6, 'the frog moves with its pad');

  const g2 = new Game(3);
  let t2 = 0;
  while (padAt(row1, 0, t2 + HOP_TIME, 1.6)) t2 += 1 / 12;
  g2.input('up', t2);
  run(g2, t2, t2 + HOP_TIME + 0.1);
  assert.equal(g2.state, 'over');
  assert.equal(g2.cause, 'splash');
  assert.equal(g2.pose(t2 + HOP_TIME + 2).sink, 1);
});

test('a pad carries a waiting frog into the reeds', () => {
  const g = new Game(3), row1 = g.row(1);
  let t = 0;
  while (!padAt(row1, 0, t + HOP_TIME, 0.5)) t += 1 / 12;
  g.input('up', t);
  run(g, t, t + LOOP / row1.speed);
  assert.equal(g.state, 'over');
  assert.equal(g.cause, 'reeds');
  assert.ok(Math.abs(g.pose(g.overAt).x) > EDGE - 0.2);
});

test('banks are safe anywhere and keep the frog on screen', () => {
  const g = new Game(1);
  for (let i = 0; i < 9; i++) { g.input('left', i); run(g, i, i + 0.5); }
  assert.equal(g.state, 'playing');
  assert.ok(Math.abs(g.at.x) <= EDGE - 0.4 + 1e-9);
  assert.ok(!g.input('down', 20), 'no hopping back off the first bank');
});

test('a press during a hop is used on landing', () => {
  const g = new Game(1);
  g.input('left', 0); g.input('left', 0.1);
  run(g, 0, 1);
  assert.equal(g.at.x, -2);
});

test('the pose follows the hop: up in the air mid-hop, on the row after it, facing the way it went', () => {
  const g = new Game(1);
  g.input('right', 0);
  const mid = g.pose(HOP_TIME / 2);
  assert.ok(mid.y > 0.5 && mid.x > 0.4 && mid.x < 0.6);
  run(g, 0, HOP_TIME + 0.1);
  const rest = g.pose(1);
  assert.equal(rest.x, 1); assert.equal(rest.z, 0); assert.equal(rest.y, 0);
  assert.equal(rest.yaw, Math.PI / 2);
});

test('a skilled player can always go on: every water row gets a pad in front of the frog within a few seconds', () => {
  for (let i = 1; i < 120; i++) {
    const r = makeRow(i, 11); if (r.bank) continue;
    for (const x of [-3, 0, 3]) {
      let wait = 0; while (!padAt(r, x, wait, 0.6) && wait < 20) wait += 1 / 12;
      assert.ok(wait < 9, `row ${i} at x=${x}: waited ${wait.toFixed(1)} s`);
    }
  }
});

test('the autopilot can play: it gets well out into the pond on several seeds', async () => {
  const { autopilot } = await import('../skills/claymation/assets/games/pad-hop/logic.js');
  const reached = [];
  for (const seed of [1, 2, 3, 4, 5]) {
    const g = new Game(seed);
    for (let t = 0; t < 90 && g.state !== 'over'; t += 1 / 12) { const c = autopilot(g, t); if (c) g.input(c, t); g.step(t); }
    reached.push(g.score);
  }
  assert.ok(Math.min(...reached) >= 40, `rows reached per seed: ${reached}`);
});

test('neighbouring water rows drift opposite ways, so pads always slide past each other', () => {
  for (const seed of [1, 2, 9]) for (let i = 1; i < 60; i++) {
    const a = makeRow(i, seed), b = makeRow(i + 1, seed);
    if (!a.bank && !b.bank) assert.notEqual(a.dir, b.dir);
  }
});
