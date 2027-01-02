import assert from 'node:assert/strict';
import test from 'node:test';
import { ACTS, alive } from '../skills/claymation/assets/lib/clayalive.js';

const starts = (rows) => rows.flatMap((row, i) => (row.y > 0 && !(rows[i - 1]?.y > 0) ? [i] : []));
const creature = (pose) => ({ height: 1, width: 1, arms: 2, legs: [], pose });

test('hiccup is three little jumps it did not mean to make, a wait after each, and relief at the end', () => {
  const rows = ACTS.hiccup;
  const at = starts(rows);
  assert.equal(at.length, 3);

  const hop = Math.max(...ACTS.hop.map((row) => row.y ?? 0));
  assert.ok(Math.max(...rows.map((row) => row.y ?? 0)) < hop / 2, 'much smaller than a hop');
  assert.ok(at.every((i) => i === 0 || rows[i - 1].squash >= 1), 'never crouches before a jump');

  const [first, second] = [at[1] - at[0], at[2] - at[1]];
  assert.notEqual(first, second, 'not evenly apart');
  assert.ok(Math.max(first, second) <= 2 * Math.min(first, second), `not far from even either, got ${first} and ${second}`);

  const relief = rows.findIndex((row) => row.shut > 0);
  assert.ok(rows.slice(0, relief).every((row) => row.eyes > 1), 'eyes wide until it is over');
  assert.ok(relief - at[2] > Math.max(first, second), 'waits longest for the one that does not come');
  assert.ok(rows.slice(relief).some((row) => row.squash < 1 && row.shut === 1 && !row.mouth), 'breathes out with its eyes shut and a smile');
  assert.deepEqual(rows.at(-1), {});
});

test('hiccup plays and mirrors through life', () => {
  for (const mirror of [false, true]) {
    const poses = [];
    const life = alive(creature((p) => poses.push(p)), { calm: true });
    life.play('hiccup', { mirror });
    for (let i = 0; i < ACTS.hiccup.length; i++) { assert.equal(life.busy, true); life.step(); }
    assert.equal(life.busy, false);
    assert.equal(starts(poses).length, 3);
    assert.equal(Math.sign(poses.find((p) => p.look[0]).look[0]), mirror ? -1 : 1);
    assert.equal(poses.at(-1).mouth, 'smile');
  }
});

test('alive includes hiccup in its idle rotation', () => {
  let hiccups = 0;
  const life = alive(creature((p) => { if (p.y > 0 && p.eyes > 1) hiccups++; }), { seed: 2 });
  for (let i = 0; i < 6000; i++) life.step();
  assert.ok(hiccups > 0, 'expected idle rotation to trigger the hiccups');
});
