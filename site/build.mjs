// Puts the whole site together in one folder, the way GitHub Pages serves it: the skill's assets (so the pages run
// the files the skill ships), the gallery and everything in site/. The Pages workflow and local previews both use it.
//   npm run setup && node site/build.mjs _site && npx serve _site
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fresh } from './fresh.mjs';
import { ownThree } from './three.mjs';

const repo = path.resolve(import.meta.dirname, '..'), out = path.resolve(process.argv[2] || '_site');
if (out === repo || repo.startsWith(out + path.sep)) throw new Error('give a folder of its own to build into');
const copy = (from, to) => fs.cpSync(path.join(repo, from), path.join(out, to), { recursive: true });
fs.mkdirSync(out, { recursive: true });
copy('skills/claymation/assets', '.');
copy('gallery', 'gallery');
copy('site/index.html', 'index.html'); copy('site/webpage.js', 'webpage.js');
copy('site/404.html', '404.html');
for (const d of ['draw', 'playground', 'showcase']) copy(`site/${d}`, d);
for (const f of fs.readdirSync(path.join(out, 'showcase'))) if (f.endsWith('.mjs')) fs.rmSync(path.join(out, 'showcase', f));
execFileSync(process.execPath, [path.join(repo, 'site/share.mjs'), out], { stdio: 'inherit' });
ownThree(repo, out, fresh(out));
// Every page wears the front page's clay face. Without an icon of its own a browser asks the server for /favicon.ico,
// which is not there.
const icon = fs.readFileSync(path.join(out, 'index.html'), 'utf8').match(/<link rel="icon"[^>]*>/)[0];
for (const f of fs.readdirSync(out, { recursive: true }).filter((f) => f.endsWith('.html'))) {
  const page = path.join(out, f), html = fs.readFileSync(page, 'utf8');
  if (!html.includes('rel="icon"') && /<head>/.test(html)) fs.writeFileSync(page, html.replace(/<head>\n?/, (h) => `${h}  ${icon}\n`));
}
