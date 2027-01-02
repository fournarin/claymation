// Types for assets/stage/stage.js: a clay scene on a web page.
import type * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { SceneExport, SceneMeta, Stage } from './claystage.js';

export interface MountOptions {
  /** A scene module, or its URL. */
  scene: SceneExport | string;
  /** Made for you, full page, if left out. */
  canvas?: HTMLCanvasElement;
  /** t, fps, light, orbit, nolens, demo, ui. */
  params?: URLSearchParams;
  overrides?: Partial<SceneMeta>;
  note?: HTMLElement | null;
  button?: HTMLButtonElement | null;
  pixelRatio?: number;
  maxPixels?: number;
  /** Leave out the paper behind the set, so the scene floats on the page's own colour. Best for things that stand on nothing. */
  clear?: boolean;
  /** Space pauses, s saves a PNG. On for a full page, off when you pass a canvas. */
  keys?: boolean;
}
/** Rests while its canvas is off screen, and carries on when it is back, unless it was paused. */
export interface MountedStage extends Stage {
  play(): void;
  pause(): void;
  /** The rendered colour at (u, v), 0..1 from the top left, as a CSS colour: to match a page to the backdrop. */
  sample(u?: number, v?: number): string;
  /** Stop, and give back all it holds on the graphics card. A canvas that has left the page gives up its WebGL context
   * too, so use a new canvas for the next stage. */
  dispose(): void;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls | null;
  /** The share of full resolution the page draws at, lowered on a slow GPU. */
  quality(): number;
}
export declare function mountStage(options: MountOptions): Promise<MountedStage>;
