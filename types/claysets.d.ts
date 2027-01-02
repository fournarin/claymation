// Types for claysets.js: places and furniture. Each stands on y = 0 with its front to +z.
import type * as THREE from 'three';
import type { ColorLike } from './claykit.js';

interface Seeded { seed?: number }
export declare function ground(options?: Seeded & { color?: ColorLike; patch?: ColorLike; width?: number; depth?: number; rise?: number; level?: number; y?: number; z?: number }): THREE.Object3D;
export declare function hill(options?: { color?: ColorLike; width?: number; height?: number; depth?: number }): THREE.Object3D;
export declare function tree(options?: Seeded & { kind?: 'round' | 'pine' | 'palm' | 'bare'; color?: ColorLike | null; trunk?: ColorLike; height?: number; detail?: number }): THREE.Object3D;
export declare function bush(options?: Seeded & { color?: ColorLike; berries?: ColorLike | null; width?: number }): THREE.Object3D;
export declare function tuft(options?: Seeded & { color?: ColorLike; height?: number; blades?: number }): THREE.Object3D;
export declare function flower(options?: Seeded & { kind?: 'daisy' | 'tulip'; color?: ColorLike; heart?: ColorLike; height?: number; stem?: ColorLike }): THREE.Object3D;
export declare function rock(options?: Seeded & { color?: ColorLike; width?: number }): THREE.Object3D;
export declare function cloud(options?: Seeded & { color?: ColorLike; width?: number }): THREE.Object3D;
export declare function fence(options?: Seeded & { color?: ColorLike; length?: number; height?: number }): THREE.Object3D;
/** A park bench with a back. `userData.seat` is how high to sit, as on a `chair`. */
export declare function bench(options?: Seeded & { color?: ColorLike; width?: number; height?: number }): THREE.Object3D;
export declare function lamp(options?: { color?: ColorLike; height?: number; lit?: boolean }): THREE.Object3D;
export declare function house(options?: Seeded & { wall?: ColorLike; roof?: ColorLike; trim?: ColorLike; doorColor?: ColorLike; width?: number; height?: number; depth?: number; door?: number | null; open?: boolean | number; windows?: number; chimney?: boolean; lit?: boolean }): THREE.Object3D;
export declare function room(options?: Seeded & { wall?: ColorLike; floor?: ColorLike; trim?: ColorLike; width?: number; depth?: number; height?: number; right?: boolean; window?: { x?: number; y?: number; width?: number; height?: number; view?: ColorLike } | null }): THREE.Object3D;
export declare function chair(options?: Seeded & { color?: ColorLike; height?: number }): THREE.Object3D;
export declare function sofa(options?: Seeded & { color?: ColorLike; width?: number; cushion?: ColorLike | null }): THREE.Object3D;
export declare function table(options?: Seeded & { color?: ColorLike; width?: number; depth?: number; height?: number; round?: boolean; cloth?: ColorLike | null }): THREE.Object3D;
export declare function bed(options?: Seeded & { wood?: ColorLike; sheet?: ColorLike; blanket?: ColorLike; width?: number; length?: number }): THREE.Object3D;
export declare function rug(options?: Seeded & { color?: ColorLike; edge?: ColorLike; width?: number; depth?: number; round?: boolean; y?: number }): THREE.Object3D;
export declare function picture(options?: Seeded & { frame?: ColorLike; sky?: ColorLike; land?: ColorLike; width?: number; height?: number }): THREE.Object3D;
export declare function mug(options?: Seeded & { color?: ColorLike; height?: number; drink?: ColorLike }): THREE.Object3D;
/** Sows clones of small things over an area, [x0, z0, x1, z1], and keeps them off `avoid`, [x, z, radius]. */
export declare function scatter(props: THREE.Object3D[], options?: Seeded & { count?: number; area?: [number, number, number, number]; avoid?: [number, number, number][]; gap?: number; size?: [number, number]; turn?: number; on?: THREE.Object3D | null }): THREE.Group;
