#!/usr/bin/env node
// Re-render the README gallery into gallery/: an animated WebP for every example, plus the
// 1280x640 social preview image (upload it in the repository's settings).
//   npm run gallery            (on Linux with no display: xvfb-run -a npm run gallery)
//   npm run gallery -- lily-pond pad-hop   (only these)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills/claymation');
const out = path.join(root, 'gallery');

const SHOTS = [
  { name: 'lily-pond', scene: 'assets/scenes/lily-pond.js' },
  { name: 'breakfast', scene: 'assets/scenes/breakfast.js' },
  { name: 'balloon-hill', scene: 'assets/scenes/balloon-hill.js' },
  { name: 'pad-hop', scene: 'assets/games/pad-hop/scene.js', args: ['--seconds', '8'] },
  { name: 'snail-log', scene: 'assets/scenes/snail-log.js', width: 360 },
];

const only = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(out, '.frames-'));
try {
  for (const s of SHOTS.filter((s) => !only.length || only.includes(s.name))) {
    const run = (...a) => execFileSync(process.execPath, [path.join(skill, 'scripts/render.mjs'), path.join(skill, s.scene), ...(s.args || []), ...a], { stdio: 'inherit' });
    console.log(`\n${s.name}`);
    run('--webp', '--width', String(s.width || 640), '--out', path.join(tmp, s.name));
    fs.copyFileSync(path.join(tmp, `${s.name}.webp`), path.join(out, `${s.name}.webp`));
  }
  if (!only.length || only.includes('social')) {
    console.log('\nsocial preview');
    execFileSync(process.execPath, [path.join(skill, 'scripts/render.mjs'), path.join(skill, 'assets/scenes/breakfast.js'), '--still', '1.2', '--size', '1280x640', '--out', path.join(tmp, 'social')], { stdio: 'inherit' });
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(tmp, 'social.png'), '-q:v', '3', path.join(out, 'social-preview.jpg')]);
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log(`\ngallery written to ${out}`);
