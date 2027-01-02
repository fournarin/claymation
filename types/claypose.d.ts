// Types for claypose.js: what makes things act. Poses, paths, steps, and a film in several shots.
import type * as THREE from 'three';
import type { ClaySet, Vec3 } from './claykit.js';

export interface Bone { at: Vec3; parent?: string | null; flesh?: unknown[]; [key: string]: unknown }
export interface Rig { root: THREE.Group; bones: Record<string, THREE.Group>; reset(): void; update(): void; [key: string]: any }
/** Bones inside a group, with the clay of `meshes` following them. */
export declare function rig(group: THREE.Object3D, spec: Record<string, Partial<Bone>>, meshes?: THREE.Mesh[], options?: { soft?: number; even?: number }): Rig;
export interface ClayPath { length: number; at(d: number): any; [key: string]: any }
/** A smooth way over the floor through [x, z] points, measured by distance. */
export declare function path(points: [number, number][], options?: { closed?: boolean }): ClayPath;
/** Where one foot is in its step after `d` of walking. */
export declare function gait(d: number, options: { cycle: number; off?: number; down?: number; start?: number; end?: number }): any;
/** Between two poses: numbers and lists of them blend, everything else switches half way. */
export declare function mix<T>(a: T, b: T, k: number): T;
export type PoseKey<P> = [number, P | ((seconds: number) => P)] | [number, P | ((seconds: number) => P), { move?: number; snap?: number }];
/** From pose to pose: hold, a small wind-up, a quick move, a little too far, settle. */
export declare function act<P = any>(t: number, keys: PoseKey<P>[], options?: { loop?: number; base?: P | null }): P;
/** Tiny differences that change only when the pose does. */
export declare function touch(pose: object, n: number): number[];
/** True while the eyes are shut for a blink. */
export declare function blink(t: number, loop?: number, seed?: number): boolean;
/** Throws when options hold a name the function doesn't know. */
export declare function sure(name: string, odd: Record<string, unknown>): void;

export interface ShotOptions {
  target?: Vec3; dir?: Vec3; tallDir?: Vec3 | null; width?: number; height?: number; fov?: number; tallFov?: number;
  tallTarget?: Vec3 | null; tallWidth?: number | null; tallHeight?: number | null; safe?: boolean;
  /** Seconds to glide here from the shot before. 0 is a cut. */
  move?: number;
  /** 1.15 creeps in by 15% while the shot lasts. */
  push?: number;
  focus?: number; band?: number;
}
/** A film in several shots. Call the answer with the time in every update; it gives the number of the shot. */
export declare function shots(camera: THREE.PerspectiveCamera, aspect: number, list: [number, ShotOptions][], options?: { set?: ClaySet | null; seconds?: number | null }): { (t: number): number; /** Fit every shot to a new shape of screen: return it from build(). */ resize(aspect: number): void };
