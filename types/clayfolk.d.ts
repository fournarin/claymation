// Types for clayfolk.js: people, and animals that act like people.
import type * as THREE from 'three';
import type { ColorLike, Vec3 } from './claykit.js';
import type { ClayPath, PoseKey } from './claypose.js';

export type Mouth = 'flat' | 'smile' | 'smirk' | 'grin' | 'laugh' | 'frown' | 'wobble' | 'oh' | 'oo' | 'ah' | 'ee';
export type EyeShape = 'open' | 'shut' | 'happy' | 'squeeze';
export interface Mood { mouth: Mouth; lids: number; brows: [number, number]; eyes?: EyeShape }
export declare const MOODS: Record<'neutral' | 'happy' | 'joy' | 'laugh' | 'content' | 'sad' | 'ouch' | 'angry' | 'surprised' | 'scared' | 'sleepy' | 'asleep' | 'proud' | 'sly' | 'thinking', Mood>;
export type Grip = 'relaxed' | 'open' | 'fist' | 'point';
export interface PersonPose {
  handL?: Vec3; handR?: Vec3; footL?: Vec3; footR?: Vec3; hips?: Vec3; palmL?: Vec3; palmR?: Vec3; fingersL?: Vec3; fingersR?: Vec3; gripL?: Grip; gripR?: Grip;
  /** A point in the world for the hand, or for the eyes. */
  touchL?: Vec3; touchR?: Vec3; gaze?: Vec3 | null;
  lean?: number; sway?: number; twist?: number; nod?: number; turn?: number; tilt?: number; shrug?: number; lift?: number; squash?: number; toeL?: number; toeR?: number; elbows?: number; seat?: number;
  mood?: keyof typeof MOODS; mouth?: Mouth; eyes?: EyeShape; lids?: number; brows?: [number, number]; look?: [number, number]; cross?: number; blink?: boolean; wag?: number; touch?: number;
}
export declare const POSES: Record<'stand' | 'akimbo' | 'point' | 'think' | 'shrug' | 'bow' | 'carry' | 'crouch' | 'facepalm', PersonPose> & Record<'wave' | 'cheer' | 'scared' | 'clap' | 'dance' | 'jump' | 'laugh' | 'sneeze' | 'knock' | 'nod' | 'no' | 'sleep', (seconds: number) => PersonPose>;
/** The pose of somebody who sits `height` above the floor. */
export declare function sitting(height?: number): PersonPose;
/** The mouth for words that began `t` seconds ago, or null when nobody is speaking. */
export declare function mouthing(text: string, t: number, seconds?: number): Mouth | null;

export interface PersonOptions {
  build?: number | null; legs?: number | null; headSize?: number; skin?: ColorLike; cheeks?: boolean; seed?: number; detail?: number;
  hair?: 'short' | 'tuft' | 'bob' | 'long' | 'bun' | 'ponytail' | 'pigtails' | 'curly' | 'spiky' | 'balding' | 'bald'; hairColor?: ColorLike;
  face?: 'round' | 'oval' | 'square' | 'pear' | 'heart' | null; nose?: 'button' | 'round' | 'big' | 'long' | 'none' | null; beard?: 'moustache' | 'full' | 'goatee' | null;
  top?: { color?: ColorLike; kind?: 'shirt' | 'dress' | 'coat'; sleeves?: 'long' | 'short'; stripes?: ColorLike | null; buttons?: boolean | ColorLike }; bottom?: { color?: ColorLike; [key: string]: unknown }; shoes?: ColorLike | null;
  hat?: string | { kind: string; color?: ColorLike; band?: ColorLike } | null; glasses?: boolean | ColorLike | null; scarf?: ColorLike | null; apron?: ColorLike | null; eyes?: { white?: ColorLike; pupil?: ColorLike; iris?: ColorLike | null; size?: number };
  /** An animal on two legs, which acts like a person. */
  animal?: 'cat' | 'dog' | 'fox' | 'raccoon' | 'bear' | 'mouse' | 'rabbit' | 'pig' | null; coat?: ColorLike | null; belly?: ColorLike | null; points?: ColorLike | null;
  [key: string]: unknown;
}
export interface WalkOptions extends PersonPose { stride?: number; start?: number; end?: number; run?: boolean; bounce?: number; arms?: number }
export interface Person {
  group: THREE.Group; head: THREE.Group; bones: Record<string, THREE.Group>; height: number; seat: number;
  pose(pose?: PersonPose | string | ((seconds: number) => PersonPose), seconds?: number): any;
  act(t: number, keys: PoseKey<PersonPose | string>[], options?: { loop?: number; with?: PersonPose }): any;
  walk(distance: number, options?: WalkOptions): any;
  walkAlong(path: ClayPath, distance: number, options?: WalkOptions): any;
  hold(hand: 'L' | 'R', thing: THREE.Object3D, options?: { /** A number is how far up it the hand holds. */ upright?: boolean | number; at?: Vec3; turn?: Vec3 }): THREE.Object3D;
  carry(thing: THREE.Object3D, at?: Vec3): THREE.Object3D;
  [key: string]: any;
}
export declare function person(options?: PersonOptions): Person;
