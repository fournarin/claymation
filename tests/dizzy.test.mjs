import assert from 'node:assert/strict';
import test from 'node:test';
import { ACTS, alive } from '../skills/claymation/assets/lib/clayalive.js';

const creature = (pose) => ({ height: 1, width: 1, arms: 2, legs: [], pose });

// How far the eyes travel round the clock across these rows, in radians.
function eyeTurn(rows) {
  let turn = 0;
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1].look, b = rows[i].look;
    let step = Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0]);
    while (step > Math.PI) step -= Math.PI * 2;
    while (step < -Math.PI) step += Math.PI * 2;
    turn += step;
  }
  return turn;
}

test('dizzy circles its eyes while swaying, nearly falls, then shakes it off', () => {
  const rows = ACTS.dizzy;
  const circling = rows.slice(0, 17);
  const turn = eyeTurn(circling);
  assert.ok(Math.abs(turn) > Math.PI * 3.8, `eyes should circle twice, turned ${turn.toFixed(2)}`);
  assert.ok(circling.every((row) => Math.hypot(...row.look) > 0.6), 'eyes travel all the way round');
  assert.ok(Math.min(...circling.map((row) => row.roll)) < -0.2 && Math.max(...circling.map((row) => row.roll)) > 0.2, 'body sways to both sides');

  const peak = rows.findIndex((row) => (row.roll ?? 0) > 0.8);
  const highest = Math.max(...rows.map((row) => row.roll ?? 0));
  assert.ok(peak > 16 && highest < 1.5, 'nearly falls after circling, but stays on its feet');
  const after = rows.slice(peak + 1);
  assert.ok(after.some((row) => row.twist > 0.1) && after.some((row) => row.twist < -0.1), 'shakes both ways after getting upright');
  assert.ok(after.filter((row) => row.shut > 0.2).length >= 4, 'eyes screwed shut while shaking');
  assert.deepEqual(rows.at(-1), {});
});

test('dizzy plays and mirrors through life', () => {
  for (const mirror of [false, true]) {
    const poses = [];
    const life = alive(creature((p) => poses.push(p)), { calm: true });
    life.play('dizzy', { mirror });
    assert.equal(life.busy, true);
    for (let i = 0; i < ACTS.dizzy.length; i++) { assert.equal(life.busy, true); life.step(); }
    assert.equal(life.busy, false);
    assert.equal(Math.sign(poses[0].look[0]), mirror ? -1 : 1);
    assert.equal(Math.sign(poses[0].bend), mirror ? -1 : 1);
    const highest = poses.reduce((a, b) => (Math.abs(b.roll ?? 0) > Math.abs(a.roll ?? 0) ? b : a));
    assert.equal(Math.sign(highest.roll), mirror ? -1 : 1);
    assert.equal(poses.at(-1).mouth, 'smile');
  }
});

test('alive includes dizzy in its idle rotation', () => {
  const played = [];
  const life = alive(creature(() => {}), { seed: 2 });
  const play = life.play.bind(life);
  life.play = (name, options) => { played.push(name); play(name, options); };
  for (let i = 0; i < 6000; i++) life.step();
  assert.ok(played.includes('dizzy'), 'expected idle rotation to trigger dizzy');
});
