#!/usr/bin/env node
// How long each scene takes to build (sculpting is nearly all of it), and a digest of every geometry it built,
// so a change meant to be faster can show it changed no vertex. Builds headless with a tiny WebGL context and
// draws nothing.
//   node scripts/bench-build.mjs                      (the skill's example scenes)
//   node scripts/bench-build.mjs evals/scenes/*.js    (any scene files)
// Run it before and after a change on the same machine: the seconds move with the machine, the digests must not.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills/claymation');
const given = process.argv.slice(2);
const scenes = (given.length ? given.map((f) => path.resolve(f))
  : fs.readdirSync(path.join(skill, 'assets/scenes')).filter((f) => f.endsWith('.js')).map((f) => path.join(skill, 'assets/scenes', f)));

// Run inside the skill folder so 'three' and 'gl' resolve to the copies its own scripts use.
const code = `
import { createHash } from 'node:crypto';
globalThis.self = globalThis;
const THREE = await import('three');
const { default: createGL } = await import('gl');
const { createStage } = await import(${JSON.stringify(pathToFileURL(path.join(skill, 'assets/lib/claystage.js')).href)});
const gl = createGL(64, 64, { preserveDrawingBuffer: true, antialias: false });
const canvas = { width: 64, height: 64, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl };
const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: false });
for (const url of ${JSON.stringify(scenes.map((f) => pathToFileURL(f).href))}) {
  const mod = await import(url);
  const t = performance.now();
  const stage = await createStage(mod, { renderer, width: 640, height: 360, headless: true, overrides: { lens: false } });
  const ms = performance.now() - t;
  const h = createHash('sha256'), seen = new Set();
  stage.scene.traverse((o) => {
    if (!o.isMesh || !o.geometry || seen.has(o.geometry)) return;
    seen.add(o.geometry);
    const parts = ['position', 'normal', 'color'].map((n) => o.geometry.attributes[n]?.array).concat(o.geometry.index?.array);
    for (const a of parts) if (a) h.update(Buffer.from(a.buffer, a.byteOffset, a.byteLength));
  });
  console.log(url.split('/').pop().padEnd(22) + (ms / 1000).toFixed(2).padStart(7) + ' s  ' + h.digest('hex').slice(0, 16));
}
process.exit(0);
`;
execFileSync(process.execPath, ['--input-type=module', '-e', code], { cwd: skill, stdio: 'inherit' });
