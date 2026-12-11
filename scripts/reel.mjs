#!/usr/bin/env node
// Cut the README showreel: a few seconds of each example with its prompt as a caption, one animated WebP.
//   xvfb-run -a npm run reel          (writes gallery/reel.webp)
// Every clip is rendered by the skill's own renderer; this script only adds the caption and joins the clips.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills/claymation');
const [W, H, FPS] = [960, 540, 12];

const CLIPS = [
  { scene: 'assets/scenes/lily-pond.js', len: 3, say: 'a frog hopping between lily pads on a little clay pond' },
  { scene: 'assets/scenes/breakfast.js', len: 2.5, say: 'a clay breakfast: egg on toast, strawberries, a steaming mug' },
  { scene: 'assets/scenes/balloon-hill.js', len: 3, light: 'night', say: 'a balloon beside a floating island, at night' },
  { scene: 'assets/games/pad-hop/scene.js', len: 3, from: 1, say: 'a playable game: hop across a drifting pond' },
  { scene: 'assets/scenes/snail-log.js', len: 3, say: 'a snail on a mossy log pokes out its eye stalks' },
];

const tmp = fs.mkdtempSync(path.join(root, 'gallery', '.reel-'));
const font = '/usr/share/fonts/opentype/inter/Inter-Medium.otf';
const sh = (cmd, a) => execFileSync(cmd, a, { stdio: ['ignore', 'ignore', 'inherit'] });
try {
  const parts = [];
  CLIPS.forEach((c, i) => {
    const out = path.join(tmp, `c${i}`);
    const from = c.from || 0;
    console.log(`clip ${i + 1}/${CLIPS.length}: ${c.scene}`);
    sh(process.execPath, [path.join(skill, 'scripts/render.mjs'), path.join(skill, c.scene), '--size', `${W}x${H}`,
      '--fps', String(FPS), '--seconds', String(from + c.len), ...(c.light ? ['--light', c.light] : []), '--out', out]);
    // The caption: the prompt in a soft dark pill, bottom left, as it would be typed to the agent.
    const cap = path.join(tmp, `cap${i}.png`), lab = path.join(tmp, `lab${i}.png`);
    sh('convert', ['-background', 'none', '-fill', 'white', '-font', font, '-pointsize', '22', `label:\u201C${c.say}\u201D`, lab]);
    const [lw, lh] = execFileSync('identify', ['-format', '%w %h', lab]).toString().split(' ').map(Number);
    const [pw, ph] = [lw + 36, lh + 20];
    sh('convert', ['-size', `${pw}x${ph}`, 'xc:none', '-fill', 'rgba(24,18,14,0.62)',
      '-draw', `roundrectangle 0,0 ${pw - 1},${ph - 1} ${ph / 2},${ph / 2}`, lab, '-gravity', 'center', '-composite', cap]);
    parts.push({ dir: `${out}-frames`, from: Math.round(from * FPS), n: Math.round(c.len * FPS), cap });
  });
  // Join: each clip's frames with its caption pressed on, one after another.
  let k = 0;
  const seq = path.join(tmp, 'seq'); fs.mkdirSync(seq);
  for (const p of parts) {
    for (let f = p.from; f < p.from + p.n; f++) {
      sh('convert', [path.join(p.dir, `f${String(f).padStart(4, '0')}.png`), p.cap, '-gravity', 'southwest',
        '-geometry', '+22+22', '-composite', path.join(seq, `s${String(k++).padStart(4, '0')}.png`)]);
    }
  }
  const dst = path.join(root, 'gallery', 'reel.webp');
  sh('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(seq, 's%04d.png'),
    '-c:v', 'libwebp_anim', '-quality', '86', '-compression_level', '6', '-loop', '0', dst]);
  console.log(`${k} frames, ${(fs.statSync(dst).size / 1e6).toFixed(1)} MB -> ${dst}`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
