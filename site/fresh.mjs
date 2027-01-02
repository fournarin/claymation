// Run by site/build.mjs, on the built folder. Browsers keep a file for ten minutes and GitHub Pages cannot
// tell them otherwise, so somebody who was here just before a release would run new pages on old files. Every script
// and style sheet gets the release in its address, ?v=…, through the pages' import maps, so that the files
// themselves stay as they are in the repo. Pages also ask for all of their modules at once instead of finding
// them one import after another.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

// Every module a file imports from the start, itself included; what is imported later on demand is not.
export function needs(out, f, seen = new Set()) {
  if (seen.has(f) || !fs.existsSync(path.join(out, f))) return seen;
  seen.add(f);
  for (const [, to] of fs.readFileSync(path.join(out, f), 'utf8').matchAll(/^(?:import|export)\s[^'"]*?from\s*'(\.[^']+)'/gm)) needs(out, path.posix.join(path.posix.dirname(f), to), seen);
  return seen;
}

export function fresh(out) {
  const files = fs.readdirSync(out, { recursive: true }).map((f) => f.split(path.sep).join('/')).sort(), read = (f) => fs.readFileSync(path.join(out, f), 'utf8');
  const code = files.filter((f) => /\.(js|css)$/.test(f)), hash = createHash('sha256');
  for (const f of files.filter((f) => /\.(js|css|html)$/.test(f))) hash.update(f).update(read(f));
  const v = `?v=${hash.digest('hex').slice(0, 10)}`, known = new Set(code);

  for (const page of files.filter((f) => f.endsWith('.html'))) {
    const dir = path.posix.dirname(page), near = (f) => { const r = path.posix.relative(dir, f); return r.startsWith('.') ? r : `./${r}`; }, at = (href) => path.posix.join(dir, href);
    let html = read(page).replace(/((?:src|href)=")(?!https?:|data:)([^"?#]+\.(?:js|css))"/g, (all, a, href) => (known.has(at(href)) ? `${a}${href}${v}"` : all));
    const save = () => fs.writeFileSync(path.join(out, page), html);
    if (!html.includes('<script type="module"')) { save(); continue; }
    const old = html.match(/<script type="importmap">([\s\S]*?)<\/script>/), map = old ? JSON.parse(old[1]) : { imports: {} };
    for (const f of code) if (f.endsWith('.js')) map.imports[near(f)] = near(f) + v;
    const start = [...html.matchAll(/<script type="module" src="([^":?]+)/g)].map((m) => at(m[1])), inline = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].flatMap((m) => [...m[1].matchAll(/from\s*'(\.[^']+)'/g)].map((i) => at(i[1])));
    const mods = new Set([...start, ...inline].flatMap((f) => [...needs(out, f)]));
    html = html.replace(/\s*<link rel="modulepreload" href="(?!https:)[^"]+">/g, '');
    if (old) html = html.replace(/\s*<script type="importmap">[\s\S]*?<\/script>/, '');
    // The map has to come before the first module a page asks for.
    const head = `\n  <script type="importmap">${JSON.stringify(map)}</script>${[...mods].map((f) => `\n  <link rel="modulepreload" href="${near(f)}${v}">`).join('')}`;
    html = html.replace(/<meta charset="[^"]*"\s*\/?>/i, (m) => m + head);
    save();
  }
  return v;
}
