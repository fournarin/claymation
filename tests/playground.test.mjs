// The playground's share links and its wiring to the demo site. The editor itself is checked by hand in a browser;
// these keep the parts that break quietly from breaking: links that no longer open, and links that point
// at scenes the playground doesn't know.
// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { pack, unpack } from '../site/playground/link.js';
import { scenes, fillPicker } from '../site/playground/scenes.mjs';
import { mine } from '../site/playground/mine.js';

const repo = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(repo, p), 'utf8');
const listed = scenes().map(([file]) => file), picker = fillPicker(read('site/playground/index.html'));

test('a scene survives the trip through a link, with or without compression', async () => {
  for (const name of ['lily-pond', 'snail-log']) {
    const code = read(`skills/claymation/assets/scenes/${name}.js`);
    const z = await pack(code), u = await pack(code, { compress: false });
    assert.equal(await unpack(z), code);
    assert.equal(await unpack(u), code);
    assert.match(z, /^z[A-Za-z0-9_-]+$/, 'only URL-safe characters, so the link needs no escaping');
    assert.ok(z.length < code.length / 2, `${name}: a ${code.length} character scene packs to ${z.length}`);
  }
  const odd = '// ฉากดินปั้น 🐸 "quotes" & <tags>\nexport const meta = {};';
  assert.equal(await unpack(await pack(odd)), odd, 'any text, Thai and emoji included');
});

test('a damaged link fails with an error instead of loading garbage', async () => {
  const z = await pack(read('skills/claymation/assets/scenes/starter.js'));
  await assert.rejects(unpack(z.slice(0, z.length >> 1)));
  await assert.rejects(unpack('x' + z.slice(1)), /not a playground link/);
});

test('every link into the playground opens a scene the playground lists, and every listed scene exists', () => {
  for (const name of listed) assert.ok(fs.existsSync(path.join(repo, `skills/claymation/assets/scenes/${name}.js`)), `${name}.js exists`);
  assert.deepEqual([...picker.matchAll(/<option value="([^"]+)">/g)].map((m) => m[1]).slice(0, listed.length), listed, 'the picker offers each listed scene, in order');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-scenes-')); fs.writeFileSync(path.join(dir, 'tin-robot.js'), ''); fs.writeFileSync(path.join(dir, 'pie.js'), '');
  assert.deepEqual(scenes(dir).find(([file]) => file === 'tin-robot'), ['tin-robot', 'Tin robot'], 'a new scene is offered by its file name'); fs.rmSync(dir, { recursive: true });
  const remix = [...read('site/showcase/index.html').matchAll(/href="\.\.\/playground\/#example=([a-z-]+)"/g)].map((m) => m[1]);
  assert.ok(remix.length >= 4, 'each scene that runs live has a link to change it');
  for (const name of remix) assert.ok(listed.includes(name), `${name} is a scene the playground knows`);
});

test('the Pages workflow publishes the playground next to the stage it imports', () => {
  assert.match(read('.github/workflows/pages.yml'), /node site\/build\.mjs _site/);
  assert.match(read('site/playground/preview.js'), /from '\.\.\/stage\/stage\.js'/);
  assert.match(read('site/playground/preview.js'), /import\('\.\.\/lib\/clayexport\.js'\)/);
  assert.ok(fs.existsSync(path.join(repo, 'skills/claymation/assets/lib/clayexport.js')), 'the GLB button has an exporter to load');
  assert.ok(fs.existsSync(path.join(repo, 'site/playground/vendor/codemirror.js')), 'the editor bundle is committed (node scripts/editor.mjs)');
});

test('the light picker, the link loader and the types know every preset in kit.LIGHTS', async () => {
  const { pathToFileURL } = await import('node:url');
  const { LIGHTS } = await import(pathToFileURL(path.join(repo, 'skills/claymation/assets/lib/claykit.js')).href);
  const html = read('site/playground/index.html'), js = read('site/playground/playground.js');
  const typed = read('types/claykit.d.ts').match(/export type LightName = ([^;]+);/)[1];
  for (const name of Object.keys(LIGHTS)) {
    assert.match(html, new RegExp(`<option value="${name}">`), `the picker offers ${name}`);
    assert.match(js, new RegExp(`\\[[^\\]]*'${name}'[^\\]]*\\]\\.includes\\(want\\.light\\)`), `a link with light=${name} loads it`);
    assert.match(typed, new RegExp(`'${name}'`), `LightName has ${name}`);
  }
});

test('no scene the playground opens has a piece cut flat by its box', async () => {
  const three = createRequire(path.join(repo, 'skills/claymation/package.json')).resolve('three').replace(/three\.cjs$/, 'three.module.js');
  const THREE = await import(pathToFileURL(three).href), cut = [];
  // The whole kit, as the stage gives it to a scene: people, places and effects are not in index.js. Their own pieces
  // are left out below, because a mouth is cut flat on purpose where it is pressed onto the face.
  const kit = Object.assign({}, ...await Promise.all(['index', 'clayfolk', 'claysets', 'clayfx'].map((f) => import(`../skills/claymation/assets/lib/${f}.js`))));
  for (const name of listed) {
    const show = await import(`../skills/claymation/assets/scenes/${name}.js`), scene = new THREE.Scene();
    await show.build({ THREE, kit, scene, set: kit.claySet(scene, show.meta.set), camera: new THREE.PerspectiveCamera(), aspect: 16 / 9 });
    scene.traverse((o) => { const cost = o.geometry && kit.sculptCost(o.geometry); if (cost?.cut && !/lib[\\/]clay(folk|sets|fx)\.js/.test(cost.stack)) cut.push(`${name} ${cost.cut.join(' and ')}, line ${cost.stack.match(/scenes\/[a-z-]+\.js:(\d+)/)?.[1]}`); });
  }
  assert.deepEqual(cut, []);
});

test('the campfire is in the picker, dances, and ends its loop where it began', async () => {
  assert.match(picker, /<option value="campfire">A campfire<\/option>/);
  const three = createRequire(path.join(repo, 'skills/claymation/package.json')).resolve('three').replace(/three\.cjs$/, 'three.module.js');
  const THREE = await import(pathToFileURL(three).href), kit = await import('../skills/claymation/assets/lib/index.js');
  const { meta, build } = await import('../skills/claymation/assets/scenes/campfire.js'), scene = new THREE.Scene();
  const show = await build({ THREE, kit, scene, set: kit.claySet(scene, meta.set), camera: new THREE.PerspectiveCamera(), aspect: 16 / 9 });
  const pose = (t) => {
    const at = [];
    show.update(t); scene.updateMatrixWorld(true);
    scene.traverse((o) => { at.push(...o.matrixWorld.elements); if (o.isPointLight) at.push(o.intensity); });
    return at;
  };
  const apart = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
  const start = pose(0), frames = Array.from({ length: meta.seconds * 12 }, (_, i) => pose(i / 12));
  assert.ok(apart(start, pose(meta.seconds)) < 1e-9, 'the pose at the end of the loop is the pose at the start');
  assert.deepEqual(pose(0), start, 'the same time gives the same pose, whatever was shown before');
  frames.forEach((frame, i) => assert.ok(apart(frame, frames[(i + 1) % frames.length]) > 0.02, `the fire moves after frame ${i}`));
});

test('the birthday cake is in the picker, its candles flicker, and it ends its loop where it began', async () => {
  assert.match(picker, /<option value="birthday-cake">A birthday cake<\/option>/);
  const three = createRequire(path.join(repo, 'skills/claymation/package.json')).resolve('three').replace(/three\.cjs$/, 'three.module.js');
  const THREE = await import(pathToFileURL(three).href), kit = await import('../skills/claymation/assets/lib/index.js');
  const { meta, build } = await import('../skills/claymation/assets/scenes/birthday-cake.js'), scene = new THREE.Scene();
  const show = await build({ THREE, kit, scene, set: kit.claySet(scene, meta.set), camera: new THREE.PerspectiveCamera(), aspect: 16 / 9 });
  const flames = [], lamps = [];
  scene.traverse((o) => { if (o.material?.isMeshBasicMaterial) flames.push(o); if (o.isPointLight) lamps.push(o); });
  assert.equal(flames.length, 5, 'a flame on each candle'); assert.equal(lamps.length, 1, 'and the light they throw');
  const pose = (t) => { show.update(t); scene.updateMatrixWorld(true); return [...flames.map((f) => [...f.matrixWorld.elements]), lamps.map((l) => l.intensity)]; };
  const apart = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
  const start = pose(0), end = pose(meta.seconds), frames = Array.from({ length: meta.seconds * 12 }, (_, i) => pose(i / 12));
  start.forEach((part, k) => assert.ok(apart(part, end[k]) < 1e-9, 'the pose at the end of the loop is the pose at the start'));
  assert.deepEqual(pose(0), start, 'the same time gives the same pose, whatever was shown before');
  frames.forEach((frame, i) => flames.forEach((_, k) => assert.ok(apart(frame[k], frames[(i + 1) % frames.length][k]) > 0.005, `flame ${k} moves after frame ${i}`)));
});

test('the jellyfish is in the picker, squeezes its bell, keeps its tentacles on, and ends its loop where it began', async () => {
  assert.match(picker, /<option value="jellyfish">A jellyfish<\/option>/);
  const three = createRequire(path.join(repo, 'skills/claymation/package.json')).resolve('three').replace(/three\.cjs$/, 'three.module.js');
  const THREE = await import(pathToFileURL(three).href), kit = await import('../skills/claymation/assets/lib/index.js');
  const { meta, build } = await import('../skills/claymation/assets/scenes/jellyfish.js'), scene = new THREE.Scene();
  const show = await build({ THREE, kit, scene, set: kit.claySet(scene, meta.set), camera: new THREE.PerspectiveCamera(), aspect: 16 / 9 });
  const body = scene.children.find((o) => o.isGroup && o.name !== 'claySet'), bent = [];     // the big one; the two behind it swim the same way
  body.traverse((o) => { if (o.geometry?.attributes.rest) bent.push(o); });
  const [bell] = bent, strands = bent.filter((o) => { o.geometry.computeBoundingBox(); return o.geometry.boundingBox.min.y < -0.6; });
  assert.equal(strands.length, 13, 'nine tentacles and four arms');
  const pose = (t) => {
    const at = [];
    show.update(t); scene.updateMatrixWorld(true);
    scene.traverse((o) => { at.push(...o.matrixWorld.elements); if (o.geometry?.attributes.rest) for (let i = 0, p = o.geometry.attributes.position.array; i < p.length; i += 97) at.push(p[i]); });
    return at;
  };
  const size = (mesh, axis) => { mesh.geometry.computeBoundingBox(); const { min, max } = mesh.geometry.boundingBox; return max[axis] - min[axis]; };
  const apart = (a, b) => a.reduce((most, v, i) => Math.max(most, Math.abs(v - b[i])), 0);
  const start = pose(0), wide = [], tall = [], up = [];
  const frames = Array.from({ length: meta.seconds * 12 }, (_, i) => {
    const at = pose(i / 12), rim = size(bell, 'x') / 2;
    wide.push(rim * 2); tall.push(size(bell, 'y')); up.push(body.position.y);
    for (const { geometry: { boundingBox: b } } of strands.map((s) => (s.geometry.computeBoundingBox(), s))) assert.ok(b.max.y > -0.05 && b.min.y < -0.8, `every strand hangs from the bell in frame ${i}`);
    return at;
  });
  const most = (list) => Math.max(...list), least = (list) => Math.min(...list);
  assert.ok(most(wide) / least(wide) > 1.2, 'the bell closes and opens'); assert.ok(most(tall) / least(tall) > 1.15, 'and grows taller as it closes');
  assert.ok(most(up) - least(up) > 0.3, 'it drifts up and down');
  assert.ok(apart(start, pose(meta.seconds)) < 1e-6, 'the pose at the end of the loop is the pose at the start');
  assert.deepEqual(pose(0), start, 'the same time gives the same pose, whatever was shown before');
  frames.forEach((frame, i) => assert.ok(apart(frame, frames[(i + 1) % frames.length]) > 0.02, `it keeps swimming after frame ${i}`));
});

test('the relay rover is in the picker and its motion closes without hidden state', async () => {
  assert.match(picker, /<option value="relay-rover">A moon relay rover<\/option>/);
  const three = createRequire(path.join(repo, 'skills/claymation/package.json')).resolve('three').replace(/three\.cjs$/, 'three.module.js');
  const THREE = await import(pathToFileURL(three).href), kit = await import('../skills/claymation/assets/lib/index.js');
  const { meta, build } = await import('../skills/claymation/assets/scenes/relay-rover.js'), scene = new THREE.Scene();
  const show = await build({ THREE, kit, scene, set: kit.claySet(scene, meta.set), camera: new THREE.PerspectiveCamera(), aspect: 16 / 9 });
  const pose = (t) => {
    const at = [];
    show.update(t); scene.updateMatrixWorld(true);
    scene.traverse((o) => at.push(...o.matrixWorld.elements));
    return at;
  };
  const apart = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
  const start = pose(0), middle = pose(meta.seconds / 4);
  assert.ok(apart(start, middle) > 0.1, 'the rover and relay visibly move');
  assert.ok(apart(start, pose(meta.seconds)) < 1e-9, 'the loop returns to its first pose');
  assert.deepEqual(pose(0), start, 'seeking to the first pose is independent of the previous frame');
});

test('the little train is in the picker, keeps its wheels on the rails, trails smoke, and ends its loop where it began', async () => {
  assert.match(picker, /<option value="little-train">A little train<\/option>/);
  const three = createRequire(path.join(repo, 'skills/claymation/package.json')).resolve('three').replace(/three\.cjs$/, 'three.module.js');
  const THREE = await import(pathToFileURL(three).href), kit = await import('../skills/claymation/assets/lib/index.js');
  const { meta, build } = await import('../skills/claymation/assets/scenes/little-train.js'), scene = new THREE.Scene();
  const show = await build({ THREE, kit, scene, set: kit.claySet(scene, meta.set), camera: new THREE.PerspectiveCamera(), aspect: 16 / 9 });
  const meshes = [], rails = [], spot = new THREE.Vector3();
  scene.traverse((o) => { if (!o.isMesh) return; meshes.push(o); if (o.geometry.type === 'TubeGeometry') { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) rails.push([p.getX(i), p.getZ(i)]); } });
  const alike = (n) => { const sets = [...Map.groupBy(meshes, (m) => m.geometry).values()].filter((list) => list.length === n); assert.equal(sets.length, 1, `one shape is used ${n} times`); return sets[0]; };
  const wheels = alike(14), puffs = alike(36);
  const pose = (t) => { const at = []; show.update(t); scene.updateMatrixWorld(true); scene.traverse((o) => at.push(...o.matrixWorld.elements, +o.visible)); return at; };
  const apart = (a, b) => a.reduce((most, v, i) => Math.max(most, Math.abs(v - b[i])), 0);
  const start = pose(0), smoke = [], frames = Array.from({ length: meta.seconds * 12 }, (_, i) => {
    const at = pose(i / 12); smoke.push(puffs.filter((p) => p.visible).length);
    for (const wheel of wheels) { wheel.getWorldPosition(spot); assert.ok(rails.some(([x, z]) => Math.hypot(x - spot.x, z - spot.z) < 0.06), `every wheel is over a rail in frame ${i}`); }
    return at;
  });
  assert.ok(Math.max(...smoke) >= 6, 'a trail of smoke behind the funnel'); assert.ok(Math.min(...smoke) < 3, 'which thins out while the engine is in the tunnel');
  assert.ok(apart(start, pose(meta.seconds)) < 1e-6, 'the pose at the end of the loop is the pose at the start');
  assert.deepEqual(pose(0), start, 'the same time gives the same pose, whatever was shown before');
  frames.forEach((frame, i) => assert.ok(apart(frame, frames[(i + 1) % frames.length]) > 0.05, `the train keeps going after frame ${i}`));
});

test('the splitter announces its range and value, and Home and End move it to the ends', () => {
  const html = read('site/playground/index.html'), js = read('site/playground/playground.js');
  const tag = html.match(/<div id="splitter"[^>]*>/)[0];
  assert.match(tag, /aria-valuemin="25"/, 'the splitter announces its range, 25 to 75');
  assert.match(tag, /aria-valuemax="75"/, 'the splitter announces its range, 25 to 75');
  assert.match(tag, /aria-valuenow="50"/, 'the splitter announces where it starts, at the CSS default of 50%');
  assert.match(js, /e\.key === 'Home'\) split\(25\)/, 'Home moves the divider to 25');
  assert.match(js, /e\.key === 'End'\) split\(75\)/, 'End moves the divider to 75');
  assert.match(js, /split = \(pct\) => \{[\s\S]*?setAttribute\('aria-valuenow'/, 'split() keeps aria-valuenow in step, so a drag updates it too');
});

test('the frame buttons have names, pause first and wrap round the ends', () => {
  const html = read('site/playground/index.html'), js = read('site/playground/playground.js');
  assert.match(html, /<button[^>]*id="back"[^>]*aria-label="One frame back"/);
  assert.match(html, /<button[^>]*id="next"[^>]*aria-label="One frame forward"/);
  const press = js.match(/function stepFrame\(by\) \{\n([\s\S]*?)\n\}/)[1], move = read('site/playground/preview.js').match(/  step\(\{ by \}\) \{\n([\s\S]*?)\n  \},/)[1];
  const step = (frame, by, { seconds = 2, fps = 12, playing = true } = {}) => {
    const did = [], stage = { meta: { seconds, fps }, clock: { frame }, shoot: (t) => did.push(Math.round(t * fps)) };
    const tell = (type, r) => (type === 'step' ? new Function('by', 'stage', 'report', move)(r.by, stage, () => {}) : did.push(type));
    new Function('by', 'frame', 'playing', 'label', 'tell', press)(by, {}, playing, () => {}, tell);
    return did;
  };
  assert.deepEqual(step(5, 1), ['pause', 6]);
  assert.deepEqual(step(5, -1, { playing: false }), [4]);
  assert.deepEqual(step(23, 1), ['pause', 0], 'past the end is the start');
  assert.deepEqual(step(0, -1), ['pause', 23], 'before the start is the end');
});

test('the transport tooltips name their keys, and the play tooltip follows its state', () => {
  const html = read('site/playground/index.html'), js = read('site/playground/playground.js');
  assert.match(html, /<button[^>]*id="snap"[^>]*title="Save a PNG of this frame \(S\)"/);
  assert.match(html, /<button[^>]*id="full"[^>]*title="Full screen \(F\)"/);
  assert.match(html, /<button[^>]*id="play"[^>]*title="Pause \(Space\)"/);
  assert.match(html, /<button[^>]*id="back"[^>]*title="One frame back \(,\)"/);
  assert.match(html, /<button[^>]*id="next"[^>]*title="One frame forward \(\.\)"/);
  const body = js.match(/function label\(\) \{\n([\s\S]*?)\n\}/)[1];
  const label = (playing) => {
    const play = { setAttribute(name, value) { this[name] = value; } };
    new Function('playing', '$', body)(playing, () => play);
    return [play['aria-label'], play.title];
  };
  assert.deepEqual(label(true), ['Pause', 'Pause (Space)']);
  assert.deepEqual(label(false), ['Play', 'Play (Space)']);
});

test('the full screen button is a toggle whose state and name follow fullscreenchange', () => {
  const html = read('site/playground/index.html'), js = read('site/playground/playground.js');
  assert.match(html, /<button[^>]*id="full"[^>]*aria-pressed="false"[^>]*aria-label="Full screen"/, 'it starts out not pressed');
  assert.match(js, /document\.addEventListener\('fullscreenchange', fullLabel\)/, 'the document, not the click, drives the state');
  const body = js.match(/function fullLabel\(\) \{\n([\s\S]*?)\n\}/)[1];
  const label = (fullscreenElement) => {
    const full = { setAttribute(name, value) { this[name] = value; } };
    new Function('document', '$', body)({ fullscreenElement }, () => full);
    return [full['aria-pressed'], full['aria-label'], full.title];
  };
  assert.deepEqual(label({}), ['true', 'Exit full screen', 'Exit full screen (F)']);
  assert.deepEqual(label(null), ['false', 'Full screen', 'Full screen (F)']);
});

test('on phones and touch screens the transport buttons reach 44px', () => {
  const html = read('site/playground/index.html');
  const rule = html.match(/@media \(max-width: 820px\), \(pointer: coarse\) \{([\s\S]*?)\n    \}/);
  assert.ok(rule, 'one media block covers both narrow and coarse-pointer viewports');
  assert.match(rule[1], /#controls \.icon, #controls #back, #controls #next \{[^}]*width: 44px;[^}]*height: 44px;/);
  assert.match(rule[1], /#glb \{[^}]*height: 44px;/);
});

test('playground shortcuts only act when no control has focus', () => {
  const js = read('site/playground/playground.js'), listens = /document\.addEventListener\('keydown', \(e\) => \{\n([\s\S]*?)\n\}\);/;
  const act = new Function('key', 'repeat', '$', 'stepFrame', js.match(/function playback\(key, repeat\) \{\n([\s\S]*?)\n\}/)[1]);
  const inPage = new Function('e', 'document', 'playback', js.match(listens)[1]), inPreview = new Function('e', 'document', 'report', read('site/playground/preview.js').match(listens)[1]);
  const page = { body: {} }, preview = { body: {} };
  const press = (key, extra = {}, doc = page) => {
    const did = [], play = (k, repeat) => act(k, repeat, (id) => ({ click: () => did.push(id) }), (by) => did.push(by));
    const e = { key, code: key === ' ' ? 'Space' : '', target: doc.body, ...extra, preventDefault: () => did.push('prevent'), stopPropagation: () => did.push('stop') };
    if (doc === page) inPage(e, doc, play); else inPreview(e, doc, (r) => play(r.key, r.repeat));
    return did;
  };
  for (const [key, action] of [[' ', 'play'], [',', -1], ['.', 1], ['s', 'snap'], ['f', 'full']]) {
    assert.deepEqual(press(key), [action, 'prevent']);
    assert.deepEqual(press(key, { target: {} }), [], 'a focused control keeps its keys');
    for (const flag of ['ctrlKey', 'metaKey', 'altKey', 'shiftKey', 'isComposing', 'defaultPrevented']) {
      assert.deepEqual(press(key, { [flag]: true }), [], flag);
    }
  }
  // The preview tells the page which key it was, and the page does the rest.
  assert.deepEqual(press(' ', {}, preview), ['stop', 'prevent', 'play']);
  assert.deepEqual(press(' ', { shiftKey: true }, preview), ['stop']);
  assert.deepEqual(press(' ', { repeat: true }), ['prevent']);
  assert.deepEqual(press('s', {}, preview), ['stop', 'prevent', 'snap']);
  assert.deepEqual(press('s', { repeat: true }, preview), ['stop', 'prevent']);
  assert.deepEqual(press('f', { repeat: true }), ['prevent']);
  assert.deepEqual(press('f', {}, preview), ['prevent', 'full']);
  assert.deepEqual([press('x'), press('x', {}, preview)], [[], []]);
});

test('a double click puts the divider back in the middle', () => {
  assert.match(read('site/playground/playground.js'), /\$\('splitter'\)\.ondblclick = \(\) => split\(50\);/);
});

test('the console has a Clear button, only while it is open', () => {
  const html = read('site/playground/index.html'), js = read('site/playground/playground.js');
  assert.match(html, /id="logs-toggle"[^>]*>Console<\/button><button id="logs-clear" type="button" hidden>Clear<\/button>/,
    'Clear sits next to Console and starts hidden, since the console starts closed');
  assert.match(js, /\$\('logs-clear'\)\.hidden = !open;/, 'opening the console shows Clear, closing it hides Clear again');
  assert.match(js, /\$\('logs-clear'\)\.onclick = clearLogs;/, 'Clear empties the console');
});

test('the console remembers whether it was open, keeping Clear and aria-expanded in step', () => {
  const js = read('site/playground/playground.js');
  const snippet = js.match(/function clearLogs\(\)[\s\S]*?\$\('logs-clear'\)\.onclick = clearLogs;/)[0];
  const mount = (saved) => {
    const els = {
      logs: { hidden: true, textContent: '' },
      'logs-toggle': {
        textContent: 'Console',
        attrs: { 'aria-expanded': 'false' },
        setAttribute(k, v) { this.attrs[k] = v; },
      },
      'logs-clear': { hidden: true },
    };
    const mem = new Map(saved === undefined ? [] : [['logs', saved]]);
    const store = { get: (k, d = null) => mem.get(k) ?? d, set: (k, v) => mem.set(k, v) };
    new Function('$', 'store', snippet)((id) => els[id], store);
    return { els, mem };
  };

  // Fresh load stays closed.
  const fresh = mount(undefined);
  assert.equal(fresh.els.logs.hidden, true);
  assert.equal(fresh.els['logs-clear'].hidden, true);
  assert.equal(fresh.els['logs-toggle'].attrs['aria-expanded'], 'false');

  // Opening saves it as '1'.
  fresh.els['logs-toggle'].onclick();
  assert.equal(fresh.els.logs.hidden, false);
  assert.equal(fresh.els['logs-clear'].hidden, false);
  assert.equal(fresh.els['logs-toggle'].attrs['aria-expanded'], 'true');
  assert.equal(fresh.mem.get('logs'), '1');

  // Reloading while saved as open restores the console, Clear button, and aria-expanded.
  const reopened = mount(fresh.mem.get('logs'));
  assert.equal(reopened.els.logs.hidden, false);
  assert.equal(reopened.els['logs-clear'].hidden, false);
  assert.equal(reopened.els['logs-toggle'].attrs['aria-expanded'], 'true');

  reopened.els['logs-toggle'].onclick();
  assert.equal(reopened.els.logs.hidden, true);
  assert.equal(reopened.els['logs-clear'].hidden, true);
  assert.equal(reopened.els['logs-toggle'].attrs['aria-expanded'], 'false');
  assert.equal(reopened.mem.get('logs'), '0');

  // Reloading after closing keeps it closed.
  const closed = mount(reopened.mem.get('logs'));
  assert.equal(closed.els.logs.hidden, true);
  assert.equal(closed.els['logs-clear'].hidden, true);
  assert.equal(closed.els['logs-toggle'].attrs['aria-expanded'], 'false');
});

test('scenes are kept by name beside the draft, and a browser that keeps nothing says so', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  const source = read('site/playground/playground.js').match(/const store = (\{[\s\S]*?\n\});/)[1];
  const over = (localStorage) => mine(new Function('localStorage', `return ${source}`)(localStorage));
  const mem = new Map([['claymation.playground.draft', '// my draft']]), names = (k) => k.all().map((s) => s.name);
  let full = false;
  const kept = over({ getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => { if (full) throw new Error('QuotaExceededError'); mem.set(k, v); } });

  assert.deepEqual(kept.all(), [], 'nothing is kept to begin with');
  assert.ok(kept.save('Frog', '// frog')); t.mock.timers.tick(1000); assert.ok(kept.save('ดินปั้น "2"', '// clay'));
  assert.deepEqual(names(kept), ['ดินปั้น "2"', 'Frog'], 'the newest is first');
  t.mock.timers.tick(1000); assert.ok(kept.save('Frog', '// a better frog'));
  assert.deepEqual(kept.all()[1], { name: 'Frog', code: '// a better frog', at: 1000 }, 'the same name again replaces the code, not the time it was created');
  assert.equal(kept.all().length, 2);
  assert.ok(kept.rename('Frog', 'Toad'));
  assert.deepEqual(kept.all(), [{ name: 'ดินปั้น "2"', code: '// clay', at: 2000 }, { name: 'Toad', code: '// a better frog', at: 1000 }], 'a new name, the same place, code and time');

  full = true;
  assert.equal(kept.save('Fox', '// fox'), false, 'a full browser is reported');
  assert.equal(kept.rename('Toad', 'Frog'), false);
  assert.deepEqual(names(kept), ['ดินปั้น "2"', 'Toad'], 'and what was there is still there');
  full = false;
  assert.ok(kept.remove('Toad')); assert.deepEqual(names(kept), ['ดินปั้น "2"']);
  assert.equal(mem.get('claymation.playground.draft'), '// my draft', 'none of it touches the draft');
  for (const broken of ['null', '{}', '[null, {"name":"Frog"}]', '[']) { mem.set('claymation.playground.scenes', broken); assert.deepEqual(kept.all(), [], `${broken} is no scene, and no error`); }

  const no = () => { throw new Error('SecurityError'); }, blocked = over({ getItem: no, setItem: no });
  assert.deepEqual(blocked.all(), []); assert.equal(blocked.save('Fox', '// fox'), false, 'blocked storage is reported, not thrown');
});

test('the clock is written when its text changes, not on every frame of the screen', () => {
  const told = [], wrote = {}, tick = new Function('requestAnimationFrame', 'stage', 'report', `${read('site/playground/preview.js').match(/let told = '';\nfunction tick\(\) \{\n[\s\S]*?\n\}/)[0]} return tick;`);
  const stage = { clock: { t: 0.25, frame: 3 } }, next = tick(() => {}, stage, (r) => told.push(r));
  for (let i = 0; i < 5; i++) next();
  assert.deepEqual(told, [{ type: 'clock', t: 0.25, frame: 3 }]);
  stage.clock = { t: 4 / 12, frame: 4 }; next(); assert.equal(told.length, 2);
  const show = new Function('r', 'playing', 'document', '$', `const { t, frame: at } = r; ${read('site/playground/playground.js').match(/function showClock\(\{ t, frame: at \}\) \{\n([\s\S]*?)\n\}/)[1]}`);
  show(told[1], true, {}, (id) => (wrote[id] ??= {}));
  assert.deepEqual([wrote.clock.textContent, wrote.scrub.value], ['0.33s f4', String(4 / 12)], 'the scrubber moves with it');
});
