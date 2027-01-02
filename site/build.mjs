// Puts the whole site together in one folder, the way GitHub Pages serves it: the skill's assets (so the pages run
// the files the skill ships), the gallery and everything in site/. The Pages workflow and local previews both use it.
//   npm run setup && node site/build.mjs _site && npx serve _site
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fresh } from './fresh.mjs';
import { stars } from './stars.mjs';
import { proof } from './proof/draw.mjs';
import { tabs } from './tabs.mjs';
import { ownThree } from './three.mjs';
import { closed } from './closed.mjs';
import { sketchModule } from './sketches.mjs';
import { fillPicker } from './playground/scenes.mjs';
import { PEOPLE, SHY } from '../scripts/people.js';

const repo = path.resolve(import.meta.dirname, '..'), out = path.resolve(process.argv[2] || '_site');
if (out === repo || repo.startsWith(out + path.sep)) throw new Error('give a folder of its own to build into');
const copy = (from, to) => fs.cpSync(path.join(repo, from), path.join(out, to), { recursive: true });
fs.mkdirSync(out, { recursive: true });
copy('skills/claymation/assets', '.');
copy('gallery', 'gallery');
copy('site/index.html', 'index.html'); copy('site/webpage.js', 'webpage.js');
copy('site/404.html', '404.html');
for (const d of ['draw', 'playground', 'showcase', 'made']) copy(`site/${d}`, d);
fs.rmSync(path.join(out, 'draw/sketches'), { recursive: true }); fs.writeFileSync(path.join(out, 'draw/sketches.js'), sketchModule());
const play = path.join(out, 'playground/index.html'); fs.writeFileSync(play, fillPicker(fs.readFileSync(play, 'utf8')));
for (const d of ['playground', 'showcase', 'made']) for (const f of fs.readdirSync(path.join(out, d))) if (f.endsWith('.mjs')) fs.rmSync(path.join(out, d, f));
// Once more, now with the likes people gave (VOTES) and in their order.
execFileSync(process.execPath, [path.join(repo, 'site/made/build.mjs'), path.join(out, 'made')], { stdio: 'inherit' });
execFileSync(process.execPath, [path.join(repo, 'site/share.mjs'), out], { stdio: 'inherit' });
// How many people built it: the ones in the README's list, counted, so nobody has to remember the number here.
const home = path.join(out, 'index.html'), helped = Object.keys({ ...PEOPLE, ...SHY }).filter((p) => p !== 'you').length;
fs.writeFileSync(home, fs.readFileSync(home, 'utf8').replace(/<b>\d+ people<\/b>/, `<b>${helped} people</b>`));
ownThree(repo, out, fresh(out));
closed(out);
// The gold pictures the README shows, from what facts.mjs looked up (FACTS).
proof(path.join(out, 'proof'), process.env.FACTS);
stars(out);
tabs(out);
// Every page wears the front page's clay face. Without an icon of its own a browser asks the server for /favicon.ico,
// which is not there. Its address is a picture with > signs in it, so match up to the closing quote.
const icon = fs.readFileSync(path.join(out, 'index.html'), 'utf8').match(/<link rel="icon" href="[^"]*">/)[0];
for (const f of fs.readdirSync(out, { recursive: true }).filter((f) => f.endsWith('.html'))) {
  const page = path.join(out, f), html = fs.readFileSync(page, 'utf8');
  if (!html.includes('rel="icon"') && /<head>/.test(html)) fs.writeFileSync(page, html.replace('</head>', `  ${icon}\n</head>`));
}
