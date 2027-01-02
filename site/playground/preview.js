// The preview pane's side of the playground. The editor page calls window.claymation.run(code, options) once per
// fresh load of preview.html; this turns the code into a module, mounts it with the same mountStage() the stage
// viewer uses, and reports errors with the line and column they came from in the editor's text.
import { mountStage } from '../stage/stage.js';
import { sculptCost } from '../lib/claykit.js';

let blobUrl = '';
let report = () => {};

// Where in the scene's own text an error points: browsers name the blob URL the code was loaded from in the stack.
function locate(err, fallback = {}) {
  const stack = String(err?.stack || '');
  const m = blobUrl && stack.split(blobUrl)[1]?.match(/^:(\d+):(\d+)/);
  if (m) return { line: +m[1], col: +m[2] };
  if (fallback.line) return fallback;
  return {};
}

function fail(err, where = {}) {
  const name = err?.name && err.name !== 'Error' ? err.name + ': ' : '';
  report({ type: 'error', message: name + (err?.message ?? String(err)), ...locate(err, where) });
}

// Logs from the scene go to the playground's console strip, as well as to the real console.
for (const level of ['log', 'info', 'warn', 'error']) {
  const real = console[level].bind(console);
  console[level] = (...args) => {
    real(...args);
    const text = args.map((a) => (typeof a === 'string' ? a : a instanceof Error ? a.message : safe(a))).join(' ');
    report({ type: 'log', level, message: text });
  };
}
function safe(v) { try { return JSON.stringify(v, (k, x) => (typeof x === 'number' && !Number.isInteger(x) ? +x.toFixed(4) : x)) ?? String(v); } catch { return String(v); } }

// Called by every loop in the scene. The beat only comes round when nothing is hogging the page.
let beat = performance.now(), rounds = 0; setInterval(() => { beat = performance.now(); }, 200);
window.__round = () => { if (++rounds % 512 === 0 && performance.now() - beat > 9000) { beat = performance.now(); throw new Error('Stopped: a loop here has been going for 9 seconds. Does it ever end?'); } };

let stage = null, broken = false;
// An error after the scene has mounted (in update() or resize()) would otherwise repeat on every frame: report it
// once and hold the frame, so the person can read it and fix the line.
addEventListener('error', (e) => {
  if (!stage || broken) return;
  broken = true; stage.pause();
  fail(e.error || { message: e.message }, { line: e.filename === blobUrl ? e.lineno : 0, col: e.colno });
});
addEventListener('unhandledrejection', (e) => { if (stage && !broken) { broken = true; stage.pause(); fail(e.reason); } });

// A module that does not parse rejects import() with no line number, so it is first added as a <script>: the
// window's error event for that carries the line and column.
function parse(url) {
  return new Promise((resolve) => {
    let syntax = null;
    const onError = (e) => { if (e.filename === url) { syntax = e; e.preventDefault(); } };
    addEventListener('error', onError);
    const s = document.createElement('script');
    s.type = 'module'; s.src = url;
    const done = () => { removeEventListener('error', onError); s.remove(); resolve(syntax); };
    s.onload = done; s.onerror = done;
    document.head.append(s);
  });
}

async function run(code, { params = '', onReport = () => {} } = {}) {
  report = onReport;
  blobUrl = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
  const syntax = await parse(blobUrl);
  if (syntax) {
    report({ type: 'error', message: syntax.message.replace(/^Uncaught /, ''), line: syntax.lineno, col: syntax.colno });
    return null;
  }
  let mod;
  try { mod = await import(blobUrl); } catch (err) { fail(err); return null; }
  if (typeof mod.build !== 'function') {
    report({ type: 'error', message: 'The scene needs to export a build() function, like: export function build({ THREE, kit, scene, camera, aspect }) { ... }' });
    return null;
  }
  const t0 = performance.now();
  try {
    stage = await mountStage({ scene: mod, params: new URLSearchParams(params) });
  } catch (err) { fail(err); return null; }
  // A scene says what it shows on its first line. That is what a screen reader gets for the picture.
  Object.assign(stage.renderer.domElement, { role: 'img', ariaLabel: code.match(/^\s*\/\/\s*"?(.+?)"?\s*$/m)?.[1] ?? 'The clay scene' });
  // Change a number and a piece can outgrow its box, which cuts it flat. It looks like a bug unless somebody says so.
  let cut = null; stage.scene.traverse((o) => { const c = o.geometry && sculptCost(o.geometry); if (c?.cut && !cut && c.stack.includes(blobUrl)) cut = { sides: c.cut, ...locate(c) }; });
  report({ type: 'ready', cut, ms: Math.round(performance.now() - t0),
           meta: { seconds: stage.meta.seconds, fps: stage.meta.fps, loop: stage.meta.loop, light: mod.meta?.light || 'studio' } });
  return stage;
}

// The scene as a 3D model with its loop as stop-motion keys, for Blender, a game engine or an AR viewer.
// Exporting poses the scene at every frame, so it is put back on the frame it was showing afterwards.
async function exportGLB(name = 'clay') {
  if (!stage) throw new Error('no scene on screen');
  const { toGLB } = await import('../lib/clayexport.js');
  const t = stage.clock.real;
  try { return await toGLB(stage.scene, { stage, name }); } finally { stage.shoot(t); }
}

window.claymation = { run, exportGLB, get stage() { return stage; } };
window.dispatchEvent(new Event('claymation-ready'));
