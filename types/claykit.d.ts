// Types for claykit.js: shapes, sculpting, the clay material, the set and stop-motion time.
import type * as THREE from 'three';

/** A signed distance function: negative inside the shape, positive outside, in world units. */
export type Shape = (x: number, y: number, z: number) => number;
/** [x0, y0, z0, x1, y1, z1]: the box a piece is sculpted in. Where a shape runs past it, it is cut flat. */
export type Bounds = [number, number, number, number, number, number];
export type Vec3 = [number, number, number];
export type ColorLike = THREE.ColorRepresentation;

export declare const sd: {
  sphere(cx: number, cy: number, cz: number, r: number): Shape;
  ellipsoid(cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): Shape;
  /** A coil or limb from a to b, radius ra at a and rb at b. */
  capsule(a: Vec3, b: Vec3, ra: number, rb?: number): Shape;
  /** A block with corner radius r (keep r > 0: clay has no sharp edges). */
  box(cx: number, cy: number, cz: number, hx: number, hy: number, hz: number, r: number): Shape;
  torus(cx: number, cy: number, cz: number, R: number, r: number): Shape;
  cylinder(cx: number, cy: number, cz: number, radius: number, halfHeight: number, r: number): Shape;
  /** A cone standing flat on y = cy: base radius rb, top radius rt at cy + h, edges rounded by r. */
  cone(cx: number, cy: number, cz: number, rb: number, rt: number, h: number, r?: number): Shape;
  /** A soft blob tapering to a round tip (base dips rb / 2 below cy). Beaks, buds, grass, drips, flames. */
  drop(cx: number, cy: number, cz: number, rb: number, rt: number, h: number): Shape;
  /** A coil along a path of points, radius r0 at the start and r1 at the end. */
  coil(points: Vec3[], r0: number, r1?: number): Shape;
  spiral(cx: number, cy: number, cz: number, r0: number, r1: number, tube: number, gap?: number): Shape;
};

/** Operators. k is how far pieces melt into each other, in world units. */
export declare const op: {
  union(...f: Shape[]): Shape;
  blend(k: number, ...f: Shape[]): Shape;
  carve(k: number, a: Shape, b: Shape): Shape;
  intersect(a: Shape, b: Shape): Shape;
  /** A patch pressed onto base (a belly, a label, icing), cut to region, thickness proud of it. */
  skin(base: Shape, region: Shape, thickness?: number, k?: number): Shape;
  inflate(f: Shape, r: number): Shape;
  move(f: Shape, dx: number, dy: number, dz: number): Shape;
  rotateX(f: Shape, a: number): Shape;
  rotateY(f: Shape, a: number): Shape;
  rotateZ(f: Shape, a: number): Shape;
  scale(f: Shape, sx: number, sy: number, sz: number): Shape;
  squash(f: Shape, sy: number, y0?: number): Shape;
  /** Soft folds in cloth: ridges `spacing` apart across `across`, `depth` deep. */
  folds(f: Shape, across?: [number, number, number], spacing?: number, depth?: number, seed?: number): Shape;
  /** Surface displacement by 3D value noise (moss, rough stone, wool). */
  noise(f: Shape, scale?: number, amount?: number, seed?: number): Shape;
};

export declare function noise3(x: number, y: number, z: number, seed?: number): number;

export interface HandmadeOptions { seed?: number; size?: number; amount?: number; dents?: number; dentSize?: number; /** Broad facets where a thumb flattened the clay. Needs bounds. */ flats?: number; bounds?: Bounds | null }
/** Lumps and thumb dents baked into a shape. */
export declare function handmade(f: Shape, options?: HandmadeOptions): Shape;

export interface SculptOptions { detail?: number; maxSamples?: number; ao?: number; aoReach?: number; floor?: number | null }
/** A shape to a closed mesh (surface nets), with baked occlusion as vertex colours. */
export declare function sculpt(f: Shape, bounds: Bounds, options?: SculptOptions): THREE.BufferGeometry;
/** Pieces sculpted by one run of a build, in order. Plain data and typed arrays, so a worker can post it. */
export interface Sculpts { pieces?: object[]; /** Pieces an earlier run made, to be used in place of sculpting. */ from?: object[] | null }
/** Run a build and keep what it sculpts in `work.pieces`; with `work.from`, take the pieces from there instead of sculpting them again. */
export declare function sculpted<T>(work: Sculpts, run: () => T): T;
/** What sculpting a geometry cost (time in ms, grid cell size, triangles), or null for one sculpt() did not make. */
export declare function sculptCost(geometry: THREE.BufferGeometry): { ms: number; cell: number; triangles: number } | null;

export interface ClayOptions {
  /** Depth of the finger marks: 0 smooth, 1 normal, 2 rough. */
  detail?: number;
  /** How many fingerprints show, 0 to 1. */
  prints?: number;
  /** Marks per world unit. */
  scale?: number;
  /** How far the surface crawls between frames, in world units. 0 turns the boil off. */
  boil?: number;
  /** 0 chalky new clay, 1 clay handled warm and smooth. */
  shine?: number;
  /** Use only broad noise for tint and roughness. Keeps the full bump map. */
  fast?: boolean;
  tint?: number;
  wax?: number;
  /** How much darker the hollows of the marks are than their ridges, 0 to 1. */
  grip?: number;
  /** Moves the marks, so pieces of the same shape don't carry the same prints. */
  offset?: number;
  /** 1 for close-ups: thumbed cups, drag lines and light through the edges, in place of the plainer marks. */
  hand?: number;
  /** The geometry has a `rest` attribute, its shape before it was bent, and the marks follow that. */
  rest?: boolean;
  side?: THREE.Side;
  vertexColors?: boolean;
}
export declare function clay(color: ColorLike, options?: ClayOptions): THREE.MeshPhysicalMaterial;
/** Move every clay surface on to stop-motion frame `frame`. */
export declare function boil(frame: number): void;
/** Visible light (a beam, a halo, a haze): additive, brightest face-on, fading at the outline. */
export declare function glow(color?: ColorLike, options?: { strength?: number; edge?: number; vertexColors?: boolean }): THREE.ShaderMaterial;
export interface Swell { dir: [number, number]; length: number; height: number; sharp?: number; lean?: number; turns?: number }
/** A clay sea of rolling swells with foam on the crests and round the shores. Call pose(t) from update(t). */
export declare function sea(options?: {
  /** Move waves in the supplied material. Leave off for exports, raycasts or access to the posed vertices. */
  gpu?: boolean;
  width?: number; depth?: number; spacing?: number; loop?: number; cycles?: number; seed?: number;
  swells?: Swell[]; shores?: { x: number; z: number; r: number }[]; foam?: number;
  colors?: { deep?: ColorLike; mid?: ColorLike; crest?: ColorLike; foam?: ColorLike }; material?: ClayOptions;
}): { mesh: THREE.Mesh; pose(t: number): void; heightAt(x: number, z: number, t?: number): number };
/** Distance from `from` along `along` that stays in the camera's picture. Divide by top speed for seconds of look-ahead. */
export declare function reach(camera: THREE.PerspectiveCamera, from: [number, number, number], along: [number, number, number], options?: { max?: number; step?: number }): number;
/** Multiply a colour by position into a geometry's vertex colours (its baked occlusion). Returns the geometry. */
export declare function paintGeometry(geometry: THREE.BufferGeometry, paint: (x: number, y: number, z: number, normal: THREE.Vector3) => ColorLike): THREE.BufferGeometry;
/** A paint for baked food: golden tops, browned cut lips, paler sides, crumb in the cuts, a dusting of flour. */
export declare function baked(options?: { crust?: ColorLike; deep?: ColorLike; pale?: ColorLike; crumb?: ColorLike; flour?: number; cut?: Shape | null; seed?: number }): (x: number, y: number, z: number, normal: THREE.Vector3) => THREE.Color;
/** A four-legged clay animal facing +x, about 1 unit nose to rump. head pivots at the skull; body is body, legs and tail. */
export declare function critter(options?: {
  pose?: 'stand' | 'sit' | 'loaf' | 'curl'; ears?: 'cat' | 'fox' | 'round' | 'floppy' | 'long' | 'none'; muzzle?: number;
  tail?: 'thin' | 'brush' | 'stub' | 'none'; eyes?: 'open' | 'closed' | 'none'; legs?: number; plump?: number; stripes?: number;
  colors?: { coat?: ColorLike; belly?: ColorLike; points?: ColorLike | null; nose?: ColorLike; eye?: ColorLike; iris?: ColorLike | null; stripe?: ColorLike | null; ear?: ColorLike | null };
  seed?: number; detail?: number; material?: ClayOptions;
}): {
  group: THREE.Group; head: THREE.Group; body: THREE.Mesh;
  /** Moves a critter made with `pose: 'stand'`. Lengths are its own, before its group is scaled. */
  bones: Record<string, THREE.Group>;
  /** `sit` goes from 0 (standing) to 1 (sitting) with the paws where they are. `walk` and `walkAlong` take it too. */
  pose(options?: { y?: number; pitch?: number; bend?: number; turn?: number; neck?: number; sit?: number; wag?: number; tail?: number; blink?: boolean; feet?: Record<string, Vec3>; [key: string]: unknown }): any;
  walk(distance: number, options?: { gait?: 'walk' | 'trot' | 'run'; sit?: number; wag?: number; [key: string]: unknown }): any;
  walkAlong(path: any, distance: number, options?: { gait?: 'walk' | 'trot' | 'run'; sit?: number; wag?: number; [key: string]: unknown }): any;
};
/** Share (0..1) of back's on-screen box that front's box covers. Keep it under about 0.3 where characters are level. */
export declare function overlap(camera: THREE.PerspectiveCamera, front: THREE.Object3D, back: THREE.Object3D): number;
export declare function bead(color?: ColorLike, options?: { gloss?: number }): THREE.MeshPhysicalMaterial;
/** A white ball with a bead pupil, looking along +z. userData.pupil is the pupil mesh. */
export declare function eye(radius?: number, options?: { white?: ColorLike; pupil?: ColorLike; pupilSize?: number }): THREE.Group;

export interface PieceOptions { seed?: number; lumps?: number; dents?: number; flats?: number; detail?: number; material?: ClayOptions; floor?: number; ao?: number; paint?: (x: number, y: number, z: number, normal: THREE.Vector3) => ColorLike | null }
/** A shape to a ready clay mesh: sculpted with lumps, clay material, shadows on. */
export declare function piece(f: Shape, bounds: Bounds, color: ColorLike | THREE.Material, options?: PieceOptions): THREE.Mesh;

export interface StripOptions { start?: number; lumps?: number; size?: number; seed?: number; shade?: number; spacing?: number }
export declare function strip(profile: [number, number][], length: number, options?: StripOptions): THREE.BufferGeometry;
export declare function roundedProfile(width: number, height: number, roll?: number, steps?: number): [number, number][];

export type LightName = 'studio' | 'morning' | 'golden' | 'dusk' | 'overcast' | 'rainy' | 'underwater' | 'night' | 'lamplight' | 'candle' | 'snow';
export type LightPreset = [number, number, Vec3, number, number, number, number, number, number];
export declare const LIGHTS: Record<LightName, LightPreset>;

export interface SetOptions {
  backdrop?: ColorLike;
  floor?: ColorLike | null;
  size?: number;
  light?: LightName | LightPreset;
  sweep?: boolean;
  back?: number | null;
  shadowSize?: number | null;
  /** How wide the key lamp is for its distance: 0.1 is a softbox, whose shadows are crisp at the feet and soft further off. 0 keeps one softness and draws faster. 0.09 unless you say, and 0 with `fastClay`. */
  lampSize?: number;
  pool?: number;
}
export interface ClaySet {
  root: THREE.Group;
  key: THREE.DirectionalLight;
  fill: THREE.HemisphereLight;
  rim: THREE.DirectionalLight;
  backdrop: THREE.Mesh;
  exposure: number;
  setLight(name: LightName | LightPreset): void;
}
export declare function claySet(scene: THREE.Scene, options?: SetOptions): ClaySet;

/** Time that moves in whole frames: 12 fps is "on twos". */
export declare class Clock {
  constructor(options?: { fps?: number });
  fps: number;
  /** Animation time in seconds, always a whole frame. */
  t: number;
  frame: number;
  real: number;
  /** Advance by dt real seconds; true when a new frame was shot. */
  tick(dt: number): boolean;
  set(seconds: number): boolean;
}

export declare function squash(obj: THREE.Object3D, s: number): void;
export declare const ease: { inOut(t: number): number; out(t: number): number; back(t: number): number };
export declare function hop(t: number, dur?: number, height?: number): { y: number; s: number };

export interface FrameOptions { /** Keep the window clear of the buttons and captions of Reels, Shorts and TikTok. */ safe?: boolean;
  target?: Vec3; dir?: Vec3; width?: number; height?: number; fov?: number;
  /** Used instead of the above when the screen is taller than wide (aspect < 1). */
  tallDir?: Vec3 | null; tallTarget?: Vec3 | null; tallWidth?: number | null; tallHeight?: number | null; tallFov?: number;
}
/** Point the camera so a width x height window around target fits any screen shape. Returns the distance. */
export declare function frame(camera: THREE.PerspectiveCamera, aspect: number, options?: FrameOptions): number;
export declare function setupRenderer(renderer: THREE.WebGLRenderer, set?: ClaySet | null): void;
