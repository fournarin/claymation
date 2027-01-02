// The playground: a code editor on the left, the scene on the right, re-sculpted when the code changes.
//
// The scene runs in preview.html inside an iframe, and every run gets a fresh iframe, so a run starts from a clean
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

const $ = (id) => document.getElementById(id);
const EXAMPLES = [...$('example').options].map((o) => o.value).filter(Boolean);      // site/build.mjs fills them in from the scenes there are
const store = {
  get: (k, d = null) => { try { return localStorage.getItem('claymation.playground.' + k) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('claymation.playground.' + k, v); } catch { /* private mode */ } },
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
async function saveLink() {
  const hash = await linkFor(doc());
  if (hash !== location.hash) history.replaceState(null, '', hash);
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

let timer = 0, draftTimer = 0;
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
        draftTimer = setTimeout(() => store.set('draft', doc()), 300);
        $('example').value = exampleOf(doc());
        view.dispatch(setDiagnostics(view.state, []));
        if (auto.checked) schedule();
      }),
    ],
  }),
});
const doc = () => view.state.doc.toString();
let loading = false;
function load(code) {
  loading = true;
  view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code }, selection: { anchor: 0 }, scrollIntoView: true });
  loading = false;
  $('example').value = exampleOf(code);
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
let stage = null;        // its stage (from stage.js)
let meta = null;
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastRun = null, runId = 0;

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
  next.src = `preview.html${new URL(import.meta.url).search}`;   // the frame of this release, see site/fresh.mjs
  box.append(next);

  const drop = () => { next.remove(); };
  const failed = (message, where = {}) => {
    if (id !== runId) return drop();
    status('error', message, where);
    pointAt(where.line, where.col, message);
    $('veil').classList.add('gone');
    drop();
  };

  next.onload = async () => {
    if (id !== runId) return drop();
    const api = next.contentWindow.claymation;
    if (!api) return failed('The preview could not load three.js. Check your connection and run again.');
    let mounted = false;
    const s = await api.run(guarded(code), {
      params: params(),
      onReport: (r) => {
        if (r.type === 'log') return log(r.level, r.message);
        if (r.type === 'error' && !mounted) return failed(r.message, r);
        if (r.type === 'error') {   // an error from update() once the scene is on screen: it holds its frame
          if (next !== frame) return;
          playing = false; label();
          status('error', r.message, r);
          pointAt(r.line, r.col, r.message);
          log('error', r.message + (r.line ? ` (line ${r.line})` : ''));
          return;
        }
        if (r.type === 'ready') {
          mounted = true;
          meta = r.meta;
          const kind = meta.loop ? `${meta.seconds} s loop` : `${meta.seconds} s`;
          if (r.cut) { const t = `This piece is cut flat at the ${r.cut.sides.join(' and ')}: it is bigger than its box. Make the box bigger.`; status('error', t, r.cut); pointAt(r.cut.line, r.cut.col, t); } else
          status('', `${kind} at ${meta.fps} fps · sculpted in ${(r.ms / 1000).toFixed(1)} s`);
        }
      },
    });
    if (id !== runId || !s) { if (s) s.dispose(); return drop(); }
    // Swap: the new scene fades in over the old one, then the old iframe goes.
    const old = frame;
    frame = next; stage = s;
    frame.contentDocument.addEventListener('keydown', playbackKey);
    // One step is one frame, so the arrow keys move the clay, and the end is the last frame and not the first one again.
    // The little extra keeps that last frame in reach when 1 / fps was rounded up.
    $('scrub').step = String(1 / meta.fps);
    $('scrub').max = String((Math.max(1, Math.round((meta.seconds || 1) * meta.fps) - 1) + 1e-4) / meta.fps);
    if (!playing) { stage.pause(); stage.shoot(Number($('scrub').value) % (meta.seconds || 1)); }
    label();
    next.style.transition = 'opacity .25s';
    requestAnimationFrame(() => { next.style.opacity = '1'; });
    $('veil').classList.add('gone');
    setTimeout(() => { if (old) { try { old.contentWindow.claymation?.stage?.dispose(); } catch { /* gone */ } old.remove(); } }, 300);
  };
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
  if (!stage) return;
  playing = !playing;
  playing ? stage.play() : stage.pause();
  label();
};
$('scrub').oninput = () => {
  if (!stage) return;
  if (playing) { playing = false; stage.pause(); label(); }
  stage.shoot(Number($('scrub').value)); sayTime();
};
// What a screen reader says for the scrubber. Only while it has the focus, as it stands still then.
function sayTime() { const at = Number($('scrub').value); if (meta) $('scrub').ariaValueText = `${at.toFixed(2)} seconds, frame ${Math.round(at * meta.fps)}`; }
$('scrub').onfocus = sayTime;
$('scrub').onblur = () => { $('scrub').ariaValueText = null; };
// One frame back or forward, round the ends.
function stepFrame(by) {
  if (!stage) return;
  if (playing) { playing = false; stage.pause(); label(); }
  const count = Math.max(1, Math.round(meta.seconds * meta.fps));
  const t = ((Math.max(0, stage.clock.frame) + by + count) % count) / meta.fps;
  $('scrub').value = String(t);
  stage.shoot(t);
}
$('back').onclick = () => stepFrame(-1);
$('next').onclick = () => stepFrame(1);

function playbackKey(e) {
  // The preview also handles Space and s. Only the playground should act on them.
  if (e.currentTarget !== document && (e.code === 'Space' || e.key === 's')) e.stopPropagation();
  if (e.target !== e.currentTarget.body || e.defaultPrevented || e.isComposing) return;
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
  if (e.key === ' ') { if (!e.repeat) $('play').click(); }
  else if (e.key === 's') { if (!e.repeat) $('snap').click(); }
  else if (e.key === 'f' && !$('full').hidden) { if (!e.repeat) $('full').click(); }
  else if (e.key === ',') stepFrame(-1);
  else if (e.key === '.') stepFrame(1);
  else return;
  e.preventDefault();
}
document.addEventListener('keydown', playbackKey);

// Keep the scrubber and clock in step with the scene.
(function tick() {
  requestAnimationFrame(tick);
  if (!stage) return;
  const c = stage.clock;
  if (playing && document.activeElement !== $('scrub')) $('scrub').value = String(c.t);
  $('clock').textContent = `${c.t.toFixed(2)}s f${Math.max(0, c.frame)}`;
})();

// Light changes in place: the set's lights are swapped and the frame redrawn, with no re-sculpt.
$('light').onchange = () => {
  if (stage) {
    stage.set.setLight($('light').value || meta.light);
    stage.renderer.toneMappingExposure = stage.set.exposure;
    stage.renderer.shadowMap.needsUpdate = true;
    stage.redraw();
  }
  saveLink();
};
$('orbit').onchange = () => run();

$('snap').onclick = () => {
  if (!stage) return;
  stage.redraw();
  stage.renderer.domElement.toBlob((b) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = `${exampleOf(doc()) || 'clay'}-${stage.clock.frame}.png`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
};
$('glb').onclick = async () => {
  if (!frame || !stage) return;
  const btn = $('glb'), name = exampleOf(doc()) || 'my-scene';
  btn.disabled = true; btn.textContent = 'Exporting…';
  try {
    const buf = await frame.contentWindow.claymation.exportGLB(name);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([buf], { type: 'model/gltf-binary' }));
    a.download = `${name}.glb`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast(`Saved ${name}.glb (${(buf.byteLength / 1048576).toFixed(1)} MB). It opens in Blender, game engines and AR viewers.`);
  } catch (err) {
    toast('Could not export this scene: ' + err.message);
  } finally {
    btn.disabled = false; btn.textContent = 'GLB';
  }
};
if (!box.requestFullscreen) $('full').hidden = true;
$('full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen());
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

$('example').onchange = async () => {
  const name = $('example').value;
  const current = doc();
  if (!exampleOf(current) && current.trim() && !confirm(`Replace your code with the ${$('example').selectedOptions[0].text} scene? Your edits are not saved anywhere else.`)) {
    $('example').value = '';
    return;
  }
  try { load(await example(name)); run(); } catch (err) { toast(err.message); }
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

// A reload, or coming back with the back button, finds the code as it was left. The address only has it as it last ran.
const LEFT = 'claymation.playground.left';
document.addEventListener('visibilitychange', () => { if (document.hidden && lastRun !== null) try { sessionStorage.setItem(LEFT, JSON.stringify([location.hash, doc()])); } catch { /* private mode, or full */ } });
function left() {
  try {
    const [hash, code] = JSON.parse(sessionStorage.getItem(LEFT));
    return performance.getEntriesByType('navigation')[0].type !== 'navigate' && hash === location.hash ? code : null;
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
Promise.all(EXAMPLES.map((n) => example(n).catch(() => null))).then(async () => {
  const want = await fromHash();
  $('light').value = ['studio', 'morning', 'golden', 'dusk', 'overcast', 'rainy', 'underwater', 'night', 'lamplight', 'candle', 'snow'].includes(want.light) ? want.light : '';
  $('orbit').checked = want.orbit;
  load(left() || want.code);
  run();
});
