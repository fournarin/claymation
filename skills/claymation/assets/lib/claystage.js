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
// A scene module exports `meta` and `build(ctx)`, or `meta`, `buildShared(ctx)` and frame-counted `shots`.
// Sequence shot ctx.scene/ctx.root owns that shot; ctx.stageScene refers to the shared THREE.Scene.

import * as THREE from 'three';
import * as claykit from './claykit.js';
import * as claytext from './claytext.js';
import * as claydoodle from './claydoodle.js';
import { STICKERS, fitting, spelling } from './claystickers.js';
import { alive, ACTS } from './clayalive.js';
import { clayLens } from './claypost.js';

// Scenes get the whole kit, letters, logos and stickers included, as ctx.kit.
const kit = { ...claykit, ...claytext, ...claydoodle, STICKERS, fitting, spelling, alive, ACTS };

export const DEFAULT_META = { size: [1280, 720], fps: 12, seconds: 4, loop: true, light: 'studio', set: {}, lens: {} };

function resourcesIn(root) {
  const geos = new Set(), mats = new Set(), texs = new Set(), rts = new Set(), lights = new Set(), inst = [];
  if (root.background?.isTexture) texs.add(root.background);
  if (root.environment?.isTexture) texs.add(root.environment);
  root.traverse((o) => {
    if (o.geometry) geos.add(o.geometry);
    if (o.material) { if (Array.isArray(o.material)) { for (const m of o.material) if (m) mats.add(m); } else mats.add(o.material); }
    if (o.isInstancedMesh) inst.push(o);
    if (o.isLight) { if (o.shadow?.map) rts.add(o.shadow.map); if (o.shadow?.mapPass) rts.add(o.shadow.mapPass); lights.add(o); }
  });
  for (const m of mats) {
    for (const v of Object.values(m)) if (v?.isTexture) texs.add(v);
    if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u?.value?.isTexture) texs.add(u.value);
  }
  return { geos, mats, texs, rts, lights, inst };
}

// Everything a scene holds on the graphics card. The renderer is the caller's, and stays.
function disposeScene(root, protectedResources = null, priorResources = null) {
  const found = resourcesIn(root);
  if (priorResources) {
    for (const name of ['geos', 'mats', 'texs', 'rts', 'lights']) for (const item of priorResources[name]) found[name].add(item);
    for (const item of priorResources.inst) if (!found.inst.includes(item)) found.inst.push(item);
  }
  const dispose = (items, skip = new Set()) => { for (const item of items) if (!skip.has(item)) { try { item.dispose?.(); } catch {} } };
  for (const o of found.inst) if (!protectedResources?.inst.has(o)) { try { o.dispose(); } catch {} }
  const disposedTargets = new Set();
  for (const light of found.lights) {
    const shadow = light.shadow;
    if (protectedResources?.lights.has(light) || typeof shadow?.dispose !== 'function') continue;
    const targets = [shadow.map, shadow.mapPass].filter(Boolean);
    if (targets.some((target) => protectedResources?.rts.has(target))) continue;
    const disposeLight = light.dispose !== THREE.Light.prototype.dispose ? light.dispose : shadow.dispose;
    try { disposeLight.call(light); } catch {}
    for (const target of targets) disposedTargets.add(target);
  }
  dispose(found.rts, new Set([...(protectedResources?.rts || []), ...disposedTargets]));
  dispose(found.texs, protectedResources?.texs);
  dispose(found.geos, protectedResources?.geos);
  dispose(found.mats, protectedResources?.mats);
  for (const light of found.lights) {
    if (!protectedResources?.lights.has(light) && typeof light.shadow?.dispose !== 'function') { try { light.dispose?.(); } catch {} }
  }
  root.removeFromParent();
}

function disposePartialScene(scene) {
  disposeScene(scene);
}

function snapshotStageState({ scene, camera, set, renderer }) {
  const cameraProps = ['fov', 'aspect', 'near', 'far', 'zoom', 'filmGauge', 'filmOffset'];
  const cameraState = Object.fromEntries(cameraProps.map((key) => [key, camera[key]]));
  for (const key of ['position', 'quaternion', 'up', 'scale']) cameraState[key] = camera[key].clone();
  cameraState.view = camera.view ? { ...camera.view } : null;
  const lightState = [set.key, set.fill, set.rim].map((light) => ({
    light,
    color: light.color.clone(),
    intensity: light.intensity,
    position: light.position.clone(),
    quaternion: light.quaternion.clone(),
    ...(light.groundColor && { groundColor: light.groundColor.clone() }),
    ...(light.shadow && {
      shadow: Object.fromEntries(['bias', 'normalBias', 'radius', 'blurSamples', 'autoUpdate', 'needsUpdate', 'type']
        .map((key) => [key, light.shadow[key]])),
      shadowSize: light.shadow.mapSize.clone(),
      camera: Object.fromEntries(['left', 'right', 'top', 'bottom', 'near', 'far', 'zoom']
        .map((key) => [key, light.shadow.camera[key]])),
    }),
  }));
  const background = (value) => value?.clone?.() ?? value;
  return {
    camera: cameraState,
    lights: lightState,
    exposure: set.exposure,
    toneMappingExposure: renderer.toneMappingExposure,
    shadowMap: { enabled: renderer.shadowMap.enabled, type: renderer.shadowMap.type, autoUpdate: renderer.shadowMap.autoUpdate },
    lamp: set.lamp.value.clone(),
    background: background(scene.background),
    environment: scene.environment,
    fog: background(scene.fog),
  };
}

function restoreStageState(state, { scene, camera, set, renderer }) {
  const copy = (target, key, value) => {
    if (value?.isVector2 && target[key]?.copy) target[key].copy(value);
    else if (value?.isVector3 && target[key]?.copy) target[key].copy(value);
    else if (value?.isQuaternion && target[key]?.copy) target[key].copy(value);
    else if (value?.isColor && target[key]?.copy) target[key].copy(value);
    else target[key] = value?.clone?.() ?? value;
  };
  for (const [key, value] of Object.entries(state.camera)) copy(camera, key, value);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  for (const saved of state.lights) {
    const { light } = saved;
    copy(light, 'color', saved.color);
    copy(light, 'position', saved.position);
    copy(light, 'quaternion', saved.quaternion);
    light.intensity = saved.intensity;
    if (saved.groundColor) copy(light, 'groundColor', saved.groundColor);
    if (saved.shadow) {
      Object.assign(light.shadow, saved.shadow);
      light.shadow.mapSize.copy(saved.shadowSize);
      Object.assign(light.shadow.camera, saved.camera);
      light.shadow.camera.updateProjectionMatrix();
    }
  }
  set.exposure = state.exposure;
  renderer.toneMappingExposure = state.toneMappingExposure;
  Object.assign(renderer.shadowMap, state.shadowMap);
  set.lamp.value.copy(state.lamp);
  copy(scene, 'background', state.background);
  scene.environment = state.environment;
  copy(scene, 'fog', state.fog);
}

export async function createStage(mod, { renderer, width, height, headless = false, overrides = {} } = {}) {
  // set and lens are option bags: an override changes the fields it names and keeps the scene's others
  // (overriding the blur must not lose the scene's focus). lens: false still turns the lens off.
  const own = mod.meta || {};
  const meta = { ...DEFAULT_META, ...own, ...overrides };
  for (const k of ['set', 'lens']) {
    const a = own[k], b = overrides[k];
    if (b && typeof b === 'object' && a && typeof a === 'object') meta[k] = { ...a, ...b };
  }
  const sequence = Array.isArray(mod.shots);
  let totalFrames = 0;
  if (sequence) {
    if (!Number.isFinite(meta.fps) || meta.fps <= 0 || mod.shots.length === 0) throw new TypeError('A sequence needs a positive fps and at least one shot');
    for (const [i, shot] of mod.shots.entries()) {
      if (!Number.isSafeInteger(shot.frames) || shot.frames < 1 || typeof shot.build !== 'function') {
        throw new TypeError(`Invalid sequence shot ${i}: expected positive integer frames and build(ctx)`);
      }
      totalFrames += shot.frames;
      if (!Number.isSafeInteger(totalFrames)) throw new TypeError('Sequence frame count exceeds the safe integer range');
    }
    meta.seconds = totalFrames / meta.fps;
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
  const ctx = { THREE, kit, scene, root: scene, stageScene: scene, camera, set, renderer, aspect: width / height, width, height, headless, meta };
  let live, lens;
  try {
    if (!sequence) live = (await mod.build(ctx)) || {};
    lens = meta.lens === false ? null : clayLens(renderer, scene, camera, meta.lens);
  } catch (e) {
    disposeScene(scene);
    throw e;
  }

  if (sequence) {
    const sharedRoot = new THREE.Group();
    sharedRoot.name = 'clay-shared';
    scene.add(sharedRoot);
    let shared, sharedResources, active = null, disposed = false;
    const baseline = snapshotStageState({ scene, camera, set, renderer });
    const shotStarts = [];
    let nextShotStart = 0;
    for (const shot of mod.shots) { shotStarts.push(nextShotStart); nextShotStart += shot.frames; }
    const buildShared = () => {
      sharedRoot.clear();
      const sharedCtx = { ...ctx, scene: sharedRoot, root: sharedRoot };
      shared = mod.buildShared?.(sharedCtx) ?? {};
      if (typeof shared?.then === 'function') throw new TypeError('Sequence buildShared(ctx) must be synchronous');
      sharedResources = resourcesIn(sharedRoot);
    };
    const disposeLive = (value) => value?.dispose?.();
    const disposeShot = () => {
      if (!active) return;
      const old = active;
      active = null;
      const owned = resourcesIn(old.root);
      try { disposeLive(old.live); } finally { disposeScene(old.root, sharedResources, owned); }
    };
    const shotAt = (frame) => {
      let low = 0, high = shotStarts.length;
      while (low < high) {
        const mid = (low + high) >>> 1;
        if (shotStarts[mid] <= frame) low = mid + 1;
        else high = mid;
      }
      return low - 1;
    };
    const buildShot = (index) => {
      restoreStageState(baseline, { scene, camera, set, renderer });
      if (mod.shots[index].light) {
        set.setLight(mod.shots[index].light);
        renderer.toneMappingExposure = set.exposure;
      }
      const root = new THREE.Group();
      root.name = `clay-shot-${index}`;
      scene.add(root);
      const shotCtx = { ...ctx, scene: root, root, shared };
      try {
        const exposure = set.exposure;
        const shotLive = mod.shots[index].build(shotCtx) || {};
        if (typeof shotLive?.then === 'function') throw new TypeError(`Sequence shot ${index} build(ctx) must be synchronous`);
        if (set.exposure !== exposure) renderer.toneMappingExposure = set.exposure;
        active = { index, root, live: shotLive, ctx: shotCtx, clock: new kit.Clock({ fps: meta.fps }), lastFrame: -1 };
      } catch (e) {
        try { disposePartialScene(root); } catch {}
        throw e;
      }
    };
    const ensureShot = (index) => {
      if (active?.index === index) return;
      disposeShot();
      buildShot(index);
    };
    const poseShot = (index, localFrame) => {
      if (mod.shots[index].stateful && localFrame < active.lastFrame) {
        disposeShot();
        buildShot(index);
      }
      const first = mod.shots[index].stateful ? active.lastFrame + 1 : localFrame;
      for (let f = first; f <= localFrame; f++) {
        active.clock.set(f / meta.fps);
        const exposure = set.exposure;
        active.live.update?.(active.clock.t, active.clock.frame, active.clock);
        if (set.exposure !== exposure) renderer.toneMappingExposure = set.exposure;
      }
      active.lastFrame = Math.max(active.lastFrame, localFrame);
      renderer.shadowMap.needsUpdate = true;
    };
    try {
      buildShared();
      buildShot(0);
    } catch (e) {
      try { disposeShot(); } catch {}
      try { if (shared?.dispose) shared.dispose(); } catch {}
      disposePartialScene(scene);
      try { lens?.composer?.dispose(); } catch {}
      throw e;
    }
    const timelineFrame = (seconds) => {
      const duration = totalFrames / meta.fps;
      let t = seconds;
      if (meta.loop && duration > 0 && !(t >= 0 && t < duration)) {
        t -= Math.floor(t / duration) * duration;
        if (t >= duration) t = 0;
      } else if (!meta.loop) {
        t = Math.max(0, Math.min(t, (totalFrames - 1) / meta.fps));
      }
      return Math.max(0, Math.min(totalFrames - 1, Math.floor(t * meta.fps + 1e-6)));
    };
    const poseSequence = (seconds) => {
      const target = timelineFrame(seconds);
      const index = shotAt(target);
      const localFrame = target - shotStarts[index];
      const needsStatefulReplay = mod.shots[index].stateful && active?.index === index && localFrame < active.lastFrame;
      if (active?.index !== index || needsStatefulReplay) ensureShot(index);
      clock.set(target / meta.fps);
      poseShot(index, localFrame);
    };
    // The first shot is built above; this clock is the global sequence clock.
    const clock = new kit.Clock({ fps: meta.fps });
    const render = () => { if (lens) lens.render(clock.frame); else renderer.render(scene, camera); };
    const duration = totalFrames / meta.fps;
    return {
      meta, scene, camera, set, clock, lens,
      get live() { return active?.live; },
      get ctx() { return active?.ctx; },
      shoot(seconds) { poseSequence(seconds); render(); },
      pose: poseSequence,
      step(dt) {
        if (!clock.tick(dt)) return false;
        const frameCount = totalFrames;
        if (meta.loop && clock.frame >= frameCount) clock.set(Math.max(0, clock.real - duration * Math.floor(clock.frame / frameCount)));
        else if (!meta.loop && clock.frame >= frameCount) clock.set((frameCount - 1) / meta.fps);
        poseSequence(clock.real);
        render();
        return true;
      },
      redraw() { render(); },
      resize(w, h) {
        ctx.aspect = w / h; ctx.width = w; ctx.height = h;
        camera.aspect = w / h; camera.updateProjectionMatrix();
        active?.live.resize?.(w / h);
        renderer.shadowMap.needsUpdate = true;
        lens?.setSize();
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        try { disposeShot(); } finally {
          try { if (shared?.dispose) shared.dispose(); } finally {
            disposeScene(scene, null, sharedResources);
            try { lens?.composer?.dispose(); } catch {}
          }
        }
      },
    };
  }

  // Wrap into the loop by whole loops, and leave a time already inside it untouched: (x % s + s) % s turns
  // 0.25 into 0.24999999999999978, which floors to the frame before.
  const time = (seconds) => {
    if (!(meta.loop && meta.seconds > 0) || (seconds >= 0 && seconds < meta.seconds)) return seconds;
    const w = seconds - Math.floor(seconds / meta.seconds) * meta.seconds;
    return w >= meta.seconds ? 0 : w;
  };
  const render = () => { if (lens) lens.render(clock.frame); else renderer.render(scene, camera); };
  // The last frame posed, or -1 before the first. A new clock already reads frame 0, so going by the clock would leave
  // frame 0 out when a simulation starts part way in (--still 1.5), and it would not end up where the video does.
  let posed = -1;
  const pose = () => { posed = clock.frame; live.update?.(clock.t, clock.frame, clock); renderer.shadowMap.needsUpdate = true; };

  const poseAt = (seconds) => {
    const target = time(seconds);
    if (!meta.loop) for (let f = posed + 1; f < Math.round(target * clock.fps); f++) { clock.set(f / clock.fps); pose(); }
    clock.set(target); pose();
  };

  let disposed = false;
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
    dispose() {
      if (disposed) return;
      disposed = true;
      const owned = resourcesIn(scene);
      try { live.dispose?.(); } finally {
        disposeScene(scene, null, owned);
        lens?.composer?.dispose?.();
      }
    },
  };
}
