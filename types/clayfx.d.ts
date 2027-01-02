// Types for clayfx.js: a splash, a glint, dust, confetti, signs over a head. Each plays once from the second you give it. Weather goes on all the time.
import type * as THREE from 'three';
import type { ColorLike } from './claykit.js';

export interface Effect extends THREE.Group { /** `seconds` since it began. Hidden before 0 and when it is over. */ play(seconds: number, length?: number): Effect }
interface EffectOptions { color?: ColorLike; size?: number; length?: number; seed?: number }
export declare function splash(options?: EffectOptions): Effect;
export declare function sparkle(options?: EffectOptions & { count?: number }): Effect;
export declare function puff(options?: EffectOptions & { count?: number }): Effect;
/** Flat bits of clay in a few colours that fly up, turn over and fall: for the moment somebody wins. */
export declare function confetti(options?: Omit<EffectOptions, 'color'> & { colors?: ColorLike[]; count?: number }): Effect;
export declare function sign(kind?: 'heart' | 'star' | 'question' | 'exclaim' | 'bulb' | 'note' | 'z' | 'drop', options?: Omit<EffectOptions, 'color'> & { color?: ColorLike | null; count?: number }): Effect;

export interface Weather extends THREE.Group { /** `seconds` is the time of the scene. It goes on all the time and closes after the `seconds` it was made with. */ play(seconds: number): Weather }
export interface WeatherOptions {
  /** How long the scene is (`meta.seconds`), so that the last frame meets the first. */ seconds: number;
  /** About how many: it is rounded so that the loop closes. */ count?: number;
  /** Units a second, about, and never slower than a tenth of the way down in one loop. 0 holds it still. */ speed?: number;
  /** The area it falls over, round the group, from `height` down to 0. */ width?: number; height?: number; depth?: number;
  /** Units a second to the right; below 0 to the left. 0, and 6 for sand. */ wind?: number;
  /** One colour, or a list to mix. */ color?: ColorLike | ColorLike[]; size?: number; seed?: number;
}
export declare function weather(kind: 'snow' | 'rain' | 'hail' | 'leaves' | 'sand', options: WeatherOptions): Weather;
