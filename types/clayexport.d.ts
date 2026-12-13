// Types for clayexport.js: GLB and OBJ.
import type * as THREE from 'three';
import type { Stage } from './claystage.js';

export interface GLBOptions {
  /** Export this stage's camera and sample its motion over the loop. */
  stage?: Stage | null;
  /** Pose at this time and export it still, with no motion. */
  at?: number | null;
  animate?: boolean;
  /** Include the backdrop. */
  set?: boolean;
  /** Scene units to metres; 0.05 is a true-size miniature. Default 1. */
  scale?: number;
  camera?: THREE.Camera | null;
  name?: string;
}
export declare function toGLB(scene: THREE.Scene, options?: GLBOptions): Promise<ArrayBuffer>;
export declare function toOBJ(scene: THREE.Scene, options?: { set?: boolean; scale?: number; name?: string }): { obj: string; mtl: string };
export declare function sampleMotion(nodes: THREE.Object3D[], pose: (t: number) => void, options: { seconds: number; fps?: number; loop?: boolean; name?: string }): THREE.AnimationClip | null;
