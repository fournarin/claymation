// People that act, places, shots, effects, sound and captions: what a story film stands on.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import os from 'node:os';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

globalThis.self = globalThis;
const root = path.resolve(import.meta.dirname, '..'), skill = path.join(root, 'skills/claymation'), lib = (f) => import(pathToFileURL(path.join(skill, 'assets/lib', f)).href), run = promisify(execFile);
const three = createRequire(path.join(skill, 'package.json')).resolve('three').replace(/three\.cjs$/, 'three.module.js');
const THREE = await import(pathToFileURL(three).href), kit = await lib('claykit.js'), pose = await lib('claypose.js'), folk = await lib('clayfolk.js'), sets = await lib('claysets.js'), fx = await lib('clayfx.js'), sound = await lib('claysound.js'), said = await lib('claycaptions.js'), stage = await lib('claystage.js');

test('a scene can ask for everything the later modules export', () => {
  for (const [file, mod] of [['./clayfolk.js', folk], ['./claysets.js', sets], ['./clayfx.js', fx]]) assert.deepEqual([...stage.LATER[file]].sort(), Object.keys(mod).sort(), file);
});

test('feet stay where they stand while somebody walks', () => {
  const who = folk.person({ detail: 20 }), way = pose.path([[-2, 0], [0, 0.6], [2, 0]]), at = new THREE.Vector3(), was = {}, slid = [];
  for (let d = 0.6; d < way.length - 0.6; d += 0.04) {
    who.walkAlong(way, d); who.group.updateMatrixWorld(true);
    for (const n of ['footL', 'footR']) { who.bones[n].getWorldPosition(at); const old = was[n]; if (old && old.low && at.y < 0.075) slid.push(Math.hypot(at.x - old.x, at.z - old.z)); was[n] = { x: at.x, z: at.z, low: at.y < 0.075 }; }
  }
  assert.ok(slid.length > 20, 'feet were on the floor'); slid.sort((a, b) => a - b);
  assert.ok(slid[Math.floor(slid.length * 0.8)] < 0.02, `a planted foot moves ${slid[Math.floor(slid.length * 0.8)].toFixed(3)} a frame`);
});

test('every pose, mood and animal can be struck, and a wrong name says what there is', () => {
  const who = folk.person({ detail: 16 });
  for (const name of Object.keys(folk.POSES)) for (const s of [0, 0.4, 0.9]) who.pose(name, s);
  for (const mood of Object.keys(folk.MOODS)) who.pose({ mood });
  for (const animal of ['cat', 'dog', 'fox', 'raccoon', 'bear', 'mouse', 'rabbit', 'pig']) folk.person({ animal, detail: 16 }).pose('laugh');
  assert.throws(() => folk.person({ animal: 'goblin' }), /cat.*raccoon/); assert.throws(() => who.pose({ mood: 'cross-eyed' })); assert.throws(() => folk.person({ hairdo: 1 })); assert.throws(() => sets.ground({ size: 3 }), /size/);
});

test('the fist meets the door on each knock and then waits', () => {
  const reach = (s) => folk.POSES.knock(s).handR[2];
  for (const tap of [0, 0.19, 0.38]) {
    assert.equal(folk.POSES.knock(tap).gripR, 'fist');
    assert.ok(reach(tap) > reach(tap + 0.095));
    if (tap > 0) assert.ok(reach(tap) > reach(tap - 0.095));
  }
  assert.deepEqual(folk.POSES.knock(0.5), folk.POSES.knock(1.2));
});

test('acting that loops ends where it begins', () => {
  const keys = [[0, { a: 0, v: [0, 0] }], [1, { a: 2, v: [1, 3] }], [2.4, { a: -1, v: [0, 1] }]], a = pose.act(0, keys, { loop: 4 }), b = pose.act(4, keys, { loop: 4 });
  assert.ok(Math.abs(a.a - b.a) < 1e-6 && Math.abs(a.v[1] - b.v[1]) < 1e-6);
  let most = 0; for (let t = 1; t < 1.8; t += 1 / 24) most = Math.max(most, pose.act(t, keys, { loop: 4 }).a); assert.ok(most > 2, 'it goes a little too far before it settles');
});

test('the safe window of a 9:16 film is clear of what the apps lay over it', () => {
  const cam = new THREE.PerspectiveCamera(), o = { target: [0, 1, 0], dir: [0, 0, 1], width: 2, height: 2 }; kit.frame(cam, 9 / 16, { ...o, safe: true }); cam.updateMatrixWorld(true);
  for (const [x, y] of [[-1, 0], [1, 0], [-1, 2], [1, 2]]) { const p = new THREE.Vector3(x, y, 0).project(cam), px = (p.x + 1) * 540, py = (1 - p.y) * 960; assert.ok(px > 112 && px < 896 && py > 280 && py < 1256, `${Math.round(px)}, ${Math.round(py)}`); }
});

test('shots cut, glide and creep in, and turn the paper with the camera', () => {
  const cam = new THREE.PerspectiveCamera(), set = { backdrop: { rotation: { y: 0 }, material: {} } };
  const cut = pose.shots(cam, 16 / 9, [[0, { target: [0, 1, 0], dir: [0, 0, 1] }], [2, { target: [0, 1, 0], dir: [1, 0, 0], width: 1, height: 1, push: 1.2 }], [4, { target: [0, 1, 0], dir: [0, 0, 1], move: 1 }]], { set, seconds: 6 });
  assert.equal(cut(1.95), 0); assert.ok(Math.abs(cam.position.x) < 1e-6);
  assert.equal(cut(2), 1); const far = cam.position.x; assert.ok(far > 1 && Math.abs(set.backdrop.rotation.y - Math.PI / 2) < 1e-6);
  cut(3.9); assert.ok(cam.position.x < far * 0.87); cut(4.5); assert.ok(cam.position.x > 0.05 && cam.position.z > 0.05); cut(5); assert.ok(Math.abs(cam.position.x) < 1e-6);
  const glide = pose.shots(cam, 1, [0, 10, 20].map((x, i) => [i, { target: [x, 0, 0], dir: [0, 0, 1], move: i ? 2 : 0 }])); glide(1.999); const near = cam.position.x; glide(2); assert.ok(near > 4 && Math.abs(cam.position.x - near) < 0.05, 'a glide that is cut short goes on from where it was');
  kit.frame(cam, 9 / 16, { target: [0, 0, 0], dir: [0, 1, 0], width: 2, height: 2, safe: true }); cam.updateMatrixWorld(true); for (const z of [-1, 1]) { const y = (1 - new THREE.Vector3(0, 0, z).project(cam).y) * 960; assert.ok(y > 280 && y < 1256, `from above: ${y}`); }
  cut(3); const wide = cam.position.x; cut.resize(0.5); assert.ok(cam.position.x > wide && cam.aspect === 0.5, 'the same shot, fitted to a tall screen');
  assert.throws(() => pose.shots(cam, 1, [[0, { zoom: 2 }]]), /zoom/);
});

test('somebody who sits while acting has the legs of somebody who sits', () => {
  const at = (go) => { const who = folk.person({ detail: 16 }); go(who); who.group.updateMatrixWorld(true); return ['hips', 'footL', 'footR', 'shinL'].map((n) => who.bones[n].getWorldPosition(new THREE.Vector3())); };
  for (const seat of [0.1, 0.22, 0.45]) { const a = at((w) => w.pose({ ...folk.sitting(seat), touch: 0 })), b = at((w) => w.act(1, [[0, { ...folk.sitting(seat), touch: 0 }]])); a.forEach((p, i) => assert.ok(p.distanceTo(b[i]) < 1e-6, `seat ${seat}`)); }
  const who = folk.person({ detail: 16 }); who.pose(); who.walk(0, { start: 0, end: 0 }); who.group.updateMatrixWorld(true); assert.ok(Number.isFinite(who.bones.footL.getWorldPosition(new THREE.Vector3()).x));
});

test('a walk ends with the feet together, and no foot jumps on the way', () => {
  for (const down of [0.3, 0.38, 0.58, 0.66]) for (const off of [0, 0.25, 0.5, 0.75]) {
    const o = { cycle: 0.5, down, off, end: 2 }; let was = pose.gait(0, o).at; for (let d = 0.002; d <= 2.1; d += 0.002) { const { at } = pose.gait(d, o); assert.ok(at >= was - 1e-9 && at - was < 0.02, `down ${down}, off ${off}: ${was} to ${at} at ${d}`); was = at; }
    assert.ok(Math.abs(was - 2) < 1e-9);
  }
  const p = pose.path([[0, 0], [0, 0], [1, 0], [1, 0], [1, 0]]); assert.ok(Math.abs(p.at(p.length + 1).x - 2) < 1e-6 && Math.abs(p.at(-1).x + 1) < 1e-6, 'a point given twice does not stop the way');
  const back = pose.path([[0, 0], [1, 0]], { closed: true }); assert.ok(back.at(0).dir[0] > 0.99 && back.at(back.length / 2).dir[0] < -0.99, 'there and back again: faces the way ahead at both ends');
  assert.throws(() => pose.path([[1, 1], [1, 1]], { closed: true }), /same place/);
});

test('a cup that is put down somewhere else stays there', () => {
  const who = folk.person({ detail: 16 }), cup = new THREE.Group(); who.hold('R', cup, { upright: true }); who.pose('wave', 0.3); who.carry(cup); const at = cup.position.clone(); who.pose('carry'); assert.ok(cup.position.distanceTo(at) < 1e-9);
});

test('an animal nobody moves keeps its head where the scene puts it', () => {
  const cat = kit.critter({ pose: 'loaf', detail: 16 }); assert.equal(cat.head.parent, cat.group); cat.pose({ wag: 1 }); assert.notEqual(cat.head.parent, cat.group); assert.ok(cat.bones.rump);
});

test('a bench is as wide as asked and says how high to sit', () => {
  const wide = (g) => new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()), one = sets.bench(), long = sets.bench({ width: 2.4, height: 0.3 }), box = new THREE.Box3().setFromObject(one);
  assert.equal(one.name, 'bench'); assert.equal(one.userData.seat, sets.chair().userData.seat); assert.equal(long.userData.seat, 0.3);
  assert.ok(Math.abs(wide(one).x - 1.1) < 0.08 && Math.abs(wide(long).x - 2.4) < 0.08, `${wide(one).x} and ${wide(long).x}`);
  // It stands on the ground, and its back is behind and above the seat.
  assert.ok(Math.abs(box.min.y) < 0.02 && box.max.y > one.userData.seat + 0.3 && box.min.z < -0.2 && box.max.z < 0.25);
  assert.throws(() => sets.bench({ length: 2 }), /length/);
});

test('props stand on a ground that was moved', () => {
  const lawn = new THREE.Group(); lawn.userData.heightAt = (x) => x; lawn.position.set(1, 2, 0); const [m] = sets.scatter([new THREE.Group()], { count: 1, on: lawn }).children;
  assert.ok(Math.abs(m.position.y - (m.position.x - 1 + 2 - 0.01)) < 1e-9);
});

test('an effect shows only while it plays', () => {
  for (const g of [fx.splash(), fx.puff(), fx.sparkle(), fx.confetti(), ...['heart', 'star', 'question', 'exclaim', 'note', 'z', 'drop'].map((k) => fx.sign(k))]) { g.play(-0.1); assert.equal(g.visible, false); g.play(0.3); assert.equal(g.visible, true); g.play(9); assert.equal(g.visible, false); }
  const long = fx.splash().play(1.5, 3); assert.ok(long.children.some((m) => m.visible)); assert.throws(() => fx.sign('skull'), /heart/);
});

test('weather closes at any length, and is the same every time', () => {
  const rows = ({ children: [m] }) => Array.from({ length: m.count }, (_, i) => [...m.instanceMatrix.array.subarray(i * 16, i * 16 + 16), ...m.instanceColor.array.subarray(i * 3, i * 3 + 3)]);
  const bits = (sky) => rows(sky).sort((a, b) => a[13] - b[13]), apart = (a, b) => Math.max(...a.map((row, i) => Math.max(...row.map((x, k) => Math.abs(x - b[i][k])))));
  const middle = (list) => list.sort((a, b) => a - b)[list.length >> 1];
  for (const kind of ['snow', 'rain', 'hail', 'leaves', 'sand']) for (const seconds of [0.5, 2.5, 4, 31]) {
    const make = (o) => fx.weather(kind, { seconds, count: 200, ...o }), sky = make(), what = `${kind}, ${seconds} s`;
    assert.equal(sky.children.length, 1); assert.ok(sky.children[0].isInstancedMesh && Math.abs(sky.children[0].count - 200) < 10, what);
    for (const t of [0, seconds * 0.37]) {
      const now = bits(sky.play(t)); assert.ok(apart(now, bits(sky.play(t + seconds))) < 1e-4, `${what}: the last frame does not meet the first`);
      assert.equal(apart(now, bits(make().play(t))), 0, what); assert.ok(apart(now, bits(make({ seed: 2 }).play(t))) > 0.1, what);
      assert.ok(now.every((m) => Math.abs(m[12]) <= 3 && m[13] >= 0 && m[13] <= 4), `${what}: outside its area`);
    }
    // As fast as it was told to be, also where one fall takes longer than the whole loop.
    const blown = make({ speed: 1.5, wind: -2 }), a = rows(blown.play(0)), b = rows(blown.play(0.05)), moved = (k) => a.map((m, i) => (b[i][k] - m[k]) / 0.05);
    const down = -middle(moved(13).filter((v) => v < 0)); assert.ok(down > 1 && down < 2, `${what}: ${down} a second and not 1.5`);
    assert.ok(Math.abs(middle(moved(12)) + 2) < 0.5, `${what}: the wind does not blow`);
  }
  // However slow it is, it does not all come down in a row or two; at 0 it holds still.
  for (const kind of ['snow', 'rain', 'hail', 'leaves', 'sand']) for (const speed of [0, 0.001, -1]) {
    const sky = fx.weather(kind, { seconds: 4, speed, count: 200 }), places = new Set(rows(sky).map((m) => m[12].toFixed(1))).size;
    assert.ok(places > 12, `${kind} at speed ${speed} is in ${places} places from left to right`);
    if (!speed) assert.equal(apart(bits(sky.play(0)), bits(sky.play(1.3))), 0, `${kind} does not hold still at speed 0`);
  }
  globalThis.CLAY_DRAFT = 0.5; try { for (const kind of ['snow', 'rain', 'hail', 'leaves', 'sand']) assert.ok(fx.weather(kind, { seconds: 4 }).children[0].geometry.index.count > 0, `nothing is left of ${kind} in a --draft`); } finally { delete globalThis.CLAY_DRAFT; }
  assert.throws(() => fx.weather('fog', { seconds: 4 }), /snow, rain, hail, leaves, sand/); assert.throws(() => fx.weather('snow'), /meta\.seconds/);
});

test('confetti flies up and comes down, the same way for the same seed', () => {
  const at = (g, s) => { g.play(s); return g.children.filter((m) => m.visible).map((m) => [...m.position.toArray(), ...m.rotation.toArray().slice(0, 3)]); }, top = (g, s) => Math.max(...at(g, s).map((p) => p[1]));
  const one = fx.confetti({ seed: 4 }), same = fx.confetti({ seed: 4 }), other = fx.confetti({ seed: 5 });
  assert.equal(one.children.length, 24); assert.equal(fx.confetti({ count: 9 }).children.length, 9);
  for (const s of [0.1, 0.6, 1.2]) { assert.deepEqual(at(one, s), at(same, s)); assert.notDeepEqual(at(one, s), at(other, s)); }
  // Up first, then down, and never under the ground it was thrown from.
  assert.ok(top(one, 0.1) < top(one, 0.45)); assert.ok(top(one, 1.7) < top(one, 0.45));
  for (let s = 0; s < 1.8; s += 0.05) for (const p of at(one, s)) assert.ok(p[1] >= 0 && p.every(Number.isFinite), `at ${s}`);
  // They do not all land in one frame: there are fewer in the air near the end, and some until the end.
  assert.ok(at(one, 1.4).length < at(one, 0.5).length); assert.ok(at(one, 1.75).length > 0);
  // It turns over while it flies, in a few colours, and at the size it is given.
  assert.notDeepEqual(at(one, 0.5)[0].slice(3), at(one, 0.6)[0].slice(3));
  assert.equal(new Set(one.children.map((m) => m.material)).size, 5); assert.equal(new Set(fx.confetti({ colors: ['#ffffff', 0x222222] }).children.map((m) => m.material)).size, 2);
  assert.ok(Math.abs(top(fx.confetti({ seed: 4, size: 2 }), 0.45) - 2 * top(one, 0.45)) < 1e-9);
  assert.throws(() => fx.confetti({ colour: 1 }), /colour/); assert.throws(() => fx.confetti({ colors: [] }), /colors/);
  globalThis.CLAY_DRAFT = 0.5; try { assert.ok(fx.confetti().children.every((m) => m.geometry.index.count > 0), 'nothing is left of confetti in a --draft'); } finally { delete globalThis.CLAY_DRAFT; }
});

test('every sound can be heard, does not clip, and the instruments are in tune', () => {
  for (const name of Object.keys(sound.SOUNDS)) { const [l, r] = sound.soundtrack([[0.05, name]], 1.5); let top = 0; for (const b of [l, r]) for (const x of b) { assert.ok(Number.isFinite(x), name); top = Math.max(top, Math.abs(x)); } assert.ok(top > 0.3 && top <= 1, `${name} peaks at ${top}`); }
  const r = (() => { let a = 1; return () => (a = (a * 16807) % 2147483647) / 2147483647; })(), hz = 440 * 2 ** (-9 / 12);
  const power = (b, f) => { let x = 0, y = 0; for (let i = 4000; i < 30000; i++) { x += b[i] * Math.cos((2 * Math.PI * f * i) / sound.RATE); y += b[i] * Math.sin((2 * Math.PI * f * i) / sound.RATE); } return x * x + y * y; };
  for (const [name, up] of [['pluck', 1], ['marimba', 1], ['musicbox', 2], ['clarinet', 1]]) { const b = sound.INSTRUMENTS[name](60, 1, r), on = power(b, hz * up); for (const c of [-25, 25]) assert.ok(on > power(b, hz * up * 2 ** (c / 1200)), `${name} is off by over 12 cents`); }
});

// A few samples of each, from before a mood could choose its beats. Any other note, time or loudness moves them. Rounded, because Math.sin is not the same to the last digit everywhere.
test('the moods that count to four sound as they always did', () => {
  const was = {
    playful: [[-0.003, -0.115, 0.331, 0.111, -0.058, -0.09], [-0.008, 0.042, -0.124, 0.011, -0.124, 0.037]],
    tender: [[0.175, -0.108, 0.226, -0.446, 0.185, -0.379], [0.198, 0.218, -0.081, -0.359, 0.181, 0.154]],
    sneaky: [[-0.021, 0, -0.007, -0.033, 0, -0.07], [0.001, -0.001, 0.093, -0.001, -0.041, 0.23]],
    sad: [[0.25, -0.091, -0.019, -0.076, 0.211, -0.104], [0.091, -0.099, 0.309, 0.109, 0.032, 0.085]],
    triumph: [[0.121, -0.003, -0.152, 0.127, 0.003, -0.22], [-0.203, 0.042, 0.063, 0.11, -0.072, -0.249]],
    lazy: [[-0.054, 0.001, 0.189, 0.041, 0.045, 0.232], [-0.107, -0.074, 0.102, -0.029, -0.079, -0.015]],
  };
  for (const [music, films] of Object.entries(was)) films.forEach((want, i) => {
    const [l] = sound.soundtrack({ music }, [5, 16][i]);
    want.forEach((x, k) => { const y = l[Math.floor((l.length * (k + 1)) / 7)]; assert.ok(Math.abs(x - y) < 0.002, `${music}, ${[5, 16][i]} s: sample ${k + 1} is ${y.toFixed(3)} and was ${x}`); });
  });
});

test('a waltz counts to three: the bass on one, the chords on two and three', () => {
  const beat = 9 / 21.5;      // ten seconds are eight bars, and the last chord rings for half a beat and a second
  const heard = (part) => {
    sound.MUSIC.part = { ...sound.MUSIC.waltz, lead: () => new Float32Array(1), ...part };
    try { const [l] = sound.soundtrack({ music: 'part' }, 10), loud = (t) => { let n = 0; for (let i = Math.round((t + 0.02) * sound.RATE), e = i + 0.15 * sound.RATE; i < e; i++) n += l[i] ** 2; return Math.sqrt(n); }; return Array.from({ length: 7 }, (_, b) => [0, 1, 2].map((q) => loud((b * 3 + q) * beat))); } finally { delete sound.MUSIC.part; }
  };
  for (const [one, two, three] of heard({ bass: false })) assert.ok(one < 0.3 * Math.min(two, three), `chords: ${[one, two, three]}`);
  for (const [one, two, three] of heard({})) assert.ok(one > 1.5 * Math.max(two, three), `bass: ${[one, two, three]}`);
});

test('the music stops for a hush, is as long as the film, and a wrong name is refused', () => {
  for (const music of Object.keys(sound.MUSIC)) {
    const [l, r] = sound.soundtrack({ music, hush: [[2, 3]] }, 5), loud = (a, b) => { let n = 0; for (let i = a * sound.RATE; i < b * sound.RATE; i++) n += l[i] ** 2; return Math.sqrt(n / ((b - a) * sound.RATE)); };
    assert.equal(l.length, 5 * sound.RATE); assert.equal(r.length, l.length); assert.ok(loud(0.5, 2) > 0.02, `${music} plays`); assert.ok(loud(2.6, 2.95) < loud(0.5, 2) * 0.1, `${music} is quiet in the hush`);
  }
  const [twice] = sound.soundtrack([[0.1, 'thud']], 2, { every: 1 }), peak = (a, b) => twice.subarray(a * sound.RATE, b * sound.RATE).reduce((m, x) => Math.max(m, Math.abs(x)), 0); assert.ok(peak(1.1, 1.4) > 0.5 * peak(0.1, 0.4), 'a sound comes again with its picture');
  assert.throws(() => sound.soundtrack({ music: 'techno' }, 3), /playful/); assert.throws(() => sound.soundtrack([[0, 'kazoo']], 3), /laugh/); assert.throws(() => sound.soundtrack({ tune: 1 }, 3), /tune/);
});

test('a caption stays as long as it takes to read, makes way for the next one, and comes again with its picture', () => {
  const up = (list, film) => said.captions(list, { width: 1080, height: 1920, seconds: 6, ...film }).map((c) => [c.from, c.to].map((t) => +t.toFixed(2)));
  assert.deepEqual(up([[1, 'Who took my pie?'], [4, 'Not me.', { length: 1 }]]), [[1, 2.76], [4, 5]]);
  assert.deepEqual(up([[2, 'Not me.'], [1, 'Who took my pie?'], [5.5, 'You have it on your nose!']]), [[1, 2], [2, 3.22], [5.5, 6]]);
  assert.deepEqual(up([[0.5, 'Hop!', { length: 1 }], [2.8, 'Hop!']], { every: 3, seconds: 7 }), [[0.5, 1.5], [2.8, 3], [3.5, 4.5], [5.8, 6], [6.5, 7]]);
});

test('a caption breaks in two between words in any script, is drawn as it was written, and is refused when nobody could read it', () => {
  const film = { width: 1080, height: 1920, seconds: 9 }, lines = (text, more) => said.captions([[0, text]], { ...film, ...more })[0].lines;
  for (const s of ['It was right here!', 'Who took my pie? |It was right here!', 'No! I never |touched your pie.', 'من أكل فطيرتي؟ |كانت هنا للتو!', 'ใครกินพายของฉัน|มันเพิ่งอยู่ตรงนี้เอง', 'ไม่ใช่ฉันนะ |ฉันเพิ่งมาถึงเมื่อกี้นี้เอง', '私のパイを食べたのは誰？|さっきまであったのに！', '누가 내 파이 먹었어? |방금까지 있었는데!'])
    assert.deepEqual(lines(s.replace('|', '')), s.split('|').map((l) => l.trim()));
  assert.deepEqual(lines('one\ntwo'), ['one', 'two']); assert.equal(lines('Who took my pie? It was right here!', { height: 608 }).length, 1, 'a wide film has room for it in one line');
  assert.match(said.subtitles(said.captions([[0.5, '{a} \\N\nb', { length: 60.5 }]], { ...film, seconds: 99 }), film), /^Dialogue: 00:00:00\.50,00:01:01\.00,0,\\{a\\} \\\u2060N\\Nb$/m);
  assert.equal(said.srt([{ from: 0.4, to: 2.16, lines: ['Who took my pie?', 'It was right here...'] }, { from: 61, to: 3600, lines: ['Not me.'] }]), '1\n00:00:00,400 --> 00:00:02,160\nWho took my pie?\nIt was right here...\n\n2\n00:01:01,000 --> 01:00:00,000\nNot me.\n\n');
  assert.match(said.srt([{ from: 0, to: 1, lines: ['I <3 <b>PIE</b>'] }]), /\nI <3 <\u2060b>PIE<\u2060\/b>\n/, 'words in <> are no tags for a player');
  for (const [list, why] of [['Hop!', /list/], [[[0, '']], /list/], [[[-1, 'Hop!']], /list/], [[['1', 'Hop!']], /list/], [[[1, 'Hop!', { length: '2' }]], /number/], [[[0, 'Hop!', { big: 1 }]], /big.*length/], [[[1, 'a'], [1, 'b']], /no time/], [[[0, 'Who took my pie? '.repeat(3)]], /two captions/], [[[0, 'a\nb\nc']], /two captions/]])
    assert.throws(() => said.captions(list, film), why);
});

test('a film can have captions with a look of its own, and so can one of them, and what ffmpeg could not draw is refused', () => {
  const film = { width: 1080, height: 1920, seconds: 9 }, at = [[0, 'Who took my pie?'], [3, 'Not me.', { color: '#FFD84A', size: 2, top: true }]], styles = (c) => said.subtitles(said.captions(c, film), film).match(/^Style: .*$/gm);
  assert.deepEqual(styles({ at: at.slice(0, 1) }), styles(at.slice(0, 1)), 'the plain list is the usual look');
  assert.deepEqual(styles({ font: 'Georgia', edge: 0x0a1b2c, at }), ['Style: 0,Georgia,72,&H00ffffff,&H002c1b0a,-1,1,6,2,120,192,684,-1', 'Style: 1,Georgia,144,&H004AD8FF,&H002c1b0a,-1,1,12,8,120,192,288,-1']);
  assert.deepEqual(said.captions({ length: 1, at }, film).map((c) => c.to), [1, 4], 'a length for all of them');
  for (const [look, why] of [[{ color: 'gold' }, /gold.*0xffd84a/], [{ edge: undefined }, /edge is undefined/], [{ size: 0 }, /size is 0/], [{ size: 4.1 }, /4 the largest/], [{ size: 2 }, /about 21 letters/], [{ font: 'Nunito, sans-serif' }, /one font/], [{ colour: 0 }, /colour.*color/], [{ at: undefined }, /at: \[/]])
    assert.throws(() => said.captions({ at: [[0, 'Who took my pie? It was here!']], ...look }, film), why);
});

test('--check finds clay in the air over a lake, and has nothing to fix in the film of the pie', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-film-')), bad = path.join(dir, 'bad.mjs'), render = path.join(skill, 'scripts/render.mjs');
  fs.writeFileSync(bad, `export const meta = { size: [320, 180], seconds: 1, set: { size: 12 } };
    export function build({ kit, scene, camera }) { kit.frame(camera, 16 / 9, { target: [0, 0.6, 0], dir: [0.3, 0.3, 1], width: 5, height: 2.4 }); scene.add(kit.ground());
      const boat = kit.piece(kit.sd.ellipsoid(0, 0.3, 0, 0.9, 0.25, 0.4), [-1, 0, -0.5, 1, 0.6, 0.5], 0xaa5533); boat.name = 'boat'; boat.position.y = 0.2; scene.add(boat); return { subject: boat }; }`);
  const check = (scene, ...more) => run('node', [render, scene, '--check', '--out', path.join(dir, 'c'), ...more], { maxBuffer: 1e7 }).then((r) => [0, r.stdout], (e) => [e.code, e.stdout]);
  try {
    const [code, said] = await check(bad); assert.equal(code, 2); assert.match(said, /FIX\s+boat.*hovers/);
    fs.writeFileSync(bad, fs.readFileSync(bad, 'utf8').replace('{ kit.frame', "{ console.log('building'); kit.frame"));
    const [c3, line] = await check(bad, '--json'), told = JSON.parse(line); assert.equal(c3, 2); assert.equal(told.toFix, told.findings.filter((f) => f.level === 'FIX').length);
    const boat = told.findings.find((f) => f.name === 'hovering'); assert.equal(boat.level, 'FIX'); assert.match(boat.what, /boat.*hovers/); assert.ok(boat.fix); assert.equal(boat.box.length, 4); assert.ok(boat.box.every((n) => n >= 0 && n <= 1)); assert.ok(fs.existsSync(told.picture));
    const game = path.join(dir, 'game.mjs'); fs.writeFileSync(game, `export const meta = { size: [320, 180], fps: 12, seconds: 9, loop: false };
      export function build({ kit, scene, camera }) { kit.frame(camera, 16 / 9, { target: [0, 0.4, 0], dir: [0, 0.3, 1], width: 3, height: 1.5 }); const b = kit.piece(kit.sd.sphere(0, 0.4, 0, 0.4), [-0.5, 0, -0.5, 0.5, 0.9, 0.5], 0xaa5533); scene.add(b); let next = 0; return { subject: b, update(t, f) { if (f !== next++) throw new Error('frame ' + f + ' came out of turn'); b.position.x = Math.sin(f * 0.2) * 0.4; } }; }`);
    const [c2, ran] = await check(game); assert.notEqual(c2, 1, ran);      // a game is played once, forwards
    const [fine, film] = await check(path.join(skill, 'assets/scenes/pie.js')); assert.doesNotMatch(film, /^FIX/m); assert.equal(fine, 0);
    const [c4, clean] = await check(path.join(skill, 'assets/scenes/pie.js'), '--json'); assert.equal(c4, 0); assert.equal(JSON.parse(clean).toFix, 0);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
