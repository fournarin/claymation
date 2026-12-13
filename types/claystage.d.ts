// Types for claystage.js: one stage for the browser and the headless renderer.
import type * as THREE from 'three';
import type * as claykit from './claykit.js';
import type * as claytext from './claytext.js';
import type { ClaySet, Clock, LightName, LightPreset, SetOptions } from './claykit.js';
import type { ClayLens, LensOptions } from './claypost.js';

export interface SceneMeta {
  size?: [number, number];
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
export type Kit = typeof claykit & typeof claytext;
export interface SceneContext {
  THREE: typeof THREE;
  kit: Kit;
  scene: THREE.Scene;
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
}
/** A scene module: export `meta` and `build`. */
export interface SceneModule {
  meta?: SceneMeta;
  build(ctx: SceneContext): SceneLive | void | Promise<SceneLive | void>;
}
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
}
export declare const DEFAULT_META: Required<Pick<SceneMeta, 'size' | 'fps' | 'seconds' | 'loop' | 'light' | 'set' | 'lens'>>;
export declare function createStage(mod: SceneModule, options: {
  renderer: THREE.WebGLRenderer;
  width: number;
  height: number;
  headless?: boolean;
  overrides?: Partial<SceneMeta>;
}): Promise<Stage>;
