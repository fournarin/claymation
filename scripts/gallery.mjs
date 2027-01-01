#!/usr/bin/env node
// Re-render the README gallery into gallery/: an animated WebP for every example, and the group photo of everybody who helped. The showreel is
// scripts/reel.mjs, and the explainer pictures and the social preview are scripts/figures.mjs.
//   npm run gallery
//   npm run gallery -- lily-pond pad-hop   (only these)
//   npm run gallery -- <login>             (somebody new in the group photo, see people.js)
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PEOPLE, SHY } from './people.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills/claymation');
const out = path.join(root, 'gallery');

const SHOTS = [
  { name: 'lily-pond', scene: 'assets/scenes/lily-pond.js' },
  { name: 'breakfast', scene: 'assets/scenes/breakfast.js' },
  { name: 'balloon-hill', scene: 'assets/scenes/balloon-hill.js' },
  { name: 'pad-hop', scene: 'assets/games/pad-hop/scene.js', args: ['--seconds', '8'] },
  { name: 'snail-log', scene: 'assets/scenes/snail-log.js', width: 360 },
  { name: 'clay-letters', scene: 'assets/scenes/clay-letters.js' },
  { name: 'title', scene: '../../scripts/title.js', width: 1280, args: ['--clear', '--ss', '3'] },
  { name: 'everyone', folder: 'people', scene: '../../scripts/people.js', big: true },
];

// GitHub takes the CSS out of a README, so a round picture has to be round in the file. The ring has the colour of
// their clay creature, and the creature itself, small, stands on the edge of it: that is how you find it in the photo.
async function face(login) {
  const got = await fetch(`https://avatars.githubusercontent.com/${login}?s=144`); if (!got.ok) throw new Error(`no picture of ${login}: ${got.status}`);
  const ring = PEOPLE[login]?.color ?? 0xb9b2a8, part = { r: ring >> 16, g: (ring >> 8) & 255, b: ring & 255 }, far = 'hypot(X-71.5,Y-71.5)', to = path.join(out, 'people', `${login}.png`), clay = path.join(out, 'people', `${login}-clay.png`);
  const round = `scale=124:124:flags=lanczos,format=rgba,pad=144:144:10:10,geq=${[...'rgb'].map((c) => `${c}='if(gt(${far},63),${part[c]},${c}(X,Y))'`).join(':')}:a='255*max(clip(61.5-${far},0,1),min(clip(${far}-64.5,0,1),clip(72-${far},0,1)))'`;
  if (login in PEOPLE) {
    const still = path.join(tmp, `${login}-still`);
    await runChild(process.execPath, [path.join(skill, 'scripts/render.mjs'), path.join(root, 'scripts/people.js'), '--clear', '--still', '0.5', '--out', still], { ...process.env, WHO: login });
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${still}.png`, '-vf', 'scale=120:130:flags=lanczos', '-frames:v', '1', clay]);
  }
  const small = login in PEOPLE ? ['-i', clay, '-filter_complex', `[0]${round}[a];[1]${PEOPLE[login].does === 'umbrella' ? 'crop=iw*0.72:ih,' : ''}scale=-1:84:flags=lanczos[b];[a][b]overlay=W-w:H-h:format=rgb`] : ['-vf', round];
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', '-', ...small, '-frames:v', '1', to], { input: Buffer.from(await got.arrayBuffer()) });
}

// The part of the README between the two "people" marks: everybody's picture, the photo, and who did what, folded up.
function credits() {
  const file = path.join(root, 'README.md'), md = fs.readFileSync(file, 'utf8'), all = [...Object.entries(PEOPLE).filter(([login]) => login !== 'you'), ...Object.entries(SHY)];
  const line = all.length + 1 > 16 ? Math.ceil((all.length + 1) / Math.ceil((all.length + 1) / 14)) : all.length + 1, size = Math.min(56, Math.floor(830 / line) - 5);      // full rows, nobody alone on the last one
  const repo = 'https://github.com/fournarin/claymation', link = (href, name, text, says = text.replaceAll('"', '&quot;')) => `<a href="${href}" title="${says}"><img src="gallery/people/${name}" width="${size}" alt="${says}"></a>`;
  const faces = all.map(([login, { did }]) => link(`https://github.com/${login}`, `${login}.png`, `${login}: ${did}`));
  const list = all.map(([login, { did, pr = [] }]) => `${login in PEOPLE ? `<img src="gallery/people/${login}-clay.png" width="44" align="absmiddle" alt=""> ` : ''}<a href="https://github.com/${login}"><b>${login}</b></a>: ${[did, ...pr.map((n) => `<a href="${repo}/pull/${n}">#${n}</a>`)].join(' ')}`);
  const block = `<p align="center">\n${[...faces, link(`${repo}/labels/good%20first%20issue`, 'you.svg', 'You? Pick something small')].join('\n')}\n</p>\n\n<p align="center"><img src="gallery/people/everyone.webp" width="830" alt="A group photo in clay: ${Object.keys(PEOPLE).length - 1} creatures squeezed together on a green hill, hopping and laughing under confetti, each holding something from what they did, with a plain lump of clay among them"></p>\n\n<details>\n<summary><b>Who is who, and what they did</b></summary>\n\n${list.join('<br>\n')}\n\n</details>`;
  const parts = md.replace(/("#come-and-help">)\d+ people/, `$1${all.length} people`).split(/(<!-- \/?people -->)/); if (parts.length !== 5) throw new Error('README.md has lost its people marks');
  parts[2] = `\n${block}\n`; fs.writeFileSync(file, parts.join(''));
}

const asked = process.argv.slice(2), people = asked.filter((a) => a !== 'you' && (a in PEOPLE || a in SHY)), facesOnly = asked.includes('faces');
const only = people.length ? [...asked.filter((a) => !people.includes(a)), 'everyone'] : asked;
fs.mkdirSync(path.join(out, 'people'), { recursive: true });
const tmp = fs.mkdtempSync(path.join(out, '.frames-'));
const active = new Set();
let aborted = false, signalExit = null, stopPromise = null;
const runChild = (cmd, a, env) => new Promise((resolve, reject) => {
  if (aborted) return reject(new Error('aborted'));
  const p = spawn(cmd, a, { stdio: ['ignore', 'inherit', 'inherit'], env });
  active.add(p);
  p.on('error', (e) => { active.delete(p); reject(e); });
  p.on('close', (code, sig) => { active.delete(p); code === 0 ? resolve() : reject(new Error(`${cmd} ${code != null ? `exited ${code}` : `killed by ${sig}`}`)); });
});
const stopAll = () => {
  if (stopPromise) return stopPromise;
  aborted = true;
  const live = [...active].filter((p) => p.exitCode === null && p.signalCode === null);
  for (const p of live) { try { p.kill('SIGTERM'); } catch {} }
  const timer = setTimeout(() => {
    for (const p of live) if (p.exitCode === null && p.signalCode === null) { try { p.kill('SIGKILL'); } catch {} }
  }, 2000);
  timer.unref();
  stopPromise = Promise.all(live.map((p) => new Promise((r) => {
    if (p.exitCode !== null || p.signalCode !== null) return r();
    const done = () => { p.off('close', done); p.off('error', done); r(); };
    p.once('close', done); p.once('error', done);
  }))).finally(() => clearTimeout(timer));
  return stopPromise;
};
const onSig = (sig) => { signalExit = sig === 'SIGINT' ? 130 : 143; stopAll(); };
process.once('SIGINT', onSig);
process.once('SIGTERM', onSig);
let runners = [];
try {
  for (const login of asked.length && !facesOnly ? people : [...Object.keys(PEOPLE).filter((a) => a !== 'you'), ...Object.keys(SHY)]) await face(login);
  if (facesOnly) credits();
  const queue = SHOTS.filter((s) => !only.length || only.includes(s.name));
  const concurrency = Math.min(queue.length, Math.max(1, Math.min(3, os.availableParallelism?.() ?? 3)));
  const childEnv = concurrency > 1 ? { ...process.env, CLAY_SCULPT_THREADS: process.env.CLAY_SCULPT_THREADS || '2' } : process.env;
  let next = 0;
  runners = Array.from({ length: concurrency }, async () => {
    while (!aborted && next < queue.length) {
      const s = queue[next++];
      const tmpBase = path.join(tmp, `${s.folder ? `${s.folder}-` : ''}${s.name}`);
      console.log(`\n${s.name}`);
      await runChild(process.execPath, [
        path.join(skill, 'scripts/render.mjs'), path.join(skill, s.scene),
        ...(s.args || []), ...(concurrency > 1 ? ['--workers', '1'] : []), ...(s.big ? ['--clear', '--frames'] : ['--webp', '--width', String(s.width || 640)]), '--out', tmpBase,
      ], childEnv);
      // A see-through picture this wide is heavy. Sixteen steps of see-through on the edges look the same and save a fifth.
      if (s.big && !aborted) await runChild('ffmpeg', ['-y', '-v', 'error', '-framerate', '12', '-i', path.join(`${tmpBase}-frames`, 'f%04d.png'), '-vf', "scale=1200:-2:flags=lanczos,format=rgba,lutrgb=a='round(val/17)*17'", '-c:v', 'libwebp_anim', '-quality', '60', '-compression_level', '6', '-loop', '0', `${tmpBase}.webp`]);
      if (!aborted) {
        fs.renameSync(`${tmpBase}.webp`, path.join(out, s.folder || '', `${s.name}.webp`));
        if (s.name === 'everyone') credits();
      }
    }
  });
  await Promise.all(runners);
  if (aborted) await stopAll();
} catch (err) {
  await stopAll();
  await Promise.allSettled(runners);
  if (signalExit == null) throw err;
} finally {
  process.off('SIGINT', onSig);
  process.off('SIGTERM', onSig);
  fs.rmSync(tmp, { recursive: true, force: true });
}
if (signalExit != null) process.exit(signalExit);
console.log(`\ngallery written to ${out}`);
