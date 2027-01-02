// The front page: any scribble becomes a creature, what is done to one can be taken back, a link opens as the same
// drawing, and the site it lives on goes together with every file its pages ask for.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const repo = path.resolve(import.meta.dirname, '..'), assets = path.join(repo, 'skills/claymation/assets');
globalThis.self = globalThis;
const load = (f) => import(pathToFileURL(f).href);
const three = createRequire(path.join(repo, 'skills/claymation/package.json')).resolve('three').replace(/three\.cjs$/, 'three.module.js');
const THREE = await load(three), kit = await load(path.join(assets, 'lib/index.js')), scene = await load(path.join(assets, 'scenes/doodle.js'));
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-site-'));
after(() => fs.rmSync(out, { recursive: true, force: true }));
execFileSync(process.execPath, [path.join(repo, 'site/build.mjs'), out]);
fs.writeFileSync(path.join(out, 'package.json'), '{"type":"module"}');
const { encode, decode, simplify, sceneCode } = await load(path.join(out, 'draw/recipe.js'));
const { SKETCHES } = await load(path.join(out, 'draw/sketches.js'));

const ring = (r, n = 40, turns = 1, cy = 1) => Array.from({ length: n }, (_, i) => { const a = (i / (n - 1)) * Math.PI * 2 * turns; return [Math.cos(a) * r, cy + Math.sin(a) * r]; });
const place = (line) => line.map(([a, b]) => [(a - 50) / 60, (97 - b) / 60]);
const solid = (d) => { d.group.updateMatrixWorld(true); let n = 0; d.group.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; assert.ok(p.count > 20); for (let i = 0; i < p.count * 3; i++) if (!Number.isFinite(p.array[i])) assert.fail('a point is not a number'); n++; }); return n; };

test('anything somebody can draw becomes a creature that stands on the table', () => {
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const odd = {
    dot: [[0, 1], [0.03, 1.02], [0.06, 1], [0.1, 1.05]], line: [[-1, 1], [1, 1]], upright: [[0, 0.2], [0, 1.9]], tiny: ring(0.07), huge: ring(1.6), spiral: ring(0.6, 90, 4),
    'eight': Array.from({ length: 60 }, (_, i) => { const a = i / 59 * Math.PI * 2; return [Math.sin(a) * 0.8, 1 + Math.sin(a * 2) * 0.5]; }),
    scribble: Array.from({ length: 70 }, () => [rnd() * 2 - 1, rnd() * 1.6 + 0.1]), 'back and forth': [[-0.6, 1], [0.6, 1], [-0.6, 1], [0.6, 1]], 'same spot': [[0, 1], [0, 1], [0.2, 1], [0.2, 1], [0.4, 1.2]],
  };
  for (const [name, points] of Object.entries(odd)) {
    const d = kit.doodle([{ points: simplify(points), color: 0xff0000 }]);
    assert.ok(solid(d) >= 5, name); assert.equal(d.eyes.length, 2, name);
    const box = new THREE.Box3().setFromObject(d.pieces[0].mesh, true); assert.ok(Math.abs(box.min.y) < 0.03, `${name} stands at ${box.min.y}`);
    d.dispose();
  }
  for (const { name, lines } of SKETCHES) { const d = kit.doodle(lines.map((l) => ({ points: place(l), color: 0x00ff00 }))); assert.equal(d.pieces.length, lines.length, name); solid(d); }
});

test('every drawing stays in its 100 by 100 box and its first line, the body, comes back to where it began', () => {
  for (const { name, lines } of SKETCHES) {
    for (const [x, y] of lines.flat()) assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, `${name} has a point at ${x}, ${y}`);
    const body = lines[0]; assert.ok(Math.hypot(body[0][0] - body.at(-1)[0], body[0][1] - body.at(-1)[1]) < 8, `${name}: the body does not close`);
  }
});

test('Draw one for me has a whale with a filled body and an open water spout above it', () => {
  const whales = SKETCHES.filter((s) => s.name === 'a whale'); assert.equal(whales.length, 1);
  const [body, ...spout] = whales[0].lines, bottom = Math.max(...body.map((p) => p[1]));
  assert.ok(Math.abs(bottom - 97) <= 1, 'the belly reaches the table');
  assert.ok(spout.length >= 1 && spout.length <= 2, 'one or two lines of water');
  for (const line of spout) { assert.ok(!kit.isClosed(place(line)), 'water stays an open line'); assert.ok(Math.min(...line.map((p) => p[1])) < Math.min(...body.map((p) => p[1])), 'water rises above the body'); }
  // The button rounds each line before turning it into clay.
  const points = (line) => new THREE.CatmullRomCurve3(place(line).map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(line.length * 5).map((p) => [p.x, p.y]);
  const d = kit.doodle(whales[0].lines.map((line) => ({ points: points(line), color: 0x3b84cc })), { seed: 3 });
  try {
    assert.ok(kit.isClosed(points(body)), 'the body and tail form one filled outline'); assert.equal(d.pieces.length, 1 + spout.length);
    assert.ok(!d.pieces[0].path); for (const p of d.pieces.slice(1)) assert.ok(p.path, 'the water is clay line');
    assert.equal(d.eyes.length, 2); d.pose({ sway: 0.4, squash: 0.9 }); solid(d);
  } finally { d.dispose(); }
});

test('the butterfly keeps filled wings and open antennae after the drawing button rounds its lines', () => {
  const butterfly = SKETCHES.find(({ name }) => name === 'a butterfly');
  const points = (line) => new THREE.CatmullRomCurve3(line.map(([x, y]) => new THREE.Vector3((x - 50) / 100 * 1.35, (97 - y) / 100 * 1.35, 0)), false, 'centripetal').getPoints(line.length * 5).map((p) => [p.x, p.y]);
  const d = kit.doodle(butterfly.lines.map((line) => ({ points: points(line), color: 0x3b84cc })), { seed: 3 });
  try {
    assert.equal(d.pieces.length, 5);
    for (const piece of d.pieces.slice(0, 3)) assert.ok(!piece.path, 'body and wings are filled clay');
    for (const piece of d.pieces.slice(3)) assert.ok(piece.path, 'antennae stay clay lines');
    assert.equal(d.eyes.length, 2);
    for (const pose of [{}, { sway: 0.4, squash: 0.9 }, { sway: -0.4, squash: 1.1 }]) { d.pose(pose); solid(d); }
  } finally { d.dispose(); }
});

test('it bends without tearing: neighbours in the clay stay neighbours', () => {
  const d = kit.doodle([{ points: ring(0.6) }], { seed: 3 }); d.pull([[-0.4, 0.7], [-0.9, 1], [-1.3, 1.3]], true);
  const longest = () => { const g = d.body.mesh.geometry, p = g.attributes.position, ix = g.index.array, a = new THREE.Vector3(), b = new THREE.Vector3(); let l = 0; for (let i = 0; i < ix.length; i += 3) l = Math.max(l, a.fromBufferAttribute(p, ix[i]).distanceTo(b.fromBufferAttribute(p, ix[i + 1]))); return l; };
  d.pose(); const rest = longest();
  for (const p of [{ sway: 1 }, { sway: -1 }, { squash: 0.65, sway: 0.8, bend: 0.4 }, { twist: 0.4, squash: 1.25 }]) { d.pose(p); solid(d); assert.ok(longest() < rest * 4, `${JSON.stringify(p)}: ${longest()} against ${rest}`); }
});

test('undo takes back a limb, a line and a dent, one at a time, and stops at the body', () => {
  const d = kit.doodle([{ points: ring(0.6) }]), size = () => [d.pieces.length, d.width.toFixed(3), d.marks.length].join(' '), was = [size()];
  d.pull([[0.4, 0.6], [1.2, 0.9]], true); was.push(size());
  d.add({ points: [[0, 1.1], [0.1, 1.6]], local: true }); was.push(size());
  d.mark({ r: 0.15, depth: 0.05, path: [{ p: [0, 0.5, 0.4], n: [0, 0, 1] }] });
  for (const s of was.reverse()) { assert.equal(d.undo(), true); assert.equal(size(), s); }
  assert.equal(d.undo(), false);
});

const mark = { r: 0.14, depth: 0.05, path: [{ p: [0.2, 0.5, 0.4], n: [0.6, 0, 0.8] }, { p: [0.1, 0.4, 0.42], n: [0, 0.6, 0.8] }] };
const who = [{ seed: 46, ops: [{ stroke: simplify(ring(0.7)), color: 'plum' }, { limb: [[0.3, 0.5], [1, 1]] }, { mark }, { stroke: [[0, 1.2], [0.2, 1.7]], color: 'bone' }] }, { seed: 9, ops: [{ stroke: [[-2, 0.2], [-1, 0.9]], color: 'sky' }] }];
const flat = (o) => [o.stroke ?? o.limb ?? o.mark.path.flatMap((q) => [q.p, q.n])].flat(3);

test('a link opens as the same drawing', () => {
  const link = encode(who), back = decode(link);
  assert.match(link, /^[\w-]+$/, 'only URL-safe characters'); assert.ok(link.length < 420, `${link.length} characters`);
  assert.deepEqual(back.map((w) => [w.seed, w.ops.map((o) => o.color)]), who.map((w) => [w.seed, w.ops.map((o) => o.color)]));
  who.forEach((w, i) => w.ops.forEach((o, k) => flat(o).forEach((v, j) => assert.ok(Math.abs(v - flat(back[i].ops[k])[j]) < 0.02))));
  assert.equal(encode(back), link, 'and goes round again unchanged');
  const long = simplify(Array.from({ length: 4000 }, (_, i) => [Math.sin(i) * 2, 1 + Math.cos(i * 1.7)])); assert.ok(long.length <= 255 && decode(encode([{ seed: 1, ops: [{ stroke: long, color: 'sky' }] }])), 'a very long scribble fits');
});

test('a line can be thin or fat, in its clay, its link and its code', () => {
  const bar = [[0, 0], [0.1, 0.4], [0.1, 0.8], [0.12, 1.2]], wide = (points, width) => { const d = kit.doodle([{ points, color: 0x3b84cc, width }]); d.pose(); solid(d); const w = d.width; assert.ok(d.eyes.every((e) => e.r < 0.22), 'eyes stay eyes, however fat the line'); d.dispose(); return w; };
  assert.ok(wide(bar, 0.4) < wide(bar, 1) && wide(bar, 3) > wide(bar, 1) * 2, 'as thick as it was drawn'); assert.equal(wide(ring(0.5), 3), wide(ring(0.5)), 'a filled shape is as big as its outline');
  const islands = (g) => { const up = Array.from({ length: g.attributes.position.count }, (_, i) => i), top = (i) => { while (up[i] !== i) i = up[i]; return i; }, ix = g.index.array; for (let i = 0; i < ix.length; i += 3) for (const k of [1, 2]) up[top(ix[i])] = top(ix[i + k]); return new Set(Array.from(ix, top)).size; };
  for (const width of [0.1, 0.2, 0.4]) { const d = kit.doodle([{ points: ring(0.6), color: 0x3b84cc }]); d.add({ points: [[-0.3, 0.2], [0, 0.3], [0.3, 0.2]], width, local: true }); const thin = kit.doodle([{ points: bar, width }]); for (const p of [d.pieces[1], thin.pieces[0]]) assert.equal(islands(p.mesh.geometry), 1, `a line of ${width} is one piece`); d.dispose(); thin.dispose(); }
  const some = [{ seed: 9, ops: [{ stroke: bar, color: 'sky', width: 2.5 }, { stroke: [[0, 0.5], [0.4, 0.7]], color: 'leaf' }] }], back = decode(encode(some));
  assert.deepEqual(back[0].ops.map((o) => [o.width, o.color]), [[2.5, 'sky'], [undefined, 'leaf']]); assert.equal(encode(back), encode(some)); assert.equal(sceneCode(some).match(/width: 2\.5/g).length, 1);
});

test('a mangled link is no drawing, not a broken one', () => {
  const good = encode(who);
  for (const bad of ['', 'films', 'install', '2', '1abcdefgh', '2!!', '<script>', good.slice(0, 40), `${good}AAAA`, '2AAAAAAAAAAAA', good.replace(/^2/, '3')]) { const w = decode(bad); if (w) for (const { ops } of w) assert.ok(ops[0].stroke.length > 1, bad); }
  assert.equal(decode('films'), null); assert.equal(decode(good.slice(0, 40)), null);
});

test('its code is a scene that builds, draws itself, and ends with everybody on the table', async () => {
  const code = sceneCode(who); assert.match(code, /from 'claymation\/doodle'/);
  const file = path.join(out, 'mine.js'); fs.writeFileSync(file, code.replace('claymation/doodle', './scenes/doodle.js'));
  for (const { meta, build } of [await load(file), scene]) {
    const s = new THREE.Scene(), camera = new THREE.PerspectiveCamera(), live = build({ THREE, kit, scene: s, camera, aspect: 0.8, headless: true });
    assert.ok(live.cast.every(({ d }) => d.gpu), 'the vertex shader poses every creature');
    const shown = () => live.cast.filter((c) => c.d.group.visible).length, frames = meta.seconds * meta.fps;
    live.update(0, 0); assert.equal(shown(), 0, 'it opens on the drawing');
    for (let f = 1; f < frames; f++) live.update(f / meta.fps, f);
    assert.equal(shown(), live.cast.length); for (const c of live.cast) assert.ok(c.life.at[1] === 0);
    const y = () => live.cast.map((c) => c.d.group.position.y.toFixed(5)).join(); live.update(0, 50); const jumped = y(); live.update(0, 0); for (let f = 1; f <= 50; f++) live.update(0, f); assert.equal(y(), jumped, 'a still shows what the film shows');
  }
});

test('a creature left alone keeps finding something to do, and stops when it is touched', () => {
  const seen = new Set(), d = { height: 1, pose(p) { if (p.y > 0.2) seen.add('hop'); if (Math.abs(p.twist) > 0.15) seen.add('look'); if (Math.abs(p.turn) > 0.3) seen.add('peek'); if (p.bend > 0.25) seen.add('dance'); if (p.shut > 0.9) seen.add('blink'); this.last = p; } };
  const life = kit.alive(d, { seed: 4 }); for (let i = 0; i < 1200; i++) life.step(); assert.ok(seen.size >= 5, [...seen].join());
  life.freeze({ squash: 0.9 }); for (let i = 0; i < 200; i++) { life.step(); assert.equal(d.last.squash, 0.9); }
});

test('a disposed clay is let go, and boils again if it comes back', () => {
  const m = kit.clay(0xff0000), seed = () => m.userData.clay.uClaySeed.value;
  kit.boil(5); assert.equal(seed(), 5);
  m.dispose(); kit.boil(9); assert.equal(seed(), 5);
  m.onBeforeCompile({ uniforms: {}, vertexShader: '', fragmentShader: '' }); kit.boil(9); assert.equal(seed(), 9);
});

test('the site goes together, and its pages find every file they name', () => {
  const missing = [], files = fs.readdirSync(out, { recursive: true }).filter((f) => /\.(html|js)$/.test(f) && !f.includes('vendor') && f !== 'mine.js');
  for (const f of files) {
    const text = fs.readFileSync(path.join(out, f), 'utf8');
    const names = f.endsWith('.html') ? [...text.matchAll(/(?:href|src|poster)="(?![a-z]+:)([^"#$]+)[^"]*"/g)] : [...text.matchAll(/(?:from |import\()'(\.[^']+)'/g)];
    // A page shown at any address (404.html) names its files from the top of the site, which GitHub Pages serves under /claymation/.
    for (const [, name] of names) { const at = name.replace(/[?&].*/, ''), to = at.startsWith('/claymation/') ? path.join(out, at.slice('/claymation/'.length)) : path.join(out, path.dirname(f), at); if (!fs.existsSync(to)) missing.push(`${f}: ${name}`); }
  }
  assert.deepEqual(missing, []);
});

test('a drawing can take the place of the star in each scene the page offers', async () => {
  const { starring } = await import('../skills/claymation/assets/scenes/doodle.js');
  const who = [{ seed: 3, ops: [{ stroke: ring(0.5), color: 'tomato' }] }, { seed: 9, ops: [{ stroke: ring(0.5), color: 'sky' }] }];
  for (const name of ['lily-pond', 'balloon-hill', 'clay-letters']) {
    const show = await import(`../skills/claymation/assets/scenes/${name}.js`), group = new THREE.Group(), scene = new THREE.Scene(); scene.add(group); group.add(new THREE.Mesh());
    const src = fs.readFileSync(new URL(`../skills/claymation/assets/scenes/${name}.js`, import.meta.url), 'utf8'); assert.ok(/star: \{ group: \w+/.test(src) && /view: \{ target:/.test(src), `${name} says who its star is and where to look from`);
    let hosted = 0; const host = { meta: show.meta, build: () => ({ star: { group, height: 1, width: 1, view: { target: [0, 0.5, 0], width: 4, height: 3 }, others: [[1, 0.2, 0, 0.6]] }, update(t) { hosted++; group.position.y = Math.max(0, Math.sin(t * 4)); } }) };
    const film = starring(host, { who }), live = film.build({ THREE, kit, scene, set: { backdrop: { material: {} } }, camera: new THREE.PerspectiveCamera(), aspect: 1 });
    assert.ok(live.cast.every(({ d }) => d.gpu), 'the vertex shader poses every creature');
    assert.equal(live.cast.length, 2); assert.equal(group.children.length, 1, 'the one who played it before has gone');
    for (let f = 0; f < 30; f++) live.update(f / 12, f);
    const a = live.cast[0].d.current().squash; live.update(5 / 12, 5); live.update(29 / 12, 29); assert.equal(live.cast[0].d.current().squash, a, 'any frame can be shot again');
    assert.ok(hosted >= 30);
  }
});

test('a stick figure stays in one piece whatever it does, even drawn with gaps', () => {
  const line = (...p) => p.slice(1).flatMap((q, i) => Array.from({ length: 9 }, (_, k) => [p[i][0] + (q[0] - p[i][0]) * k / 8, p[i][1] + (q[1] - p[i][1]) * k / 8]));
  const d = kit.doodle([{ points: ring(0.2, 40, 1, 1.35) }, { points: line([0, 1.08], [0, 0.5]) }, { points: line([-0.4, 0.9], [0.4, 0.92]) }, { points: line([-0.25, 0], [0, 0.42], [0.25, 0]) }], { seed: 4 });
  const [head, spine, arms, legs] = d.pieces, apart = (a, b) => {
    const p = a.mesh.geometry.attributes.position, q = b.mesh.geometry.attributes.position; let best = Infinity;
    for (let i = 0; i < p.count; i += 2) for (let j = 0; j < q.count; j += 2) best = Math.min(best, Math.hypot(p.getX(i) - q.getX(j), p.getY(i) - q.getY(j), p.getZ(i) - q.getZ(j)));
    return best;
  };
  for (const pose of [{}, { sway: 1, bend: 0.3 }, { sway: -0.6, squash: 0.7 }, { sway: 0.9, squash: 1.2, bend: -0.3, twist: 0.3 }]) {
    d.pose(pose); for (const [a, b] of [[head, spine], [spine, arms], [spine, legs]]) assert.ok(apart(a, b) < 0.03, `a joint opened in ${JSON.stringify(pose)}`);
  }
});

test('a door goes on the wall it was drawn on, and its knob on the door', () => {
  const box = (x0, y0, x1, y1) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0], [x0, y0]].flatMap((p, i, a) => (i ? Array.from({ length: 10 }, (_, k) => [0, 1].map((c) => a[i - 1][c] + (p[c] - a[i - 1][c]) * (k + 1) / 10)) : [p]));
  const roof = [[-0.7, 0.9], [0, 1.4], [0.7, 0.9], [-0.7, 0.9]].flatMap((p, i, a) => (i ? Array.from({ length: 10 }, (_, k) => [0, 1].map((c) => a[i - 1][c] + (p[c] - a[i - 1][c]) * (k + 1) / 10)) : [p]));
  const d = kit.doodle([{ points: roof }, { points: box(-0.6, 0, 0.6, 0.9) }, { points: box(-0.15, 0.1, 0.15, 0.6) }, { points: ring(0.04, 20, 1, 0.35) }], { seed: 6 });
  const [, wall, door, knob] = d.pieces, front = (p) => { p.mesh.geometry.computeBoundingBox(); return p.mesh.geometry.boundingBox.max.z; };
  assert.equal(door.on, wall); assert.equal(knob.on, door); assert.ok(front(door) > wall.surface(0, -0.55) && front(knob) > 0.05);
});

test('a head on a neck gets the face, and both eyes are on it', () => {
  const dino = [[-1, 0.05], [-0.6, 0.3], [-0.3, 0.75], [0.1, 0.85], [0.3, 1.3], [0.35, 1.6], [0.6, 1.75], [0.95, 1.6], [0.95, 1.45], [0.62, 1.35], [0.58, 1], [0.6, 0.5], [0.5, 0.02], [0.32, 0.02], [0.3, 0.35], [-0.05, 0.35], [-0.08, 0.02], [-0.27, 0.02], [-0.3, 0.35], [-1, 0.05]];
  const d = kit.doodle([{ points: dino }], { seed: 21 });
  for (const e of d.eyes) { assert.ok(e.p[1] - d.foot > d.height * 0.7, 'the eyes are up on the head'); assert.ok(d.body.surface(e.p[0], e.p[1]) > 0); }
});

test('the letters can say something else, in one row or two', async () => {
  const letters = await import('../skills/claymation/assets/scenes/clay-letters.js');
  for (const [say, n] of [[undefined, 5], ['Mia', 3], ['happy birthday', 13], ['thank you dear grandma', 19]]) {
    const scene = new THREE.Scene(), live = letters.build({ THREE, kit, scene, set: { backdrop: {} }, camera: new THREE.PerspectiveCamera(), aspect: 1, say }); let found = 0; scene.traverse((o) => { if (o.userData.char) found++; });
    assert.equal(found, n, say); live.update(0.4);
  }
});

test('two dots are the eyes, a line under them is the mouth, and a dot alone is one eye', () => {
  const at = (x, y, r) => ring(r, 20, 1, y).map(([a, b]) => [a + x, b]), smile = Array.from({ length: 12 }, (_, i) => [-0.25 + i / 22, 0.75 - 0.08 * Math.sin(i / 11 * Math.PI)]);
  const d = kit.doodle([{ points: ring(0.6) }, { points: at(-0.2, 1.1, 0.05), color: 0 }, { points: at(0.2, 1.1, 0.05), color: 0 }, { points: smile, color: 0 }], { seed: 3 });
  assert.deepEqual(d.eyes.map((e) => [+e.p[0].toFixed(1), +(e.p[1] + 0.4).toFixed(1)]), [[-0.2, 1.1], [0.2, 1.1]].map(([x, y]) => [x, +(y).toFixed(1)]));
  assert.deepEqual(d.pieces.slice(1).map((p) => p.mesh.visible), [false, false, true], 'the crayon dots do not sit on top of them, and the line stays');
  d.undo(); d.undo(); assert.equal(d.eyes.length, 1, 'one dot high up is one eye');
});

test('the kit knows the shadow code of newer three.js', () => {
  const chunk = THREE.ShaderChunk.shadowmap_pars_fragment, shader = () => { const m = kit.clay(0xff0000), s = { uniforms: {}, vertexShader: '#include <common>', fragmentShader: '#include <shadowmap_pars_fragment>' }; m.onBeforeCompile(s); return s.fragmentShader; };
  assert.match(shader(), /clayShadow\(sampler2D map, vec2 size, float bias/);
  try {
    THREE.ShaderChunk.shadowmap_pars_fragment = 'float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias )'; assert.match(shader(), /vec2 size, float strength, float bias/);
    THREE.ShaderChunk.shadowmap_pars_fragment = 'float getShadow( sampler2DShadow shadowMap, float shadowIntensity )'; assert.doesNotMatch(shader(), /clayShadow/);
  } finally { THREE.ShaderChunk.shadowmap_pars_fragment = chunk; }
});

test('a shape drawn half over another is stuck on in front of it', () => {
  const d = kit.doodle([{ points: ring(0.6) }], { seed: 3 }), top = (p) => { p.mesh.geometry.computeBoundingBox(); return p.mesh.geometry.boundingBox.max.z; };
  const other = d.add({ points: ring(0.35, 30, 1, 0.7).map(([x, y]) => [x + 0.5, y]), color: 0x4b9a4a });
  assert.ok(top(other) > top(d.pieces[0]) * 0.95, `front of the new one ${top(other)}, of the old one ${top(d.pieces[0])}`);
});

test('a piece says when its box cuts it, but not when only its base is flat', () => {
  const cost = (box) => kit.sculptCost(kit.sculpt(kit.sd.sphere(0, 0, 0, 0.5), box, { detail: 30 }));
  assert.deepEqual(cost([-0.6, 0, -0.6, 0.6, 0.3, 0.6]).cut, ['top']); assert.equal(cost([-0.6, 0, -0.6, 0.6, 0.6, 0.6]).cut, undefined);
});

test('a head drawn just short of its body is brought to it and wears the face, and what was drawn is left as it was', () => {
  const head = ring(0.18, 30, 1, 0).map(([x, y]) => [x + 0.55, y + 1.02]), before = JSON.stringify(head);
  const d = kit.doodle([{ points: ring(0.5) }], { seed: 5 }); d.add({ points: head });
  assert.equal(JSON.stringify(head), before); assert.ok(d.eyes.every((e) => e.p[1] > 0.8), 'eyes on the head');
});

test('a circle that stops short is a circle, and a U is a line', () => {
  assert.ok(kit.isClosed(ring(0.5, 40).slice(0, 33))); assert.ok(!kit.isClosed([[0, 1], [0, 0.5], [0, 0], [0.35, 0], [0.7, 0], [0.7, 0.5], [0.7, 1]]));
});

test('everybody drawn is in the film, and waving an arm along the body tears nothing', async () => {
  const { starring } = await import('../skills/claymation/assets/scenes/doodle.js');
  for (const name of ['lily-pond', 'balloon-hill', 'clay-letters']) assert.equal((fs.readFileSync(new URL(`../skills/claymation/assets/scenes/${name}.js`, import.meta.url), 'utf8').match(/others: (\[\[.*?\]\])/)[1].match(/\[-?\d/g) ?? []).length, 6, `${name} has room for seven`);
  assert.equal(typeof starring, 'function');
  const d = kit.doodle([{ points: ring(0.5) }], { seed: 5 }); d.pull([[0.4, 0], [0.56, -0.05], [0.58, -0.3], [0.56, -0.5]], true);
  assert.ok(!d.body.swing || d.body.swing.every((v) => v === 0), 'an arm lying along the body stays put');
});

test('the face that was drawn is the face it gets', () => {
  const at = (x, y, r, color) => ({ points: ring(r, 20, 1, 0).map(([a, b]) => [a + x, b + y]), color, local: true }), arch = Array.from({ length: 9 }, (_, i) => [-0.2 + i * 0.05, -0.3 + 0.12 * Math.sin(i / 8 * Math.PI)]);
  const sad = kit.doodle([{ points: ring(0.5, 40, 1, 0) }], { seed: 5 }), c = [0, 0.5]; for (const x of [-0.17, 0.17]) sad.add(at(x + c[0], 0.12 + c[1], 0.05, 0x2e2b30));
  const mouth = sad.add({ points: arch.map(([x, y]) => [x, y + 0.5]), color: 0xdb3f28, local: true }); sad.pose({ mouth: 'smile' });
  assert.ok(mouth.mesh.visible && !sad.mouths.smile, 'the line itself is the mouth'); sad.pose({ mouth: 'oh' }); assert.ok(mouth.mesh.visible && !sad.mouths.oh, 'and it is never swapped for one of ours');
  const one = kit.doodle([{ points: ring(0.5, 40, 1, 0) }], { seed: 5 }); one.add(at(0, 0.6, 0.14, 0xe2cda4)); one.add(at(0, 0.6, 0.05, 0x2e2b30)); assert.equal(one.eyes.length, 1);
});

test('big cartoon eyes are eyes: outlined, touching, or one of them over the edge, and never a second pair', () => {
  const at = (x, y, r, color = 0x2e2b30) => ({ points: ring(r, 24, 1, y).map(([a, b]) => [a + x, b]), color, local: true });
  const eyes = (...on) => { const d = kit.doodle([{ points: ring(0.6, 40, 1, 0.6), color: 0xe2cda4 }], { seed: 4 }); for (const o of on) d.add(o); return d.eyes.map((e) => [+e.p[0].toFixed(1), +e.p[1].toFixed(1)]); };
  assert.deepEqual(eyes(at(-0.3, 0.7, 0.19), at(0.2, 0.7, 0.19)), [[-0.3, 0.7], [0.2, 0.7]]);
  assert.equal(eyes(at(-0.17, 0.8, 0.17), at(0.17, 0.8, 0.17), at(0, 0.35, 0.22, 0xe2cda4), at(0, 0.35, 0.05)).length, 2, 'a nose on a muzzle is no third eye');
  const edge = eyes(at(-0.52, 0.75, 0.21), at(-0.02, 0.7, 0.2)); assert.deepEqual(edge.map(([x]) => x), [-0.5, -0]);
  const hair = kit.doodle([{ points: [[-0.62, 0.85], [-0.5, 1.3], [0, 1.5], [0.5, 1.3], [0.7, 0.8], [0.5, 0.95], [0, 1.2], [-0.4, 1.1], [-0.62, 0.85]], color: 0xf0ae27 }], { seed: 4 }), up = -hair.origin[1], sx = hair.origin[0];
  for (const o of [{ ...at(-sx, 0.6 + up, 0.6, 0xe2cda4), points: ring(0.6, 40, 1, 0.6 + up).map(([a, b]) => [a - sx, b]) }, at(-0.5 - sx, 0.9 + up, 0.2), at(-0.05 - sx, 0.85 + up, 0.2)]) hair.add(o);
  assert.ok(hair.eyes.length === 2 && hair.pieces.slice(2).every((p) => !p.mesh.visible), 'eyes across the edge of the face and the hair are the eyes');
  assert.equal(hair.head, hair.pieces[1]); hair.undo(); hair.undo(); assert.equal(hair.head, hair.pieces[1], 'and with none drawn the face still goes under the hair, not on it');
  assert.ok(eyes(at(-0.5, 1.1, 0.2), at(0.5, 1.1, 0.2)).every(([x]) => Math.abs(x) < 0.4), 'two that hang over are ears');
  assert.ok(eyes(at(-0.4, 0.15, 0.19), at(0.4, 0.15, 0.19)).every(([, y]) => y > 0.5), 'and low down they are wheels');
});

test('letters outside the font are only traced where there are fonts, and an emoji never is', () => {
  assert.ok(kit.canSpell('HI ♥ 5') && !kit.canSpell('สวัสดี') && !kit.canSpell('😀'));
});

test('a copied page holds the scene, its imports on top and nothing exported', async () => {
  const { sceneToPage } = await load(path.join(out, 'webpage.js')), page = sceneToPage("import * as pond from './lily-pond.js';\nexport const meta = { seconds: 2 };\nexport function build({ kit }) { return { update() {} }; }\n");
  assert.match(page, /import \* as pond from 'claymation\/scenes\/lily-pond\.js';/); assert.doesNotMatch(page, /export /); assert.match(page, /scene: \{ meta, build \}/);
  assert.match(page, new RegExp(`claymation@${JSON.parse(fs.readFileSync(path.join(repo, 'package.json'), 'utf8')).version}/`), 'the version that ships with it');
});

test('legs walk, something long creeps, a ball waddles, and a wave needs arms', () => {
  const does = (d, act) => { const life = kit.alive(d, { seed: 2, calm: true }), seen = []; life.play(act); while (life.busy) { life.step(); seen.push(d.current()); } return seen; };
  const legs = kit.doodle([{ points: ring(0.5, 40, 1, 0) }], { seed: 5 }); for (const x of [-0.2, 0.2]) legs.pull([[x, 0.1], [x, -0.3]], true);
  assert.equal(legs.legs.length, 2); assert.ok(does(legs, 'go').some((p) => p.step === 1), 'walks'); assert.ok(does(legs, 'wave').some((p) => p.bend > 0.25), 'bows');
  const feet = () => { const a = legs.body.mesh.geometry.attributes.position.array, xs = []; for (let i = 0; i < a.length; i += 3) if (a[i + 1] < 0.08) xs.push(a[i]); return Math.max(...xs) - Math.min(...xs); };
  legs.pose({ step: 1 }); const apart = feet(); legs.pose({ step: -1 }); assert.ok(apart > feet() + 0.1, 'and the feet do move');
  assert.ok(does(kit.doodle([{ points: [[-0.9, 0.1], [-0.3, 0.15], [0.3, 0.1], [0.9, 0.15]] }]), 'go').some((p) => p.ripple > 0.1), 'creeps');
  assert.ok(does(kit.doodle([{ points: ring(0.5) }]), 'go').every((p) => !p.step && !p.ripple), 'waddles');
});

test('a face sits in the middle of a heart and of a flower, and a sun stays in the sky', async () => {
  const { aloft } = await import('../skills/claymation/assets/scenes/doodle.js');
  const heart = Array.from({ length: 40 }, (_, i) => { const t = i / 39 * 6.283; return [0.04 * 16 * Math.sin(t) ** 3, 0.7 + 0.04 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
  const mid = (d) => d.eyes.reduce((s, e) => s + e.p[0], 0) / d.eyes.length;
  assert.ok(Math.abs(mid(kit.doodle([{ points: heart }], { seed: 3 }))) < 0.08);
  const flower = kit.doodle([{ points: ring(0.2) }], { seed: 5 }); for (let i = 0; i < 6; i++) flower.add({ points: ring(0.15).map(([x, y]) => [x + 0.34 * Math.cos(i * 1.047), y + 0.34 * Math.sin(i * 1.047)]) });
  assert.ok(Math.abs(mid(flower)) < 0.08, 'not on a petal');
  const at = (y) => { const p = ring(0.2).map(([a, b]) => [a, b + y]); return aloft([{ stroke: p }], kit.doodle([{ points: p }])); };
  assert.ok(at(1.6) > 1 && at(0.1) === 0);
});

test('spots stay spots: coloured dots on a body are no eyes, a pair high up is', () => {
  const dino = Array.from({ length: 40 }, (_, i) => [0.8 * Math.cos(i * 0.1611), 0.7 + 0.6 * Math.sin(i * 0.1611)]), at = (x, y, color) => ({ points: ring(0.06).map(([a, b]) => [a + x, b + y - 1]), color });
  const eyes = (...dots) => kit.doodle([{ points: dino, color: 0x4b9a4a }, ...dots], { seed: 4 }).eyes.map((e) => +e.p[1].toFixed(2));
  const low = Math.min(...eyes(at(-0.3, 0.45, 0xf0ae27), at(0.1, 0.45, 0xf0ae27))), drawn = eyes(at(-0.2, 0.95, 0x3b84cc), at(0.2, 0.95, 0x3b84cc));
  assert.ok(low > 0.55, 'two yellow spots on the belly'); assert.equal(drawn.length, 2);
  assert.equal(eyes(at(0.3, 1.05, 0x2e2b30), at(-0.3, 0.5, 0xf0ae27), at(0.1, 0.5, 0xf0ae27)).length, 1, 'one black eye, and two spots');
});

test('a release never runs on files left over from the one before, and asks for them all at once', () => {
  const read = (f) => fs.readFileSync(path.join(out, f), 'utf8'), v = read('index.html').match(/\?v=[0-9a-f]{10}/)[0];
  for (const page of ['index.html', 'playground/index.html', 'stage/index.html', 'games/pad-hop/index.html', 'pages/landing/index.html']) {
    const html = read(page), dir = path.posix.dirname(page), { imports } = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
    assert.ok(html.indexOf('importmap') < html.indexOf('modulepreload') || !html.includes('modulepreload'), `${page}: the map comes first`);
    for (const f of ['lib/claykit.js', 'stage/stage.js', 'scenes/lily-pond.js', 'draw/film.js']) assert.equal(imports[path.posix.relative(dir, f).replace(/^(?!\.)/, './')], path.posix.relative(dir, f).replace(/^(?!\.)/, './') + v, `${page} ${f}`);
    for (const [, href] of html.matchAll(/(?:src|href)="((?!https?:|data:)[^"]+\.(?:js|css)[^"]*)"/g)) { assert.ok(href.endsWith(v) || href.includes('three-0.162.0/'), `${page}: ${href}`); assert.ok(fs.existsSync(path.join(out, dir, href.split('?')[0])), href); }
  }
  for (const f of ['draw/sketches.js', 'webpage.js', 'lib/clayexport.js']) assert.ok(read('index.html').includes(`modulepreload" href="./${f}${v}"`), f);
});

test('the site has three.js of its own, so a slow CDN cannot leave a page without clay', () => {
  for (const page of ['index.html', 'stage/index.html', 'games/pad-hop/index.html', 'pages/landing/index.html']) {
    const html = fs.readFileSync(path.join(out, page), 'utf8'), dir = path.posix.dirname(page), { imports } = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
    assert.ok(Object.values(imports).every((to) => to.startsWith('.')), `${page}: every module is on the site`); assert.doesNotMatch(html, /modulepreload" href="https/);
    assert.ok(fs.existsSync(path.join(out, dir, imports.three)));
    for (const f of ['exporters/GLTFExporter.js', 'controls/OrbitControls.js', 'postprocessing/EffectComposer.js', 'shaders/CopyShader.js']) assert.ok(fs.existsSync(path.join(out, dir, imports['three/addons/'], f)), f);
  }
});

test('the playground\'s preview is one page with every module inside, so a closed frame has nothing to load', () => {
  const html = fs.readFileSync(path.join(out, 'playground/preview.html'), 'utf8'), { imports: modules } = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  assert.doesNotMatch(html, /(?:src|href)="(?!data:)/);
  for (const [name, url] of Object.entries(modules)) {
    const [, code] = url.split(/^data:text\/javascript;charset=utf-8,/); assert.ok(code, `${name} is in the page`);
    for (const [, , to] of decodeURIComponent(code).matchAll(/(?:^(?:import|export)\b[^;'"]*?\bfrom|^import|\bimport\()\s*(['"])([^'"]+)\1/gm)) assert.ok(to in modules, `${name} has ${to}`);
  }
  for (const f of ['three', 'three/addons/controls/OrbitControls.js', 'lib/claykit.js', 'lib/clayfolk.js', 'lib/clayexport.js']) assert.ok(f in modules, f);
});

test('a worker can sculpt a film ahead of the page, which then builds the very same scene without sculpting', async () => {
  const home = path.join(out, fs.readdirSync(out).find((f) => f.startsWith('worker-'))), { sceneOf, sculptAll, SHAPES, PLACES } = await load(path.join(home, 'draw/places.js')), THREE = await load(path.join(out, 'three-0.162.0/build/three.module.min.js'));
  const [a, b, c, e] = await Promise.all(['claykit', 'claytext', 'claydoodle', 'clayalive'].map((f) => load(path.join(home, `lib/${f}.js`)))), kit = { ...a, ...b, ...c, alive: e.alive, ACTS: e.ACTS };
  const job = { place: 'pond', who: [{ seed: 7, ops: [{ stroke: ring(0.5), color: 'sky' }, { limb: [[0.2, 0.6], [0.3, 0.2], [0.3, -0.1]] }] }] }, from = structuredClone(await sculptAll(job, kit)), show = await PLACES.pond();
  const build = (work) => { const s = sceneOf(job, show, kit, work), scene = new THREE.Scene(); s.build({ THREE, kit, scene, camera: new THREE.PerspectiveCamera(30, 1, 0.25, 80), set: kit.claySet(scene, s.meta.set), aspect: 1, ...SHAPES.square, meta: s.meta }); const all = []; scene.traverse((o) => { if (o.isMesh) all.push(o.geometry.attributes.position); }); return all; };
  const work = { from }, ahead = build(work), alone = build({});
  assert.ok(from.length > 20); assert.equal(work.from, from, 'every piece came off the list'); assert.equal(work.pieces.length, from.length); assert.ok(work.pieces.every((p, i) => p === from[i]), 'a piece sculpted here would be a new one');
  assert.equal(ahead.length, alone.length); ahead.forEach((p, i) => assert.deepEqual(p.array, alone[i].array));
  let asked = 0; const ball = (x, y, z) => { asked++; return Math.hypot(x, y, z) - 0.5; }, make = (w) => kit.sculpted(w, () => kit.sculpt(ball, [-0.7, -0.7, -0.7, 0.7, 0.7, 0.7], { detail: 20 })), first = {}; make(first); assert.ok(asked > 0); asked = 0; make({ from: first.pieces }); assert.equal(asked, 0, 'a piece off the list is not sculpted again');
  const other = { from: structuredClone(from.slice(3)) }; assert.deepEqual(build(other).map((p) => p.count), alone.map((p) => p.count)); assert.equal(other.from, null, 'a list of something else is put aside');
});

test('the worker counts the pieces out as it makes them, so the card can show the clay is still moving', async () => {
  const home = path.join(out, fs.readdirSync(out).find((f) => f.startsWith('worker-'))), { sculptAll } = await load(path.join(home, 'draw/places.js'));
  const [a, b, c, e] = await Promise.all(['claykit', 'claytext', 'claydoodle', 'clayalive'].map((f) => load(path.join(home, `lib/${f}.js`)))), kit = { ...a, ...b, ...c, alive: e.alive, ACTS: e.ACTS };
  const told = [], pieces = await sculptAll({ place: 'paper', who: [{ seed: 2, ops: [{ stroke: ring(0.4), color: 'mustard' }] }] }, kit, (n) => told.push(n));
  assert.ok(pieces.length > 2); assert.deepEqual(told, pieces.map((_, i) => i + 1));
  assert.equal(structuredClone(pieces).length, pieces.length, 'what goes back to the page carries no counter');
});

test('a gift card says every step of making the film in its own language', async () => {
  const { GIFT, giftLang } = await load(path.join(out, 'draw/gift.js')), keys = Object.keys(GIFT.th);
  for (const step of ['making', 'light', 'pieces', 'slow', 'ready', 'failed', 'retry', 'later']) assert.ok(keys.includes(step), step);
  for (const [lang, words] of Object.entries(GIFT)) { assert.deepEqual(Object.keys(words).sort(), [...keys].sort(), lang); assert.ok(words.pieces.includes('#'), lang); }
  const page = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  assert.ok(GIFT.it, 'the gift card has Italian words');
  assert.match(page, /\bit: \['Qualcuno/, 'the shared-film greeting has Italian words');
  assert.ok(GIFT.el, 'the gift card has Greek words');
  assert.match(page, /\bel: \['Κάποιος/, 'the shared-film greeting has Greek words');
  assert.ok(GIFT.sv, 'the gift card has Swedish words');
  assert.match(page, /\bsv: \['Någon/, 'the shared-film greeting has Swedish words');
  assert.ok(GIFT.ar, 'the gift card has Arabic words');
  assert.match(page, /\bar: \['أحدهم/, 'the shared-film greeting has Arabic words');
  assert.ok(GIFT.bn, 'the gift card has Bengali words');
  assert.match(page, /\bbn: \['কেউ/, 'the shared-film greeting has Bengali words');
  assert.ok(GIFT.uk, 'the gift card has Ukrainian words');
  assert.match(page, /\buk: \['Хтось/, 'the shared-film greeting has Ukrainian words');
  assert.ok(GIFT['zh-Hant'], 'the gift card has Traditional Chinese words');
  assert.match(page, /'zh-Hant': \['有人為你做了這個/, 'the shared-film greeting has Traditional Chinese words');
  for (const tag of ['zh-TW', 'zh-HK', 'zh-MO', 'zh-Hant', 'zh-Hant-TW']) assert.equal(giftLang(tag), 'zh-Hant', tag);
  for (const tag of ['zh', 'zh-CN', 'zh-SG', 'zh-Hans']) assert.equal(giftLang(tag), 'zh', tag);
  assert.equal(giftLang('it-IT'), 'it', 'every other language opens as before');
  assert.match(page, /langOf\(navigator\.language\)/, 'the greeting uses the same language lookup');
  const keepSrc = fs.readFileSync(path.join(out, 'draw/keep.js'), 'utf8');
  assert.match(keepSrc, /giftLang\(navigator\.language\)/, 'the gift card uses the same language lookup');
  assert.match(page, /dir\s*=\s*'rtl'/, 'the shared-film greeting sets dir="rtl" for RTL languages');
  assert.match(keepSrc, /shelf\.dir\s*=\s*'rtl'/, 'the gift card sets dir="rtl" for RTL languages');
  assert.match(keepSrc, /shelf\.removeAttribute\('dir'\)/, 'closing the gift card clears dir="rtl"');
  const cssSrc = fs.readFileSync(path.join(out, 'draw/draw.css'), 'utf8');
  assert.match(cssSrc, /\.say\[dir=rtl\]/, 'draw.css lays out the RTL greeting');
  assert.match(cssSrc, /#shelf\[dir=rtl\]/, 'draw.css lays out the RTL gift card');
  for (const id of ['making', 'makingSay', 'makingCount', 'makingSlow', 'retry', 'filmState']) assert.match(page, new RegExp(`id="${id}"`), id);
});

test('every page of the site has an icon, so no browser asks for a /favicon.ico that is not there', () => {
  const pages = fs.readdirSync(out, { recursive: true }).filter((f) => f.endsWith('.html'));
  assert.ok(pages.length > 10); for (const f of pages) assert.match(fs.readFileSync(path.join(out, f), 'utf8'), /<link rel="icon"/, f);
});

test('the worker finds all of its files, three.js too', () => {
  const v = fs.readFileSync(path.join(out, 'index.html'), 'utf8').match(/\?v=([0-9a-f]{10})/)[1], home = path.join(out, `worker-${v}`), files = fs.readdirSync(home, { recursive: true }).filter((f) => f.endsWith('.js'));
  assert.ok(files.includes(path.join('draw', 'sculptor.js')));
  for (const f of files) for (const [, to] of fs.readFileSync(path.join(home, f), 'utf8').matchAll(/^(?:import|export)\s[^'"\n]*?from\s*'([^']+)'|import\('([^']+)'\)/gm).map((m) => [0, m[1] ?? m[2]])) { assert.ok(to.startsWith('.'), `${f}: ${to}`); assert.ok(fs.existsSync(path.join(home, path.dirname(f), to)), `${f}: ${to}`); }
});

test('a creature that holds still is not bent again, and one whose clay has changed is', () => {
  const d = kit.doodle([], { seed: 3 }); d.add({ points: ring(0.5) }); const p = d.pieces[0].mesh.geometry.attributes.position, pose = { squash: 0.9, bend: 0.2 };
  d.pose(pose); const v = p.version, was = p.array.slice(); d.pose({ ...pose, look: [1, 0] }); assert.equal(p.version, v);
  d.pose({ ...pose, bend: 0.3 }); assert.ok(p.version > v); d.pose(pose); assert.deepEqual(p.array, was);
  d.mark({ path: [{ p: [0, 1, 0.2], n: [0, 0, 1] }], r: 0.12, depth: 0.04 }); d.pose(pose); assert.notDeepEqual(p.array, was, 'a dent shows at once');
});

test('lines are read together: a house in six lines and a scribble are bodies, letters and stick figures stay lines', async () => {
  const { mend } = await load(path.join(out, 'draw/mend.js')), go = (...p) => p.slice(1).flatMap(([x, y], i) => Array.from({ length: 9 }, (_, k) => [p[i][0] + (x - p[i][0]) * k / 8, p[i][1] + (y - p[i][1]) * k / 8]));
  const read = (...ls) => mend(ls.map((points) => ({ points, color: 'tomato', closed: kit.isClosed(points) })), () => 'liquorice'), bodies = (m) => m.filter((l) => l.closed);
  const house = read(go([0.1, 0], [0.1, 0.9]), go([0.1, 0.02], [1.1, 0]), go([1.1, 0.03], [1.08, 0.9]), go([0, 0.9], [0.6, 1.5]), go([0.6, 1.5], [1.2, 0.92]), go([0.05, 0.9], [1.15, 0.9]));
  assert.equal(bodies(house).length, 1); assert.ok(kit.isClosed(house[0].points)); assert.equal(house.length, 2, 'and the line of its eaves is pressed on'); assert.equal(house[1].color, 'liquorice');
  assert.equal(bodies(read(...Array.from({ length: 9 }, (_, i) => go([i * 0.13, 0], [i * 0.13 + 0.15, 1])))).length, 1, 'shading');
  assert.equal(bodies(read(go(...Array.from({ length: 24 }, (_, i) => [i * 0.05, i % 2 ? 1 : 0])))).length, 1, 'one long zigzag');
  const armed = read(go([0, 0], [0, 1]), go([0, 1], [1, 1]), go([1, 1], [1, 0]), go([1, 0], [0, 0]), go([1, 0.5], [1.6, 0.8])); assert.equal(bodies(armed).length, 1); assert.ok(armed.some((l) => l.limb && l.color === 'tomato'), 'what sticks out is an arm');
  const same = (...ls) => assert.deepEqual(read(...ls).map((l) => l.points), ls);
  same(go([0, 0], [0, 1]), go([0, 1], [0.6, 1]), go([0, 0.5], [0.5, 0.5]), go([0, 0], [0.6, 0]));
  same(ring(0.2, 24, 1, 1.4), go([0, 1.2], [0, 0.6]), go([-0.4, 1], [0.4, 1]), go([0, 0.6], [-0.3, 0]), go([0, 0.6], [0.3, 0]));
  same(Array.from({ length: 70 }, (_, i) => [0.008 * i * Math.cos(i * 0.35), 0.6 + 0.008 * i * Math.sin(i * 0.35)]));
  const suns = [ring(0.3), ...Array.from({ length: 12 }, (_, i) => go([0.38 * Math.cos(i * 0.5236), 1 + 0.38 * Math.sin(i * 0.5236)], [0.7 * Math.cos(i * 0.5236), 1 + 0.7 * Math.sin(i * 0.5236)]))]; same(...suns);
});

test('an outline that was coloured in is a shape in that colour, and eyes in an outline of open lines leave it a face', async () => {
  const { mend, colourIn, blob } = await load(path.join(out, 'draw/mend.js')), line = (points, color) => ({ points, color, closed: kit.isClosed(points) });
  const zigzag = (r, n, cy) => Array.from({ length: n }, (_, i) => { const y = -1 + 2 * (i + 0.5) / n; return [(i % 2 ? 1 : -1) * r * 0.95 * Math.sqrt(1 - y * y), cy + r * y]; });
  const eye = line(ring(0.15, 24, 1, 1.2), 'liquorice'), face = colourIn([line(ring(0.6), 'liquorice'), eye, line(zigzag(0.6, 16, 1), 'bone')]);
  assert.deepEqual(face.map((l) => l.color), ['bone', 'liquorice'], 'the face takes the colour, the eye keeps its own');
  const stripes = [line(ring(0.6), 'mustard'), ...[-0.3, 0, 0.3].map((x) => line([[x, 0.6], [x, 1], [x, 1.4]], 'liquorice'))]; assert.deepEqual(colourIn(stripes), stripes, 'stripes stay stripes');
  assert.ok(blob(line(zigzag(0.12, 9, 1), 'liquorice')).closed, 'an eye scribbled in solid is a dot');
  const go = (...p) => p.slice(1).flatMap(([x, y], i) => Array.from({ length: 9 }, (_, k) => [p[i][0] + (x - p[i][0]) * k / 8, p[i][1] + (y - p[i][1]) * k / 8]));
  const bart = [line(go([-0.5, 0.1], [-0.5, 1.9], [0.5, 1.9]), 'mustard'), line(go([0.5, 1.88], [0.5, 0.1], [-0.45, 0.1]), 'mustard'), ...[-0.2, 0.25].map((x) => line(ring(0.2, 24, 1, 1.2).map(([a, b]) => [a + x, b]), 'mustard'))];
  const read = mend(bart, () => 'liquorice'); assert.ok(read[0].closed && read[0].points.length > 60); assert.equal(read.length, 3, 'a head and two eyes');
});

test('stickers: the page counts them in the order the kit has them, and the box has a picture of each in every colour', () => {
  assert.deepEqual(scene.STICKER_NAMES, Object.keys(kit.STICKERS)); assert.equal(scene.STICKER_NAMES.indexOf('A'), 18, 'the pictures of the pieces are 6 by 3 and of the letters 6 by 6: change draw.css if not'); assert.equal(scene.STICKER_NAMES.length, 54);
  for (const c of ['own', ...Object.keys(scene.COLORS)].flatMap((c) => [c, `abc-${c}`])) assert.ok(fs.statSync(path.join(out, `draw/stickers/${c}.webp`)).size > 10000, c);
});

test('every sticker goes on every sort of body, bends with it, and comes off again', () => {
  const bodies = [[{ points: ring(0.6) }], [{ points: [[0, 0.1], [0, 1.2]] }], SKETCHES.find((s) => s.name === 'somebody').lines.map((l) => ({ points: place(l) }))];
  for (const [n, body] of bodies.entries()) {
    const d = kit.doodle(body, { seed: 4 }), was = [d.height, d.width, d.eyes.length].join();
    for (const name of scene.STICKER_NAMES) { d.stick({ sticker: name, ...kit.fitting(d, name) }); if (n) assert.ok(d.undo()); }
    for (const p of [{ squash: 0.65, bend: 0.4 }, { twist: 0.4, sway: 1, step: 1, lift: 1 }, {}]) { d.pose(p); solid(d); }
    if (!n) { const [a, b] = [d.stuck.find((s) => s.sticker === 'star'), d.stuck.find((s) => s.sticker === 'tophat')]; d.restick(a, { at: [0.1, 0.5], size: 0.2 }); d.unstick(b); solid(d); while (d.stuck.length) d.undo(); }
    assert.equal([d.height, d.width, d.eyes.length].join(), was); d.dispose();
  }
});

test('eyes and a mouth out of the box are the face: no second pair, no second mouth, and they can be taken back', () => {
  const dot = (x) => ring(0.06, 14).map(([a, b]) => [a + x, b - 0.15]), drawn = [{ points: ring(0.6) }, { points: dot(-0.2), color: 0x111111, local: true }, { points: dot(0.2), color: 0x111111, local: true }, { points: [[-0.2, 0.5], [0, 0.42], [0.2, 0.5]], color: 0x111111, local: true }];
  for (const lines of [drawn.slice(0, 1), drawn]) {
    const d = kit.doodle(lines, { seed: 2 }), mouths = () => Object.values(d.mouths).filter((m) => m.mesh.visible).length + d.pieces.slice(1).filter((p) => p.path && p.mesh.visible).length;
    assert.equal(d.eyes.length, 2); assert.equal(mouths(), 1);
    d.stick({ sticker: 'smile', ...kit.fitting(d, 'smile') }); assert.equal(mouths(), 0); assert.equal(d.eyes.length, 2);
    d.stick({ sticker: 'eye', at: [0, 0.8], size: 0.3 }); assert.equal(d.eyes.length, 1); assert.deepEqual(d.eyes[0].p.slice(0, 2), [0, 0.8]);
    d.undo(); d.undo(); d.pose(); assert.equal(d.eyes.length, 2); assert.equal(mouths(), 1); d.dispose();
  }
});

test('stickers travel in a link and in the code, and links from before there were any open as they did', () => {
  const ops = [{ stroke: ring(0.6) , color: 'sky' }, { sticker: 'glasses', at: [0.1, 0.9], size: 0.7, turn: -0.4 }, { sticker: 'eye', at: [-0.2, 0.4], size: 0.2, turn: 0, color: 'leaf' }], [back] = decode(encode([{ seed: 9, ops }]));
  assert.deepEqual(back.ops.map((o) => [o.sticker, o.color]), [[undefined, 'sky'], ['glasses', undefined], ['eye', 'leaf']]);
  for (const i of [1, 2]) { assert.ok(Math.hypot(back.ops[i].at[0] - ops[i].at[0], back.ops[i].at[1] - ops[i].at[1]) < 0.003); assert.ok(Math.abs(back.ops[i].size - ops[i].size) < 0.005); assert.ok(Math.abs(back.ops[i].turn - ops[i].turn) < 0.013); }
  assert.equal(encode([back]), encode([{ seed: 9, ops }])); assert.match(sceneCode([back]), /sticker: 'glasses', at: \[0\.\d+,0\.\d+\]/);
  // a link made on 28 December 2026, before the box: a circle with a line on it and a dent
  const old = '2BwMEDoLYW4Do2Xt5O3PZamu5WmUJEGE4nGE4GWUHpWu3W3PXS3t3eoDn3ILYWgYDbBfSccekd3fSQAE9FHd4AH0nHICa'; assert.equal(encode(decode(old)), old); assert.deepEqual(decode(old)[0].ops.map((o) => Object.keys(o)[0]), ['stroke', 'stroke', 'mark']);
});

test('letters spell a word on the tummy: in a row, below the eyes, in two rows when it is long, and they travel in a link', () => {
  const d = kit.doodle([{ points: ring(0.6) }], { seed: 4 }), eyes = Math.min(...d.eyes.map((e) => e.p[1]));
  for (const [word, rows] of [['MIA', 1], ['CHRISTOPHER', 2]]) {
    const at = kit.spelling(d, [...word]); assert.equal(at.length, word.length); assert.equal(new Set(at.map((q) => q.at[1])).size, rows);
    for (const [i, q] of at.entries()) { assert.ok(q.at[1] < eyes, 'below the eyes'); assert.ok(d.top(...q.at) > 0, `on the clay: ${word[i]}`); if (i && at[i - 1].at[1] === q.at[1]) assert.ok(q.at[0] > at[i - 1].at[0], 'left to right'); }
  }
  const was = d.stuck.length, stuck = [...'MIA', 'n7'].map((n) => d.stick({ sticker: n, ...kit.fitting(d, n) })); d.arrange(stuck.map((s, i) => [s, { at: [i * 0.1, 0.4] }])); assert.equal(stuck[2].at[0], 0.2); d.pose({ squash: 0.7 }); solid(d); for (const s of stuck) d.unstick(s); assert.equal(d.stuck.length, was);
  const ops = [{ stroke: ring(0.6), color: 'sky' }, { sticker: 'Z', at: [0, 0.4], size: 0.2, turn: 0 }, { sticker: 'n0', at: [0.2, 0.4], size: 0.2, turn: 0, color: 'leaf' }];
  assert.deepEqual(decode(encode([{ seed: 2, ops }]))[0].ops.map((o) => o.sticker), [undefined, 'Z', 'n0']); d.dispose();
});

test('a hat is no head: the face goes under it, whichever was drawn first, and a head keeps its own', () => {
  const ring = (x, y, r) => Array.from({ length: 40 }, (_, i) => [x + r * Math.sin(i / 39 * 2 * Math.PI), y + r * Math.cos(i / 39 * 2 * Math.PI)]);
  const along = (p) => p.slice(1).flatMap((q, i) => Array.from({ length: 8 }, (_, k) => [p[i][0] + (q[0] - p[i][0]) * k / 8, p[i][1] + (q[1] - p[i][1]) * k / 8])).concat([p.at(-1)]);
  const tophat = (y, h, w, brim) => along([[-brim, y], [-w, y + 0.06], [-w, y + h], [w, y + h], [w, y + 0.06], [brim, y], [-brim, y]]), cone = (y, h, w) => along([[-w, y], [0, y + h], [w, y], [-w, y]]);
  const body = ring(0, 0.5, 0.5), head = ring(0, 1.3, 0.34), wearer = (...lines) => { const d = kit.doodle(lines.map((points) => ({ points, color: 0x3b84cc })), { seed: 3 }), at = d.pieces.indexOf(d.head ?? d.body); d.dispose(); return at; };
  assert.equal(wearer(body, tophat(0.95, 0.7, 0.29, 0.44)), 0, 'a big top hat'); assert.equal(wearer(body, tophat(0.95, 0.35, 0.2, 0.32)), 0, 'a small one');
  assert.equal(wearer(body, head, tophat(1.55, 0.58, 0.23, 0.39)), 1, 'a body, a head and a hat'); assert.equal(wearer(body, cone(0.95, 0.75, 0.31)), 0, 'a party hat');
  assert.equal(wearer(body, head), 1, 'a round head on a body'); assert.equal(wearer(body, along([[-0.28, 0.95], [-0.28, 1.5], [0.28, 1.5], [0.28, 0.95], [-0.28, 0.95]])), 1, 'a square head');
  assert.ok(!kit.isHat(body, tophat(0.95, 0.7, 0.29, 0.44)) && !kit.isHat(cone(0.6, 0.6, 0.4), cone(0, 0.8, 0.6)), 'a body is no hat, and a fir tree is no pile of hats');
});

test('the face goes to the piece that was picked, comes back with undo, and travels in a link and in the code', async () => {
  const square = (x, y, r) => [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r], [x - r, y - r]], who = [{ seed: 5, ops: [{ stroke: square(0, 0.5, 0.5), color: 'sky' }, { stroke: square(0, 0.8, 0.3).map(([x, y]) => [x, y + 0.45]), color: 'tomato' }] }];
  const make = (ops) => { const d = kit.doodle([], { seed: 5 }); ops.forEach((o) => scene.perform(d, o)); return d; }, wears = (d) => d.pieces.indexOf(d.head ?? d.body);
  const d = make(who[0].ops), was = wears(d), other = d.seats().find((p) => d.pieces.indexOf(p) !== was), at = d.middleOf(other);
  assert.equal(d.faceAt(9, 9), false, 'there is nothing out there'); assert.ok(d.faceAt(...at)); assert.notEqual(wears(d), was); assert.ok(d.eyes.length);
  const now = wears(d); d.undo(); assert.equal(wears(d), was);
  who[0].ops.push({ face: at }); const back = decode(encode(who)); assert.ok(back[0].ops[2].face); assert.equal(wears(make(back[0].ops)), now); assert.match(sceneCode(who), /\{ face: \[/);
  d.stick({ sticker: 'eyes', ...kit.fitting(d, 'eyes') }); assert.equal(d.seats().length, 0, 'eyes out of the box are the face already');
});

test('a tall film shows all of the square one inside what TikTok, Reels and Shorts leave free', async () => {
  const home = path.join(out, fs.readdirSync(out).find((f) => f.startsWith('worker-'))), { sceneOf, SHAPES, PLACES } = await load(path.join(home, 'draw/places.js')), THREE = await load(path.join(out, 'three-0.162.0/build/three.module.min.js')), { tall, square } = SHAPES, page = fs.readFileSync(path.join(out, 'stage/index.html'), 'utf8'), covered = Object.fromEntries(['top', 'bottom', 'right'].map((k) => [k, +page.match(new RegExp(`--${k}: (\\d+)`))[1]]));
  assert.deepEqual([tall.width, tall.height, square.width, square.height], [1080, 1920, 1080, 1080]);
  const { left, top, size } = tall.safe; assert.ok(left >= 0 && top >= covered.top && left + size <= 1080 - covered.right && top + size <= 1920 - covered.bottom, 'the same margins as ?safezone');
  const [a, b, c, e] = await Promise.all(['claykit', 'claytext', 'claydoodle', 'clayalive'].map((f) => load(path.join(home, `lib/${f}.js`)))), kit = { ...a, ...b, ...c, alive: e.alive, ACTS: e.ACTS };
  const who = [{ seed: 7, ops: [{ stroke: ring(0.5), color: 'sky' }] }];
  for (const place of Object.keys(PLACES)) {
    const show = await PLACES[place]?.(), shot = (shape) => { const camera = new THREE.PerspectiveCamera(30, shape.width / shape.height, 0.25, 80), s = sceneOf({ place, who }, show, kit, {}, shape), scene = new THREE.Scene(); s.build({ THREE, kit, scene, camera, set: kit.claySet(scene, s.meta.set), aspect: shape.width / shape.height, meta: s.meta }); camera.updateMatrixWorld(); return camera; };
    const [flat, high] = [shot(square), shot(tall)];
    for (const [u, v] of [[-1, -1], [1, 1], [0.3, -0.6]]) {
      const p = new THREE.Vector3(u, v, 0.9).unproject(flat).project(high), x = (p.x + 1) / 2 * 1080, y = (1 - p.y) / 2 * 1920;
      assert.ok(Math.abs(x - (left + (u + 1) / 2 * size)) < 0.5 && Math.abs(y - (top + (1 - v) / 2 * size)) < 0.5, `${place}: ${x}, ${y}`);
    }
  }
});
