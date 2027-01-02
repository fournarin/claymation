// claystage.js: the one place a clay scene is put together and shot, shared by the browser page
// (assets/stage/) and the headless renderer (scripts/render.mjs), so a scene looks the same in both.
//
//   const stage = await createStage(sceneModule, { renderer, width, height });
//   stage.shoot(1.5);                     // pose the scene at 1.5 s and render that frame
//   stage.pose(1.5);                      // pose it without rendering (to export a model)
//   if (stage.step(dt)) { ... }           // advance real time; renders only when a new stop-motion frame is due
//   stage.resize(w, h);                   // after the canvas changes size
//   stage.dispose();                      // give back what the scene and its lens hold on the graphics card
//
// A scene module exports `meta` and `build(ctx)`. build may return { update(t, frame, clock), resize(aspect) }.
// ctx holds { THREE, kit, scene, camera, set, renderer, aspect, width, height, headless, meta }.

import * as THREE from 'three';
import * as claykit from './claykit.js';
import * as claytext from './claytext.js';
import * as claydoodle from './claydoodle.js';
import { STICKERS, fitting, spelling } from './claystickers.js';
import { alive, ACTS } from './clayalive.js';
import * as claypose from './claypose.js';
import { clayLens } from './claypost.js';

// Scenes get the whole kit, letters, logos and stickers included, as ctx.kit.
const kit = { ...claykit, ...claytext, ...claydoodle, STICKERS, fitting, spelling, alive, ACTS, ...claypose };

// People and sets are big, and most pages have neither: they are fetched for the first scene that names one.
export const LATER = {
  './clayfolk.js': ['MOODS', 'POSES', 'sitting', 'mouthing', 'person'],
  './claysets.js': ['ground', 'hill', 'tree', 'bush', 'tuft', 'flower', 'rock', 'cloud', 'fence', 'bench', 'lamp', 'house', 'room', 'chair', 'sofa', 'table', 'bed', 'rug', 'picture', 'mug', 'scatter'],
  './clayfx.js': ['splash', 'sparkle', 'puff', 'confetti', 'sign', 'weather'],
};
class Later extends Error { constructor(name) { super(`kit.${name} has to be named inside build() or the update() it returns, so that it is loaded before the film starts`); } }
for (const name of Object.values(LATER).flat()) Object.defineProperty(kit, name, { configurable: true, enumerable: true, get() { throw new Later(name); } });
let loading = null;
const loadLater = () => (loading ??= Promise.all([import('./clayfolk.js'), import('./claysets.js'), import('./clayfx.js')]).then((all) => { for (const m of all) for (const [k, v] of Object.entries(m)) Object.defineProperty(kit, k, { configurable: true, enumerable: true, writable: true, value: v }); }, (e) => { loading = null; throw e; }));
const named = new RegExp(`\\b(${Object.values(LATER).flat().join('|')})\\b`);

export const DEFAULT_META = { size: [1280, 720], fps: 12, seconds: 4, loop: true, light: 'studio', set: {}, lens: {} };

// Everything a scene holds on the graphics card. The renderer is the caller's, and stays.
function disposeScene(scene) {
  const geos = new Set(), mats = new Set(), texs = new Set(), rts = new Set(), lights = new Set(), inst = [];
  if (scene.background?.isTexture) texs.add(scene.background);
  if (scene.environment?.isTexture) texs.add(scene.environment);
  scene.traverse((o) => {
    if (o.geometry) geos.add(o.geometry);
    if (o.material) { if (Array.isArray(o.material)) { for (const m of o.material) if (m) mats.add(m); } else mats.add(o.material); }
    if (o.isInstancedMesh) inst.push(o);
    if (o.isLight) { if (o.shadow?.map) rts.add(o.shadow.map); if (o.shadow?.mapPass) rts.add(o.shadow.mapPass); lights.add(o); }
  });
  for (const m of mats) {
    for (const v of Object.values(m)) if (v?.isTexture) texs.add(v);
    if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u?.value?.isTexture) texs.add(u.value);
  }
  for (const o of inst) { try { o.dispose(); } catch {} }
  for (const rt of rts) { try { rt.dispose(); } catch {} }
  for (const t of texs) { try { t.dispose(); } catch {} }
  for (const g of geos) { try { g.dispose(); } catch {} }
  for (const m of mats) { try { m.dispose(); } catch {} }
  for (const l of lights) { try { l.dispose?.(); } catch {} }
}

export async function createStage(mod, { renderer, width, height, headless = false, overrides = {} } = {}) {
  // set and lens are option bags: an override changes the fields it names and keeps the scene's others
  // (overriding the blur must not lose the scene's focus). lens: false still turns the lens off.
  if (headless || named.test(String(mod.build))) await loadLater();
  const own = mod.meta || {};
  const meta = { ...DEFAULT_META, ...own, ...overrides };
  for (const k of ['set', 'lens']) {
    const a = own[k], b = overrides[k];
    if (b && typeof b === 'object' && a && typeof a === 'object') meta[k] = { ...a, ...b };
  }
  const scene = new THREE.Scene();
  if (meta.fastClay) scene.userData.fastClay = true;
  // A tabletop never needs a near plane closer than a quarter unit, and a far one keeps depth precise where
  // pieces meet (16-bit depth buffers, as in WebGL1 render targets, show steps along a waterline otherwise).
  const camera = new THREE.PerspectiveCamera(30, width / height, 0.25, 80);
  const set = kit.claySet(scene, { ...(meta.set || {}), light: meta.light });
  kit.setupRenderer(renderer, set);
  // Shadows change only when the scene moves, so they are worked out again on a new pose, not on every redraw
  // (an orbit, a resize, a held frame).
  renderer.shadowMap.autoUpdate = false;
  const clock = new kit.Clock({ fps: meta.fps });
  const ctx = { THREE, kit, scene, camera, set, renderer, aspect: width / height, width, height, headless, meta };
  let live, lens;
  try {
    live = (await mod.build(ctx)) || {};
    if (named.test(String(live.update))) await loadLater();
    lens = meta.lens === false ? null : clayLens(renderer, scene, camera, meta.lens);
  } catch (e) {
    disposeScene(scene);
    if (e instanceof Later) { await loadLater(); return createStage(mod, { renderer, width, height, headless, overrides }); }      // named in a helper outside build()
    throw e;
  }

  // Wrap into the loop by whole loops, and leave a time already inside it untouched: (x % s + s) % s turns
  // 0.25 into 0.24999999999999978, which floors to the frame before.
  const time = (seconds) => {
    if (!(meta.loop && meta.seconds > 0) || (seconds >= 0 && seconds < meta.seconds)) return seconds;
    const w = seconds - Math.floor(seconds / meta.seconds) * meta.seconds;
    return w >= meta.seconds ? 0 : w;
  };
  const render = () => { const look = camera.userData.lens; if (lens && look) lens.set(look); if (lens) lens.render(clock.frame); else renderer.render(scene, camera); };
  // The last frame posed, or -1 before the first. A new clock already reads frame 0, so going by the clock would leave
  // frame 0 out when a simulation starts part way in (--still 1.5), and it would not end up where the video does.
  let posed = -1;
  const pose = () => { posed = clock.frame; live.update?.(clock.t, clock.frame, clock); renderer.shadowMap.needsUpdate = true; };

  const poseAt = (seconds) => {
    const target = time(seconds);
    if (!meta.loop) for (let f = posed + 1; f < Math.round(target * clock.fps); f++) { clock.set(f / clock.fps); pose(); }
    clock.set(target); pose();
  };

  return {
    meta, scene, camera, set, clock, live, lens, ctx,
    // Pose and render the frame at `seconds` (wrapped into the loop when meta.loop). A scene with loop: false
    // is a simulation (a game, a physics toy), so every frame up to `seconds` is posed in order first.
    shoot(seconds) { poseAt(seconds); render(); },
    // Pose the scene at `seconds` without rendering (to export a model, or to read where things are).
    pose: poseAt,
    // Advance by dt real seconds. Returns true when a new frame was posed and rendered.
    step(dt) {
      if (!clock.tick(dt)) return false;
      // Wrap by whole frames: real time summed from screen ticks can sit a hair under the loop's end while
      // its frame is already the first one of the next lap.
      const n = Math.round(meta.seconds * clock.fps);
      if (meta.loop && n > 0 && clock.frame >= n) clock.set(Math.max(0, clock.real - meta.seconds * Math.floor(clock.frame / n)));
      pose(); render(); return true;
    },
    // Render again without moving time (after an orbit, a resize or a light change).
    redraw() { render(); },
    resize(w, h) {
      ctx.aspect = w / h; ctx.width = w; ctx.height = h;
      camera.aspect = w / h; camera.updateProjectionMatrix();
      live.resize?.(w / h);
      renderer.shadowMap.needsUpdate = true;      // a scene may move pieces to fit a new shape of screen
      lens?.setSize();
    },
    dispose() { disposeScene(scene); try { lens?.composer.dispose(); } catch {} },
  };
}
