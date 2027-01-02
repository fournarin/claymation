// Run by site/build.mjs on the finished pages. The playground runs a scene in a closed frame, because one from somebody's
// link must not reach what this browser keeps for the page. Chrome can't keep a closed frame's modules from one run to the
// next, so each run would load three.js again. That is why playground/preview.html becomes one page with every module
// inside: the playground loads it once and hands it to each frame.
import fs from 'node:fs';
import path from 'node:path';

export function closed(out) {
  const read = (f) => fs.readFileSync(path.join(out, f), 'utf8'), dir = fs.readdirSync(out).find((f) => f.startsWith('three-'));
  const three = `${dir}/build/three.module.min.js`, addons = `${dir}/examples/jsm/`, imports = {};
  const fileOf = (name, from) => (name === 'three' ? three : name.startsWith('three/addons/') ? name.replace('three/addons/', addons) : path.posix.join(path.posix.dirname(from), name));
  const nameOf = (f) => (f === three ? 'three' : f.replace(addons, 'three/addons/'));
  // A module inside the page has no place of its own, so './claykit.js' means nothing in it: each import gets the module's
  // name instead, and the import map has the code under that name. As data: and not as a blob, which Safari won't import here.
  const take = (f) => {
    const name = nameOf(f);
    if (name in imports) return name;
    imports[name] = '';
    const code = read(f).replace(/(\bfrom\s*|\bimport\()'(\.[^'\n]+|three(?:\/addons\/[^'\n]+)?)'/g, (all, how, what) => (fs.existsSync(path.join(out, fileOf(what, f))) ? `${how}'${take(fileOf(what, f))}'` : all));
    // Only what an address can't hold is escaped: all of it would make the page half as big again.
    imports[name] = `data:text/javascript;charset=utf-8,${code.replace(/[%#\n\r\t]/g, encodeURIComponent)}`;
    return name;
  };
  const start = take('playground/preview.js'), file = 'playground/preview.html', html = read(file);
  const page = html.replace(/<script type="importmap">[\s\S]*?<\/script>/, () => `<script type="importmap">${JSON.stringify({ imports }).replaceAll('<', '\\u003c')}</script>`).replace(/\s*<link rel="modulepreload"[^>]*>/g, '')
    .replace(/<script type="module" src="preview\.js[^"]*"><\/script>/, `<script type="module">import('${start}').catch((e) => parent.postMessage({ type: 'error', message: 'The preview could not start: ' + e.message }, '*'));</script>`);
  if (!page.includes(`import('${start}')`)) throw new Error(`${file} no longer starts preview.js the way site/closed.mjs looks for`);
  fs.writeFileSync(path.join(out, file), page);
}
