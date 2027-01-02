// A paper drawing on the front page, in a real Chrome: the photo is laid down, the clay gets up, the film begins with
// the photo, and nothing of the photo leaves the page. Skipped where no Chrome is found.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { serve, launch, findChrome, circle, undrawn, wait } from './chrome.mjs';

const chrome = findChrome(), skip = chrome ? false : 'no Chrome here (set CHROME to its path)';
const site = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-photo-'));
let srv, browser;
after(() => { browser?.close(); srv?.close(); fs.rmSync(site, { recursive: true, force: true }); });
async function page(width = 1280, height = 800, opt) {
  if (!browser) { execFileSync(process.execPath, [path.join(import.meta.dirname, '../site/build.mjs'), site]); srv = await serve(site); browser = await launch({ chrome }); }
  const t = await browser.open(); await t.size(width, height, opt); await t.send('Browser.setDownloadBehavior', { behavior: 'deny' }).catch(() => {});
  await t.go(`http://127.0.0.1:${srv.address().port}/`, { init: undrawn }); assert.ok((await t.until(`!!document.querySelector('.live') && !!window.draw`, 30000)) >= 0, 'the clay came up'); return t;
}
// A sheet with a face in green pen, or with nothing on it, handed over the way the file picker does.
const pick = (face) => `(async () => {
  const c = Object.assign(document.createElement('canvas'), { width: 900, height: 1200 }), g = c.getContext('2d'); g.fillStyle = '#e9e6de'; g.fillRect(0, 0, 900, 1200); g.strokeStyle = '#1d8f45'; g.lineWidth = 12;
  if (${face}) { const o = (x, y, r, a = 0, b = 7) => { g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); }; o(450, 500, 230); o(370, 440, 14); o(530, 440, 14); o(450, 540, 110, 0.5, 2.6); for (const x of [380, 520]) { g.beginPath(); g.moveTo(x, 710); g.lineTo(x, 900); g.stroke(); } }
  const file = new File([await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9))], 'drawing.jpg', { type: 'image/jpeg' }), all = new DataTransfer(); all.items.add(file);
  const input = document.querySelector('#photoFile'); input.files = all.files; input.dispatchEvent(new Event('change', { bubbles: true }));
})()`;
const note = `document.querySelector('.hint').textContent`, colors = `draw.beings.map((b) => b.ops[0].color).join()`;

test('a photo of a drawing gets up as clay, its film begins with the photo, and the link has only the clay', { skip, timeout: 180000 }, async () => {
  const t = await page(); await t.js(pick(true));
  assert.ok((await t.until(`/in clay/.test(${note})`, 60000)) >= 0, 'it says it is done'); assert.equal(await t.js('draw.beings.length'), 1, 'one creature, and the guest has left'); assert.ok(await t.js(`draw.beings[0].ops[0].paint.sheet.length > 100 && draw.beings[0].d.eyes.length === 2`), 'painted as it was drawn, with its eyes');
  assert.ok((await t.until(`document.querySelector('#proof').dataset.state === 'kept' && !document.querySelector('.reading')`, 20000)) >= 0, 'the paper stays beside it');
  await t.click('#swap'); assert.ok((await t.until(`document.querySelector('#swap').dataset.how === 'figure' && !document.querySelector('#swap').hidden`, 60000)) >= 0, 'the whole picture can be had instead'); await t.click('#swap'); assert.ok((await t.until(`document.querySelector('#swap').dataset.how === 'whole' && !document.querySelector('#swap').hidden`, 60000)) >= 0);
  const lying = () => t.js(`(({ width, height }) => width > height)(document.querySelector('#proof canvas'))`), kept = `document.querySelector('#proof').dataset.state === 'kept' && !document.querySelector('#turn').disabled`, was = await lying();
  for (const now of [!was, was, !was, was]) { await t.click('#turn'); assert.ok((await t.until(kept, 60000)) >= 0); assert.equal(await lying(), now, 'a quarter turn'); } assert.equal(await t.js('draw.beings.length'), 1, 'still one creature');
  const files = srv.hits.length; await t.click('#keep'); assert.ok((await t.until(`document.querySelector('#shelf').dataset.state === 'ready'`, 120000)) >= 0);
  assert.deepEqual(await t.js(`(({ checked, parentElement }) => [checked, parentElement.hidden])(document.querySelector('#before input, input#before'))`), [true, false], 'it is offered, and on'); assert.ok(files > 0);
  // The film as it is handed over: its first frame is the paper, a later one is not. A busy Chrome says it has
  // found the place before there is a picture to draw, or while it still shows the one before: look again, for ten seconds.
  await t.js(`{ const make = URL.createObjectURL; URL.createObjectURL = (b) => { if (/video/.test(b.type)) window.saved = b; return make.call(URL, b); }; }`); await t.click('#saveFilm');
  assert.ok((await t.until('!!window.saved', 120000)) >= 0, 'the film was made');
  const [first, later] = await t.js(`(async () => { const v = Object.assign(document.createElement('video'), { muted: true, src: URL.createObjectURL(saved) }), c = Object.assign(document.createElement('canvas'), { width: 9, height: 9 }), g = c.getContext('2d', { willReadFrequently: true }), at = (s, right) => new Promise((r) => { v.onseeked = () => { const t0 = Date.now(), look = () => { g.clearRect(0, 0, 9, 9); g.drawImage(v, 0, 0, 9, 9); const [x, y, z, there] = g.getImageData(4, 4, 1, 1).data; (there && right(x, y, z)) || Date.now() - t0 > 10000 ? r([x, y, z]) : setTimeout(look, 50); }; look(); }; v.currentTime = s; }); await new Promise((r) => { v.onloadeddata = r; }); return [await at(0.5, (...c) => Math.min(...c) > 190), await at(3.5, (...c) => Math.max(...c) < 120)]; })()`);
  assert.ok(Math.min(...first) > 190, `paper first: ${first}`); assert.ok(Math.max(...later) < 120, `then the set, which is not drawn in this test: ${later}`);
  await t.js(`Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (s) => { window.copied = s; } } })`); await t.click('#copyLink'); await wait(100); assert.ok((await t.js('window.copied')).length < 9000, 'the link holds the clay, not the photo');
  assert.deepEqual(t.logs, []); await t.close();
});

test('on a phone a sheet with nothing on it says so and leaves the table as it was, and Undo brings back what a photo replaced', { skip, timeout: 180000 }, async () => {
  const t = await page(390, 760, { mobile: true }); await t.js(`document.querySelector('#clear').click()`); await t.touch(circle(150, 460, 70)); assert.ok((await t.until(`draw.beings.length === 1 && !draw.beings[0].script`, 60000)) >= 0);
  const was = await t.js(colors); assert.ok(await t.js(`(() => { document.querySelector('#box').click(); const a = document.querySelector('#tray .swap').getBoundingClientRect(), b = document.querySelector('#tray').getBoundingClientRect(); document.querySelector('#box').click(); return a.left >= b.left && a.right <= b.right; })()`), 'the letter tile is all there');
  await t.js(pick(false)); assert.ok((await t.until(`/No drawing found/.test(${note})`, 60000)) >= 0); assert.equal(await t.js(colors), was);
  await t.js(pick(true)); assert.ok((await t.until(`/in clay/.test(${note})`, 60000)) >= 0); assert.notEqual(await t.js(colors), was);
  assert.ok(await t.js('document.documentElement.scrollWidth <= innerWidth'), 'nothing sticks out of the page');
  for (let i = 0; i < 9 && await t.js(colors) !== was; i++) await t.js(`document.querySelector('#undo').click()`); assert.equal(await t.js(colors), was); assert.deepEqual(t.logs, []); await t.close();
});

test('a visitor without a drawing tries one of ours, a tap while it is read does no harm, and Undo brings the first page back', { skip, timeout: 180000 }, async () => {
  const t = await page(); assert.ok((await t.until(`draw.beings.length === 1`, 30000)) >= 0, 'the cat is there'); await t.click('[data-sample=monster]');
  assert.ok((await t.until(`!!document.querySelector('.reading')`, 30000)) >= 0); await t.js(`(() => { const c = document.querySelector('#set'), at = { bubbles: true, clientX: 640, clientY: 400, pointerId: 1, button: 0, buttons: 1 }; c.dispatchEvent(new PointerEvent('pointerdown', at)); document.querySelector('#undo').click(); })()`);
  assert.ok((await t.until(`/in clay/.test(${note})`, 60000)) >= 0, 'it gets up all the same'); assert.ok(await t.js(`draw.beings.length === 1 && !!draw.beings[0].photo && !document.querySelector('#proof').hidden`)); assert.match(await t.js(`document.querySelector('#swap').textContent`), /whole picture/, 'cut out of its sheet, not a slab');
  await t.js(`document.querySelector('#undo').click()`); assert.ok(await t.js(`draw.beings.length === 1 && !!draw.beings[0].guest && document.querySelector('#proof').hidden && !document.documentElement.classList.contains('begun')`), 'the page is as it was');
  await t.click('[data-sample=cat]'); assert.ok((await t.until(`draw.beings.some((b) => b.photo) && /in clay/.test(${note})`, 60000)) >= 0);
  assert.deepEqual(await t.js(`(() => { const { eyes, rect } = draw.beings.find((b) => b.photo).ops[0].paint; return eyes.map((e) => (e[1] - rect[1]) / (rect[3] - rect[1]) > 0.7); })()`), [true, true], 'a small picture is read as well as a large one: the eyes are up in the head');
  assert.deepEqual(t.logs, []); await t.close();
});
