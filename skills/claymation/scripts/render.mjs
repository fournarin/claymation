#!/usr/bin/env node
// Render a clay scene headless, with no browser: stills, a contact sheet of poses, MP4, WebP and GIF, or export
// it as a 3D model.
//
//   node render.mjs <scene.js> [--still 1.5] [--sheet 6] [--mp4] [--webp] [--gif] [--width 640] [--out out/name]
//                              [--size hd|fullhd|4k|square|post|reel|small|1280x720] [--seconds 4] [--fps 12]
//                              [--light golden] [--nolens] [--grain 0] [--ss 2] [--stats]
//                              [--glb] [--obj] [--at 1.5] [--set] [--scale 0.05]
//
// --glb writes a binary glTF with the camera and the loop as stop-motion keyframes (or one pose with --at);
// --obj writes one pose (--at, default 0) as .obj and .mtl with the colours baked into the vertices. --set
// includes the backdrop, --scale turns scene units into metres. See ../assets/lib/clayexport.js.
//
// Needs Node 22+ and the packages in ../package.json (run `npm install` in the skill folder once). headless-gl
// is WebGL1, so everything is pinned to three 0.162.0, the last release that still supports it; the browser
// pages pin the same version. It needs no display: on Linux it renders on the CPU. ffmpeg on PATH for
// --mp4, --webp and --gif.
//
// A scene is an ES module that exports `meta` and `build(ctx)`; see ../assets/scenes/ for worked examples.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
if (!args[0] || args.includes('--help')) { console.log(fs.readFileSync(new URL(import.meta.url)).toString().split('\n').slice(1).filter((l, i, a) => a.slice(0, i + 1).every((m) => m.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(0); }
const opt = (name, def) => { const i = args.indexOf('--' + name); return i < 0 ? def : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };

const SIZES = { hd: [1280, 720], fullhd: [1920, 1080], '4k': [3840, 2160], square: [1080, 1080], post: [1080, 1350], reel: [1080, 1920], small: [640, 360] };

globalThis.self = globalThis;
const THREE = await import('three');
const NO_GL = 'Run `npm install` in the skill folder (Node 22 or newer), or, with the npm package, `npm install gl@10.0.0-rc.1 pngjs`\n'
  + 'next to it (they are optional dependencies, so an install that skips those leaves them out). With npm 12, if gl still will not load, run\n'
  + '`npm install-scripts approve gl` and then `npm rebuild gl` there. If it still fails, view the scene in the browser\n'
  + 'instead: assets/stage/index.html?scene=<scene url>, served over http.';
let createGL;
try { ({ default: createGL } = await import('gl')); } catch (e) { console.error(`Could not load headless WebGL (gl): ${e.message}\n${NO_GL}`); process.exit(1); }
let PNG;
try { ({ PNG } = await import('pngjs')); } catch (e) { console.error(`Could not load pngjs: ${e.message}\n${NO_GL}`); process.exit(1); }
const { createStage, DEFAULT_META } = await import('../assets/lib/claystage.js');

const scenePath = path.resolve(args[0]);
const mod = await import(pathToFileURL(scenePath).href);
const base = { ...DEFAULT_META, ...(mod.meta || {}) };
const sizeArg = opt('size', null);
const [W, H] = sizeArg ? (SIZES[sizeArg] || sizeArg.split('x').map(Number)) : base.size;
if (!(W > 0 && H > 0)) { console.error(`Unknown --size ${sizeArg}. Use ${Object.keys(SIZES).join(', ')} or WxH.`); process.exit(1); }
const ss = Number(opt('ss', 2));                      // supersampling: render at ss x and box-filter down
const overrides = {};
if (opt('fps', null) != null) overrides.fps = Number(opt('fps'));
if (opt('light', null) != null) overrides.light = opt('light');
if (opt('nolens', false)) overrides.lens = false;
const out = opt('out', path.join('out', path.basename(scenePath, '.js')));
fs.mkdirSync(path.dirname(out), { recursive: true });

// Exporting a model needs a WebGL context to build the scene, but nothing is drawn: keep it tiny, lens off.
const exporting = opt('glb', false) !== false || opt('obj', false) !== false;
if (exporting) overrides.lens = false;
const RW = exporting ? 64 : W * ss, RH = exporting ? 64 : H * ss;
let gl = null;
try { gl = createGL(RW, RH, { preserveDrawingBuffer: true, antialias: false }); } catch (e) { console.error(`No WebGL context: ${e.message}`); }
if (!gl) { console.error(`Could not make a WebGL context.\n${NO_GL}`); process.exit(1); }
const canvas = { width: RW, height: RH, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl };
const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: false, powerPreference: 'high-performance' });
renderer.setSize(RW, RH, false);

const tb = Date.now();
const stage = await createStage(mod, { renderer, width: W, height: H, headless: true, overrides });
const buildSeconds = (Date.now() - tb) / 1000;
if (opt('grain', null) != null) stage.lens?.set({ grain: Number(opt('grain')) });
const fps = stage.meta.fps;
const seconds = Number(opt('seconds', stage.meta.seconds));

function grab() {
  const px = new Uint8Array(RW * RH * 4);
  gl.readPixels(0, 0, RW, RH, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const png = new PNG({ width: W, height: H });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let r = 0, g = 0, b = 0;
    for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) {
      const o = ((RH - 1 - (y * ss + j)) * RW + (x * ss + i)) * 4;
      r += px[o]; g += px[o + 1]; b += px[o + 2];
    }
    const n = ss * ss, o = (y * W + x) * 4;
    png.data[o] = r / n; png.data[o + 1] = g / n; png.data[o + 2] = b / n; png.data[o + 3] = 255;
  }
  return png;
}
function shoot(t) { stage.shoot(t); return grab(); }

const t0 = Date.now();
if (exporting) {
  const { toGLB, toOBJ } = await import('../assets/lib/clayexport.js');
  const at = opt('at', null) == null ? null : Number(opt('at'));
  const scale = Number(opt('scale', 1)), withSet = opt('set', false) !== false;
  const name = path.basename(out);
  if (opt('glb', false) !== false) {
    const buf = await toGLB(stage.scene, { stage, at, set: withSet, scale, name });
    fs.writeFileSync(`${out}.glb`, Buffer.from(buf));
    const moving = at == null && /"animations"/.test(Buffer.from(buf).subarray(20, 20 + Buffer.from(buf).readUInt32LE(12)).toString());
    console.log(`glb ${out}.glb (${(buf.byteLength / 1e6).toFixed(1)} MB, ${moving ? `${stage.meta.seconds} s of motion at ${fps} fps` : `posed at ${at ?? stage.meta.still ?? 0} s`}) in ${((Date.now() - tb) / 1000).toFixed(1)} s`);
  }
  if (opt('obj', false) !== false) {
    stage.pose(at ?? stage.meta.still ?? 0);
    const { obj, mtl } = toOBJ(stage.scene, { set: withSet, scale, name });
    fs.writeFileSync(`${out}.obj`, obj); fs.writeFileSync(`${out}.mtl`, mtl);
    console.log(`obj ${out}.obj + ${name}.mtl (${(obj.length / 1e6).toFixed(1)} MB, posed at ${at ?? stage.meta.still ?? 0} s)`);
  }
  process.exit(0);
}
const still = opt('still', null);
if (opt('stats', false)) {
  // What a browser will have to carry: sculpt time (this machine), draw calls and triangles in view at t = 1.
  stage.shoot(Math.min(1, seconds)); let draws = 0, tris = 0;
  stage.scene.traverse((o) => { if (o.isMesh && o.visible && o.parent?.visible !== false) { draws++; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  console.log(`build ${buildSeconds.toFixed(1)} s, ${draws} meshes, ${(tris / 1e6).toFixed(2)} M triangles`);
  const warn = [];
  if (buildSeconds > 6) warn.push('sculpting takes long: lower detail on big flat pieces, reuse geometry for repeats');
  if (tris > 2e6) warn.push('heavy for phones: lower detail on large pieces, clone repeated pieces');
  if (draws > 400) warn.push('many draw calls: merge small static pieces or clone fewer');
  for (const w of warn) console.log('  ! ' + w);
  process.exit(0);
}
const sheet = opt('sheet', null);
if (still != null) {
  const file = `${out}.png`;
  fs.writeFileSync(file, PNG.sync.write(shoot(Number(still === true ? 0 : still))));
  console.log(`still ${file} (${W}x${H}) in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
} else if (sheet != null) {
  const n = Number(sheet === true ? 6 : sheet), cols = Math.min(n, 3), rows = Math.ceil(n / cols);
  const tw = Math.floor(W / cols), th = Math.floor(H / cols);
  const big = new PNG({ width: tw * cols, height: th * rows });
  for (let i = 0; i < n; i++) {
    const p = shoot((seconds * i) / n);
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
      const s = (Math.floor(y * H / th) * W + Math.floor(x * W / tw)) * 4;
      const d = (((Math.floor(i / cols) * th) + y) * big.width + (i % cols) * tw + x) * 4;
      for (let c = 0; c < 4; c++) big.data[d + c] = p.data[s + c];
    }
  }
  fs.writeFileSync(`${out}-sheet.png`, PNG.sync.write(big));
  console.log(`sheet ${out}-sheet.png (${n} poses over ${seconds} s)`);
} else {
  const dir = `${out}-frames`;
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const frames = Math.round(seconds * fps);
  for (let i = 0; i < frames; i++) {
    fs.writeFileSync(path.join(dir, `f${String(i).padStart(4, '0')}.png`), PNG.sync.write(shoot(i / fps)));
    if (i % 12 === 0) process.stdout.write(`frame ${i + 1}/${frames}\r`);
  }
  console.log(`${frames} frames in ${dir} (${((Date.now() - t0) / 1000).toFixed(1)} s)          `);
  const input = ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(dir, 'f%04d.png')];
  const want = (k) => opt(k, false) !== false;
  // GIF and WebP are for READMEs and posts, so they are scaled down (--width, 640 by default). WebP keeps the
  // soft clay gradients that a 256-colour GIF bands, at a fraction of the size: prefer it where it is shown.
  const small = Number(opt('width', opt('gif-width', Math.min(W, 640))));
  if (want('mp4') || !(want('gif') || want('webp'))) {
    execFileSync('ffmpeg', [...input, '-vf', 'fps=24', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-movflags', '+faststart', `${out}.mp4`]);
    console.log(`mp4 ${out}.mp4`);
  }
  if (want('webp')) {
    try {
      execFileSync('ffmpeg', [...input, '-vf', `scale=${small}:-2:flags=lanczos`, '-c:v', 'libwebp_anim', '-quality', '75', '-loop', '0', `${out}.webp`]);
      console.log(`webp ${out}.webp`);
    } catch (e) { console.error(`webp failed (does this ffmpeg have libwebp?): ${e.message.split('\n')[0]}`); process.exitCode = 1; }
  }
  if (want('gif')) {
    execFileSync('ffmpeg', [...input, '-vf', `scale=${small}:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=192:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a`, '-loop', '0', `${out}.gif`]);
    console.log(`gif ${out}.gif`);
  }
}
