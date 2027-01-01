// Types for assets/lib/claydoodle.js: a drawn line becomes clay.
import type * as THREE from 'three';

export type Point = [number, number];
export interface FingerMark { r: number; depth: number; path: { p: [number, number, number]; n: [number, number, number] }[] }
export interface PieceOfDoodle { kind: string; mesh: THREE.Mesh; /** How far it has swollen, 0 to 1. */ pop?: number; [key: string]: unknown }
export type StickerName = 'eyes' | 'glasses' | 'nose' | 'moustache' | 'smile' | 'ears' | 'tophat' | 'bow' | 'star' | 'heart' | 'shades' | 'bunny' | 'crown' | 'tie' | 'flower' | 'shoes' | 'party' | 'eye' | Letter;
export type Letter = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J' | 'K' | 'L' | 'M' | 'N' | 'O' | 'P' | 'Q' | 'R' | 'S' | 'T' | 'U' | 'V' | 'W' | 'X' | 'Y' | 'Z' | 'n0' | 'n1' | 'n2' | 'n3' | 'n4' | 'n5' | 'n6' | 'n7' | 'n8' | 'n9';
/** Where a ready-made piece goes, in the creature's own space. size is how wide it is, turn is in radians. */
export interface StickerPlace { at: Point; size: number; turn?: number; color?: number }
export interface Stuck extends StickerPlace { sticker: StickerName; /** How far it has settled, 1 when it has. */ pop: number; [key: string]: unknown }
/** A sheet of up to 8 clays that lies over a shape, for a drawing that was coloured in. */
export interface Paint { /** Places across and down. */ size: [number, number]; /** Where the sheet lies, x0, y0, x1, y1, from the middle of the shape's foot. */ rect: [number, number, number, number]; colors: number[]; /** See packPaint(). */ sheet: string; /** Eyes that were drawn, [x, y, radius]: they become eyes that look about. */ eyes?: [number, number, number][] }
/** Which of a sheet's colors lies at every place, row by row from the top left, as a short string. */
export declare function packPaint(labels: ArrayLike<number>, width: number): string;
export declare function unpackPaint(sheet: string, width: number, height: number): Uint8Array;
export interface DoodlePose {
  /** Height against its own: 0.7 is squashed, 1.2 stretched. The clay keeps its volume. */
  squash: number; bend: number; twist: number; lean: number; turn: number; x: number; y: number;
  /** How far arms, tails and ears swing. */
  sway: number;
  /** 0 is a flat line on the paper, 1 is full clay. */
  swell: number; eyes: number;
  /** Legs apart (-1 to 1), and which of them is in the air. */
  step: number; lift: number;
  /** The height of a hump that travels along something long, and where it is. */
  ripple: number; phase: number;
  look: [number, number]; shut: number; mouth: 'smile' | 'laugh' | 'flat' | 'frown' | 'oh';
}
export interface Doodle {
  group: THREE.Group; hull: THREE.Group; pieces: PieceOfDoodle[]; eyes: { group: THREE.Group; r: number }[]; marks: FingerMark[];
  /** Where its own space starts on the paper, and its size. */
  origin: Point | null; foot: number; height: number; width: number; left: number; right: number;
  legs: unknown[]; arms: number;
  /** Stick another drawn line on. local: the points are in the creature's own space. */
  add(stroke: { points: Point[]; color?: number; local?: boolean; /** How thick a line is, 1 for an ordinary one. */ width?: number; paint?: Paint }): PieceOfDoodle;
  /** Pull a limb out of the body along a path. done melts it in. */
  pull(path: Point[], done?: boolean): void;
  mark(m: FingerMark): FingerMark;
  /** Give the face to the piece of clay at (x, y). False where there is nothing to wear it, or where sticker eyes are the face. */
  faceAt(x: number, y: number): boolean;
  /** The pieces that can wear the face. */
  seats(): PieceOfDoodle[];
  /** A place on such a piece that no other covers, for faceAt(). */
  middleOf(piece: PieceOfDoodle): Point;
  /** Press a ready-made piece on: glasses, a hat, a star. Eyes and a mouth become its face. fitting() says where one belongs. */
  stick(piece: StickerPlace & { sticker: StickerName }): Stuck;
  restick(piece: Stuck, change?: Partial<StickerPlace>): void;
  unstick(piece: Stuck): number;
  stuck: Stuck[];
  /** How far forward its clay is at (x, y), 0 where there is none. */
  top(x: number, y: number): number;
  /** The clay nearest to (x, y). */
  nearest(x: number, y: number, inset?: number): Point;
  /** Call after changing a mark that is already on it. */
  remark(): void;
  /** Take one thing off from anywhere in the pile: an entry of done. What was drawn on it goes too. gone says where each was in done, in the order they went; back() puts them all back. */
  takeOff(entry: unknown): { gone: number[]; back(): void };
  /** Everything that was done to it after the first shape, oldest first. */
  done: unknown[];
  /** Take back the last thing done. False when only the body is left. */
  undo(): boolean;
  /** Move several pieces that are stuck on, each laid on the clay again only once. */
  arrange(changes: [Stuck, Partial<StickerPlace>][]): void;
  pose(p?: Partial<DoodlePose>): void;
  /** With gpu: bend it on the processor now, every point as the shader does, so the position and normal arrays of its
   * meshes hold the shape that is drawn. Model export does this by itself, and picking does not need it. */
  bake(): Doodle;
  /** Whether the vertex shader bends it. */
  gpu: boolean;
  current(): DoodlePose;
  dispose(): void;
  [key: string]: unknown;
}
/** Where a ready-made piece belongs on this creature, and how big it is there. */
export declare function fitting(d: Doodle, name: StickerName): Required<Pick<StickerPlace, 'at' | 'size' | 'turn'>>;
/** Where the letters of a word go on this creature, centred on its tummy. y keeps a word at the height it began at. */
export declare function spelling(d: Doodle, names: StickerName[], options?: { y?: number }): Required<Pick<StickerPlace, 'at' | 'size' | 'turn'>>[];
/** One ready-made piece by itself, one unit wide. */
export declare function sticker(name: StickerName, options?: { color?: number; seed?: number }): THREE.Group;
export declare const STICKERS: Record<StickerName, { how: 'lay' | 'wear' | 'pair' | 'eyes'; color: number; frame: [number, number]; [key: string]: unknown }>;
export declare const REST: DoodlePose;
/** Whether a line ends near enough to where it began to be a filled shape. */
export declare function isClosed(points: Point[]): boolean;
/** Whether one closed line is a hat on another, so that the face goes under it. */
export declare function isHat(points: Point[], under: Point[]): boolean;
/** Even, smoothed points along a hand-drawn line, with its corners kept. */
export declare function tidy(points: Point[], step?: number): Point[];
export declare function doodle(strokes?: { points: Point[]; color?: number; width?: number }[], options?: { seed?: number; line?: number; eyes?: boolean; /** Bend in the vertex shader: a pose costs a few numbers, not every point. */ gpu?: boolean }): Doodle;
