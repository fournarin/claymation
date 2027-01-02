import test from 'node:test';
import assert from 'node:assert/strict';
import { SKETCHES } from '../site/draw/sketches.js';

test('the butterfly has a closed body, two attached lobed wings and two antennae', () => {
  const butterflies = SKETCHES.filter(({ name }) => name === 'a butterfly');
  assert.equal(butterflies.length, 1, 'Draw one for me offers one butterfly');
  const [body, left, right, ...antennae] = butterflies[0].lines;
  assert.deepEqual(body[0], body.at(-1));
  assert.equal(Math.max(...body.map(([, y]) => y)), 97, 'the body reaches the table');
  for (const line of [left, right, ...antennae]) {
    assert.ok(body.some(([x, y]) => x === line[0][0] && y === line[0][1]), 'each line starts on the body');
  }
  for (const [wing, side] of [[left, -1], [right, 1]]) {
    assert.deepEqual(wing[0], wing.at(-1), 'each wing is a filled outline');
    assert.ok(wing.every(([x]) => (x - 50) * side > 0), 'wings stay on opposite sides');
    assert.ok(wing.some(([x, y]) => (x - 50) * side > 35 && y < 50), 'a broad upper lobe');
    assert.ok(wing.some(([x, y]) => (x - 50) * side > 30 && y > 70), 'a broad lower lobe');
    assert.ok(wing.some(([x, y]) => (x - 50) * side < 30 && y > 55 && y < 65), 'a notch between the lobes');
  }
  assert.equal(antennae.length, 2);
  for (const antenna of antennae) {
    assert.ok(antenna.at(-1)[1] < Math.min(...body.map(([, y]) => y)), 'antennae reach above the head');
    assert.notDeepEqual(antenna[0], antenna.at(-1), 'antennae stay open');
  }
  for (const [x, y] of butterflies[0].lines.flat()) assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100);
});

test('the crab has a closed round shell, two attached claws and six splayed legs', () => {
  const crabs = SKETCHES.filter(({ name }) => name === 'a crab');
  assert.equal(crabs.length, 1, 'Draw one for me offers one crab');
  const [shell, ...limbs] = crabs[0].lines;
  assert.deepEqual(shell[0], shell.at(-1));
  const xs = shell.map(([x]) => x), ys = shell.map(([, y]) => y);
  const width = Math.max(...xs) - Math.min(...xs), height = Math.max(...ys) - Math.min(...ys);
  assert.ok(width / height > 0.8 && width / height < 1.6, 'the shell is round');
  assert.equal(limbs.length, 8);
  for (const limb of limbs) {
    assert.ok(shell.some(([x, y]) => x === limb[0][0] && y === limb[0][1]), 'each claw and leg starts on the shell');
    assert.notDeepEqual(limb[0], limb.at(-1), 'limbs stay open lines');
  }
  const claws = limbs.slice(0, 2), legs = limbs.slice(2);
  for (const [side, claw] of claws.entries()) {
    assert.ok(claw.length >= 6, 'each claw has a pincer outline');
    assert.ok(Math.min(...claw.map(([, y]) => y)) < Math.min(...ys), 'claws rise above the shell');
    assert.ok(claw.every(([x]) => side === 0 ? x < 50 : x > 50), 'a claw on each side');
  }
  for (const [side, group] of [legs.slice(0, 3), legs.slice(3)].entries()) {
    for (const leg of group) {
      assert.ok(side === 0 ? leg.at(-1)[0] < Math.min(...xs) : leg.at(-1)[0] > Math.max(...xs), 'legs splay outside the shell');
      assert.ok(leg.at(-1)[1] > leg[0][1], 'legs point down');
    }
    assert.equal(group.at(-1).at(-1)[1], 97, 'a foot on each side reaches the table');
  }
  for (const [x, y] of crabs[0].lines.flat()) assert.ok(Number.isFinite(x) && Number.isFinite(y) && x >= 0 && x <= 100 && y >= 0 && y <= 100);
});

test('the penguin has a closed body, two attached flippers and two feet on the table', () => {
  const penguin = SKETCHES.find(({ name }) => name === 'a penguin');
  assert.ok(penguin, 'Draw one for me offers a penguin');
  const [body, ...limbs] = penguin.lines;
  assert.deepEqual(body[0], body.at(-1));
  assert.equal(limbs.length, 4);
  for (const limb of limbs) {
    assert.ok(body.some(([x, y]) => x === limb[0][0] && y === limb[0][1]), 'each limb starts on the body');
  }
  const feet = limbs.filter((line) => line.at(-1)[1] === 97);
  assert.equal(feet.length, 2);
  assert.ok(feet.some((line) => line.at(-1)[0] < 50) && feet.some((line) => line.at(-1)[0] > 50), 'a foot on each side');
  for (const [x, y] of penguin.lines.flat()) assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100);
});

test('the snail has a low closed body, a round shell and two feelers', () => {
  const snail = SKETCHES.find(({ name }) => name === 'a snail');
  assert.ok(snail, 'Draw one for me offers a snail');
  const [body, shell, ...feelers] = snail.lines;
  assert.deepEqual(body[0], body.at(-1));
  assert.deepEqual(shell[0], shell.at(-1));
  assert.ok(Math.max(...body.map(([, y]) => y)) >= 97, 'the body rests on the table');
  assert.ok(Math.max(...body.map(([, y]) => y)) - Math.min(...body.map(([, y]) => y)) < 30, 'the body stays low');
  assert.ok(Math.min(...shell.map(([, y]) => y)) < Math.min(...body.map(([, y]) => y)), 'the shell rises over the body');
  const shellWidth = Math.max(...shell.map(([x]) => x)) - Math.min(...shell.map(([x]) => x));
  const shellHeight = Math.max(...shell.map(([, y]) => y)) - Math.min(...shell.map(([, y]) => y));
  assert.ok(shellWidth / shellHeight > 0.8 && shellWidth / shellHeight < 1.6, 'the shell is round');
  assert.equal(feelers.length, 2);
  for (const feeler of feelers) {
    assert.ok(body.some(([x, y]) => x === feeler[0][0] && y === feeler[0][1]), 'each feeler starts on the body');
    assert.ok(feeler.at(-1)[1] < Math.min(...shell.map(([, y]) => y)), 'feelers reach above the shell');
  }
  for (const [x, y] of snail.lines.flat()) assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100);
});

test('the elephant has a closed body with feet on the table, two wide ears and a curving trunk', () => {
  const elephant = SKETCHES.find(({ name }) => name === 'an elephant');
  assert.ok(elephant, 'Draw one for me offers an elephant');
  const [body, leftEar, rightEar, trunk] = elephant.lines;
  assert.equal(elephant.lines.length, 4);
  assert.deepEqual(body[0], body.at(-1));
  assert.ok(body.filter(([, y]) => y === 97).length >= 2, 'feet rest on the table');
  for (const ear of [leftEar, rightEar]) {
    assert.deepEqual(ear[0], ear.at(-1));
    assert.ok(body.some(([x, y]) => x === ear[0][0] && y === ear[0][1]), 'each ear starts on the body');
  }
  assert.ok(Math.min(...leftEar.map(([x]) => x)) < 10, 'left ear flares wide');
  assert.ok(Math.max(...rightEar.map(([x]) => x)) > 90, 'right ear flares wide');
  assert.deepEqual(trunk[0], [50, 48]);
  assert.notDeepEqual(trunk[0], trunk.at(-1));
  const trunkW = Math.max(...trunk.map(([x]) => x)) - Math.min(...trunk.map(([x]) => x));
  const trunkH = Math.max(...trunk.map(([, y]) => y)) - Math.min(...trunk.map(([, y]) => y));
  assert.ok(trunkH > trunkW, 'trunk is taller than wide');
  assert.ok(Math.max(...trunk.map(([, y]) => y)) > trunk[0][1], 'trunk curves downward');
  for (const [x, y] of elephant.lines.flat()) assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100);
});

test('the frog has two eye bumps on a closed body, folded back legs and two front feet', () => {
  const frog = SKETCHES.find(({ name }) => name === 'a frog');
  assert.ok(frog, 'Draw one for me offers a frog');
  const [body, ...legs] = frog.lines;
  assert.deepEqual(body[0], body.at(-1));
  const top = (points) => Math.min(...points.map(([, y]) => y));
  const [left, right] = [body.filter(([x]) => x < 50), body.filter(([x]) => x > 50)];
  assert.ok(top(left) < body[0][1] && top(right) < body[0][1], 'a bump for an eye on each side of the dip');
  assert.equal(legs.length, 4);
  for (const leg of legs) {
    assert.ok(body.some(([x, y]) => x === leg[0][0] && y === leg[0][1]), 'each leg starts on the body');
    assert.equal(leg.at(-1)[1], 97, 'each foot stands on the table');
  }
  assert.equal(legs.filter((leg) => Math.min(...leg.map(([, y]) => y)) < leg[0][1]).length, 2, 'the back legs fold up above the hip');
});
