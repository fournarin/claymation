// The playground's own pages in a real Chrome: keeping scenes by name, a browser that keeps nothing, a start that does not
// wait for the other examples, and the full screen button, also inside a page that does not let it go full screen, as a
// blog or a course can embed it. Skipped where no Chrome is found.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { serve, launch, findChrome, undrawn, wait } from './chrome.mjs';
import { pack } from '../site/playground/link.js';

const chrome = findChrome(), skip = chrome ? false : 'no Chrome here (set CHROME to its path)';
const site = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-playground-'));
let srv, browser;
after(() => { browser?.close(); srv?.close(); fs.rmSync(site, { recursive: true, force: true }); });

// A playground with a draft from an earlier visit. `said` lists what the browser asked, `answer` is what it gets, after
// `think` ms.
const DRAFT = "// my draft\nexport const meta = { seconds: 1, fps: 12 };\nexport function build() {}";
async function start() {
  if (browser) return;
  execFileSync(process.execPath, [path.join(import.meta.dirname, '../site/build.mjs'), site]);
  fs.writeFileSync(path.join(site, 'embed.html'), `<!doctype html><link rel="icon" href="data:,"><iframe src="playground/#example=ball" allow="fullscreen 'none'" style="width: 1200px; height: 700px; border: 0"></iframe>`);
  srv = await serve(site); browser = await launch({ chrome, extra: ['--force-prefers-no-reduced-motion'] });   // or a machine set to less motion opens every scene paused
}
async function page({ draft = DRAFT, init = '', hash = '', own } = {}) {
  await start(); const at = `http://127.0.0.1:${(own ?? srv).address().port}`;
  const t = await browser.open(); t.said = []; t.answer = { accept: true };
  t.listen('Page.javascriptDialogOpening', async (d) => { t.said.push(d.message); if (t.think) await wait(t.think); await t.send('Page.handleJavaScriptDialog', t.answer).catch((e) => t.logs.push(['question', e.message])); });
  await t.size(390, 844, { mobile: true });
  // Before the page's own scripts, and once a tab, so what the test keeps is still there after a reload.
  const seed = `if (location.pathname.includes('playground') && !sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.clear(); localStorage.setItem('claymation.playground.draft', ${JSON.stringify(draft)}); }`;
  await t.go(`${at}/playground/${hash}`, { init: `${seed}\n${undrawn}${init}` });
  return t;
}
const code = `[...document.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\\n')`, note = `document.querySelector('#mine-note').textContent`;
const button = `document.querySelector('#mine').textContent`, names = `[...document.querySelectorAll('#mine-list li')].map((l) => l.dataset.name)`;
const key = async (t, k, text) => { await t.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k, windowsVirtualKeyCode: { Enter: 13, Escape: 27 }[k], text }); await t.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k }); };
const press = async (t, sel) => { await t.js(`document.querySelector(${JSON.stringify(sel)}).focus()`); await key(t, 'Enter', '\r'); };
const name = async (t, text) => { await t.js(`document.querySelector('#mine-name').select()`); await t.send('Input.insertText', { text }); await key(t, 'Enter', '\r'); };

test('a scene is kept by name, opened again, renamed and deleted with the keyboard on a phone, and the draft stays', { skip, timeout: 180000 }, async () => {
  const t = await page(), row = (act) => `#mine-list [data-act=${act}]`;
  assert.ok((await t.until(`${code} === ${JSON.stringify(DRAFT)}`)) >= 0, 'the draft from before is there');
  assert.equal(await t.js(button), 'My scenes', 'no number while there is nothing to count');
  await press(t, '#mine'); assert.ok(await t.js(`document.querySelector('#mine-box').matches(':modal')`));
  await name(t, '  Frog '); assert.deepEqual([await t.js(names), await t.js(note)], [['Frog'], 'Saved as “Frog”.']);
  assert.equal(await t.js(button), 'My scenes (1)');
  assert.ok(await t.js(`document.querySelector('#mine-list small').textContent.startsWith('Created ' + new Date().toLocaleDateString([], { dateStyle: 'medium' }))`), 'the day it was created is under the name');
  const small = await t.js(`[...document.querySelectorAll('#mine-box button, #mine-name')].filter((b) => { const r = b.getBoundingClientRect(); return r.height < 44 || r.left < 0 || r.right > innerWidth; }).length`);
  assert.equal(small, 0, 'everything in it is big enough for a thumb and on the screen');
  await key(t, 'Escape'); assert.equal(await t.js(`document.activeElement.id`), 'mine', 'Escape goes back to the button');
  await press(t, '#mine'); await t.click('#mine-close[aria-label=Close]'); assert.equal(await t.js(`document.querySelector('#mine-box').open`), false, 'and the cross closes it too');

  await t.js(`document.querySelector('#example').value = 'ball'; document.querySelector('#example').onchange()`);
  assert.ok((await t.until(`!${code}.includes('my draft')`)) >= 0); assert.deepEqual(t.said, [], 'a scene that is kept makes room without a question');
  await press(t, '#mine'); await t.click(`${row('open')} small`);
  assert.equal(await t.js(code), DRAFT, 'a tap on the time opens the scene too'); assert.equal(await t.js(`document.querySelector('#mine-box').open`), false);

  await t.js(`document.querySelector('.cm-content').focus()`); await t.send('Input.insertText', { text: '// edited ' });
  t.answer = { accept: false }; await press(t, '#mine'); await press(t, row('open'));
  assert.match(t.said.pop(), /^Replace your code with “Frog”\?/); assert.match(await t.js(code), /^\/\/ edited /, 'edits are not thrown away without asking');
  await name(t, 'Frog'); assert.deepEqual(t.said, [], 'the scene that is open is saved again without a question');

  const other = (change) => `{ const k = 'claymation.playground.scenes', list = JSON.parse(localStorage.getItem(k)); ${change}; localStorage.setItem(k, JSON.stringify(list)); }`;
  await t.js(other(`list[0].code += '// newer'`)); await name(t, 'Frog');
  assert.match(t.said.pop(), /^Replace the “Frog”/, 'another tab saved a newer one: that is asked about'); assert.match(await t.js(`localStorage.getItem('claymation.playground.scenes')`), /newer/);
  await t.js(`window.ask = prompt; window.prompt = () => { ${other(`list.push({ name: 'Toad', code: '', at: 0 })`)} return 'Toad'; }`); await press(t, row('rename'));
  assert.deepEqual([await t.js(names), await t.js(note)], [['Frog', 'Toad'], 'There is already a “Toad”. Pick another name.'], 'a name another tab took while this one asked');
  await t.js(`window.prompt = () => { ${other('list.length = 0')} return 'Newt'; }`); await press(t, row('rename'));
  assert.deepEqual([await t.js(names), await t.js(note)], [[], '“Frog” is no longer here.'], 'one another tab deleted while this one asked is not said to be renamed');
  await t.js(`window.prompt = ask`); await name(t, 'Frog');

  t.answer = { accept: true, promptText: 'Toad' }; await press(t, row('rename'));
  assert.deepEqual([await t.js(names), await t.js(`document.activeElement.getAttribute('aria-label')`)], [['Toad'], 'Rename Toad'], 'and the keyboard stays on the row');
  assert.ok((await t.until(`localStorage.getItem('claymation.playground.draft').startsWith('// edited ')`, 5000)) >= 0);
  await t.go('about:blank'); await t.go(`http://127.0.0.1:${srv.address().port}/playground/`);
  assert.ok((await t.until(`${code}.startsWith('// edited // my draft')`)) >= 0, 'the draft is the last edit, as before');
  assert.equal(await t.js(button), 'My scenes (1)', 'the number is there before the dialog is opened');
  await press(t, '#mine'); assert.deepEqual(await t.js(names), ['Toad'], 'it is there on the next visit');
  await press(t, row('delete')); assert.deepEqual([await t.js(names), await t.js(`document.activeElement.id`)], [[], 'mine-close']);
  assert.equal(await t.js(button), 'My scenes');
  assert.deepEqual(t.logs, []); await t.close();
});

test('a browser that blocks storage, or is full, says so in one line and goes on working', { skip, timeout: 180000 }, async () => {
  const blocked = `Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('no', 'SecurityError'); } });`;
  const full = `Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };`;
  for (const init of [blocked, full]) {
    const t = await page({ init: `if (location.pathname.includes('playground')) { ${init} }`, hash: '#example=ball' });
    assert.ok((await t.until(`/sculpted in/.test(document.querySelector('#status .msg').textContent)`, 60000)) >= 0, 'the scene runs');
    await press(t, '#mine'); await name(t, 'Frog');
    assert.match(await t.js(note), /^Not saved: /); assert.deepEqual(await t.js(names), []);
    await key(t, 'Escape'); await t.js(`document.querySelector('.cm-content').focus()`); await t.send('Input.insertText', { text: '// ' });
    assert.ok((await t.until(`document.querySelector('#toast.show')?.textContent.startsWith('Not saved: ')`, 3000, 20)) >= 0, 'a draft that is not kept is said too');
    assert.deepEqual(t.logs, []); await t.close();
  }
});

test('the scene that is wanted starts before the other examples are there, and goes by its name once they are', { skip, timeout: 180000 }, async (c) => {
  const rocket = fs.readFileSync(path.join(import.meta.dirname, '../skills/claymation/assets/scenes/rocket.js'), 'utf8');
  let arrive; const held = new Promise((r) => { arrive = r; });
  // A server of its own: a tab closed a moment ago can still ask the shared one for examples, and they would count here.
  await start(); const own = await serve(site); c.after(() => own.close()); own.hold = (url) => url.endsWith('/scenes/rocket.js') && held;
  const t = await page({ draft: rocket, own });
  assert.ok((await t.until(`/sculpted in/.test(document.querySelector('#status .msg').textContent)`, 60000)) >= 0, 'the draft is up while an example is still on its way');
  assert.equal(await t.js(`document.querySelector('#example').value`), '');
  arrive();
  assert.ok((await t.until(`document.querySelector('#example').value === 'rocket' && location.hash === '#example=rocket'`, 10000)) >= 0, 'a draft that is the same as an example is that example');
  const hits = own.hits, first = hits.indexOf('/playground/preview.html');
  assert.ok(first > 0 && hits.findIndex((h) => h.startsWith('/scenes/')) > first, 'no example is asked for before the preview, which has three.js in it');
  assert.deepEqual(t.logs, []); await t.close();
});

test('an example that arrives late replaces neither newer code nor a newer pick', { skip, timeout: 180000 }, async (c) => {
  await start(); const own = await serve(site), arrive = {}, held = {}; c.after(() => own.close());
  for (const n of ['ball', 'rocket', 'starter']) held[`/scenes/${n}.js`] = new Promise((r) => { arrive[n] = r; });
  own.hold = (url) => held[url];
  const t = await page({ own }), pick = (n) => t.js(`document.querySelector('#example').value = '${n}'; window.${n} = document.querySelector('#example').onchange(); 0`);
  assert.ok((await t.until(`${code} === ${JSON.stringify(DRAFT)}`)) >= 0);
  await pick('ball'); await t.js(`document.querySelector('.cm-content').focus()`); await t.send('Input.insertText', { text: '// typed ' });
  arrive.ball(); await t.js('ball.then(() => 0)');
  assert.match(await t.js(code), /^\/\/ typed \/\/ my draft/, 'what was typed while it was on its way stays');
  await pick('rocket'); await pick('starter'); arrive.rocket(); await t.js('rocket.then(() => 0)');
  assert.match(await t.js(code), /^\/\/ typed \/\/ my draft/, 'one that is no longer wanted does not come');
  arrive.starter(); await t.js('starter.then(() => 0)');
  // The address names an example only while the code is that example to the letter.
  assert.ok((await t.until(`location.hash === '#example=starter'`, 5000)) >= 0, 'the last one picked does');
  assert.deepEqual(t.logs, []); await t.close();
});

test('a question waits for its answer while a preview is loading', { skip, timeout: 180000 }, async () => {
  // Packing code for the address is slow here, as on a busy machine: an old one must not land after the new one.
  const t = await page({ init: `{ const pack = Response.prototype.arrayBuffer; Response.prototype.arrayBuffer = function () { return new Promise((r) => setTimeout(r, 400)).then(() => pack.call(this)); }; }` }); t.think = 1500;
  assert.ok((await t.until(`document.querySelector('#status .msg').textContent.includes('sculpted in')`, 60000)) >= 0);
  // The next preview is on its way when the question comes up.
  await t.js(`document.querySelector('#run').click(); new Promise((r) => setTimeout(r)).then(() => { document.querySelector('#example').value = 'ball'; document.querySelector('#example').onchange(); })`);
  assert.ok((await t.until(`document.querySelector('#example').value === 'ball' && document.querySelector('#status .msg').textContent.includes('sculpted in')`, 60000)) >= 0, 'a yes is a yes');
  await wait(1000); assert.equal(await t.js('location.hash'), '#example=ball', 'and the address is the new scene');
  t.answer = { accept: false }; await t.js(`document.querySelector('.cm-content').focus()`); await t.send('Input.insertText', { text: '// ' }); const edited = await t.js(code);
  await t.js(`document.querySelector('#run').click(); new Promise((r) => setTimeout(r)).then(() => { document.querySelector('#example').value = 'rocket'; document.querySelector('#example').onchange(); })`);
  assert.ok((await t.until(`document.querySelector('#status .msg').textContent.includes('sculpted in')`, 60000)) >= 0, 'after a no the preview still comes');
  assert.equal(await t.js(code), edited, 'and the code is as it was'); assert.deepEqual([t.said.length, t.logs], [2, []]); await t.close();
});

// A scene is code, and anybody can send one in a link. This one says what it finds of the page and of what the browser keeps.
const nosy = `const look = { kept: () => localStorage.length, page: () => parent.document.title };
for (const k in look) { try { look[k](); console.log(k + ': open'); } catch (e) { console.log(k + ': closed'); } }
export const meta = { seconds: 1 };
export function build() { throw new Error('stop here'); }`;
test('a scene from a link reaches neither the page nor what the browser keeps for it', { skip, timeout: 180000 }, async () => {
  const t = await page({ hash: `#code=${await pack(nosy)}` }), at = `http://127.0.0.1:${srv.address().port}`;
  assert.ok((await t.until(`document.querySelector('#status').className === 'error'`, 60000)) >= 0);
  assert.deepEqual(await t.js(`[...document.querySelectorAll('#logs div')].map((l) => l.textContent)`), ['kept: closed', 'page: closed']);
  assert.match(await t.js(`document.querySelector('#status').innerText`), /stop here\s+line 4/, 'an error still has its line');

  await t.js(`document.querySelector('.cm-content').focus()`); await t.send('Input.insertText', { text: 'const = 1; ' }); await t.js(`document.querySelector('#run').click()`);
  assert.ok((await t.until(`/^SyntaxError: Unexpected token '='\\s+line 1/.test(document.querySelector('#status').innerText)`, 20000)) >= 0, 'and so has code that does not parse');

  // Nor by the other pages that run a scene: the preview in somebody else's open frame, and the viewer.
  const mark = `localStorage.setItem('seen', 1); export const meta = { seconds: 1 }; export function build() {}`;
  await t.js(`new Promise((ok) => { const f = document.createElement('iframe'); addEventListener('message', (e) => { if (e.source === f.contentWindow && e.data.type === 'up') { f.contentWindow.postMessage({ type: 'run', code: ${JSON.stringify(mark)} }, '*'); setTimeout(ok, 1000); } }); f.src = 'preview.html'; document.body.append(f); })`);
  assert.equal(await t.js(`localStorage.getItem('seen')`), null);
  await t.go(`${at}/stage/?scene=${encodeURIComponent(`data:text/javascript,${mark}`)}`);
  assert.ok((await t.until(`document.querySelector('#note').textContent === 'Could not load the scene: it has to be on the same site as this page'`, 20000)) >= 0);
  assert.equal(await t.js(`localStorage.getItem('seen')`), null);
  await t.go(`${at}/stage/?scene=${encodeURIComponent('http://[')}`);
  assert.ok((await t.until(`document.querySelector('#note').textContent.startsWith('Could not load the scene: ')`, 20000)) >= 0, 'an address that is none is said too'); await t.close();
});

test('the buttons and keys still work the scene in its closed frame', { skip, timeout: 180000 }, async () => {
  const keep = `window.saved = []; HTMLAnchorElement.prototype.click = async function () { const b = await (await fetch(this.href)).arrayBuffer(); saved.push([this.download, String.fromCharCode(...new Uint8Array(b, 0, 4))]); };
    // Writing the model takes a second, as it can on a slow machine, and the page hears when it begins.
    const { set } = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'srcdoc'), slow = (read) => function (b) { parent.postMessage('writing', '*'); setTimeout(() => read.call(this, b), 1000); };
    Object.defineProperty(HTMLIFrameElement.prototype, 'srcdoc', { set(html) { set.call(this, html.replace('<head>', '<head><script>FileReader.prototype.readAsArrayBuffer = (' + slow + ')(FileReader.prototype.readAsArrayBuffer)</' + 'script>')); } });
    addEventListener('message', (e) => { if (e.data === 'writing') window.writing = true; });`;
  const t = await page({ hash: '#example=ball', init: keep }), clock = `document.querySelector('#clock').textContent`, hit = (id) => t.js(`document.querySelector('#${id}').click()`);
  assert.ok((await t.until(`/sculpted in/.test(document.querySelector('#status .msg').textContent)`, 60000)) >= 0);
  assert.ok((await t.until(`!${clock}.endsWith(' f0')`, 30000)) >= 0, 'it plays');
  await hit('play'); await t.js(`{ const s = document.querySelector('#scrub'); s.value = '1'; s.oninput(); }`);
  assert.ok((await t.until(`${clock} === '1.00s f12'`, 20000)) >= 0, 'the scrubber moves it');
  await t.js(`for (let i = 0; i < 3; i++) document.querySelector('#next').click()`);
  assert.ok((await t.until(`${clock} === '1.25s f15' && document.querySelector('#scrub').value === '1.25'`, 20000)) >= 0, 'three quick presses are three frames');
  await t.js(`document.querySelector('#light').value = 'night'; document.querySelector('#light').onchange()`); await hit('glb');
  assert.ok((await t.until('window.writing', 30000)) >= 0, 'the model is being made');
  await t.js(`for (const id of ['snap', 'next', 'snap']) document.querySelector('#' + id).click()`);
  assert.ok((await t.until(`saved.length === 3 && document.querySelector('#glb').textContent === 'GLB'`, 60000)) >= 0, 'the model and both pictures are saved');
  assert.deepEqual((await t.js('saved')).sort(), [['ball-15.png', '\x89PNG'], ['ball-16.png', '\x89PNG'], ['ball.glb', 'glTF']]);
  await t.click('#stagebox iframe'); for (const type of ['keyDown', 'keyUp']) await t.send('Input.dispatchKeyEvent', { type, key: ',', code: 'Comma', windowsVirtualKeyCode: 188 });
  assert.ok((await t.until(`${clock} === '1.25s f15'`, 20000)) >= 0, 'a key pressed in the preview counts too');
  assert.deepEqual(t.logs, []); await t.close();
});

// The playground is started once its first run has made the preview frame, which comes after all of playground.js.
async function open(page, inside) {
  await start();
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
