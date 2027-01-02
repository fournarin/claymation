// Types for the whole library: import { createStage, text, piece } from 'claymation'.
export * from './claykit.js';
export * from './claytext.js';
export * from './claydoodle.js';
export * from './clayalive.js';
export { clayLens } from './claypost.js';
export type { LensOptions, ClayLens } from './claypost.js';
export { createStage, DEFAULT_META } from './claystage.js';
export type { SceneMeta, SceneContext, SceneLive, SceneModule, SceneShared, SequenceShot, SceneSequenceModule, SceneExport, Stage, Kit } from './claystage.js';
export { toGLB, toOBJ, sampleMotion } from './clayexport.js';
export type { GLBOptions } from './clayexport.js';
export { mountStage } from './mount.js';
export type { MountOptions, MountedStage } from './mount.js';
