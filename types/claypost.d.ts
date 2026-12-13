// Types for claypost.js: the macro lens.
import type * as THREE from 'three';
import type { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';

export interface LensOptions {
  /** Screen height of the sharp band, 0 bottom to 1 top. */
  focus?: number;
  band?: number;
  /** 0 off, 2.5 a believable macro lens, 5 a strong toy-model look. */
  blur?: number;
  vignette?: number;
  grain?: number;
}
export interface ClayLens {
  composer: EffectComposer;
  set(options?: LensOptions): void;
  /** Call after renderer.setSize or setPixelRatio. */
  setSize(): void;
  render(frame?: number): void;
}
export declare function clayLens(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, options?: LensOptions): ClayLens;
