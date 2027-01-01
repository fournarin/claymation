// Types for assets/scenes/doodle.js: drawings that swell into clay and come alive.
import type * as THREE from 'three';
import type { SceneModule, SceneMeta } from './claystage.js';
import type { Doodle, Point, FingerMark, Paint, PieceOfDoodle, Stuck, StickerName } from './claydoodle.js';

export type ColorName = 'tomato' | 'mustard' | 'leaf' | 'sky' | 'plum' | 'pink' | 'bone' | 'liquorice';
/** One thing done to a creature. The first stroke is its body; everything after it is in the creature's own space. */
export type Op = { stroke: Point[]; color?: ColorName | number | `#${string}`; /** How thick a line is, 1 for an ordinary one. */ width?: number; paint?: Paint } | { limb: Point[] } | { face: Point } | { mark: FingerMark } | { sticker: StickerName; at: Point; size: number; turn?: number; color?: ColorName | number | `#${string}` };
export declare const COLORS: Record<ColorName, number>;
/** The ready-made pieces, in the order the page's links count them. */
export declare const STICKER_NAMES: StickerName[];
export declare const PAPER: number;
export declare const SET: Pick<SceneMeta, 'light' | 'set' | 'lens'>;
export declare function colorOf(c: ColorName | number | `#${string}` | undefined): number | undefined;
/** Frame the paper for this shape of picture. tall is how much of it is in view, middle the height it looks at. */
export declare function view(kit: { frame: (...a: any[]) => unknown }, camera: THREE.PerspectiveCamera, aspect: number, tall?: number, middle?: number): unknown;
/** How wide the crayon is for a line of this thickness, 1 for an ordinary one. */
export declare function crayonWidth(width?: number): number;
/** A crayon line on the paper. mesh.userData.grow(k) shows the first part of it, 0 to 1. */
export declare function crayon(three: typeof THREE, points: Point[], color: number, width?: number): THREE.Mesh;
export declare function perform(d: Doodle, op: Op): PieceOfDoodle | FingerMark | Stuck | void;
/** The heights, pose by pose, of something let go at height. */
export declare function fall(height: number): number[];
/** How high something drawn in the sky hangs, or 0 for whoever belongs on the ground. */
export declare function aloft(ops: Op[], d: Doodle): number;
export declare function bob(up: number, pose: number): number;
/** A scene that draws these creatures in crayon and brings them to life. draw: false starts with them alive. */
export declare function drawing(options?: { who?: { seed?: number; ops: Op[] }[]; draw?: boolean; seconds?: number; tall?: number; middle?: number }): SceneModule;
export declare const meta: SceneMeta;
export declare const build: SceneModule['build'];
/** Another scene with somebody's drawing in place of its star. The scene says who that is: its build() returns star. */
export declare function starring(show: SceneModule, options?: { who?: { seed?: number; ops: Op[] }[]; size?: [number, number]; still?: number; say?: string }): SceneModule;
