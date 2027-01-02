// Types for clayfx.js: a splash, a glint, dust, signs over a head. Each plays once from the second you give it.
import type * as THREE from 'three';
import type { ColorLike } from './claykit.js';

export interface Effect extends THREE.Group { /** `seconds` since it began. Hidden before 0 and when it is over. */ play(seconds: number, length?: number): Effect }
interface EffectOptions { color?: ColorLike; size?: number; length?: number; seed?: number }
export declare function splash(options?: EffectOptions): Effect;
export declare function sparkle(options?: EffectOptions & { count?: number }): Effect;
export declare function puff(options?: EffectOptions & { count?: number }): Effect;
export declare function sign(kind?: 'heart' | 'star' | 'question' | 'exclaim' | 'note' | 'z' | 'drop', options?: Omit<EffectOptions, 'color'> & { color?: ColorLike | null; count?: number }): Effect;
