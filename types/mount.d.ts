// Types for assets/stage/stage.js: a clay scene on a web page.
import type * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { SceneModule, SceneMeta, Stage } from './claystage.js';

export interface MountOptions {
  /** A scene module, or its URL. */
  scene: SceneModule | string;
  /** Made for you, full page, if left out. */
  canvas?: HTMLCanvasElement;
  /** t, fps, light, orbit, nolens, demo, ui. */
  params?: URLSearchParams;
  overrides?: Partial<SceneMeta>;
  note?: HTMLElement | null;
  button?: HTMLButtonElement | null;
  pixelRatio?: number;
  maxPixels?: number;
}
export interface MountedStage extends Stage {
  play(): void;
  pause(): void;
  /** The rendered colour at (u, v), 0..1 from the top left, as a CSS colour: to match a page to the backdrop. */
  sample(u?: number, v?: number): string;
  dispose(): void;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls | null;
  /** The share of full resolution the page draws at, lowered on a slow GPU. */
  quality(): number;
}
export declare function mountStage(options: MountOptions): Promise<MountedStage>;
