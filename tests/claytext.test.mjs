// Letters and logos: the font covers what it says it does, letters sculpt to closed meshes that stand on the
// floor, and SVG paths come out the right way up, with holes where the path has them.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const lib = (f) => pathToFileURL(path.resolve(import.meta.dirname, '..', 'skills', 'claymation', 'assets', 'lib', f)).href;
const { textShape, text, logoShape, logo, svgPolygons, canSpell, GLYPH_CHARS } = await import(lib('claytext.js'));
const { sculpt } = await import(lib('claykit.js'));

// Edges used by only one triangle: holes. (Surface nets can join two sheets at a pinch, an edge shared by four
// triangles, where strokes meet at a sharp angle; the kit's other pieces have those too and they show nothing.)
function openEdges(g) {
  const idx = g.index.array, count = new Map();
  for (let t = 0; t < idx.length; t += 3) for (const [a, b] of [[idx[t], idx[t + 1]], [idx[t + 1], idx[t + 2]], [idx[t + 2], idx[t]]]) {
    const k = a < b ? `${a},${b}` : `${b},${a}`; count.set(k, (count.get(k) || 0) + 1);
  }
  let open = 0; for (const n of count.values()) if (n === 1) open++;
  return open;
}
const yRange = (g) => { const p = g.attributes.position.array; let lo = Infinity, hi = -Infinity; for (let i = 1; i < p.length; i += 3) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); } return [lo, hi]; };

test('every character the font lists has a letter, in every style, and lower case is drawn as upper case', () => {
  const chars = GLYPH_CHARS.replace(/ /g, '');
  for (const style of ['coil', 'slab', 'puffy']) {
    const s = textShape(chars, { style, wobble: 0 });
    assert.equal(s.letters.length, chars.length, style);
    for (const l of s.letters) {
      assert.ok(l.f(0, 0.5, 0) !== undefined && Number.isFinite(l.f(0, 0.5, 0)), `${style} ${l.char}`);
      assert.ok(l.bounds[4] > l.bounds[1] && l.bounds[3] > l.bounds[0], `${style} ${l.char} bounds`);
    }
  }
  assert.equal(textShape('hello').letters.map((l) => l.char).join(''), 'hello');
  assert.deepEqual(textShape('a', { wobble: 0 }).letters[0].bounds, textShape('A', { wobble: 0 }).letters[0].bounds);
});

test('a character the font does not have is a clear error that points to logo()', () => {
  assert.throws(() => textShape('สวัสดี'), /no clay letter.*logo\(\)/);
});

test('accented Latin capitals and the Spanish marks are spelled without a browser, in every style', () => {
  const word = 'CAFÉ ÉÈÊËÑÜÇÃÅ ČŠŽ ¿¡ éñç';
  assert.ok(canSpell(word));
  for (const style of ['coil', 'slab', 'puffy']) {
    const s = textShape(word, { style, wobble: 0 });
    assert.equal(s.letters.map((l) => l.char).join(''), word.replace(/ /g, ''), style);
    for (const l of s.letters) assert.ok(Number.isFinite(l.f(0, 0.5, 0)), `${style} ${l.char}`);
  }
  assert.deepEqual(textShape('É', { wobble: 0 }).letters[0].bounds.slice(0, 2), textShape('E', { wobble: 0 }).letters[0].bounds.slice(0, 2));
  assert.ok(textShape('É', { wobble: 0 }).letters[0].bounds[4] > textShape('E', { wobble: 0 }).letters[0].bounds[4] + 0.2, 'the accent stands above the letter');
  assert.deepEqual(textShape('E', { wobble: 0 }).letters[0].bounds, textShape('e', { wobble: 0 }).letters[0].bounds, 'plain letters are as they were');
  assert.throws(() => textShape('Ж'), /no clay letter/);
  assert.ok(!canSpell('Ж'));
});

test('an accented letter sculpts to one closed mesh per piece, and a cedilla stays off the floor', () => {
  for (const style of ['coil', 'slab', 'puffy']) for (const ch of ['É', 'Ñ', 'Ç', 'Å', '¿']) {
    const l = textShape(ch, { style, size: 0.6 }).letters[0], g = sculpt(l.f, l.bounds, { detail: 80, ao: 0 });
    assert.ok(g.index.count > 300, `${style} ${ch} has a surface`);
    assert.equal(openEdges(g), 0, `${style} ${ch} has no holes`);
    assert.ok(yRange(g)[0] > -0.01, `${style} ${ch} is not under the floor (${yRange(g)[0]})`);
  }
});

test('letters sculpt to meshes with no holes that stand on the floor, one mesh per letter', () => {
  for (const style of ['coil', 'slab', 'puffy']) {
    const s = textShape('AB8', { style, size: 0.6 });
    for (const l of s.letters) {
      const g = sculpt(l.f, l.bounds, { detail: 80, ao: 0 });
      assert.ok(g.index.count > 300, `${style} ${l.char} has a surface`);
      assert.equal(openEdges(g), 0, `${style} ${l.char} has no holes`);
      const [lo, hi] = yRange(g);
      assert.ok(Math.abs(lo) < 0.01, `${style} ${l.char} rests on y = 0 (lowest ${lo})`);
      assert.ok(hi > 0.55 && hi < 0.8, `${style} ${l.char} is about the cap height tall (${hi})`);
    }
  }
  const word = text('HI', [0xff0000, 0x00ff00], { size: 0.5 });
  assert.equal(word.children.length, 2);
  assert.ok(word.children[0].position.x < 0 && word.children[1].position.x > 0, 'the word is centred');
  assert.notEqual(word.children[0].material.color.getHex(), word.children[1].material.color.getHex(), 'the letters take the colours in turn');
  assert.equal(word.children[1].userData.char, 'I');
});

test('prices can be spelled: $ € £ ¥ are letters of the font, closed, on the floor and as tall as the rest', () => {
  for (const style of ['coil', 'slab', 'puffy']) {
    const s = textShape('$€£¥', { style, size: 0.6 });
    assert.equal(s.letters.map((l) => l.char).join(''), '$€£¥');
    for (const l of s.letters) {
      const g = sculpt(l.f, l.bounds, { detail: 80, ao: 0 });
      assert.equal(openEdges(g), 0, `${style} ${l.char} has no holes`);
      const [lo, hi] = yRange(g);
      assert.ok(Math.abs(lo) < 0.01, `${style} ${l.char} rests on y = 0 (lowest ${lo})`);
      assert.ok(hi > 0.55 && hi < 0.8, `${style} ${l.char} is about the cap height tall (${hi})`);
    }
  }
  assert.equal(text('$5', 0xd8453b, { size: 0.5 }).children.length, 2);
});

test('letters are laid out left to right, with spaces and lines', () => {
  const s = textShape('AB C\nD', { wobble: 0 });
  const x = Object.fromEntries(s.letters.map((l) => [l.char, l]));
  assert.ok(x.A.x < x.B.x && x.B.x < x.C.x);
  assert.ok(x.C.x - x.B.x > x.B.x - x.A.x, 'a space leaves a wider gap');
  assert.ok(x.D.y < 0 && x.A.y === 0, 'a new line goes below');
});

test('SVG path data parses absolute, relative, curves and arcs into closed polygons', () => {
  const square = svgPolygons('M0 0 H10 V10 H0 Z');
  assert.equal(square.length, 1);
  assert.deepEqual(square[0].slice(0, 4), [[0, 0], [10, 0], [10, 10], [0, 10]]);
  const rel = svgPolygons('m0 0 l10 0 l0 10 l-10 0 z');
  assert.deepEqual(rel[0].slice(0, 4), square[0].slice(0, 4));
  // A circle drawn with two arcs, written with the flags run together, as icon tools export them.
  const circle = svgPolygons('M0 5a5 5 0 1010 0a5 5 0 10-10 0z')[0];
  for (const [px, py] of circle) assert.ok(Math.abs(Math.hypot(px - 5, py - 5) - 5) < 1e-6, 'every arc point is on the circle');
  const curve = svgPolygons('M0 0 C0 10 10 10 10 0 S20 -10 20 0 Q25 5 30 0 T40 0 Z')[0];
  assert.ok(curve.length > 16);
  assert.deepEqual(curve[curve.length - 1], [40, 0]);
  assert.throws(() => svgPolygons('M0 0 L1 1 Z 5'), /a number after Z/);
  assert.throws(() => svgPolygons('0 0 L1 1'), /must start with M/);
});

test('a logo stands the right way up, centred, with holes where the path has them', () => {
  // A ring: an outer square with a square hole (even-odd), and a notch at the top of the drawing (SVG y = 0).
  const ring = 'M0 0 H40 V40 H0 Z M10 10 H30 V30 H10 Z';
  const s = logoShape(ring, { size: 1, depth: 0.2 });
  assert.ok(Math.abs(s.width - 1) < 1e-9 && s.bounds[1] === 0);
  assert.ok(s.f(0, 0.5, 0) > 0, 'the middle is a hole');
  assert.ok(s.f(-0.4, 0.5, 0) < 0, 'the frame is solid');
  assert.ok(s.f(-0.4, 0.5, 0.3) > 0, 'the slab is only as thick as depth');
  // SVG y runs down: a shape at the top of the drawing ends up at the top of the logo.
  const flag = logoShape('M0 0 H10 V2 H2 V10 H0 Z', { size: 1 });
  assert.ok(flag.f(0.3, 0.9, 0) < 0, 'the bar drawn at SVG y = 0 is at the top');
  assert.ok(flag.f(0.3, 0.2, 0) > 0);
  const mesh = logo(ring, 0x5aa9e6, { size: 0.6, depth: 0.15 });
  assert.equal(openEdges(mesh.geometry), 0);
  const [lo] = yRange(mesh.geometry);
  assert.ok(Math.abs(lo) < 0.01, `logo rests on y = 0 (lowest ${lo})`);
});

test('nonzero fill keeps an inner path solid where even-odd cuts it out', () => {
  const both = 'M0 0 H40 V40 H0 Z M10 10 H30 V30 H10 Z';        // the inner square winds the same way
  assert.ok(logoShape(both, { fillRule: 'nonzero' }).f(0, 0.5, 0) < 0);
  assert.ok(logoShape(both, { fillRule: 'evenodd' }).f(0, 0.5, 0) > 0);
});
