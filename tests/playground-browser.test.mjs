// The playground's full screen button in a real Chrome: on a page of its own, and inside a page that does not let it
// go full screen, as a blog or a course can embed it. Skipped where no Chrome is found.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { serve, launch, findChrome, undrawn } from './chrome.mjs';

const chrome = findChrome(), skip = chrome ? false : 'no Chrome here (set CHROME to its path)';
const site = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-playground-'));
let srv, browser;
after(() => { browser?.close(); srv?.close(); fs.rmSync(site, { recursive: true, force: true }); });

// The playground is started once its first run has made the preview frame, which comes after all of playground.js.
async function open(page, inside) {
  if (!browser) {
    execFileSync(process.execPath, [path.join(import.meta.dirname, '../site/build.mjs'), site]);
    fs.writeFileSync(path.join(site, 'embed.html'), `<!doctype html><link rel="icon" href="data:,"><iframe src="playground/#example=ball" allow="fullscreen 'none'" style="width: 1200px; height: 700px; border: 0"></iframe>`);
    srv ??= await serve(site); browser = await launch({ chrome });
  }
  const t = await browser.open(); await t.size(1280, 800);
  await t.go(`http://127.0.0.1:${srv.address().port}/${page}`, { init: undrawn });
  assert.ok((await t.until(`!!${inside}.getElementById('stagebox')?.querySelector('iframe')`, 60000)) >= 0, 'the playground started');
  return t;
}
const errors = (t) => t.logs.filter(([kind]) => kind === 'exception');

test('inside a page that does not allow full screen, there is no full screen button, and F and a click do nothing', { skip, timeout: 180000 }, async () => {
  const inside = `document.querySelector('iframe').contentDocument`;
  const t = await open('embed.html', inside);
  assert.equal(await t.js(`${inside}.fullscreenEnabled`), false, 'the page around it says no');
  // A key press from Chrome itself, as a person makes it, so the page may go full screen if it is allowed to.
  await t.js(`${inside}.addEventListener('keydown', (e) => { window.pressed = e.key; }, true); document.querySelector('iframe').focus()`);
  for (const type of ['keyDown', 'keyUp']) await t.send('Input.dispatchKeyEvent', { type, key: 'f', code: 'KeyF', text: type === 'keyDown' ? 'f' : undefined, windowsVirtualKeyCode: 70 });
  assert.equal(await t.js('window.pressed'), 'f', 'the playground got the key');
  await t.js(`${inside}.getElementById('full').click()`);
  await t.js('new Promise((r) => setTimeout(r, 300))');
  // Hidden means not shown: a style on the button must not bring it back.
  const shown = `${inside}.defaultView.getComputedStyle(${inside}.getElementById('full')).display`;
  assert.deepEqual({ hidden: await t.js(`${inside}.getElementById('full').hidden`), display: await t.js(shown), errors: errors(t) }, { hidden: true, display: 'none', errors: [] });
  await t.close();
});

test('on its own page the button is there, and a full screen the browser refuses is not an error', { skip, timeout: 180000 }, async () => {
  const t = await open('playground/#example=ball', 'document');
  assert.equal(await t.js(`document.getElementById('full').hidden`), false);
  assert.notEqual(await t.js(`getComputedStyle(document.getElementById('full')).display`), 'none');
  // Chrome says no to a script that clicks the button, and a headless Chrome to a click by a person as well.
  // A Chrome that lets the person's click go full screen passes too: either way both clicks reached the browser.
  await t.js(`window.refused = 0; window.entered = 0; document.addEventListener('fullscreenerror', () => window.refused++);
    document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) window.entered++; }); document.getElementById('full').click()`);
  await t.click('#full');
  assert.ok((await t.until('window.refused + window.entered === 2', 10000)) >= 0, 'both clicks asked the browser');
  await t.js('new Promise((r) => setTimeout(r, 300))');
  assert.deepEqual(errors(t), []);
  await t.close();
});
