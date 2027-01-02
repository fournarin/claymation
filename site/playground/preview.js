// The preview pane's side of the playground. The editor page sends { type: 'run', code, params } once per fresh frame;
// this turns the code into a module, mounts it with the same mountStage() the stage viewer uses, and reports errors with
// the line and column they came from in the editor's text. The frame is closed (sandbox), so the two only ever talk by
// message: the scene may be anybody's, and has no way to the page or to what the browser keeps for it.
import { mountStage } from '../stage/stage.js';
import { sculptCost } from '../lib/claykit.js';

let sceneUrl = '';
const report = (r, give = []) => parent.postMessage(r, '*', give);

// Where in the scene's own text an error points: browsers name the URL the code was loaded from in the stack.
function locate(err, fallback = {}) {
  const stack = String(err?.stack || '');
  const m = sceneUrl && stack.split(sceneUrl)[1]?.match(/^:(\d+):(\d+)/);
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
  fail(e.error || { message: e.message }, { line: e.filename === sceneUrl ? e.lineno : 0, col: e.colno });
});
addEventListener('unhandledrejection', (e) => { if (stage && !broken) { broken = true; stage.pause(); fail(e.reason); } });

// A module that does not parse rejects import() with no line number, so it is first added as a <script>: the
// window's error event for that carries the line and column.
function parse(url) {
  return new Promise((resolve) => {
    let syntax = null;
    const s = document.createElement('script');
    s.type = 'module'; s.src = url;
    const done = () => { removeEventListener('error', onError); s.remove(); resolve(syntax); };
    // Safari says no more about a script after this, so it is the end of it.
    const onError = (e) => { if (e.filename === url) { syntax = e; e.preventDefault(); done(); } };
    addEventListener('error', onError);
    s.onload = done; s.onerror = done;
    document.head.append(s);
  });
}

async function run({ code, params = '' }) {
  sceneUrl = `data:text/javascript;charset=utf-8,${encodeURIComponent(code)}`;   // not a blob: Safari won't import one in a closed frame
  const syntax = await parse(sceneUrl);
  if (syntax) {
    report({ type: 'error', message: syntax.message.replace(/^Uncaught /, '').replace(/Failed to execute '\w+' on '\w+': /, ''), line: syntax.lineno, col: syntax.colno });
    return;
  }
  let mod;
  try { mod = await import(sceneUrl); } catch (err) { return fail(err); }
  if (typeof mod.build !== 'function') {
    report({ type: 'error', message: 'The scene needs to export a build() function, like: export function build({ THREE, kit, scene, camera, aspect }) { ... }' });
    return;
  }
  const t0 = performance.now();
  try {
    stage = await mountStage({ scene: mod, params: new URLSearchParams(params) });
  } catch (err) { return fail(err); }
  // A scene says what it shows on its first line. That is what a screen reader gets for the picture.
  Object.assign(stage.renderer.domElement, { role: 'img', ariaLabel: code.match(/^\s*\/\/\s*"?(.+?)"?\s*$/m)?.[1] ?? 'The clay scene' });
  // Change a number and a piece can outgrow its box, which cuts it flat. It looks like a bug unless somebody says so.
  let cut = null; stage.scene.traverse((o) => { const c = o.geometry && sculptCost(o.geometry); if (c?.cut && !cut && c.stack.includes(sceneUrl)) cut = { sides: c.cut, ...locate(c) }; });
  report({ type: 'ready', cut, ms: Math.round(performance.now() - t0),
           meta: { seconds: stage.meta.seconds, fps: stage.meta.fps, loop: stage.meta.loop, light: mod.meta?.light || 'studio' } });
  tick();
}

// The playground's clock and scrubber. It hears about the time when there is a new one, which is 12 times a second.
let told = '';
function tick() {
  requestAnimationFrame(tick);
  const { t, frame } = stage.clock;
  if (told === `${t} ${frame}`) return;
  told = `${t} ${frame}`;
  report({ type: 'clock', t, frame });
}

// The scene as a 3D model with its loop as stop-motion keys, for Blender, a game engine or an AR viewer.
// Exporting poses the scene at every frame, so it is put back on the frame it was showing afterwards. Until then whatever
// else is asked for waits: a picture would be of the wrong frame, and a step would be undone.
let model = null;
async function exportGLB(name = 'clay') {
  if (!stage) throw new Error('no scene on screen');
  const { toGLB } = await import('../lib/clayexport.js');
  const t = stage.clock.real;
  try { return await toGLB(stage.scene, { stage, name }); } finally { stage.shoot(t); }
}

const does = {
  run,
  play: () => stage.play(),
  pause: () => stage.pause(),
  shoot: ({ t }) => stage.shoot(t),
  // One frame back or forward, round the ends.
  step({ by }) {
    const { seconds, fps } = stage.meta, count = Math.max(1, Math.round(seconds * fps));
    stage.shoot(((Math.max(0, stage.clock.frame) + by + count) % count) / fps);
    report({ type: 'step', t: stage.clock.t });
  },
  // Light changes in place: the set's lights are swapped and the frame redrawn, with no re-sculpt.
  light({ name }) {
    stage.set.setLight(name);
    stage.renderer.toneMappingExposure = stage.set.exposure;
    stage.renderer.shadowMap.needsUpdate = true;
    stage.redraw();
  },
  png() {
    stage.redraw();
    const { frame } = stage.clock;
    stage.renderer.domElement.toBlob(async (b) => { const file = await b.arrayBuffer(); report({ type: 'png', file, frame }, [file]); });
  },
  glb({ name }) {
    model = exportGLB(name).then((file) => report({ type: 'glb', file }), (err) => report({ type: 'glb', error: err.message }));
  },
  dispose: () => stage.dispose(),
};
// Any site can put this page in a frame of its own, and there an open one would run that site's code as ours.
const closed = self.origin === 'null';
addEventListener('message', async (e) => {
  if (!closed || e.source !== parent || !(stage || e.data.type === 'run')) return;
  await model;
  does[e.data.type]?.(e.data);
});

// The playground's keys work in here too. The stage has keys of its own, and only one of the two should act.
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.key === 's') e.stopPropagation();
  if (e.target !== document.body || e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
  if (![' ', 's', 'f', ',', '.'].includes(e.key)) return;
  e.preventDefault();
  report({ type: 'key', key: e.key, repeat: e.repeat });
});
report({ type: 'up' });
