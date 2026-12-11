#!/usr/bin/env node
// The README's explainer pictures and the social card.
// gallery/breakdown.jpg, "from shapes to clay": the same frame of the lily pond rendered three times,
//   1. plain shapes: no hand-made lumps or dents, no baked shadow, a smooth standard material, no lens
//   2. pressed by hand: lumps, thumb dents and baked contact shadow, still on the smooth material
//   3. the skill's own render: clay material, set light and macro lens
// gallery/relight.jpg: one frame of the balloon island under three of the skill's lights.
// gallery/social-preview.jpg: the 1280x640 card for link previews (upload it in the repository's settings).
//   xvfb-run -a npm run figures
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.join(root, 'skills/claymation');
const tmp = fs.mkdtempSync(path.join(root, 'gallery', '.breakdown-'));
const font = '/usr/share/fonts/opentype/inter/Inter-Medium.otf';
const sh = (cmd, a, env) => execFileSync(cmd, a, { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, ...env } });

// A scene that wraps the lily pond and takes the clay away again, step by step.
const wrap = path.join(tmp, 'wrap.mjs');
fs.writeFileSync(wrap, `
import * as orig from ${JSON.stringify(pathToFileURL(path.join(skill, 'assets/scenes/lily-pond.js')).href)};
const STAGE = process.env.STAGE;
export const meta = orig.meta;
export async function build(ctx) {
  const { kit, THREE, scene } = ctx;
  const k = STAGE !== 'shapes' ? kit : { ...kit,
    piece: (f, b, c, o = {}) => kit.piece(f, b, c, { ...o, lumps: 0, dents: 0, ao: 0 }),
    strip: (p, l, o = {}) => kit.strip(p, l, { ...o, lumps: 0, shade: 0 }) };
  const live = await orig.build({ ...ctx, kit: k });
  if (STAGE !== 'clay') scene.traverse((o) => {
    const m = o.material; if (!m || Array.isArray(m) || !m.userData?.clay) return;
    o.material = new THREE.MeshStandardMaterial({ color: m.color, roughness: 0.32, metalness: 0,
      vertexColors: STAGE === 'hand' && m.vertexColors, side: m.side, transparent: m.transparent, opacity: m.opacity });
  });
  return live;
}
`);

// A rounded dark pill with white text, pressed onto the bottom left of a tile.
function pill(text, size, file) {
  const lab = `${file}.lab.png`;
  sh('convert', ['-background', 'none', '-fill', 'white', '-font', font, '-pointsize', String(size), `label:${text}`, lab]);
  const [lw, lh] = execFileSync('identify', ['-format', '%w %h', lab]).toString().split(' ').map(Number);
  const [pw, ph] = [lw + 28, lh + 16];
  sh('convert', ['-size', `${pw}x${ph}`, 'xc:none', '-fill', 'rgba(24,18,14,0.62)',
    '-draw', `roundrectangle 0,0 ${pw - 1},${ph - 1} ${ph / 2},${ph / 2}`, lab, '-gravity', 'center', '-composite', file]);
  return file;
}
const render = (scene, out, args, env) => sh(process.execPath, [path.join(skill, 'scripts/render.mjs'), scene, ...args, '--out', out], env);

const STEPS = [
  { stage: 'shapes', lens: false, say: '1  plain shapes, as a 3D tool makes them' },
  { stage: 'hand', lens: false, say: '2  pressed by hand: lumps, dents, contact shadow' },
  { stage: 'clay', lens: true, say: '3  clay surface, set light and macro lens' },
];
const LIGHTS = [
  { light: null, say: 'studio light' },
  { light: 'golden', say: '?light=golden' },
  { light: 'night', say: '?light=night' },
];
try {
  const tiles = STEPS.map((s, i) => {
    const out = path.join(tmp, s.stage), tile = path.join(tmp, `t${i}.png`);
    render(wrap, out, ['--still', '0.3', '--size', '2560x1440', ...(s.lens ? [] : ['--nolens'])], { STAGE: s.stage });
    // The frog and its pad, cropped from the full frame (the lens blurs the edges, the middle stays sharp).
    sh('convert', [`${out}.png`, '-crop', '1120x700+200+440', '+repage', '-resize', '600x375', pill(s.say, 19, path.join(tmp, `cap${i}.png`)),
      '-gravity', 'southwest', '-geometry', '+12+12', '-composite', tile]);
    return tile;
  });
  sh('convert', [...tiles, '+append', '-quality', '88', path.join(root, 'gallery', 'breakdown.jpg')]);

  const lit = LIGHTS.map((l, i) => {
    const out = path.join(tmp, `light${i}`), tile = path.join(tmp, `l${i}.png`);
    render(path.join(skill, 'assets/scenes/balloon-hill.js'), out, ['--still', '1.2', '--size', '1200x750', ...(l.light ? ['--light', l.light] : [])]);
    sh('convert', [`${out}.png`, '-resize', '600x375', pill(l.say, 19, path.join(tmp, `lc${i}.png`)),
      '-gravity', 'southwest', '-geometry', '+12+12', '-composite', tile]);
    return tile;
  });
  sh('convert', [...lit, '+append', '-quality', '88', path.join(root, 'gallery', 'relight.jpg')]);

  // The social card: five scenes in a grid, and the name in the sixth cell, on the colour of the set's paper.
  const CARD = [
    ['assets/scenes/lily-pond.js', 0.3], ['assets/scenes/breakfast.js', 1.2], ['assets/scenes/balloon-hill.js', 1.2, 'night'],
    ['assets/games/pad-hop/scene.js', 4], null, ['assets/scenes/snail-log.js', 2.2],
  ];
  const cells = CARD.map((c, i) => {
    const out = path.join(tmp, `card${i}`);
    if (!c) {
      sh('convert', ['-size', '427x320', 'xc:#f3e6d4', '-fill', '#33291f', '-gravity', 'center',
        '-font', font.replace('Medium', 'Bold'), '-pointsize', '66', '-annotate', '+0-28', 'claymation',
        '-font', font, '-fill', '#6b5a49', '-pointsize', '25', '-annotate', '+0+38', 'type a sentence,\nget stop-motion clay', `${out}.png`]);
      return `${out}.png`;
    }
    const [scene, t, light] = c;
    render(path.join(skill, scene), out, ['--still', String(t), '--size', '854x640', ...(light ? ['--light', light] : [])]);
    return `${out}.png`;
  });
  const grid = path.join(tmp, 'grid.png');
  sh('montage', [...cells, '-tile', '3x2', '-geometry', '427x320+0+0', grid]);
  sh('convert', [grid, '-crop', '1280x640+0+0', '+repage', '-quality', '88', path.join(root, 'gallery', 'social-preview.jpg')]);
  console.log('gallery/breakdown.jpg, gallery/relight.jpg and gallery/social-preview.jpg written');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
