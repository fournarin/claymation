// Types for assets/lib/clayalive.js: what a clay creature does when nobody tells it to.
import type { Doodle, DoodlePose } from './claydoodle.js';

export type Act = 'born' | 'hop' | 'look' | 'wave' | 'dance' | 'sneeze' | 'peek' | 'shy' | 'stretch' | 'yawn' | 'puzzled' | 'drop' | 'giggle' | 'huff' | 'topple' | 'spring' | 'shove' | 'amazed' | 'walk' | 'creep' | 'waddle' | 'bow' | 'nod' | 'no' | 'shiver' | 'cheer' | 'spin' | 'dizzy' | 'sleep' | 'hiccup';
/** Each act as an exposure sheet: one row per pose, twelve to the second. */
export declare const ACTS: Record<Act, (Partial<DoodlePose> & { /** Falling on its side, in radians. */ roll?: number })[]>;
export interface Life {
  d: Doodle; look: [number, number] | null; hold: Partial<DoodlePose> | null; at: [number, number]; readonly busy: boolean;
  /** 'go' is a walk for whoever has legs, a creep for something long, a waddle for the rest. A wave without arms is a bow. */
  play(act: Act | 'go', options?: { mirror?: boolean }): void;
  /** Stop and hold this pose until hold is set to null. */
  freeze(pose: Partial<DoodlePose>): void;
  /** Move on one pose. */
  step(): void;
}
/** calm: breathe and blink, but start nothing on its own. */
export declare function alive(d: Doodle, options?: { seed?: number; calm?: boolean }): Life;
