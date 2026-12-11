// stage.js: puts a clay scene on a web page. The page renders only when a new stop-motion frame is due
// (12 times a second by default), so it stays cool on a laptop and reads as stop motion, not as smooth 3D.
//
//   import { mountStage } from './stage.js';
//   const stage = await mountStage({ scene: '../scenes/my-scene.js' });   // a URL or an imported module
//
// Options: canvas (made for you, full page, if absent), params (URLSearchParams: t, fps, light, orbit, nolens, demo, ui),
// overrides (meta fields to replace, e.g. { lens: { blur: 0 } }),
// note and button elements for the loading text and the pause button, pixelRatio cap (default 2).
// Returns the stage from claystage.js plus play(), pause(), sample(u, v) and dispose().

import * as THREE from 'three';
import { createStage } from '../lib/claystage.js';

export async function mountStage({ scene, canvas, params = new URLSearchParams(), overrides: extra = {}, note = null, button = null, pixelRatio = 2 } = {}) {
  const mod = typeof scene === 'string' ? await import(new URL(scene, document.baseURI).href) : scene;
  const fullPage = !canvas;
  if (!canvas) { canvas = document.createElement('canvas'); document.body.prepend(canvas); }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: false });
  const dpr = () => Math.min(window.devicePixelRatio || 1, pixelRatio);
  const size = () => [canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight];
  renderer.setPixelRatio(dpr());
  renderer.setSize(...size(), false);

  const overrides = { ...extra };
  if (params.has('fps')) overrides.fps = Number(params.get('fps'));
  if (params.has('light')) overrides.light = params.get('light');
  if (params.has('nolens')) overrides.lens = false;
  if (params.has('demo')) overrides.demo = true;

  // Sculpting is synchronous and takes a second or two: let the page paint the note first.
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  const [w, h] = size();
  const stage = await createStage(mod, { renderer, width: w, height: h, overrides });
  if (fullPage && mod.meta?.set?.backdrop != null) document.body.style.background = '#' + new THREE.Color(mod.meta.set.backdrop).getHexString();

  let controls = null;
  if (params.has('orbit')) {
    const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
    controls = new OrbitControls(stage.camera, canvas);
    controls.target.copy(new THREE.Vector3(0, 0, -1).applyQuaternion(stage.camera.quaternion).multiplyScalar(stage.camera.position.length()).add(stage.camera.position));
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();
    controls.addEventListener('change', () => stage.redraw());
  }

  // Motion: hold one frame for ?t= or for people who ask their system for reduced motion.
  const still = params.has('t') ? Number(params.get('t')) : null;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = still == null && !calm.matches;
  stage.shoot(still ?? stage.meta.still ?? stage.meta.seconds * 0.4);

  let last = performance.now(), raf = 0;
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.25); last = now;   // a background tab must not jump ahead
    if (playing) stage.step(dt);
  };
  raf = requestAnimationFrame(loop);

  const label = () => { if (!button) return; button.textContent = playing ? '❚❚' : '▶'; button.setAttribute('aria-label', playing ? 'Pause' : 'Play'); };
  const play = () => { playing = true; last = performance.now(); label(); };
  const pause = () => { playing = false; label(); };
  if (button && params.get('ui') !== '0') { button.hidden = false; button.onclick = () => (playing ? pause() : play()); label(); }

  const onKey = (e) => {
    if (e.target.closest?.('input, textarea, [contenteditable]')) return;
    if (e.code === 'Space') { e.preventDefault(); playing ? pause() : play(); }
    if (e.key === 's') { stage.redraw(); canvas.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `clay-${stage.clock.frame}.png`; a.click(); }); }
  };
  addEventListener('keydown', onKey);

  const fit = () => {
    renderer.setPixelRatio(dpr());
    const [cw, ch] = size();
    renderer.setSize(cw, ch, false);
    stage.resize(cw, ch);
    controls?.update();
    stage.redraw();
  };
  const ro = new ResizeObserver(fit); ro.observe(canvas);

  if (note) note.style.opacity = 0;
  // The colour of the rendered frame at (u, v), 0..1 from the top left, as a CSS colour: use it to make a page's
  // background meet the set's backdrop with no visible edge.
  const sample = (u = 0.5, v = 0.04) => {
    stage.redraw();
    const gl = renderer.getContext(), px = new Uint8Array(4);
    gl.readPixels(Math.floor(u * (gl.drawingBufferWidth - 1)), Math.floor((1 - v) * (gl.drawingBufferHeight - 1)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return `rgb(${px[0]} ${px[1]} ${px[2]})`;
  };
  const dispose = () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('keydown', onKey); controls?.dispose(); renderer.dispose(); };
  return Object.assign(stage, { renderer, controls, play, pause, sample, dispose });
}
