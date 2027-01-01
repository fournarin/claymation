import assert from 'node:assert/strict';
import test from 'node:test';
import { ACTS, alive } from '../skills/claymation/assets/lib/clayalive.js';

const asleep = (row) => row.shut === 1 && row.bend > 0.1;

test('sleep nods off, breathes slowly two or three times, wakes with a start and looks round', () => {
  const rows = ACTS.sleep;
  const first = rows.findIndex(asleep);
  const last = rows.findLastIndex(asleep);
  const before = rows.slice(0, first);
  const nap = rows.slice(first, last + 1);
  const after = rows.slice(last + 1);

  assert.ok(before.length >= 8 && before.every((p) => p.shut > 0), 'the eyes get heavy first');
  assert.ok(before.at(-1).squash < 1, 'sinks a little');

  assert.ok(nap.every(asleep), 'sleeps without a break');
  assert.ok(nap.every((p) => Math.abs(p.squash - 1) <= 0.06), 'breathes small');
  const tops = nap.filter((p, i) => i > 0 && i < nap.length - 1 && p.squash > nap[i - 1].squash && p.squash >= nap[i + 1].squash);
  assert.ok(tops.length >= 2 && tops.length <= 3, `expected two or three breaths, got ${tops.length}`);
  assert.ok(tops.every((p) => p.squash > 1) && Math.min(...nap.map((p) => p.squash)) < 1, 'a little above and below 1');
  assert.ok(nap.length / tops.length >= 16, 'a breath is slow');
  assert.ok(nap.every((p) => p.sway !== undefined), 'the arms go with the breath, not with the quicker sway of somebody awake');

  assert.ok(after[0].y > 0 && !after[0].shut, 'wakes all at once');
  const looks = after.filter((p) => p.look).map((p) => p.look[0]);
  assert.ok(Math.min(...looks) < -0.8 && Math.max(...looks) > 0.8, 'looks both ways');
  assert.deepEqual(rows.at(-1), {});
});

test('sleep plays and mirrors through life', () => {
  for (const mirror of [false, true]) {
    const poses = [];
    const life = alive({ height: 1, width: 1, arms: 2, legs: [], pose: (p) => poses.push(p) }, { calm: true });
    life.play('sleep', { mirror });
    for (let i = 0; i < ACTS.sleep.length; i++) { assert.equal(life.busy, true); life.step(); }
    assert.equal(life.busy, false);
    const nap = poses.filter((p, i) => asleep(ACTS.sleep[i]));
    assert.ok(nap.every((p) => Math.sign(p.bend) === (mirror ? -1 : 1)));
  }
});

test('alive includes sleep in its idle rotation', () => {
  let run = 0, longest = 0;
  const life = alive({ height: 1, width: 1, arms: 2, legs: [], pose: (p) => { run = p.shut === 1 ? run + 1 : 0; longest = Math.max(longest, run); } }, { seed: 2 });
  for (let i = 0; i < 6000; i++) life.step();
  assert.ok(longest >= 32, `expected a nap, the eyes were shut for ${longest} poses at most`);
});
