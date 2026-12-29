// The playground's share links and its wiring to the demo site. The editor itself is checked by hand in a browser;
// these keep the parts that break quietly from breaking: links that no longer open, and links that point
// at scenes the playground doesn't know.
// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { pack, unpack } from '../site/playground/link.js';

const repo = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(repo, p), 'utf8');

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
  const listed = [...read('site/playground/playground.js').match(/const EXAMPLES = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const options = [...read('site/playground/index.html').matchAll(/<option value="([a-z-]+)">/g)].map((m) => m[1]).filter((v) => listed.includes(v) || !/light|studio|morning|golden|overcast|rainy|night/.test(v));
  for (const name of listed) assert.ok(fs.existsSync(path.join(repo, `skills/claymation/assets/scenes/${name}.js`)), `${name}.js exists`);
  assert.deepEqual(options.filter((o) => listed.includes(o)), listed, 'the picker offers each listed scene, in order');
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
  const THREE = await import(pathToFileURL(three).href), kit = await import('../skills/claymation/assets/lib/index.js'), cut = [];
  for (const name of read('site/playground/playground.js').match(/const EXAMPLES = \[([^\]]*)\]/)[1].match(/[a-z-]+/g)) {
    const show = await import(`../skills/claymation/assets/scenes/${name}.js`), scene = new THREE.Scene();
    await show.build({ THREE, kit, scene, set: kit.claySet(scene, show.meta.set), camera: new THREE.PerspectiveCamera(), aspect: 16 / 9 });
    scene.traverse((o) => { const cost = o.geometry && kit.sculptCost(o.geometry); if (cost?.cut) cut.push(`${name} ${cost.cut.join(' and ')}, line ${cost.stack.match(/scenes\/[a-z-]+\.js:(\d+)/)?.[1]}`); });
  }
  assert.deepEqual(cut, []);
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

test('the play and frame buttons show their keyboard shortcuts in their tooltips', () => {
  const html = read('site/playground/index.html'), js = read('site/playground/playground.js');
  assert.match(html, /<button[^>]*id="play"[^>]*aria-label="Pause"[^>]*title="Pause \(Space\)"/);
  assert.match(html, /<button[^>]*id="back"[^>]*aria-label="One frame back"[^>]*title="One frame back \(,\)"/);
  assert.match(html, /<button[^>]*id="next"[^>]*aria-label="One frame forward"[^>]*title="One frame forward \(\.\)"/);
  const body = js.match(/function label\(\) \{([\s\S]*?)\n\}/)[1];
  const btn = { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } };
  const update = (playing) => new Function('playing', '$', body)(playing, () => btn);
  update(true);
  assert.equal(btn.textContent, '❚❚');
  assert.equal(btn.attrs['aria-label'], 'Pause');
  assert.equal(btn.title, 'Pause (Space)');
  update(false);
  assert.equal(btn.textContent, '▶');
  assert.equal(btn.attrs['aria-label'], 'Play');
  assert.equal(btn.title, 'Play (Space)');
});

test('the frame buttons have names, pause first and wrap round the ends', () => {
  const html = read('site/playground/index.html'), js = read('site/playground/playground.js');
  assert.match(html, /<button[^>]*id="back"[^>]*aria-label="One frame back"/);
  assert.match(html, /<button[^>]*id="next"[^>]*aria-label="One frame forward"/);
  const body = js.match(/function stepFrame\(by\) \{\n([\s\S]*?)\n\}/)[1];
  const step = (frame, by, { seconds = 2, fps = 12, playing = true } = {}) => {
    const scrub = {}, did = [], stage = { clock: { frame }, pause: () => did.push('pause'), shoot: (t) => did.push(Math.round(t * fps)) };
    new Function('by', 'stage', 'meta', 'playing', 'label', '$', body)(by, stage, { seconds, fps }, playing, () => {}, () => scrub);
    return did;
  };
  assert.deepEqual(step(5, 1), ['pause', 6]);
  assert.deepEqual(step(5, -1, { playing: false }), [4]);
  assert.deepEqual(step(23, 1), ['pause', 0], 'past the end is the start');
  assert.deepEqual(step(0, -1), ['pause', 23], 'before the start is the end');
});

test('Space toggles playback and comma and period step only when no control has focus', () => {
  const js = read('site/playground/playground.js');
  const body = js.match(/function playbackKey\(e\) \{([\s\S]*?)\n\}/)[1];
  const handle = new Function('e', 'document', '$', 'stepFrame', body);
  const page = { body: {} }, preview = { body: {} };
  const press = (key, extra = {}, doc = page) => {
    const did = [];
    handle({
      key, code: key === ' ' ? 'Space' : '', target: doc.body, currentTarget: doc, ...extra,
      preventDefault: () => did.push('prevent'), stopPropagation: () => did.push('stop'),
    }, page, (id) => ({ click: () => did.push(id) }), (by) => did.push(by));
    return did;
  };
  for (const [key, action] of [[' ', 'play'], [',', -1], ['.', 1]]) {
    assert.deepEqual(press(key), [action, 'prevent']);
    assert.deepEqual(press(key, { target: {} }), [], 'a focused control keeps its keys');
    for (const flag of ['ctrlKey', 'metaKey', 'altKey', 'shiftKey', 'isComposing', 'defaultPrevented']) {
      assert.deepEqual(press(key, { [flag]: true }), [], flag);
    }
  }
  assert.deepEqual(press(' ', {}, preview), ['stop', 'play', 'prevent']);
  assert.deepEqual(press(' ', { shiftKey: true }, preview), ['stop']);
  assert.deepEqual(press(' ', { repeat: true }), ['prevent']);
  assert.deepEqual(press('s'), []);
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
