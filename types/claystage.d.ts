// Types for claystage.js: one stage for the browser and the headless renderer.
import type * as THREE from 'three';
import type * as claykit from './claykit.js';
import type * as claydoodle from './claydoodle.js';
import type * as clayalive from './clayalive.js';
import type * as claytext from './claytext.js';
import type { ClaySet, Clock, LightName, LightPreset, SetOptions } from './claykit.js';
import type { ClayLens, LensOptions } from './claypost.js';

export interface SceneMeta {
  size?: [number, number];
  /** Use fast clay for this stage, including pieces added after build(). */
  fastClay?: boolean;
  fps?: number;
  seconds?: number;
  /** false for a simulation (a game): frames are posed in order. */
  loop?: boolean;
  light?: LightName | LightPreset;
  set?: SetOptions;
  lens?: LensOptions | false;
  /** The time a page shows first, and that a model is exported at. */
  still?: number;
  [key: string]: unknown;
}
export type Kit = typeof claykit & typeof claytext & typeof claydoodle & typeof clayalive;
export interface SceneContext {
  THREE: typeof THREE;
  kit: Kit;
  scene: THREE.Scene | THREE.Group;
  /** The object root owned by this scene or shot. */
  root: THREE.Object3D;
  /** The shared stage scene, for sequence-wide background, fog, and environment state. */
  stageScene: THREE.Scene;
  /** The value returned by a sequence's buildShared(ctx), available to each shot. */
  shared?: SceneShared;
  camera: THREE.PerspectiveCamera;
  set: ClaySet;
  renderer: THREE.WebGLRenderer;
  aspect: number;
  width: number;
  height: number;
  headless: boolean;
  meta: Required<Pick<SceneMeta, 'size' | 'fps' | 'seconds' | 'loop'>> & SceneMeta;
}
export interface SceneLive {
  update?(t: number, frame: number, clock: Clock): void;
  resize?(aspect: number): void;
  /** Release non-Three resources owned by this live object. Scene-root GPU assets are disposed automatically. */
  dispose?(): void;
}
/** A scene module: export `meta` and `build`. */
export interface SceneModule {
  meta?: SceneMeta;
  build(ctx: SceneContext): SceneLive | void | Promise<SceneLive | void>;
}
export interface SceneShared {
  dispose?(): void;
  [key: string]: unknown;
}
export interface SequenceShot {
  /** Number of frames in this shot at the sequence fps. */
  frames: number;
  /** Replays updates from local frame 0 when seeking backward; stateless shots seek directly by default. */
  stateful?: boolean;
  /** Optional light preset for this shot, reset to the sequence baseline before every shot. */
  light?: LightName | LightPreset;
  /** Build this shot's objects under ctx.root; the returned update receives shot-local time and frame. */
  build(ctx: SceneContext): SceneLive | void;
}
/** An opt-in timeline; its duration is the sum of shot frames divided by meta.fps. */
export interface SceneSequenceModule {
  meta?: SceneMeta;
  buildShared?(ctx: SceneContext): SceneShared | void;
  shots: SequenceShot[];
}
export type SceneExport = SceneModule | SceneSequenceModule;
export interface Stage {
  meta: SceneContext['meta'];
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  set: ClaySet;
  clock: Clock;
  live: SceneLive;
  lens: ClayLens | null;
  ctx: SceneContext;
  /** Pose the frame at `seconds` and render it. */
  shoot(seconds: number): void;
  /** Pose the frame at `seconds` without rendering. */
  pose(seconds: number): void;
  /** Advance by dt real seconds; true when a new frame was posed and rendered. */
  step(dt: number): boolean;
  redraw(): void;
  resize(width: number, height: number): void;
  /** Dispose scene-owned GPU resources and optional live-object cleanup hooks. */
  dispose(): void;
}
export declare const DEFAULT_META: Required<Pick<SceneMeta, 'size' | 'fps' | 'seconds' | 'loop' | 'light' | 'set' | 'lens'>>;
export declare function createStage(mod: SceneExport, options: {
  renderer: THREE.WebGLRenderer;
  width: number;
  height: number;
  headless?: boolean;
  overrides?: Partial<SceneMeta>;
}): Promise<Stage>;
