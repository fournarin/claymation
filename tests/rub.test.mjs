// The eraser on one shape (site/draw/rub.js), taking one thing off a creature, and links with any colour.
import test from 'node:test';
import assert from 'node:assert/strict';
import { doodle, packPaint, unpackPaint } from '../skills/claymation/assets/lib/claydoodle.js';
import { colorOf } from '../skills/claymation/assets/scenes/doodle.js';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { execFileSync } from 'node:child_process'; import { after } from 'node:test';

const out = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-rub-')); execFileSync(process.execPath, [path.join(import.meta.dirname, '../site/build.mjs'), out]); after(() => fs.rmSync(out, { recursive: true, force: true }));
const { cut, cutLine, heal, crosses } = await import(pathToFileURL(path.join(out, 'draw/rub.js')).href);
const ring = (x, y, r, n = 40) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / (n - 1) * 2 * Math.PI) * r, y + Math.sin(i / (n - 1) * 2 * Math.PI) * r]), area = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;

test('a shape rubbed in from its edge gets smaller, and one rubbed out is gone', () => {
  const round = ring(0, 0.5, 0.5), bite = [[0.7, 0.5], [0.4, 0.5]]; assert.ok(crosses(round, bite)); assert.ok(!crosses(round, [[0, 0.5]]));
  const left = cut(round, bite, 0.1); assert.ok(area(left) < area(round) * 0.99 && area(left) > area(round) * 0.85); assert.ok(!left.some(([x, y]) => x > 0.45 && Math.abs(y - 0.5) < 0.05), 'nothing where it was rubbed');
  const half = cut(round, [[0.2, -0.2], [0.2, 1.2]], 0.06); assert.ok(Math.max(...half.map((p) => p[0])) < 0.2, 'the smaller part came loose and fell off');
  assert.equal(cut(round, [[2, 2], [3, 3]], 0.1), round); assert.equal(cut(round, Array.from({ length: 12 }, (_, i) => [i % 2 ? 0.6 : -0.6, i / 11]), 0.12), null);
});
test('a line keeps its longest piece', () => { const line = [[0, 0], [1, 0], [2, 0]]; assert.ok(Math.abs(cutLine(line, [[0.5, 0]], 0.1)[0][0] - 0.6) < 0.03); assert.equal(cutLine(line, [[0.5, 1]], 0.1), line); assert.equal(cutLine(line, [[-1, 0], [3, 0]], 0.1), null); });
test('a rubbed place in a coloured drawing takes the colour round it, and a rubbed eye goes', () => {
  const w = 60, h = 60, labels = new Uint8Array(w * h).fill(1); for (let y = 25; y < 35; y++) for (let x = 25; x < 35; x++) labels[x + w * y] = 2;
  const paint = { size: [w, h], rect: [-0.5, 0, 0.5, 1], colors: [0, 1, 2], sheet: packPaint(labels, w), eyes: [[0, 0.5, 0.05], [0.3, 0.5, 0.05]] }, box = [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]];
  const now = heal(paint, box, [[0, 0.5]], 0.14, { pack: packPaint, unpack: unpackPaint }); assert.ok(unpackPaint(now.sheet, w, h).every((v) => v === 1)); assert.equal(now.eyes.length, 1); assert.equal(heal(paint, box, [[-0.3, 0.2]], 0.05, { pack: packPaint, unpack: unpackPaint }), null);
});
test('one thing comes off from the middle of the pile with what was drawn on it, and goes back where it was', () => {
  const d = doodle([{ points: ring(0, 0.5, 0.5), color: 0xdb3f28 }], { seed: 3 }), at = (p) => p.map(([x, y]) => [x, y]); d.add({ points: at(ring(0.75, 0.6, 0.3)), color: 1, local: true }); d.add({ points: at(ring(0.8, 0.6, 0.06)), color: 2, local: true }); d.add({ points: [[-0.4, 0.5], [-0.9, 0.9]], color: 3, local: true }); d.stick({ sticker: 'tophat', at: [0, 1], size: 0.4 });
  const pieces = d.pieces.slice(), done = d.done.slice(), width = d.width, { gone, back } = d.takeOff(done[0]); assert.deepEqual(gone, [0, 0], 'the shape and the dot on it'); assert.equal(d.pieces.length, 2); assert.ok(d.width < width); assert.equal(d.hull.children.includes(pieces[1].mesh), false);
  back(); assert.deepEqual(d.pieces.map((p) => pieces.indexOf(p)), [0, 1, 2, 3]); assert.deepEqual(d.done.map((o) => done.indexOf(o)), [0, 1, 2, 3]); assert.ok(Math.abs(d.width - width) < 1e-6);
  d.takeOff(done[3]).back(); assert.equal(d.stuck.length, 1); assert.ok(d.stuck[0].lumps.length); assert.ok(d.undo()); assert.equal(d.stuck.length, 0); d.dispose();
});
test('a link keeps any colour', async () => {
  const { encode, decode, sceneCode } = await import(pathToFileURL(path.join(out, 'draw/recipe.js')).href), ops = [{ stroke: ring(0, 0.5, 0.5), color: '#19c2b8' }, { stroke: [[0, 0], [1, 1]], color: 'sky' }, { stroke: [[0, 0], [1, 1]], color: '#010203', width: 2 }, { sticker: 'star', at: [0, 1], size: 0.4, turn: 0, color: '#ffffff' }, { sticker: 'hat', at: [0, 1], size: 0.4, turn: 0 }].slice(0, 4);
  assert.deepEqual(decode(encode([{ seed: 4, ops }]))[0].ops.map((o) => o.color), ops.map((o) => o.color)); assert.equal(colorOf('#19c2b8'), 0x19c2b8); assert.equal(colorOf('sky'), 0x3b84cc); assert.match(sceneCode([{ seed: 4, ops }]), /'#19c2b8'/);
});
