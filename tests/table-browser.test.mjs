// The table on the front page in a real Chrome: lines drawn before the clay has arrived, the hand that moves somebody,
// and photos that stand beside whoever is there. Skipped where no Chrome is found.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { serve, launch, findChrome, circle, undrawn, wait } from './chrome.mjs';

const chrome = findChrome(), skip = chrome ? false : 'no Chrome here (set CHROME to its path)';
const site = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-table-'));
let srv, browser;
after(() => { browser?.close(); srv?.close(); fs.rmSync(site, { recursive: true, force: true }); });
async function tab(width, height, opt = {}) {
  if (!browser) { execFileSync(process.execPath, [path.join(import.meta.dirname, '../site/build.mjs'), site]); srv = await serve(site); browser = await launch({ chrome }); }
  const t = await browser.open(); await t.size(width, height, opt); return t;
}
const url = () => `http://127.0.0.1:${srv.address().port}/`, live = `!!document.querySelector('.live') && !!window.draw`;
const pointer = (type, [x, y]) => `document.querySelector('#set').dispatchEvent(new PointerEvent('pointer${type}', { bubbles: true, clientX: ${x}, clientY: ${y}, pointerId: 1, button: 0, buttons: ${type === 'up' ? 0 : 1}, pointerType: 'mouse' }))`;
const mine = `draw.beings.filter((b) => !b.guest)`, still = `!draw.beings.some((b) => b.script)`, places = `draw.beings.map((b) => +b.d.origin[0].toFixed(2))`;

test('a line drawn before the clay is here becomes clay when it comes', { skip, timeout: 120000 }, async () => {
  const t = await tab(1280, 800); await t.send('Network.enable'); await t.send('Network.emulateNetworkConditions', { offline: false, latency: 200, downloadThroughput: 400e3, uploadThroughput: 1e5 });
  const gone = t.go(url(), { init: undrawn }); assert.ok((await t.until('!!window.early', 20000)) >= 0); const line = circle(560, 450, 110);
  await t.js(pointer('down', line[0])); for (const p of line.slice(1)) await t.js(pointer('move', p)); await t.js(pointer('up', line.at(-1))); assert.equal(await t.js(live), false, 'the clay is not here yet'); assert.ok(await t.js(`document.documentElement.classList.contains('begun')`), 'the words step aside');
  await gone; assert.ok((await t.until(live, 60000)) >= 0); assert.ok((await t.until(`${mine}.length === 1`, 20000)) >= 0, 'it is clay'); assert.ok(await t.js(`${mine}[0].d.width > 0.6`), 'as large as it was drawn'); assert.ok((await t.until(`document.querySelector('#ink').style.visibility === 'hidden'`, 20000)) >= 0, 'and nothing is left of the crayon'); assert.deepEqual(t.logs, []); await t.close();
});

test('the hand moves somebody, others make room, and Undo and a link know where they stand', { skip, timeout: 120000 }, async () => {
  const t = await tab(1280, 800); await t.go(url(), { init: undrawn }); assert.ok((await t.until(live, 30000)) >= 0); await t.js(`document.querySelector('#clear').click()`);
  assert.ok(await t.js(`document.querySelector('#move').hidden`), 'nobody to move');
  await t.js(`(() => { const ring = (x) => Array.from({ length: 30 }, (_, i) => [x + Math.cos(i / 29 * 6.3) * 0.35, 0.5 + Math.sin(i / 29 * 6.3) * 0.35]); draw.birth([{ stroke: ring(-1), color: 'leaf' }], { quick: true }); draw.birth([{ stroke: ring(0.6), color: 'plum' }], { quick: true }); document.documentElement.classList.add('begun'); document.querySelector('#move').hidden = false; })()`);
  await t.click('#move'); assert.equal(await t.js(`document.querySelector('#move').getAttribute('aria-pressed')`), 'true');
  const was = await t.js(places), at = (x, y) => t.js(`(() => { const r = document.querySelector('#set').getBoundingClientRect(), p = draw.where({ d: { origin: [${x}], foot: 0 } }, [0, ${y}]); return [p[0] + r.left, p[1] + r.top]; })()`), a = await at(-1, 0.4), b = await at(0.5, 1);
  await t.js(pointer('down', a)); for (let k = 1; k <= 8; k++) await t.js(pointer('move', [a[0] + (b[0] - a[0]) * k / 8, a[1] + (b[1] - a[1]) * k / 8])); assert.ok(await t.js('draw.beings[0].life.at[1] > 0.3'), 'it is in the air'); await t.js(pointer('up', b));
  assert.ok((await t.until(`${still} && draw.beings[0].life.at[1] < 0.02`, 20000)) >= 0, 'it comes down'); await wait(900); const now = await t.js(places); assert.ok(now[0] > was[0] + 1.3, `moved: ${was} to ${now}`);
  assert.ok(await t.js(`(() => { const [p, q] = draw.beings.map((b) => [b.d.origin[0] + b.d.left, b.d.origin[0] + b.d.right]); return p[1] < q[0] || q[1] < p[0]; })()`), 'nobody stands inside anybody'); assert.equal(await t.js('draw.beings.length'), 2, 'and no line was drawn');
  const shared = await t.js(`draw.recipe().map(({ ops }) => { const xs = ops[0].stroke.map((p) => p[0]); return (Math.min(...xs) + Math.max(...xs)) / 2; })`); shared.forEach((x, i) => assert.ok(Math.abs(x - now[i]) < 0.1, 'a link puts them where they stand'));
  await t.click('#undo'); await wait(900); (await t.js(places)).forEach((x, i) => assert.ok(Math.abs(x - was[i]) < 0.02, 'Undo puts everybody back'));
  // Undo at once, while the others are still hopping out of the way.
  await t.js(pointer('down', a)); await t.js(pointer('move', b)); await t.js(pointer('up', b)); await wait(150); await t.click('#undo'); assert.ok((await t.until(`${still} && draw.beings.every((b) => b.goes == null)`, 20000)) >= 0); (await t.js(places)).forEach((x, i) => assert.ok(Math.abs(x - was[i]) < 0.02, `also in the middle of it: ${x}, not ${was[i]}`)); await t.close();
});

test('a second photo stands beside the first, and a line that was not finished stays', { skip, timeout: 150000 }, async () => {
  const t = await tab(390, 760, { mobile: true }); await t.go(url(), { init: undrawn }); assert.ok((await t.until(live, 30000)) >= 0);
  const sample = async (name) => { await t.js(`document.querySelector('#hint').textContent = ''; document.querySelector('[data-sample=${name}]').click()`); assert.ok((await t.until(`/in clay/i.test(document.querySelector('#hint').textContent) && !document.querySelector('#turn').disabled`, 60000)) >= 0, name); };
  await sample('monster'); assert.equal(await t.js('draw.beings.length'), 1, 'the guest has left'); await t.js(`draw.drawn(Array.from({ length: 30 }, (_, i) => [-0.9 + Math.cos(i / 29 * 6.3) * 0.2, 2.1 + Math.sin(i / 29 * 6.3) * 0.2]), 'leaf')`);
  await sample('cat'); assert.ok((await t.until('draw.beings.length === 3', 20000)) >= 0, 'both photos and the line'); assert.equal(await t.js('draw.beings.filter((b) => b.photo).length'), 2);
  await t.js(`document.querySelector('#undo').click()`); assert.deepEqual(await t.js('draw.beings.map((b) => Boolean(b.photo))'), [true, false], 'Undo takes back the last photo alone'); await t.close();
});

test('the eraser takes lines, colour and clay off, Draw puts more on, and the colour in hand is the colour that comes out', { skip, timeout: 150000 }, async () => {
  const t = await tab(1280, 800); await t.go(url(), { init: undrawn }); assert.ok((await t.until(live, 30000)) >= 0); await t.js(`document.querySelector('#clear').click()`);
  const on = (x, y) => t.js(`(() => { const b = draw.beings[0], r = document.querySelector('#set').getBoundingClientRect(), p = draw.where(b, [${x}, ${y} + b.d.foot]); return [p[0] + r.left, p[1] + r.top]; })()`);
  const stroke = async (...pts) => { const at = []; for (const p of pts) at.push(await on(...p)); await t.js(pointer('down', at[0])); for (let i = 1; i < at.length; i++) for (let k = 1; k <= 8; k++) await t.js(pointer('move', [0, 1].map((n) => at[i - 1][n] + (at[i][n] - at[i - 1][n]) * k / 8))); await t.js(pointer('up', at.at(-1))); };
  const ops = () => t.js(`draw.beings.map((b) => b.ops.map((o) => o.color))`), width = () => t.js('draw.beings[0].d.width'), matched = () => t.js('draw.beings.every((b) => b.ops.length === b.d.done.length + 1)');
  await t.js(`document.querySelector('[data-color=leaf]').click(); draw.drawn(Array.from({ length: 40 }, (_, i) => [Math.cos(i / 39 * 6.2832) * 0.6, 0.65 + Math.sin(i / 39 * 6.2832) * 0.6]))`); assert.ok((await t.until(`draw.beings.length === 1 && ${still}`, 30000)) >= 0); assert.equal(await t.js(`document.querySelector('#lumps [aria-checked=true]').dataset.color`), 'leaf', 'the clay in hand does not change by itself');
  await t.js(`document.querySelector('#lines').click(); document.querySelector('[data-color=plum]').click()`); await stroke([-0.3, 0.3], [0.3, 0.3]); await stroke([0, 0.5]); assert.deepEqual(await ops(), [['leaf', 'plum', 'plum']], 'a line and a dot on the clay'); await t.until(still, 10000);
  await t.js(`(() => { const i = document.querySelector('.any input'); i.value = '#19c2b8'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); })()`); await stroke([-0.3, 0.9], [0.3, 0.9]); assert.deepEqual(await ops(), [['leaf', 'plum', 'plum', '#19c2b8']]); assert.match(await t.js('draw.beings[0].d.pieces.at(-1).color.toString(16)'), /19c2b8/); await t.until(still, 10000);
  await t.js(`document.querySelector('#rub').click()`); assert.equal(await t.js(`document.querySelector('#lines').getAttribute('aria-expanded')`), 'false', 'one tool at a time');
  await stroke([0, 0.3]); assert.deepEqual(await ops(), [['leaf', 'plum', '#19c2b8']], 'only the line that was touched'); assert.ok(await matched());
  const was = await width(); await stroke([0.8, 1.3], [0.45, 0.65], [0.8, 0]); assert.ok(await width() < was - 0.03, 'a bite from the side'); assert.ok(await matched());
  for (let i = 0; i < 24 && await t.js('draw.beings.length'); i++) { const y = await t.js('draw.beings[0].d.height') * (0.9 - (i % 3) * 0.3); await stroke([-0.9, y], [0.9, y]); } assert.equal(await t.js('draw.beings.length'), 0, 'rubbed out');
  await t.js(`for (let i = 0; i < 20 && JSON.stringify(draw.beings.map((b) => b.ops.length)) !== '[4]'; i++) document.querySelector('#undo').click()`); assert.deepEqual(await ops(), [['leaf', 'plum', 'plum', '#19c2b8']], 'Undo brings it all back in order'); assert.ok(Math.abs(await width() - was) < 0.01); assert.deepEqual(t.logs, []); await t.close();
});
