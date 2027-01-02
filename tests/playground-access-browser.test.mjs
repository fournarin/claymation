// The playground in a real Chrome, for whoever has no mouse, a small screen or a slow line: the keyboard, what a screen
// reader is told, errors on a phone, a reload, and a page that stands still while it loads. Skipped where no Chrome is found.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { serve, launch, findChrome, undrawn, wait } from './chrome.mjs';

const chrome = findChrome(), skip = chrome ? false : 'no Chrome here (set CHROME to its path)';
const site = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-access-'));
let srv, browser;
after(() => { browser?.close(); srv?.close(); fs.rmSync(site, { recursive: true, force: true }); });

const ready = `/sculpted in/.test(document.querySelector('#status').textContent)`;
async function page(width, height, { mobile = false, init = '' } = {}) {
  if (!browser) { execFileSync(process.execPath, [path.join(import.meta.dirname, '../site/build.mjs'), site]); srv = await serve(site); browser = await launch({ chrome }); }
  const t = await browser.open(); await t.size(width, height, { mobile });
  await t.go(`http://127.0.0.1:${srv.address().port}/playground/#example=ball`, { init: undrawn + init });
  assert.ok((await t.until(ready, 60000)) >= 0, 'the scene is there');
  return t;
}
const key = async (t, k) => { for (const type of ['rawKeyDown', 'keyUp']) await t.send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: { Tab: 9, Escape: 27, End: 35, ArrowRight: 39 }[k] }); };
const focused = `document.activeElement.closest('#editor') ? 'editor' : document.activeElement.id || document.activeElement.nodeName`;
const type = async (t, text) => { await t.js(`document.querySelector('.cm-content').focus()`); await t.send('Input.insertText', { text }); };

test('one arrow on the scrubber is one frame, its end is the last frame, and both are said', { skip, timeout: 180000 }, async () => {
  const t = await page(1366, 768), frame = `Number(document.querySelector('#clock').textContent.match(/f(\\d+)/)[1])`, said = `document.querySelector('#scrub').getAttribute('aria-valuetext')`;
  await t.js(`document.querySelector('#play').click(); document.querySelector('#scrub').focus()`);
  await t.js(`document.querySelector('#scrub').value = 0.5; document.querySelector('#scrub').dispatchEvent(new Event('input'))`);
  assert.ok((await t.until(`${frame} === 6`)) >= 0);
  await key(t, 'ArrowRight'); assert.ok((await t.until(`${frame} === 7`, 10000)) >= 0, 'the next frame'); assert.equal(await t.js(said), '0.58 seconds, frame 7');
  await key(t, 'End'); assert.ok((await t.until(`${frame} === 23`, 10000)) >= 0, 'the last frame, and not the first one again'); assert.equal(await t.js(said), '1.92 seconds, frame 23');
  await t.close();
});

test('whoever comes into the editor with Tab is told the way out, and it works', { skip, timeout: 180000 }, async () => {
  const t = await page(1366, 768), hint = `document.querySelector('#leave')?.checkVisibility() === true`;
  await t.js(`document.querySelector('.cm-content').focus()`); assert.equal(await t.js(hint), false, 'not for a mouse');
  await t.js(`document.querySelector('#download').focus()`);
  for (let i = 0; i < 5 && await t.js(focused) !== 'editor'; i++) await key(t, 'Tab');
  assert.equal(await t.js(focused), 'editor'); assert.equal(await t.js(hint), true);
  await key(t, 'Escape'); await key(t, 'Tab'); assert.notEqual(await t.js(focused), 'editor'); assert.equal(await t.js(hint), false);
  await t.close();
});

test('on a phone Tab reaches the preview before the code below it, and a long error is there to its end', { skip, timeout: 180000 }, async () => {
  const t = await page(390, 844, { mobile: true }), seen = [];
  await t.js(`document.querySelector('#download').focus()`);
  for (let i = 0; i < 20 && !seen.includes('editor'); i++) { await key(t, 'Tab'); seen.push(await t.js(focused)); }
  assert.ok(seen.includes('play') && seen.indexOf('play') < seen.indexOf('editor'), seen.join(' > '));
  await type(t, 'throw new Error("This piece needs a radius that is bigger than zero, and the one you gave it is smaller than that"); ');
  assert.ok((await t.until(`document.querySelector('#status').classList.contains('error')`)) >= 0);
  assert.ok(await t.js(`(() => { const m = document.querySelector('#status .msg'); return m.scrollWidth <= m.clientWidth && m.scrollHeight <= m.clientHeight; })()`), 'nothing is cut off');
  assert.doesNotMatch(await t.js(`document.querySelector('[role=status]').textContent`), /Console/, 'a screen reader hears the message, and not the buttons beside it');
  await t.close();
});

test('a reload keeps code that has not run yet, and opening a link does not bring it back', { skip, timeout: 180000 }, async () => {
  await (await page(1366, 768)).close();      // the server is there now
  // The other examples arrive while the reload is under way, which is when the page writes its address anew.
  let arrive; const others = new Promise((r) => { arrive = r; }); srv.hold = (url) => (/\/scenes\/(?!ball\.)/.test(url) ? others : undefined);
  const t = await page(1366, 768), first = `document.querySelector('.cm-line').textContent`;
  await t.js(`document.querySelector('#auto').click()`); await type(t, '// typed, not run\n'); await t.js('window.before = true');
  srv.hold = (url) => (url.endsWith('/playground/') ? wait(1000) : undefined);
  await t.send('Page.reload'); arrive(); assert.ok((await t.until(`!window.before && ${ready} && ${first} === '// typed, not run'`)) >= 0, 'it is still there'); srv.hold = undefined;
  assert.ok((await t.until(`location.hash.startsWith('#code=')`)) >= 0); const link = await t.js('location.href');
  await type(t, '// typed after that\n'); await t.go('about:blank'); await t.go(link); assert.ok((await t.until(ready, 60000)) >= 0);
  assert.equal(await t.js(first), '// typed, not run', 'a link opens what it says');
  await t.close();
});

test('the page stands still when its own font arrives late', { skip, timeout: 180000 }, async () => {
  const late = `; window.moved = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.moved += e.value; }).observe({ type: 'layout-shift', buffered: true });`;
  await (await page(1366, 768)).close();      // the server is there now
  srv.hold = (url) => (url.endsWith('.woff2') ? wait(1500) : undefined);
  const t = await page(1366, 768, { init: late }); srv.hold = undefined;
  assert.ok((await t.until(`document.fonts.check('900 25px Archivo')`)) >= 0); await wait(300);
  const moved = await t.js('window.moved'); assert.ok(moved < 0.1, `it moved by ${moved.toFixed(3)}`);
  await t.close();
});
