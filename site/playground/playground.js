// The playground: a code editor on the left, the scene on the right, re-sculpted when the code changes.
//
// The scene runs in preview.html inside a closed iframe, and every run gets a fresh iframe, so a run starts from a clean
// WebGL context and a broken scene never takes the editor down with it. While a new run sculpts, the last good
// one stays on screen; if the new code fails, it stays there and the error points at the line.
//
// Sharing: the code lives in the page's URL, deflated and base64url-encoded after #code=, so a link is the whole
// scene and nothing is stored on a server. A demo that hasn't been edited is just #example=lily-pond.
import { sceneToPage } from '../webpage.js';
import {
  EditorView, basicSetup, keymap, EditorState, Compartment, indentWithTab, javascript,
  HighlightStyle, syntaxHighlighting, setDiagnostics, tags as t,
} from './vendor/codemirror.js';
import { pack, unpack } from './link.js';
import { mine, NOT_KEPT } from './mine.js';

const $ = (id) => document.getElementById(id);
const EXAMPLES = [...$('example').options].map((o) => o.value).filter(Boolean);      // site/build.mjs fills them in from the scenes there are
const store = {
  get: (k, d = null) => { try { return localStorage.getItem('claymation.playground.' + k) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('claymation.playground.' + k, v); return true; } catch { return false; /* private mode, or full */ } },
};
const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
$('run-key').textContent = mac ? '⌘ ↵' : 'Ctrl ↵';

// ---------------------------------------------------------------------------------------------------------------
// Links: the scene in the URL hash (see link.js).

const sources = {};   // example name -> its text, as fetched
async function example(name) {
  if (!sources[name]) {
    const res = await fetch(`../scenes/${name}.js`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`could not fetch the ${name} scene (${res.status})`);
    sources[name] = await res.text();
  }
  return sources[name];
}
const exampleOf = (code) => EXAMPLES.find((n) => sources[n] === code) || '';
// The examples nobody asked for yet come once the first run is over, as on a slow line they would hold up three.js. Having
// them makes picking one quick, and code that is the same as one goes by its name.
let asked = false;
async function theOthers() {
  if (asked) return;
  asked = true;
  await Promise.all(EXAMPLES.map((n) => example(n).catch(() => null)));
  $('example').value = exampleOf(doc());
  saveLink();
}

// What the hash asks for: { code, example, light, orbit }. Falls back to the last draft, then to the bunny.
async function fromHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  const view = { light: h.get('light') || '', orbit: h.has('orbit') };
  try {
    if (h.get('code')) return { ...view, code: await unpack(h.get('code')) };
    if (EXAMPLES.includes(h.get('example'))) return { ...view, code: await example(h.get('example')) };
  } catch (err) {
    toast('That link did not open: ' + err.message);
  }
  const draft = store.get('draft');
  if (draft) return { ...view, code: draft };
  return { ...view, code: await example('bunny') };
}

async function linkFor(code) {
  const h = new URLSearchParams();
  const name = exampleOf(code);
  if (name) h.set('example', name); else h.set('code', await pack(code));
  if ($('light').value) h.set('light', $('light').value);
  if ($('orbit').checked) h.set('orbit', '');
  return '#' + h.toString().replace(/orbit=(&|$)/, 'orbit$1');
}
// Packing the code takes a moment, and an old link must not land on a newer one.
let links = 0;
async function saveLink() {
  const mine = ++links, hash = await linkFor(doc());
  if (mine === links && hash !== location.hash) history.replaceState(null, '', hash);
}

// ---------------------------------------------------------------------------------------------------------------
// The editor.

const clayHighlight = HighlightStyle.define([
  { tag: t.keyword, color: '#b83a28', fontWeight: '600' },
  { tag: [t.definitionKeyword, t.moduleKeyword, t.controlKeyword], color: '#b83a28', fontWeight: '600' },
  { tag: [t.string, t.special(t.string)], color: '#4f7a3a' },
  { tag: [t.number, t.bool, t.null], color: '#2e6c8e' },
  { tag: t.comment, color: '#7a6a57', fontStyle: 'italic' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#7a4a9e' },
  { tag: t.definition(t.variableName), color: '#33291f', fontWeight: '600' },
  { tag: t.propertyName, color: '#5b4632' },
  { tag: [t.operator, t.punctuation, t.bracket], color: '#7d6a56' },
]);

const auto = $('auto');
auto.checked = store.get('auto', '1') === '1';
auto.onchange = () => { store.set('auto', auto.checked ? '1' : '0'); if (auto.checked && doc() !== lastRun) schedule(); };

let timer = 0, draftTimer = 0, warned = false;
const schedule = () => { clearTimeout(timer); timer = setTimeout(run, 1000); };
const runKeys = keymap.of([
  { key: 'Mod-Enter', run: () => { run(); return true; } },
  { key: 'Mod-s', run: () => { run(); return true; } },
  indentWithTab,
]);

const view = new EditorView({
  parent: $('editor'),
  state: EditorState.create({
    doc: '',
    extensions: [
      runKeys, basicSetup, javascript(), syntaxHighlighting(clayHighlight), EditorState.tabSize.of(2),
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({ 'aria-label': 'Scene code', 'aria-describedby': 'leave' }),
      EditorView.updateListener.of((u) => {
        if (!u.docChanged || loading) return;
        clearTimeout(draftTimer);
        draftTimer = setTimeout(() => { if (!store.set('draft', doc()) && !warned) { warned = true; toast(NOT_KEPT, 5000); } }, 300);
        $('example').value = exampleOf(doc());
        view.dispatch(setDiagnostics(view.state, []));
        if (auto.checked) schedule();
      }),
    ],
  }),
});
const doc = () => view.state.doc.toString();
const kept = mine(store);
// opened: the kept scene this code came from, which Save then replaces without asking, as long as it still has the code it
// had here (asKept). Another tab may have saved a newer one.
let loading = false, opened = '', asKept = '';
function load(code) {
  loading = true;
  view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code }, selection: { anchor: 0 }, scrollIntoView: true });
  loading = false;
  $('example').value = exampleOf(code);
  opened = kept.all().find((s) => s.code === code)?.name ?? ''; asKept = code;
}

// Tab indents here, so whoever came in with Tab is told the way out (it is CodeMirror's own).
let tabbed = false;
addEventListener('keydown', (e) => { tabbed = e.key === 'Tab'; }, true);
addEventListener('pointerdown', () => { tabbed = false; }, true);
view.contentDOM.addEventListener('focus', () => { $('leave').hidden = !tabbed; });
view.contentDOM.addEventListener('blur', () => { $('leave').hidden = true; });

// Mark the line an error came from and bring it into view.
function pointAt(line, col, message) {
  if (!line || line > view.state.doc.lines) return;
  const l = view.state.doc.line(line);
  const from = Math.min(l.to, l.from + Math.max(0, (col || 1) - 1));
  const to = from < l.to ? l.to : Math.min(view.state.doc.length, from + 1);
  view.dispatch(setDiagnostics(view.state, [{ from, to, severity: 'error', message }]));
  view.dispatch({ effects: EditorView.scrollIntoView(from, { y: 'center' }) });
}

// ---------------------------------------------------------------------------------------------------------------
// Status line and console strip.

function status(kind, message, where = null) {
  const box = $('status');
  box.className = kind;
  box.querySelector('.msg').textContent = message;
  box.querySelector('.msg').title = message;
  box.querySelector('.where')?.remove();
  if (where?.line) {
    const b = document.createElement('button');
    b.className = 'where'; b.type = 'button'; b.textContent = `line ${where.line}`;
    b.onclick = () => { const l = view.state.doc.line(where.line); view.dispatch({ selection: { anchor: l.from }, scrollIntoView: true }); view.focus(); };
    box.querySelector('.msg').after(b);
  }
}
let logCount = 0;
function log(level, text) {
  const line = document.createElement('div');
  line.className = level; line.textContent = text;
  $('logs').append(line);
  if ($('logs').childElementCount > 200) $('logs').firstChild.remove();
  $('logs').scrollTop = $('logs').scrollHeight;
  logCount++;
  $('logs-toggle').textContent = `Console (${logCount})`;
}
function clearLogs() { $('logs').textContent = ''; logCount = 0; $('logs-toggle').textContent = 'Console'; }
function setLogsOpen(open) {
  $('logs').hidden = !open;
  $('logs-toggle').setAttribute('aria-expanded', String(open));
  $('logs-clear').hidden = !open;
  store.set('logs', open ? '1' : '0');
}
if (store.get('logs') === '1') setLogsOpen(true);
$('logs-toggle').onclick = () => setLogsOpen($('logs').hidden);
$('logs-clear').onclick = clearLogs;

let toastTimer = 0;
function toast(text, ms = Math.max(2600, text.length * 60)) {      // long enough to read it
  const el = $('toast');
  el.textContent = text; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

// ---------------------------------------------------------------------------------------------------------------
// Running a scene.

const box = $('stagebox');
let frame = null;        // the iframe on screen
let meta = null;
// A closed frame can only be written to. Each one's answers go to the run that made it; what comes from a scene is only
// ever shown or saved, never run.
const tell = (type, more = {}, to = frame) => to.contentWindow?.postMessage({ type, ...more }, '*');
const hears = new WeakMap(), owed = {};
addEventListener('message', (e) => hears.get(e.source)?.(e.data));
const ask = (type, more) => new Promise((ok) => { (owed[type] ??= []).push(ok); tell(type, more); });   // the answers come in the order they were asked for
// The preview as one page, see site/closed.mjs: the one of this release, and loaded once for all runs.
let pane = null;
const preview = () => (pane ??= fetch(`preview.html${new URL(import.meta.url).search}`).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).catch((err) => { pane = null; throw err; }));
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastRun = null, runId = 0, coming = null;      // coming: the iframe that is still loading

function params() {
  const q = new URLSearchParams({ ui: '0' });
  if ($('light').value) q.set('light', $('light').value);
  if ($('orbit').checked) q.set('orbit', '');
  return q.toString();
}

// A loop that never ends would freeze this page along with the scene, so each one checks the clock as it goes round.
// The check sits on the loop's own line, which keeps every line number the same.
function guarded(code) {
  const edits = [], tree = javascript().language.parser.parse(code); let broken = false;
  tree.iterate({ enter(n) {
    if (n.type.isError) broken = true;
    if (!/^(For|While|Do)Statement$/.test(n.name)) return;
    const body = n.node.getChild('Statement') ?? n.node.getChild('Block') ?? n.node.lastChild; if (!body) return;
    if (body.name === 'Block') edits.push([body.from + 1, ' __round();']); else edits.push([body.from, '{ __round(); '], [body.to, ' }']);
  } });
  if (broken) return code;
  return edits.sort((a, b) => b[0] - a[0]).reduce((s, [at, text]) => s.slice(0, at) + text + s.slice(at), code);
}

function run() {
  clearTimeout(timer);
  const id = ++runId, code = doc();
  lastRun = code;
  status('busy', 'Sculpting…');
  if (!frame) $('veil').classList.remove('gone');
  clearLogs();
  view.dispatch(setDiagnostics(view.state, []));
  saveLink();

  const next = document.createElement('iframe');
  next.title = 'Scene preview';
  next.style.opacity = '0';
  next.sandbox = 'allow-scripts';

  const drop = () => { next.remove(); };
  const failed = (message, where = {}) => {
    if (id !== runId) return drop();
    status('error', message, where);
    pointAt(where.line, where.col, message);
    $('veil').classList.add('gone');
    drop(); theOthers();
  };

  let mounted = false;
  const hear = (r) => {
    if (next === coming) coming = null;
    if (r.type === 'log') return log(r.level, r.message);
    if (r.type === 'error' && !mounted) return failed(r.message, r);
    if (r.type === 'up' || r.type === 'ready') { if (id !== runId) return drop(); }
    if (r.type === 'up') return tell('run', { code: guarded(code), params: params() }, next);
    if (r.type === 'ready' && !mounted) {
      mounted = true;
      meta = r.meta;
      const kind = meta.loop ? `${meta.seconds} s loop` : `${meta.seconds} s`;
      if (r.cut) { const t = `This piece is cut flat at the ${r.cut.sides.join(' and ')}: it is bigger than its box. Make the box bigger.`; status('error', t, r.cut); pointAt(r.cut.line, r.cut.col, t); } else
      status('', `${kind} at ${meta.fps} fps · sculpted in ${(r.ms / 1000).toFixed(1)} s`);
      return swap();
    }
    if (next !== frame) return;
    if (r.type === 'error') {   // an error from update() once the scene is on screen: it holds its frame
      playing = false; label();
      status('error', r.message, r);
      pointAt(r.line, r.col, r.message);
      log('error', r.message + (r.line ? ` (line ${r.line})` : ''));
    }
    if (r.type === 'clock') showClock(r);
    if (r.type === 'step') $('scrub').value = String(r.t);
    if (r.type === 'key') playback(r.key, r.repeat);
    if (r.type === 'png' || r.type === 'glb') owed[r.type]?.shift()?.(r);
  };
  // The new scene fades in over the old one, then the old iframe goes.
  const swap = () => {
    const old = frame;
    frame = next;
    for (const type in owed) for (const ok of owed[type].splice(0)) ok({ error: 'the scene was run again' });
    // One step is one frame, so the arrow keys move the clay, and the end is the last frame and not the first one again.
    // The little extra keeps that last frame in reach when 1 / fps was rounded up.
    $('scrub').step = String(1 / meta.fps);
    $('scrub').max = String((Math.max(1, Math.round((meta.seconds || 1) * meta.fps) - 1) + 1e-4) / meta.fps);
    if (!playing) { tell('pause'); tell('shoot', { t: Number($('scrub').value) % (meta.seconds || 1) }); }
    label();
    next.style.transition = 'opacity .25s';
    requestAnimationFrame(() => { next.style.opacity = '1'; });
    $('veil').classList.add('gone');
    theOthers();
    if (old) setTimeout(() => { tell('dispose', {}, old); setTimeout(() => old.remove(), 50); }, 300);
  };
  preview().then((html) => {
    if (id !== runId) return;
    next.srcdoc = html;
    coming?.remove(); coming = next;
    box.append(next);
    hears.set(next.contentWindow, hear);
  }, () => failed('The preview could not load. Check your connection and run again.'));
}

// The browser closes an open confirm() or prompt() as soon as a frame has loaded, and that counts as a no. So a preview
// that is still loading goes first, and is started again after the answer.
function question(kind, ...text) {
  const cut = coming; cut?.remove(); coming = null;
  const answer = window[kind](...text);
  if (cut) run();
  return answer;
}

// ---------------------------------------------------------------------------------------------------------------
// Preview controls.

function label() {
  const does = playing ? 'Pause' : 'Play';
  $('play').textContent = playing ? '❚❚' : '▶';
  $('play').setAttribute('aria-label', does);
  $('play').title = `${does} (Space)`;
}
$('play').onclick = () => {
  if (!frame) return;
  playing = !playing;
  tell(playing ? 'play' : 'pause');
  label();
};
$('scrub').oninput = () => {
  if (!frame) return;
  if (playing) { playing = false; tell('pause'); label(); }
  tell('shoot', { t: Number($('scrub').value) }); sayTime();
};
// What a screen reader says for the scrubber. Only while it has the focus, as it stands still then.
function sayTime() { const at = Number($('scrub').value); if (meta) $('scrub').ariaValueText = `${at.toFixed(2)} seconds, frame ${Math.round(at * meta.fps)}`; }
$('scrub').onfocus = sayTime;
$('scrub').onblur = () => { $('scrub').ariaValueText = null; };
// One frame back or forward, round the ends.
function stepFrame(by) {
  if (!frame) return;
  if (playing) { playing = false; tell('pause'); label(); }
  tell('step', { by });
}
$('back').onclick = () => stepFrame(-1);
$('next').onclick = () => stepFrame(1);

function playback(key, repeat) {
  if (key === ' ') { if (!repeat) $('play').click(); }
  else if (key === 's') { if (!repeat) $('snap').click(); }
  else if (key === 'f' && !$('full').hidden) { if (!repeat) $('full').click(); }
  else if (key === ',') stepFrame(-1);
  else if (key === '.') stepFrame(1);
  else return false;
  return true;
}
document.addEventListener('keydown', (e) => {
  if (e.target !== document.body || e.defaultPrevented || e.isComposing) return;
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
  if (playback(e.key, e.repeat)) e.preventDefault();
});

// Keep the scrubber and clock in step with the scene, which says when there is a new time.
function showClock({ t, frame: at }) {
  $('clock').textContent = `${Number(t).toFixed(2)}s f${Math.max(0, at)}`;
  if (playing && document.activeElement !== $('scrub')) $('scrub').value = String(t);
}

$('light').onchange = () => {
  if (frame) tell('light', { name: $('light').value || meta.light });
  saveLink();
};
$('orbit').onchange = () => run();

function save(file, type, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([file], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$('snap').onclick = async () => {
  if (!frame) return;
  const name = exampleOf(doc()) || 'clay', r = await ask('png');
  if (r.file) save(r.file, 'image/png', `${name}-${Number(r.frame)}.png`);
};
$('glb').onclick = async () => {
  if (!frame) return;
  const btn = $('glb'), name = exampleOf(doc()) || 'my-scene';
  btn.disabled = true; btn.textContent = 'Exporting…';
  const { file, error } = await ask('glb', { name });
  if (file) {
    save(file, 'model/gltf-binary', `${name}.glb`);
    toast(`Saved ${name}.glb (${(file.byteLength / 1048576).toFixed(1)} MB). It opens in Blender, game engines and AR viewers.`);
  } else toast('Could not export this scene: ' + error);
  btn.disabled = false; btn.textContent = 'GLB';
};
// A page that embeds the playground can keep it from going full screen. Then there is no button, and F does nothing.
if (!box.requestFullscreen || !document.fullscreenEnabled) $('full').hidden = true;
// The browser can still say no, to a script that clicks the button for instance. That is not an error in the scene.
$('full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen()).catch(() => {});
// The button is a toggle, so its pressed state and name follow the document, not the click: Esc and the
// browser's own controls leave full screen without touching the button.
function fullLabel() {
  const on = Boolean(document.fullscreenElement), full = $('full');
  full.setAttribute('aria-pressed', String(on));
  full.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
  full.title = on ? 'Exit full screen (F)' : 'Full screen (F)';
}
document.addEventListener('fullscreenchange', fullLabel);

// ---------------------------------------------------------------------------------------------------------------
// Top bar.

$('run').onclick = run;
addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && (e.key === 'Enter' || e.key === 's')) { e.preventDefault(); run(); }
});

// Ask before code that is kept nowhere makes room for another scene.
function mayReplace(what) {
  const code = doc();
  return !code.trim() || Boolean(exampleOf(code)) || kept.all().some((s) => s.code === code) || question('confirm', `Replace your code with ${what}? Your edits are not saved anywhere else.`);
}
// An example can take a while to arrive. Only the last one picked counts, and not if the code was changed in the meantime.
let picks = 0;
$('example').onchange = async () => {
  const name = $('example').value;
  if (!mayReplace(`the ${$('example').selectedOptions[0].text} scene`)) {
    $('example').value = '';
    return;
  }
  const pick = ++picks, before = doc();
  try {
    const code = await example(name);
    if (pick === picks && doc() === before) { load(code); run(); }
  } catch (err) { toast(err.message); }
};

// My scenes: the list is drawn afresh from storage every time, as another tab may have changed it.
function showMine(note = '') {
  const list = kept.all();
  $('mine').textContent = list.length ? `My scenes (${list.length})` : 'My scenes';
  $('mine-note').textContent = note;
  $('mine-list').replaceChildren(...list.map(({ name, at }) => {
    const row = document.createElement('li'), created = `Created ${new Date(at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`;
    row.dataset.name = name;
    for (const [act, text] of [['open', name], ['rename', 'Rename'], ['delete', 'Delete']]) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn'; b.dataset.act = act; b.textContent = text;
      b.setAttribute('aria-label', act === 'open' ? `Open ${name}. ${created}` : `${text} ${name}`);
      if (act === 'open') b.replaceChildren(...[['span', name], ['small', created]].map(([tag, textContent]) => Object.assign(document.createElement(tag), { textContent })));
      row.append(b);
    }
    return row;
  }));
}
showMine();      // for the number on the button
$('mine').onclick = () => { showMine(); $('mine-name').value = opened; $('mine-box').showModal(); };
$('mine-form').onsubmit = (e) => {
  e.preventDefault();
  const name = $('mine-name').value.trim(), there = kept.all().find((s) => s.name === name);
  if (!name || (there && !(name === opened && there.code === asKept) && !question('confirm', `Replace the “${name}” you saved before?`))) return;
  const ok = kept.save(name, doc());
  if (ok) { opened = name; asKept = doc(); }
  showMine(ok ? `Saved as “${name}”.` : NOT_KEPT);
};
$('mine-list').onclick = (e) => {
  const act = e.target.closest('button')?.dataset.act, row = e.target.closest('li'), name = row?.dataset.name, list = kept.all();
  if (!act) return;
  const scene = list.find((s) => s.name === name), at = [...$('mine-list').children].indexOf(row);
  if (!scene) return showMine(`“${name}” is no longer here.`);
  if (act === 'open') {
    if (!mayReplace(`“${name}”`)) return;
    $('mine-box').close();
    load(scene.code); opened = name; run();
    return;
  }
  if (act === 'rename') {
    const to = question('prompt', `A new name for “${name}”`, name)?.trim().slice(0, $('mine-name').maxLength);
    if (!to || to === name) return;
    const now = kept.all().map((s) => s.name);   // another tab may have changed them while this one asked
    if (!now.includes(name)) showMine(`“${name}” is no longer here.`);
    else if (now.includes(to)) showMine(`There is already a “${to}”. Pick another name.`);
    else if (!kept.rename(name, to)) showMine(NOT_KEPT);
    else { if (opened === name) $('mine-name').value = opened = to; showMine(`“${name}” is now “${to}”.`); }
  } else {
    if (!question('confirm', `Delete “${name}”? You cannot get it back.`)) return;
    if (opened === name) opened = '';
    showMine(kept.remove(name) ? `Deleted “${name}”.` : NOT_KEPT);
  }
  // The button that was pressed is gone with the old list, so the keyboard goes on from its place in the new one.
  ($('mine-list').children[at]?.querySelector(`[data-act=${act}]`) ?? $('mine-close')).focus();
};

$('page').onclick = async () => {
  try { await navigator.clipboard.writeText(sceneToPage(doc())); toast('Copied. It is a whole page that plays this scene: save it as an .html file, or take the parts you need.'); } catch { toast('The browser would not let me copy. Download the scene instead.'); }
};

$('share').onclick = async () => {
  await saveLink();
  const url = location.href;
  try {
    await navigator.clipboard.writeText(url);
    toast(url.length > 8000 ? `Link copied (${(url.length / 1024).toFixed(0)} KB long: some chat apps cut links this size).` : 'Link copied. Whoever opens it gets this exact scene.');
  } catch {
    toast('Copy the link from the address bar: it holds the whole scene.');
  }
};

$('download').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([doc()], { type: 'text/javascript' }));
  a.download = `${exampleOf(doc()) || 'my-scene'}.js`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

// The splitter between editor and preview: drag it, double click it for half and half, or focus it and use the arrow keys.
const split = (pct) => {
  pct = Math.min(75, Math.max(25, pct));
  document.documentElement.style.setProperty('--split', pct + '%');
  $('splitter').setAttribute('aria-valuenow', String(Math.round(pct)));
  store.set('split', String(pct));
};
if (store.get('split')) split(Number(store.get('split')));
$('splitter').onpointerdown = (e) => {
  const s = $('splitter'), work = $('work').getBoundingClientRect();
  s.setPointerCapture(e.pointerId); s.classList.add('drag');
  box.style.pointerEvents = 'none';   // the iframe would swallow the drag
  s.onpointermove = (m) => split(((m.clientX - work.left - 14) / (work.width - 28)) * 100);
  s.onlostpointercapture = () => { s.onpointermove = null; s.classList.remove('drag'); box.style.pointerEvents = ''; };
};
$('splitter').ondblclick = () => split(50);
$('splitter').onkeydown = (e) => {
  const now = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--split')) || 50;
  if (e.key === 'ArrowLeft') split(now - 4);
  if (e.key === 'ArrowRight') split(now + 4);
  if (e.key === 'Home') split(25);
  if (e.key === 'End') split(75);
};

// On a narrow page the preview is above the code, so Tab and screen readers get there first too. The code is what moves: an
// iframe that is moved loads again.
const narrow = matchMedia('(max-width: 820px)');
const order = () => (narrow.matches ? $('preview').after($('code')) : $('splitter').before($('code')));
narrow.onchange = () => { const typing = view.hasFocus; order(); if (typing) view.focus(); };
order();

// A reload, or coming back with the back button, finds the code as it was left. The address only has it as it last ran, and
// it can change while a reload is under way, so only the back button goes by it. A page opened anew starts without.
const LEFT = 'claymation.playground.left', came = performance.getEntriesByType('navigation')[0]?.type;
if (came === 'navigate') try { sessionStorage.removeItem(LEFT); } catch { /* private mode */ }
document.addEventListener('visibilitychange', () => { if (document.hidden && lastRun !== null) try { sessionStorage.setItem(LEFT, JSON.stringify([location.hash, doc()])); } catch { /* private mode, or full */ } });
function left() {
  try {
    const [hash, code] = JSON.parse(sessionStorage.getItem(LEFT));
    return came === 'reload' || hash === location.hash ? code : null;
  } catch { return null; }
}

// Opening a different link (pasted into the address bar, or the back button) loads that scene.
addEventListener('hashchange', async () => {
  if (location.hash === (await linkFor(doc()))) return;
  const want = await fromHash();
  $('light').value = want.light; $('orbit').checked = want.orbit;
  load(want.code); run();
});

// Start.
fromHash().then((want) => {
  $('light').value = ['studio', 'morning', 'golden', 'dusk', 'overcast', 'rainy', 'underwater', 'night', 'lamplight', 'candle', 'snow'].includes(want.light) ? want.light : '';
  $('orbit').checked = want.orbit;
  load(left() || want.code);
  run();
});
