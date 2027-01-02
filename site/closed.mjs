// Run by site/build.mjs on the finished pages. The playground runs a scene in a closed frame, because one from somebody's
// link must not reach what this browser keeps for the page. Chrome can't keep a closed frame's modules from one run to the
// next, so each run would load three.js again. That is why playground/preview.html becomes one page with every module
// inside: the playground loads it once and hands it to each frame.
import fs from 'node:fs';
import path from 'node:path';

export function closed(out) {
  const read = (f) => fs.readFileSync(path.join(out, f), 'utf8'), dir = fs.readdirSync(out).find((f) => f.startsWith('three-'));
  const three = `${dir}/build/three.module.min.js`, addons = `${dir}/examples/jsm/`, modules = {};
  const fileOf = (name, from) => (name === 'three' ? three : name.startsWith('three/addons/') ? name.replace('three/addons/', addons) : path.posix.join(path.posix.dirname(from), name));
  const nameOf = (f) => (f === three ? 'three' : f.replace(addons, 'three/addons/'));
  // A module made from text has no address, so './claykit.js' means nothing in it: each import gets the module's name instead.
  const take = (f) => {
    const name = nameOf(f);
    if (name in modules) return name;
    modules[name] = '';
    modules[name] = read(f).replace(/(\bfrom\s*|\bimport\()'(\.[^'\n]+|three(?:\/addons\/[^'\n]+)?)'/g, (all, how, what) => (fs.existsSync(path.join(out, fileOf(what, f))) ? `${how}'${take(fileOf(what, f))}'` : all));
    return name;
  };
  const start = take('playground/preview.js');
  const inside = `<script type="application/json" id="modules">${JSON.stringify(modules).replaceAll('<', '\\u003c')}</script>
  <script>{
    const at = document.getElementById('modules'), imports = {};
    for (const [name, code] of Object.entries(JSON.parse(at.textContent))) imports[name] = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    at.remove();
    document.head.append(Object.assign(document.createElement('script'), { type: 'importmap', textContent: JSON.stringify({ imports }) }));
    import('${start}').catch((e) => parent.postMessage({ type: 'error', message: 'The preview could not start: ' + e.message }, '*'));
  }</script>`;
  const file = 'playground/preview.html', html = read(file).replace(/\s*<script type="importmap">[\s\S]*?<\/script>/, '').replace(/\s*<link rel="modulepreload"[^>]*>/g, '');
  const page = html.replace(/<script type="module" src="preview\.js[^"]*"><\/script>/, () => inside);
  if (page === html) throw new Error(file + ' no longer starts preview.js the way site/closed.mjs looks for');
  fs.writeFileSync(path.join(out, file), page);
}
