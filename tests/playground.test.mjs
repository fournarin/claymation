// The playground's share links and its wiring to the demo site. The editor itself is checked by hand in a browser;
// these keep the parts that break quietly from breaking: links that no longer open, and Remix buttons that point
// at scenes the playground doesn't know.
// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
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

test('every Remix button opens a scene the playground lists, and every listed scene exists', () => {
  const listed = [...read('site/playground/playground.js').match(/const EXAMPLES = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const options = [...read('site/playground/index.html').matchAll(/<option value="([a-z-]+)">/g)].map((m) => m[1]).filter((v) => listed.includes(v) || !/light|studio|morning|golden|overcast|rainy|night/.test(v));
  for (const name of listed) assert.ok(fs.existsSync(path.join(repo, `skills/claymation/assets/scenes/${name}.js`)), `${name}.js exists`);
  assert.deepEqual(options.filter((o) => listed.includes(o)), listed, 'the picker offers each listed scene, in order');
  const remix = [...read('site/index.html').matchAll(/href="playground\/#example=([a-z-]+)"/g)].map((m) => m[1]);
  assert.ok(remix.length >= 4, 'each demo card has a Remix link');
  for (const name of remix) assert.ok(listed.includes(name), `Remix ${name} is a scene the playground knows`);
});

test('the Pages workflow publishes the playground next to the stage it imports', () => {
  assert.match(read('.github/workflows/pages.yml'), /cp -r site\/playground _site\/playground/);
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
