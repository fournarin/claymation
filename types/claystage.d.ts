// Types for claystage.js: one stage for the browser and the headless renderer.
import type * as THREE from 'three';
import type * as claykit from './claykit.js';
import type * as claydoodle from './claydoodle.js';
import type * as clayalive from './clayalive.js';
import type * as claypose from './claypose.js';
import type * as clayfolk from './clayfolk.js';
import type * as claysets from './claysets.js';
import type * as clayfx from './clayfx.js';
import type { Sound } from './claysound.js';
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
export type Kit = typeof claykit & typeof claytext & typeof claydoodle & typeof clayalive & typeof claypose & typeof clayfolk & typeof claysets & typeof clayfx;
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
/** `font` is the name of one that is installed, `size` is 1 for the usual, a colour is 0xffd84a or '#ffd84a', and `top` puts the words at the top of the clear part. */
export interface CaptionOptions { length?: number; font?: string; size?: number; color?: number | string; edge?: number | string; top?: boolean }
/** What is said: when in seconds, and the words. Without a `length` in seconds it stays as long as it takes to read. */
export type Caption = [at: number, words: string, options?: CaptionOptions];
export interface SceneLive {
  update?(t: number, frame: number, clock: Clock): void;
  resize?(aspect: number): void;
  /** Who the film is about: `render.mjs --check` measures it. */
  subject?: THREE.Object3D | THREE.Object3D[];
  /** Goes into the MP4. */
  sound?: Sound | NonNullable<Sound['at']>;
  /** Goes into the MP4, WebP and GIF, in two lines at most, and is not shown in the browser. The ffmpeg needs libass for it. */
  captions?: Caption[] | (CaptionOptions & { at: Caption[] });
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
  /** Give back what the scene and its lens hold on the graphics card. The renderer is yours, and stays. */
  dispose(): void;
}
export declare const DEFAULT_META: Required<Pick<SceneMeta, 'size' | 'fps' | 'seconds' | 'loop' | 'light' | 'set' | 'lens'>>;
export declare function createStage(mod: SceneModule, options: {
  renderer: THREE.WebGLRenderer;
  width: number;
  height: number;
  headless?: boolean;
  overrides?: Partial<SceneMeta>;
}): Promise<Stage>;

/** What is fetched only when a scene names it: file to names. */
export declare const LATER: Record<string, string[]>;
