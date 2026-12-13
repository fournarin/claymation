// Types for claytext.js: words and logos in clay.
import type * as THREE from 'three';
import type { Shape, Bounds, ColorLike, ClayOptions } from './claykit.js';

export type TextStyle = 'coil' | 'slab' | 'puffy';
export interface TextShapeOptions {
  /** Cap height in world units. Default 1. */
  size?: number;
  /** 'coil' rolled snakes (default), 'slab' cut from a pressed sheet, 'puffy' a slab rounded right over. */
  style?: TextStyle;
  /** Stroke radius as a share of the cap height. Default 0.09. */
  weight?: number;
  /** Slab thickness as a share of the cap height (slab and puffy). Default 0.26. */
  depth?: number;
  /** Gap between letters as a share of the cap height. Default 0.14. */
  spacing?: number;
  /** How hand-placed the letters look; 0 sets them dead straight. Default 1. */
  wobble?: number;
  align?: 'center' | 'left' | 'right';
  lineHeight?: number;
  seed?: number;
}
export interface LetterShape { char: string; f: Shape; bounds: Bounds; x: number; y: number; index: number }
export interface TextShape { letters: LetterShape[]; width: number; height: number; size: number }
export interface TextOptions extends TextShapeOptions { lumps?: number; dents?: number; detail?: number | null; material?: ClayOptions }

/** The characters the built-in font draws (lower case is drawn as upper case). */
export declare const GLYPH_CHARS: string;
export declare function textShape(str: string, options?: TextShapeOptions): TextShape;
/** A word as a Group with one mesh per letter, each standing on its own foot. */
export declare function text(str: string, color?: ColorLike | ColorLike[], options?: TextOptions): THREE.Group;

export interface LogoShapeOptions {
  /** Height in world units (or width, with fit: 'width'). Default 1. */
  size?: number;
  fit?: 'height' | 'width';
  /** Slab thickness, world units. Default 0.22. */
  depth?: number;
  /** How far the edges roll over, world units. */
  round?: number | null;
  /** Thicken thin lines of the drawing by this much, world units. */
  inflate?: number;
  fillRule?: 'evenodd' | 'nonzero';
  tolerance?: number;
  resolution?: number;
}
export interface LogoOptions extends LogoShapeOptions { lumps?: number; dents?: number; detail?: number | null; material?: ClayOptions; seed?: number }
/** SVG path data to closed polygons, in SVG units. */
export declare function svgPolygons(d: string, options?: { tolerance?: number }): [number, number][][];
export declare function logoShape(d: string | string[], options?: LogoShapeOptions): { f: Shape; bounds: Bounds; width: number; height: number };
/** SVG path data as one clay mesh, standing on y = 0, centred on x, facing +z. */
export declare function logo(d: string | string[], color?: ColorLike, options?: LogoOptions): THREE.Mesh;
