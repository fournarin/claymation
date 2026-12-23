// Builds the showcase: one page with every clip and the sentence behind it, and one page per scene that can be
// shared on its own (with its poster as the link preview). The pages are written next to this file and committed,
// so a branch can be looked at before it is merged; tests/showcase.test.mjs fails when they are out of date.
// After changing scenes.mjs or this file:  npm run showcase
import fs from 'node:fs';
import path from 'node:path';
import { SCENES, INSTALL } from './scenes.mjs';

const here = import.meta.dirname;
const out = path.resolve(process.argv[2] || here);
const [owner, name] = (process.env.GITHUB_REPOSITORY || 'fournarin/claymation').split('/');
const site = `https://${owner.toLowerCase()}.github.io/${name}/`;
const repo = `https://github.com/${owner}/${name}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const KIND = {
  eval: { label: 'From one sentence', tag: 'eval' },
  example: { label: 'Worked example', tag: 'example' },
};

function card(s, up) {
  const m = `${up}media/${s.media}`;
  const media = s.still
    ? `<img src="${m}.jpg" alt="${esc(s.title)}: a still made from the sentence below" loading="lazy">`
    : `<video muted loop playsinline preload="none" poster="${m}.jpg" data-src="${m}.mp4" aria-label="${esc(s.title)}, a looping clip"></video>`;
  const how = s.from === 'example'
    ? (s.note ? esc(s.note) + ' ' : 'It ships with the skill and was worked on over many rounds. ') + 'A fresh run of this sentence will look different.'
    : esc(s.how);
  const live = s.live ? `<a href="${up}../${s.live}">${esc(s.liveLabel || 'Open it live')}</a>` : '';
  return `
  <article class="card" id="${s.id}" data-from="${s.from}">
    <a class="media${s.still ? ' still' : ''}" href="${up}${s.id}/" style="aspect-ratio: ${s.aspect}" aria-label="${esc(s.title)}, its own page">${media}</a>
    <div class="body">
      <p class="kind ${KIND[s.from].tag}">${KIND[s.from].label}${s.still ? ' · still' : ''}</p>
      <h2><a href="${up}${s.id}/">${esc(s.title)}</a></h2>
      <p class="prompt">“${esc(s.prompt)}”</p>
      <p class="how">${how}</p>
      ${s.off ? `<p class="off">Not there yet: ${esc(s.off[0].toLowerCase() + s.off.slice(1))}</p>` : ''}
      <div class="actions">
        <button type="button" class="b primary" data-copy="${esc(s.prompt)}">Copy prompt</button>
        <a class="b" href="${m}.${s.still ? 'jpg' : 'mp4'}" download="claymation-${s.id}.${s.still ? 'jpg' : 'mp4'}">Download ${s.still ? 'JPG' : 'MP4'}${s.small ? ' (640 px)' : ''}</a>
        <button type="button" class="b" data-copy="${site}showcase/${s.id}/" data-done="Link copied">Copy link</button>
      </div>
      <p class="more">${live}<a href="${repo}/blob/main/${s.file}">Scene file</a>${s.eval ? `<a href="${repo}/blob/main/${s.eval}">The eval</a>` : ''}</p>
    </div>
  </article>`;
}

const CSS = `
:root { --bg: #f3e6d4; --ink: #33291f; --soft: #6b5a49; --cream: #fffaf2; --lip: #dcc6a6; --red: #e5533d; --red-lip: #b83a28;
        --green: #4f7a2e; --round: ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 500 17px/1.55 var(--round); }
a { color: inherit; }
main { max-width: 1180px; margin: 0 auto; padding: 44px 20px 64px; }
.top a.home { font-weight: 800; text-decoration: none; color: var(--soft); }
h1 { font-size: clamp(40px, 7vw, 68px); line-height: 1; letter-spacing: -.03em; margin: 14px 0 12px; font-weight: 900; }
.lead { font-size: 19px; color: var(--soft); max-width: 52ch; margin: 0 0 20px; }
.install { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; background: var(--cream); border-radius: 18px; padding: 10px 10px 10px 18px;
           box-shadow: inset 0 3px 0 #fff, 0 5px 0 var(--lip); max-width: 560px; }
.install code { font: 600 15px/1.4 ui-monospace, "SF Mono", Menlo, monospace; flex: 1 1 auto; white-space: nowrap; overflow-x: auto; max-width: 100%; }
.b { display: inline-block; border: 0; cursor: pointer; padding: 9px 15px; border-radius: 999px; font: 800 14px/1.2 var(--round); text-decoration: none;
     color: var(--ink); background: #f6ead8; box-shadow: inset 0 2px 0 #fff, 0 3px 0 var(--lip); }
.b.primary { background: var(--red); color: #fff; box-shadow: inset 0 2px 0 #fff4, 0 3px 0 var(--red-lip); }
.b:active { transform: translateY(2px); box-shadow: none; }
.b:focus-visible, a:focus-visible, .chip:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }
.b.done { background: var(--green); color: #fff; box-shadow: 0 3px 0 #33521c; }
.legend { color: var(--soft); font-size: 15px; max-width: 70ch; margin: 26px 0 14px; }
.legend b { color: var(--ink); }
.chips { display: flex; gap: 8px; flex-wrap: wrap; margin: 0 0 22px; }
.chip { border: 0; cursor: pointer; padding: 8px 14px; border-radius: 999px; font: 800 14px/1.2 var(--round); background: transparent; color: var(--soft);
        box-shadow: inset 0 0 0 2px var(--lip); }
.chip[aria-pressed="true"] { background: var(--ink); color: var(--cream); box-shadow: none; }
.grid { columns: 3 330px; column-gap: 22px; }
.card { break-inside: avoid; margin: 0 0 22px; background: var(--cream); border-radius: 24px; overflow: hidden;
        box-shadow: inset 0 3px 0 #fff, 0 7px 0 var(--lip), 0 14px 26px #0001; scroll-margin-top: 20px; }
.card:target { box-shadow: inset 0 3px 0 #fff, 0 0 0 4px var(--red), 0 14px 26px #0002; }
.card[hidden] { display: none; }
.media { display: block; background: #e8d6bd; }
.media video, .media img { display: block; width: 100%; height: 100%; object-fit: cover; }
.body { padding: 14px 18px 16px; }
.kind { margin: 0 0 2px; font-size: 12px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--soft); }
.kind.eval { color: var(--green); }
.card h2 { margin: 0 0 6px; font-size: 21px; font-weight: 900; line-height: 1.2; }
.card h2 a { text-decoration: none; }
.prompt { margin: 0 0 8px; font-size: 16px; line-height: 1.45; }
.how, .off { margin: 0 0 6px; font-size: 14px; color: var(--soft); }
.off { font-style: italic; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 10px; }
.more { margin: 0; font-size: 14px; display: flex; gap: 14px; flex-wrap: wrap; }
.more a { font-weight: 800; color: var(--red-lip); }
.single { max-width: 760px; }
.single .card { margin-top: 8px; }
.single .media.tall { max-width: 420px; margin: 14px auto 0; border-radius: 16px; overflow: hidden; }
footer { margin-top: 30px; color: var(--soft); font-size: 15px; max-width: 70ch; }
@media (max-width: 520px) { main { padding-top: 28px; } .lead { font-size: 17px; } .b { padding: 9px 13px; } }
`;

const JS = `
const copy = async (text) => {
  try { await navigator.clipboard.writeText(text); return true; }
  catch { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select();
          const ok = document.execCommand('copy'); t.remove(); return ok; }
};
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-copy]'); if (!b) return;
  if (!await copy(b.dataset.copy)) return;
  const was = b.dataset.label || (b.dataset.label = b.textContent);
  b.textContent = b.dataset.done || 'Copied'; b.classList.add('done');
  clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = was; b.classList.remove('done'); }, 1600);
});
// Clips load and play only while on screen, and not at all for people who ask for less motion (they can tap to play).
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const seen = new IntersectionObserver((rows) => rows.forEach(({ target: v, isIntersecting }) => {
  if (isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!still) v.play().catch(() => {}); } else v.pause();
}), { rootMargin: '200px' });
document.querySelectorAll('video[data-src]').forEach((v) => {
  if (still) { v.controls = true; v.preload = 'none'; v.src = v.dataset.src; } else seen.observe(v);
});
const chips = document.querySelectorAll('.chip');
chips.forEach((c) => c.addEventListener('click', () => {
  chips.forEach((o) => o.setAttribute('aria-pressed', String(o === c)));
  document.querySelectorAll('.card').forEach((card) => { card.hidden = c.dataset.show !== 'all' && card.dataset.from !== c.dataset.show; });
}));
`;

const page = ({ title, desc, image, video, url, body, up }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="${video ? 'video.other' : 'website'}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  ${video ? `<meta property="og:video" content="${video}">\n  <meta property="og:video:type" content="video/mp4">` : ''}
  <meta name="twitter:card" content="summary_large_image">
  <style>${CSS}</style>
</head>
<body>
<main${up ? ' class="single"' : ''}>
${body}
  <footer>The clips and the code are MIT licensed, so you can post them anywhere. If you do, a link to <a href="${repo}">the repo</a> helps people find it.
    Everything here is three.js code rendered by the skill: no 3D models, no image or video AI.</footer>
</main>
<script>${JS}</script>
</body>
</html>
`;

const installBox = `<div class="install"><code>${INSTALL}</code><button type="button" class="b primary" data-copy="${INSTALL}">Copy install</button></div>`;

fs.mkdirSync(out, { recursive: true });
if (out !== here) fs.cpSync(path.join(here, 'media'), path.join(out, 'media'), { recursive: true });

const evals = SCENES.filter((s) => s.from === 'eval').length;
fs.writeFileSync(path.join(out, 'index.html'), page({
  title: 'claymation showcase: clay clips and the sentence behind each',
  desc: 'Stop-motion clay clips made by an agent skill in three.js, each with the exact prompt, a copy button and an MP4 to download.',
  image: `${site}gallery/social-preview.jpg`, url: `${site}showcase/`, up: '',
  body: `
  <header class="top">
    <a class="home" href="../">← claymation</a>
    <h1>Showcase</h1>
    <p class="lead">Each clip with the exact sentence it came from. Copy a prompt, try it in your agent, or grab the MP4 and post it.</p>
    ${installBox}
  </header>
  <p class="legend"><b>From one sentence</b> (${evals}): made from scratch in the evals, given the sentence and nothing else, and kept as they came out, flaws written down.
    <b>Worked examples</b>: the scenes that ship with the skill, worked on over many rounds while it was built.</p>
  <div class="chips" role="group" aria-label="Show">
    <button type="button" class="chip" data-show="all" aria-pressed="true">All</button>
    <button type="button" class="chip" data-show="eval" aria-pressed="false">From one sentence</button>
    <button type="button" class="chip" data-show="example" aria-pressed="false">Worked examples</button>
  </div>
  <div class="grid">${SCENES.map((s) => card(s, '')).join('')}
  </div>`,
}));

for (const s of SCENES) {
  const dir = path.join(out, s.id);
  fs.mkdirSync(dir, { recursive: true });
  const html = card(s, '../').replace('class="media', `class="media${s.aspect === '9 / 16' ? ' tall' : ''}`);
  fs.writeFileSync(path.join(dir, 'index.html'), page({
    title: `${s.title}, in clay: “${s.prompt}”`,
    desc: s.from === 'eval'
      ? 'Made by a coding agent from this one sentence, using claymation, an open-source skill for stop-motion clay in three.js.'
      : 'A worked example from claymation, an open-source skill for stop-motion clay in three.js.',
    image: `${site}showcase/media/${s.media}.jpg`, video: s.still ? null : `${site}showcase/media/${s.media}.mp4`,
    url: `${site}showcase/${s.id}/`, up: '../',
    body: `
  <header class="top"><a class="home" href="../">← All clips</a></header>${html}
  <p class="legend">Make your own with your coding agent:</p>
  ${installBox}`,
  }));
}
console.log(`showcase: ${SCENES.length} scenes in ${path.relative(process.cwd(), out) || out}`);
