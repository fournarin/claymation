// Types for claysound.js: music, sounds and voices made by code.
export interface SoundOptions { gain?: number; pitch?: number; /** -1 left, 1 right */ pan?: number; /** seconds */ length?: number | null }
export type SoundName = 'step' | 'pop' | 'plop' | 'boing' | 'whoosh' | 'thud' | 'bump' | 'splash' | 'squeak' | 'polish' | 'click' | 'tap' | 'knock' | 'ding' | 'bike' | 'sparkle' | 'magic' | 'creak' | 'crash' | 'clatter' | 'rustle' | 'flap' | 'rise' | 'fall' | 'skid' | 'roll' | 'slam' | 'sizzle'
  | 'laugh' | 'giggle' | 'ah' | 'oh' | 'hm' | 'huh' | 'wow' | 'yay' | 'gasp' | 'sigh' | 'ouch' | 'scream' | 'cry' | 'sneeze' | 'snore' | 'talk' | 'meow' | 'bark' | 'honk' | 'quack' | 'chirp';
export type AmbientName = 'birds' | 'sea' | 'wind' | 'rain' | 'night' | 'room' | 'city' | 'machine';
export type MusicName = 'playful' | 'tender' | 'sneaky' | 'sad' | 'triumph' | 'lazy' | 'waltz';
export interface Sound {
  music?: MusicName | null; ambient?: AmbientName | AmbientName[] | null;
  /** From and to, in seconds: the music stops. */
  hush?: [number, number][];
  at?: ([number, SoundName] | [number, SoundName, SoundOptions])[];
  musicGain?: number; ambientGain?: number; seed?: number;
}
export declare const RATE: number;
export declare const SOUNDS: Record<SoundName, (seconds: number | null, random: () => number, seed?: number) => Float32Array>;
export declare const AMBIENT: Record<AmbientName, (seconds: number, random: () => number) => Float32Array>;
export declare const MUSIC: Record<MusicName, Record<string, any>>;
export declare const INSTRUMENTS: Record<string, (note: number, seconds: number, random: () => number) => Float32Array>;
/** The left and right side of a whole film, at RATE. `every`: the picture starts again after so many seconds, and its sounds with it. */
export declare function soundtrack(sound: Sound | NonNullable<Sound['at']>, seconds: number, options?: { every?: number }): [Float32Array, Float32Array];
/** A 16-bit WAV file. */
export declare function wav(sides: [Float32Array, Float32Array]): Uint8Array;
