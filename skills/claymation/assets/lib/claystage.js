// claystage.js: the one place a clay scene is put together and shot, shared by the browser page
// (assets/stage/) and the headless renderer (scripts/render.mjs), so a scene looks the same in both.
//
//   const stage = await createStage(sceneModule, { renderer, width, height });
//   stage.shoot(1.5);                     // pose the scene at 1.5 s and render that frame
//   stage.pose(1.5);                      // pose it without rendering (to export a model)
//   if (stage.step(dt)) { ... }           // advance real time; renders only when a new stop-motion frame is due
//   stage.resize(w, h);                   // after the canvas changes size
//
// A scene module exports `meta` and `build(ctx)`. build may return { update(t, frame, clock), resize(aspect) }.
// ctx holds { THREE, kit, scene, camera, set, renderer, aspect, width, height, headless, meta }.

import * as THREE from 'three';
import * as claykit from './claykit.js';
import * as claytext from './claytext.js';
import { clayLens } from './claypost.js';

// Scenes get the whole kit, letters and logos included, as ctx.kit.
const kit = { ...claykit, ...claytext };

export const DEFAULT_META = { size: [1280, 720], fps: 12, seconds: 4, loop: true, light: 'studio', set: {}, lens: {} };

export async function createStage(mod, { renderer, width, height, headless = false, overrides = {} } = {}) {
  const meta = { ...DEFAULT_META, ...(mod.meta || {}), ...overrides };
  const scene = new THREE.Scene();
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
  const live = (await mod.build(ctx)) || {};
  const lens = meta.lens === false ? null : clayLens(renderer, scene, camera, meta.lens);

  const time = (seconds) => (meta.loop && meta.seconds > 0 ? ((seconds % meta.seconds) + meta.seconds) % meta.seconds : seconds);
  const render = () => { if (lens) lens.render(clock.frame); else renderer.render(scene, camera); };
  const pose = () => { live.update?.(clock.t, clock.frame, clock); renderer.shadowMap.needsUpdate = true; };

  const poseAt = (seconds) => {
    const target = time(seconds);
    if (!meta.loop) for (let f = Math.max(clock.frame + 1, 0); f < Math.round(target * clock.fps); f++) { clock.set(f / clock.fps); pose(); }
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
      if (meta.loop && meta.seconds > 0 && clock.real >= meta.seconds) clock.set(time(clock.real));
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
  };
}
