// Run by the Pages workflow on the built _site folder, never on the skill itself:
// gives the demo pages link-preview tags and a small "made with claymation" link back to the repo,
// so someone who lands on the game from a shared link can find where it came from.
//   GITHUB_REPOSITORY=owner/name node site/share.mjs _site
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2] || '_site';
const [owner, name] = (process.env.GITHUB_REPOSITORY || 'fournarin/claymation').split('/');
const site = `https://${owner.toLowerCase()}.github.io/${name}/`;
const repo = `https://github.com/${owner}/${name}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const PAGES = [
  { file: 'index.html', url: '', image: 'gallery/social-preview.jpg', badge: false,
    title: 'claymation: stop-motion clay in three.js, live',
    desc: 'Live demos of claymation, an open-source agent skill that makes stop-motion clay scenes, web pages and games in three.js.' },
  { file: 'games/pad-hop/index.html', url: 'games/pad-hop/', image: 'gallery/pad-hop-card.jpg', badge: true,
    title: 'Pad Hop: a clay game you can play in your browser',
    desc: 'Hop a clay frog across a drifting lily pond. Made with claymation, an open-source three.js skill for coding agents.' },
  { file: 'stage/index.html', url: 'stage/', image: 'gallery/social-preview.jpg', badge: true,
    title: 'A stop-motion clay scene, live in three.js',
    desc: 'Made with claymation, an open-source agent skill that makes stop-motion clay scenes, web pages and games in three.js.' },
  { file: 'playground/index.html', url: 'playground/', image: 'gallery/social-preview.jpg', badge: false,
    title: 'claymation playground: edit a clay scene live',
    desc: 'Change the code of a stop-motion clay scene and watch it re-sculpt in your browser, then share it as a link.' },
  { file: 'pages/landing/index.html', url: 'pages/landing/', image: 'gallery/social-preview.jpg', badge: true },
];

const BADGE = `
  <a class="cm-made" href="${repo}" target="_blank" rel="noopener">made with <b>claymation</b></a>
  <style>
    .cm-made { position: fixed; left: max(12px, env(safe-area-inset-left)); bottom: max(12px, env(safe-area-inset-bottom)); z-index: 50;
               font: 600 13px/1 ui-rounded, "SF Pro Rounded", system-ui, sans-serif; color: #4a3426; text-decoration: none;
               background: #fff6eaeb; padding: 8px 13px; border-radius: 999px; box-shadow: 0 2px 0 #0002; opacity: .8; transition: opacity .2s; }
    .cm-made:hover, .cm-made:focus-visible { opacity: 1; }
    .cm-made b { color: #c2703d; font-weight: 800; }
  </style>
`;

for (const p of PAGES) {
  const file = path.join(dir, p.file);
  let html = fs.readFileSync(file, 'utf8');
  const title = p.title || (html.match(/<title>([^<]*)<\/title>/) || [])[1] || name;
  const desc = p.desc || (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  html = html.replace(/\s*<meta (property|name)="(og|twitter):[^>]*>/g, '');
  const tags = [
    ['property', 'og:type', 'website'], ['property', 'og:url', site + p.url], ['property', 'og:title', title],
    ['property', 'og:description', desc], ['property', 'og:image', site + p.image],
    ['name', 'twitter:card', 'summary_large_image'], ['name', 'twitter:title', title],
    ['name', 'twitter:description', desc], ['name', 'twitter:image', site + p.image],
  ].map(([k, n, v]) => `  <meta ${k}="${n}" content="${esc(v)}">`).join('\n');
  if (!/<\/title>/.test(html)) throw new Error(`${p.file}: no <title>`);
  html = html.replace(/<\/title>/, `</title>\n${tags}`);
  if (p.badge) {
    if (!/<\/body>/.test(html)) throw new Error(`${p.file}: no </body>`);
    html = html.replace(/<\/body>/, `${BADGE}</body>`);
  }
  fs.writeFileSync(file, html);
  console.log(`${p.file}: share tags${p.badge ? ' and badge' : ''}`);
}
