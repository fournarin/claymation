// The front page: draw a line on the paper and it swells into clay. A finger that starts on paper draws; one that
// starts on clay presses it, and if it is dragged off the edge it pulls a limb out.
// What the creatures do moves on twos. What the hand does (the crayon line, a press) shows at once.
import { pad } from './pads.js';
import * as THREE from 'three';
import { mountStage } from '../stage/stage.js';
import * as kit from '../lib/index.js';
import { COLORS, colorOf, SET, view, perform, fall, aloft, bob, crayonWidth } from '../scenes/doodle.js';
import { encode, decode, simplify, sceneCode } from './recipe.js';
import { mend, colourIn, blob } from './mend.js';
import { SKETCHES } from './sketches.js';
import { stickerBox } from './stickers.js';
import { cut, cutLine, heal, crosses, gapTo } from './rub.js';
import { thup, plop, squeak, tada, soundOn, setSound } from './sound.js';
import { colorFromKey } from './keys.js';

const $ = (s) => document.querySelector(s), doc = document.documentElement;
// Storage can be blocked outright. Drawing, hints and Keep it must survive that (#39).
const storeGet = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const storeSet = (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* blocked storage: the drawing lives in the address */ } };
const storeDel = (k) => { try { sessionStorage.removeItem(k); } catch { /* blocked storage */ } };
const table = $('#table'), canvas = $('#set'), ink = $('#ink'), pen = ink.getContext('2d'), lumps = $('#lumps');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const css = (c) => '#' + colorOf(c).toString(16).padStart(6, '0');
const { hypot, max, min, round } = Math;
const MOST = 7, MOST_OPS = 30;

// ---- the set: paper, a lamp and a row of clay to dip a finger in
let tall = 3.3;                                     // how much of the table is in view; grows when it fills up
let live = null, color = 'sky', chosen = false, picked = false, thick = 1, any = storeGet('any');      // any: the colour of the last lump, '#rrggbb', once there is one
const beings = [], moves = [];
const set = {
  meta: { seconds: 0, loop: false, still: 0, ...SET },
  build(ctx) {
    const { scene, camera, aspect } = ctx; view(kit, camera, aspect, tall);
    const palette = Object.keys(COLORS).map((name, i) => {
      const f = kit.handmade((x, y, z) => hypot(x, (y - 0.1) * 1.35, z) - 0.12, { seed: i + 2, size: 0.16, amount: 0.02 });
      const m = new THREE.Mesh(kit.sculpt(f, [-0.17, 0, -0.17, 0.17, 0.24, 0.17], { detail: 70 }), kit.clay(COLORS[name], { hand: 1, scale: 7, vertexColors: true, boil: 0, shine: 0.45, grip: 0.3, offset: i * 3.1 }));
      m.rotation.y = i * 2.1; m.castShadow = m.receiveShadow = true; scene.add(m); return { name, m };
    });
    // The last lump is every colour at once until somebody has said which one it is.
    {
      const f = kit.handmade((x, y, z) => hypot(x, (y - 0.1) * 1.35, z) - 0.12, { seed: 12, size: 0.16, amount: 0.02 }), m = new THREE.Mesh(kit.sculpt(f, [-0.17, 0, -0.17, 0.17, 0.24, 0.17], { detail: 70 }), kit.clay(0xffffff, { hand: 1, scale: 7, vertexColors: true, boil: 0, shine: 0.45, grip: 0.3, offset: 25 })), { color: c, position: q } = m.geometry.attributes, plain = c.array.slice(), h = new THREE.Color();
      const wear = (hex) => { m.material.color.set(hex ?? 0xffffff); for (let i = 0; i < c.count; i++) { if (hex) h.setRGB(1, 1, 1); else { const a = Math.atan2(q.getZ(i), q.getX(i)) / 6.2832 + q.getY(i) * 2.2; h.set(Object.values(COLORS)[[0, 1, 2, 3, 4, 5][Math.floor((a - Math.floor(a)) * 6)]]); } c.setXYZ(i, plain[i * 3] * h.r, plain[i * 3 + 1] * h.g, plain[i * 3 + 2] * h.b); } c.needsUpdate = true; };
      wear(any); m.castShadow = m.receiveShadow = true; scene.add(m); palette.push({ get name() { return any ?? 'any'; }, m, wear });
    }
    live = { ctx, palette, update() { for (const m of [...moves]) if (m.next().done) moves.splice(moves.indexOf(m), 1); for (const b of [...beings]) { if (b === hand?.held) continue; b.script && b.script.next().done && (b.script = null); if (!b.gone) b.life.step(); } layPalette(); }, resize(a) { view(kit, camera, a, tall); size(); layPalette(); } };
    return live;
  },
};
const stage = await mountStage({ scene: set, canvas, maxPixels: 3.6e6 }).catch((e) => {
  window.noClay(/webgl/i.test(e.message) ? 'This browser has WebGL turned off. The films below still play.' : 'Something went wrong. Reload to try again.');
  throw e;
});
const refresh = () => { stage.renderer.shadowMap.needsUpdate = true; stage.redraw(); };

// ---- between the screen and the paper, which stands at z = 0
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), SHEET = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), TABLE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v3 = new THREE.Vector3();
const aim = (e) => { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); ray.setFromCamera(ndc, stage.camera); };
const onSheet = (e) => { aim(e); const p = ray.ray.intersectPlane(SHEET, v3); return [p.x, p.y]; };
const toScreen = (x, y) => { v3.set(x, y, 0).project(stage.camera); return [(v3.x + 1) / 2 * canvas.clientWidth, (1 - v3.y) / 2 * canvas.clientHeight]; };
const unit = () => { const a = toScreen(0, 0), b = toScreen(0, 1); return a[1] - b[1]; };           // pixels in one world unit

// The clay sits where the page puts its buttons, so the layout is CSS and the clay is clay.
function layPalette() {
  const r = canvas.getBoundingClientRect();
  live.palette.forEach(({ name, m }, i) => {
    const b = lumps.children[i]; if (!b) return; const q = b.getBoundingClientRect(), on = name === color;
    aim({ clientX: q.left + q.width / 2, clientY: q.top + q.height * 0.72 }); const p = ray.ray.intersectPlane(TABLE, v3); if (!p) return;
    const k = (q.width / r.height) * 1.02 * p.distanceTo(stage.camera.position) * 2 * Math.tan(stage.camera.fov * Math.PI / 360) / 0.3;
    m.position.copy(p); m.position.y -= k * 0.05; m.scale.set(k * (on ? 1.16 : 1), k * (on ? 0.62 : 1), k * (on ? 1.16 : 1));
  });
}

// ---- the crayon. The line in progress is drawn on a sheet of its own over the clay, so it keeps up with the hand.
let grains = {};
// Setting a canvas's size empties it, so what is on the paper is drawn again: a phone's address bar slides away, or
// the stage lowers its quality, in the middle of somebody's line.
function size() { const k = min(devicePixelRatio || 1, 2); ink.width = canvas.clientWidth * k; ink.height = canvas.clientHeight * k; pen.setTransform(k, 0, 0, k, 0, 0); grains = {}; paint(); }
function grain(name) {
  if (grains[name]) return grains[name]; if (Object.keys(grains).length > 24) grains = {};
  const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), im = g.createImageData(160, 160), n = colorOf(name);
  for (let i = 0; i < im.data.length; i += 4) { im.data[i] = n >> 16; im.data[i + 1] = (n >> 8) & 255; im.data[i + 2] = n & 255; im.data[i + 3] = Math.random() < 0.16 ? 90 : 215 + Math.random() * 40; }
  g.putImageData(im, 0, 0); return (grains[name] = pen.createPattern(c, 'repeat'));
}
// Lines wait here, { points, color, upTo, fill }, until the clay has taken their place.
const inked = new Set();
// A busy Chrome can leave old lines standing on a sheet it was told to clear, so an empty one is also put out of sight.
function paint() { ink.style.visibility = inked.size ? '' : 'hidden'; pen.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight); for (const l of inked) crayonLine(l); }
function crayonLine({ points, color: name, upTo = points.length, fill = 0, width = 1, rub }) {
  if (rub) {                                            // where the eraser goes, the clean paper shows until the clay follows
    pen.fillStyle = pen.strokeStyle = '#f7efe0'; pen.lineWidth = unit() * rub * 2; pen.lineCap = pen.lineJoin = 'round'; pen.globalAlpha = 0.72; pen.beginPath(); points.forEach((p, i) => { const q = toScreen(...p); if (i) pen.lineTo(...q); else { pen.moveTo(...q); pen.lineTo(q[0] + 0.1, q[1]); } }); pen.stroke(); pen.globalAlpha = 1; return;
  }
  if (points.length < 2) return;
  pen.strokeStyle = pen.fillStyle = grain(name); pen.lineWidth = unit() * crayonWidth(width); pen.lineCap = pen.lineJoin = 'round'; pen.beginPath();
  points.slice(0, upTo).forEach(([x, y], i, a) => { const [sx, sy] = toScreen(x, y); if (!i) return pen.moveTo(sx, sy); const [nx, ny] = i < a.length - 1 ? toScreen(...a[i + 1]) : [sx, sy]; pen.quadraticCurveTo(sx, sy, (sx + nx) / 2, (sy + ny) / 2); });
  if (fill) { pen.globalAlpha = fill; pen.fill(); pen.globalAlpha = 1; }
  pen.stroke();
}
// Ink is only waiting for its clay: once nobody is on the way to replace it, it goes.
const dry = () => { let n = inked.size; for (const l of inked) if (l.of && (l.of.gone || !l.of.script)) inked.delete(l); if (inked.size < n) paint(); };
const wipe = (lines = []) => { if (!lines.length) $('#sketch')?.remove(); for (const l of lines) inked.delete(l); paint(); };

// ---- creatures
const local = (b, [x, y]) => [x - b.d.origin[0] - b.life.at[0], y - b.life.at[1] + b.d.foot];
function* until(b) { while (b.life.busy) yield; }
function* arrive(b, from, lines) {
  b.d.group.visible = true; b.life.at[1] = from; b.life.play('born'); yield; wipe(lines); yield* until(b); yield* land(b, from);
}
function* land(b, from) {
  b.hangs = true; while (!rested()) yield; b.hangs = false;                                                                   // it hangs where it was drawn until the hand is done with it
  const cat = beings.find((q) => q.guest); if (cat && beings.length > 2 && canvas.clientWidth < canvas.clientHeight) moves.push(goHome(cat));      // a phone's table is small, and it is theirs now
  makeRoom(b);
  if (b.up) { b.life.play('look'); yield* until(b); b.landed = performance.now(); return; }          // a sun stays in the sky
  if (from > 0.02) { b.life.freeze({ squash: 1.08, sway: 0.6, look: [0, -0.6], mouth: 'oh' }); for (const y of fall(from)) { b.life.at[1] = y; yield; } b.life.hold = null; }
  thup(0.8); b.life.play('drop'); yield* until(b); b.landed = performance.now(); if (b.photo) b.life.play('dance'); else if (beings.length > 1) b.life.play('look', { mirror: b.d.origin[0] > 0 }); else b.life.play('wave');
}
function* settle(b, piece, from, lines) {               // new clay stuck on: it swells, and new legs push the body up
  for (const k of [0.15, 0.7, 1.35, 0.92, 1]) { if (piece) piece.pop = k; b.life.at[1] = b.up + from * max(0, 1 - k); yield; if (k === 0.15) wipe(lines); }
  b.life.at[1] = b.up; b.life.hold = null; b.life.play('giggle'); yield* until(b);
}
const anySeed = () => 1 + Math.floor(Math.random() * 250);
function birth(ops, { seed = anySeed(), quick = false, lines, made } = {}) {
  if (beings.length >= MOST) moves.push(goHome(beings.find((q) => q.guest) ?? beings[0]));
  const d = made ?? kit.doodle([], { seed, gpu: true }), b = { d, seed, ops: [], life: kit.alive(d, { seed, calm: calm.matches }) };
  for (const o of ops) { if (!made) { const s = perform(d, o); if (o.sticker) s.op = o; if (s === false) continue; } b.ops.push(o); }     // a face for a piece that is no longer there is no face
  const low = max(0, min(...ops[0].stroke.map((p) => p[1])) + d.foot);
  b.low = low; b.up = aloft(ops, d); stage.scene.add(d.group); beings.push(b);
  if (quick || calm.matches) { b.life.at[1] = b.up; wipe(lines); d.pose(); } else { for (const l of lines ?? []) l.of = b; d.group.visible = false; b.life.at[1] = low; b.script = arrive(b, low, lines); }   // not before its first pose
  return b;
}
// The cat that was here first makes room for a drawing of yours.
function* goHome(b) {
  if (b.gone) return;                                       // two landings at once may both have sent it
  beings.splice(beings.indexOf(b), 1); b.gone = nearer = true; b.script = null; const way = b.d.origin[0] < 0 ? -1 : 1, end = half() + b.d.width;
  for (let i = 1; Math.abs(b.d.origin[0]) < end && i < 60; i++) { b.d.origin[0] += way * 0.24; b.life.freeze({ look: [way, 0], bend: way * 0.12 }); b.life.at[1] = 0.14 * Math.abs(Math.sin(i * 0.9)); b.life.step(); yield; }
  b.d.dispose();
}
// Nothing on the table moves by itself while somebody is still drawing: the next line would land beside its place.
const rested = () => !hand && !sheet.length && performance.now() - lifted > (pace > 1200 ? 7000 : 4200);
function leave(b) { b.gone = nearer = true; dry(); b.d.dispose(); for (const d of b.old ?? []) d.dispose(); beings.splice(beings.indexOf(b), 1); }

// Somebody who draws slowly is not finished yet. A creature that is just getting up holds still for a line begun close
// by, and if the line belongs to it, it goes back on the paper as the drawing it was and the line goes on with it.
const beside = (lines, [x, y]) => { const [x0, y0, x1, y1] = spanOf(lines.flatMap((l) => l.points)), m = 0.6 * max(x1 - x0, y1 - y0); return x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m; };
const waiting = (p) => beings.findLast((b) => {
  if (!b.fresh || b.landed < performance.now() - 9000) return false; const stands = asItStands(b), far = hypot(b.d.origin[0] - b.born[0], b.life.at[1] - b.born[1]) > 0.05;
  if (far && beside(b.fresh, p) && !stands.some((l) => near(l, { points: [p] }))) {                 // it has come down while they were thinking: back up it goes, to where the rest is being drawn
    b.d.origin[0] = b.born[0]; b.life.at[1] = b.born[1]; b.life.hold = null; b.landed = undefined; b.script = land(b, b.born[1]); b.d.pose(); refresh(); return true;
  }
  return !b.landed && beside(stands, p);
});
const asItStands = (b) => { const dx = b.d.origin[0] - b.born[0], dy = b.life.at[1] - b.born[1]; return b.fresh.map((l) => ({ ...l, points: l.points.map(([x, y]) => [x + dx, y + dy]) })); };
function backToPaper(b, line) {
  const lines = asItStands(b); if (![...lines, ...mend(lines)].some((l) => near(l, line))) return;
  pace = 1900; sheet.push(...lines); for (const l of lines) { l.fill = l.closed ? 0.85 : 0; inked.add(l); } history = history.filter((h) => h.b !== b); leave(b);
}

// Whose is this line? A creature's, if it is no bigger than the creature and one of its ends is in the clay or almost
// touches it (then it is joined up). Anything else is somebody new, even drawn right across a creature. The cat that
// was here first is a guest: nothing gets stuck to it unless you have touched it. Returns [creature, points].
const solidAt = (b, p) => { const [x, y] = local(b, p); return b.d.pieces.some((q) => (q.surface ? q.surface(x, y) > 0 : q.path?.some((c) => hypot(c[0] - x, c[1] - y) < q.r * 1.6))) || b.d.pulls.some((q) => q.path.some((c) => hypot(c[0] - x, c[1] - y) < q.r)); };
const spanOf = (points) => { const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]); return [min(...xs), min(...ys), max(...xs), max(...ys)]; };
const sizeOf = (points) => { const [x0, y0, x1, y1] = spanOf(points); return max(x1 - x0, y1 - y0); };
function ownerOf(points, name = null) {
  let best = null, most = 0;
  for (const b of beings) {
    const mine = b === history.at(-1)?.b && began - lifted < 9000;                  // the one still being worked on: a big line that touches it belongs to it
    if (b.guest || sizeOf(points) > (mine ? 1.5 : 0.75) * max(b.d.width, b.d.height)) continue;
    const on = points.filter((p) => solidAt(b, p)).length / points.length, ends = [0, points.length - 1];
    let joined = points, touch = on > 0.6 || ends.some((i) => solidAt(b, points[i])) || (mine && on > 0 && on < 0.6);
    const other = name && chosen && name !== b.ops[0].color && kit.isClosed(points);           // a whole shape in another colour, beside it: somebody new
    if (!touch && !on && !other) for (const end of ends) for (const reach of mine ? [0.06, 0.12, 0.19, 0.28, 0.38] : [0.06, 0.12, 0.19]) for (let k = 0; k < 12 && !touch; k++) {
      const p = [points[end][0] + reach * Math.cos(k * 0.5236), points[end][1] + reach * Math.sin(k * 0.5236)];
      if (solidAt(b, p)) { touch = true; if (!kit.isClosed(points)) joined = end ? [...points, p] : [p, ...points]; }
    }
    if (touch && on + 0.01 > most) { most = on + 0.01; best = [b, joined]; }
  }
  return best;
}

// A drawing is often several lines: a head, then a body, then arms. They stay crayon until the hand has rested for a
// moment, filling in meanwhile, and lines that meet become one creature.
// How long is learned from the hand itself: a child takes longer between two lines than somebody who draws for a living.
const sheet = []; let resting = 0, filling = 0, pace = 800, lifted = 0, began = 0;
const toLine = ([x, y], line) => line.reduce((d, [bx, by], i) => { if (!i) return d; const [ax, ay] = line[i - 1], ex = bx - ax, ey = by - ay, t = min(1, max(0, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))); return min(d, hypot(x - ax - ex * t, y - ay - ey * t)); }, Infinity);
const cross = (p, q, a, b) => { const side = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]); return side(p, q, a) * side(p, q, b) < 0 && side(a, b, p) * side(a, b, q) < 0; };
// Two whole shapes in different colours are two creatures unless they touch: a family stands close together.
const reach = (a, b) => (a.closed && b.closed && a.color !== b.color ? 0.06 : 0.15) + [a, b].reduce((s, l) => s + (l.closed ? 0 : max(0, crayonWidth(l.width) - crayonWidth()) / 2), 0);   // fat lines touch from further off
// A line keeps the thickness it was drawn with. A filled shape is as big as its outline, whatever drew that.
const asDrawn = (stroke, color, width = 1) => ({ stroke, color, ...(width !== 1 && !kit.isClosed(stroke) && { width }) });
const near = (a, b) => a.points.some((p) => toLine(p, b.points) < reach(a, b)) || b.points.some((p) => toLine(p, a.points) < reach(a, b)) || holds(a, b) || holds(b, a)
  || a.points.some((q, i) => i && b.points.some((v, k) => k && cross(a.points[i - 1], q, b.points[k - 1], v)));
const holds = (a, b) => { if (!a.closed) return false; const [x0, y0, x1, y1] = spanOf(a.points), [u0, v0, u1, v1] = spanOf(b.points); return u0 > x0 && u1 < x1 && v0 > y0 && v1 < y1; };
function rest() {
  clearTimeout(resting); clearInterval(filling); if (!sheet.length) return;
  const from = performance.now(); if (!calm.matches) filling = setInterval(() => { const k = min(1, (performance.now() - from) / pace); for (const l of sheet) if (l.closed) l.fill = k * 0.85; paint(); }, 83);
  resting = setTimeout(rise, pace);
}
const busyDrawing = () => { clearTimeout(resting); clearInterval(filling); };
// Sculpting a drawing of many pieces takes up to a second, and the page would stand still for it. So the clay is made
// a piece or two at a time, out of sight, while the crayon lines still lie on the paper.
const rising = [];                                  // { lines, ops, d, i, done }
function sculptOn(budget = Infinity) {
  const from = performance.now();
  while (rising.length) { const job = rising[0]; if (job.i < job.ops.length) perform(job.d, job.ops[job.i++]); else { rising.shift(); job.done(); } if (performance.now() - from > budget) return; }
}
// Somebody draws on, or takes it back, before it is up: then it never was more than a drawing.
function lieDown() { for (const job of rising.splice(0)) { if (job.photo) { rising.push(job); continue; } job.d.dispose(); sheet.push(...job.lines); } }
function rise() {
  busyDrawing(); const left = sheet.splice(0), order = [...left], groups = [];
  while (left.length) { const g = [left.shift()]; for (let i = 0; i < g.length; i++) for (let k = left.length - 1; k >= 0; k--) if (near(g[i], left[k])) g.push(...left.splice(k, 1)); groups.push(g); }
  // Eyes in a face of four lines: no one line holds them, but what the lines make together does.
  for (const g of [...groups]) for (const whole of groups.includes(g) && g.length > 1 ? mend(colourIn(g)).filter((l) => l.closed && !g.includes(l)) : [])
    for (const o of groups.filter((q) => q !== g && q.every((l) => holds(whole, l)))) g.push(...groups.splice(groups.indexOf(o), 1)[0]);
  // The dot of an i belongs to the stroke right under it, however high it was put.
  for (const g of [...groups]) {
    const [x0, y0, x1, y1] = spanOf(g.flatMap((l) => l.points)), mid = (x0 + x1) / 2; if (g.length > 1 || max(x1 - x0, y1 - y0) > 0.28) continue;
    const under = groups.find((o) => { if (o === g || o[0].color !== g[0].color) return false; const [a, b, c, d] = spanOf(o.flatMap((l) => l.points)); return mid > a - 0.08 && mid < c + 0.08 && c - a < d - b && d < y0 && y0 - d < (d - b) * 0.8; });
    if (under) { under.push(...g); groups.splice(groups.indexOf(g), 1); }
  }
  for (const g of groups) {
    g.sort((a, b) => order.indexOf(a) - order.indexOf(b));                      // what was drawn last lies on top
    if (beings.length + rising.length < MOST || beings.some((b) => b.guest)) { raise(g); continue; }
    wipe(g); note('Seven fit on the table. Undo one, or start a clean sheet.');            // nobody who is already here has to go for it
  }
}
// A mark in the colour of the clay it is on would not show, so it is a shade deeper, or lighter on dark clay. It is never
// another colour: that looks like a mistake.
const contrast = (name) => { const n = colorOf(name), c = [n >> 16, (n >> 8) & 255, n & 255], dark = c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1 < 70; return `#${c.map((v) => round(dark ? v + (255 - v) * 0.3 : v * 0.7).toString(16).padStart(2, '0')).join('')}`; };
// Hair comes down round a face, where a head only stands on its body.
const wraps = (t, l) => { const [a, b, c, d] = spanOf(t.points), [x0, y0, x1, y1] = spanOf(l.points); return d > y1 && min(d, y1) - max(b, y0) > (d - b) * 0.3 && min(c, x1) - max(a, x0) > (x1 - x0) * 0.6; };
const hollow = ({ points: p }) => { const [a, b, c, d] = spanOf(p); return Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2 < (c - a) * (d - b) * 0.5; };
// The body, which gets the face: the one under a head of hair, else the middle of a flower, else the highest of the big closed shapes that is no hat, else the longest line.
function raise(all) {
  const lines = mend(colourIn(all), contrast), closed = lines.filter((l) => l.closed), biggest = max(0, ...closed.map((l) => sizeOf(l.points))), heads = closed.filter((l) => sizeOf(l.points) > biggest * 0.45 && !closed.some((o) => o !== l && (holds(o, l) || kit.isHat(l.points, o.points))));
  const top = (l) => spanOf(l.points)[3], bulk = heads.reduce((a, l) => (!a || sizeOf(l.points) > sizeOf(a.points) ? l : a), null), [, low, , high] = bulk ? spanOf(bulk.points) : [];
  const above = (l) => l === bulk || (spanOf(l.points)[1] + top(l)) / 2 > low + (high - low) * 0.78;       // a fish's tail is as high as the fish, but it is no head
  const middle = heads.find((l) => closed.filter((o) => o !== l && near(o, l)).length > 3), hairy = heads.find((l) => heads.some((t) => t !== l && wraps(t, l) && !lines.some((o) => holds(t, o)) && (hollow(t) || lines.some((o) => holds(l, o))))), body = hairy ?? middle ?? (heads.length ? heads.filter(above).reduce((a, l) => (top(l) > top(a) ? l : a)) : lines.reduce((a, l) => (sizeOf(l.points) > sizeOf(a.points) ? l : a)));
  // A black ring on coloured clay with something black in it is an outline: a muzzle and its mouth, an eye and its pupil.
  for (const l of closed) if (l.color === 'liquorice' && lines.some((o) => o !== l && o.color === l.color && holds(l, o)) && closed.some((o) => o !== l && o.color !== l.color && holds(o, l))) l.color = 'bone';
  for (const l of lines) { const on = !l.limb && lines.find((o) => o !== l && o.color === l.color && holds(o, l)); if (on) l.color = contrast(on.color); }
  const [x0, y0, x1] = spanOf(body.points), o = [(x0 + x1) / 2, y0], order = [body, ...lines.filter((l) => l !== body).sort((a, b) => lines.indexOf(a) - lines.indexOf(b))];
  const drawnAs = all.map((l) => ({ ...l })), seed = anySeed(), ops = order.map((l) => asDrawn(l === body ? l.points : l.points.map(([x, y]) => [x - o[0], y - o[1]]), l.color, l.width));
  rising.push({ lines: all, ops, d: kit.doodle([], { seed, gpu: true }), i: 0, done() { stand(birth(ops, { seed, lines: all, made: this.d }), drawnAs); } }); if (calm.matches) sculptOn();
}
function stand(made, drawnAs) {
  if (!made.script) makeRoom(made); picked = false; history.push({ b: made, made: true }); for (let i = 1; i < made.ops.length; i++) history.push({ b: made }); made.fresh = !calm.matches && drawnAs; made.born = [made.d.origin[0], made.low]; pace = max(800, pace * 0.8); plop(); store();
}

// Nobody stands inside anybody else: whoever is in the way of a new shape hops along, and the camera steps back if the
// table has filled up.
const extent = (b) => [b.d.origin[0] + b.d.left, b.d.origin[0] + b.d.right];
const shift = (b, dx, dy = 0) => { b.ops[0] = { ...b.ops[0], stroke: b.ops[0].stroke.map(([x, y]) => [x + dx, y + dy]) }; };
// Where somebody will stand once they have hopped there. Who is pushed again on the way counts from there.
const standsAt = (b) => b.goes ?? b.d.origin[0], shuffle = (b, dx) => { const end = standsAt(b) + dx; shift(b, dx); b.goes = end; return hop(b, end); };
function* hop(b, end) {
  const from = b.d.origin[0], n = calm.matches ? 1 : min(8, 3 + round(Math.abs(end - from) * 4)); for (let i = 1; i <= n; i++) { if (b.gone || b.goes !== end) return; if (i === n) b.goes = null; b.d.origin[0] = from + (end - from) * i / n; b.life.at[1] = b.up + (i < n && !b.up ? 0.12 * Math.abs(Math.sin(i / n * Math.PI * 2)) : 0); yield; }
}
const spread = (b) => [standsAt(b) + b.d.left, standsAt(b) + b.d.right];
function makeRoom(who) {
  const [x0, x1] = spread(who);
  if (who.up) { crowded = true; return; }                                                    // there is room for everybody under a sun
  const gap = 0.12, mid = (x0 + x1) / 2, rest = beings.filter((b) => b !== who && !b.up).map((b) => ({ b, e: spread(b) })); let lo = x0, hi = x1;
  const left = rest.filter(({ e }) => (e[0] + e[1]) / 2 <= mid).sort((p, q) => q.e[1] - p.e[1]), right = rest.filter(({ e }) => (e[0] + e[1]) / 2 > mid).sort((p, q) => p.e[0] - q.e[0]);
  for (const { b, e } of left) { const dx = min(0, lo - gap - e[1]); if (dx) moves.push(shuffle(b, dx)); lo = e[0] + dx; }
  for (const { b, e } of right) { const dx = max(0, hi + gap - e[0]); if (dx) moves.push(shuffle(b, dx)); hi = e[1] + dx; }
  crowded = true;
}
const half = () => { const box = canvas.getBoundingClientRect(); return -onSheet({ clientX: box.left, clientY: box.top + box.height / 2 })[0]; };
function* dolly(to) { const from = tall, n = calm.matches ? 1 : 6; for (let i = 1; i <= n; i++) { while (!rested() && !calm.matches) yield; tall = from + (to - from) * (1 - (1 - i / n) ** 2); view(kit, stage.camera, canvas.clientWidth / canvas.clientHeight, tall); yield; } }
const headroom = () => max(0, ...beings.map((b) => (b.up ? (b.up + b.d.height) / 0.92 : b.d.height / 0.68)));                      // the tallest one's head stays under the page's header
// It steps back whenever somebody does not fit, and comes closer again only when somebody has left: a picture that moves
// by itself while it is being poked feels broken.
let nearer = false;
function stepBack(need) { const to = min(9, max(3.3, headroom(), tall * need / half())), closer = nearer; nearer = false; if (to < tall && !closer) return; if (Math.abs(to - tall) > 0.12) moves.push(dolly(to)); }

// A second leg ends where the first one does, so that nobody is left standing on one.
const level = (path, d, foot = d.foot) => {
  const low = path.at(-1)[1], top = path[0][1], legs = d.pulls.some((q) => q.path.at(-1)[1] < d.body.bounds[1]) || d.pieces.some((q) => q !== d.body && q.path && q.bounds[1] < d.body.bounds[1]);
  if (!legs || low > d.body.bounds[1] || top - low < 0.05 || Math.abs(low - foot) > 0.6 * (top - foot)) return path;
  const k = (top - foot - 0.07) / (top - low); return path.map(([x, y]) => [x, top - (top - y) * k]);
};

let history = [];                                   // for Undo: { b, made } newest last
let crowded = false;                                // the camera has to look again whether everybody is in the picture
const fit = () => { crowded = true; };
const seeAll = () => { crowded = false; if (beings.length) stepBack(max(...beings.map((b) => max(...extent(b).map(Math.abs)))) + 0.15); };
function did(b, op) { b.fresh = null; b.ops.push(op); history.push({ b }); fit(); store(); }
// Two things too far from each other to be one drawing: the first need not wait for the second.
const apart = (a, b) => { const p = spanOf(a.points), q = spanOf(b.points), big = max(sizeOf(a.points), sizeOf(b.points)); return big > 0.3 && hypot(max(0, p[0] - q[2], q[0] - p[2]), max(0, p[1] - q[3], q[1] - p[3])) > 0.9 * big; };
function drawn(raw, name = color, on = null, held = null, width = thick) {
  const line = simplify(raw); if (held?.fresh) backToPaper(held, { points: line, closed: kit.isClosed(line), color: name, width });
  const own = sheet.length ? null : on ? [on, line] : ownerOf(line, name), b = own?.[0]; if (b && !b.ops[0].paint && name === b.ops[0].color && line.every((p) => solidAt(b, p))) name = contrast(name);
  if (b && b.ops.length < MOST_OPS) {
    const op = asDrawn(simplify((line.every((p) => solidAt(b, p)) ? blob({ points: line, closed: false }).points : own[1]).map((p) => local(b, p))), name, width), ink = { points: line, color: name, of: b, width }, foot = b.d.foot, piece = perform(b.d, op); inked.add(ink); paint();
    piece.pop = 0.05; did(b, op); b.life.freeze({ look: [0, -0.4], sway: 0 }); b.script = settle(b, piece, b.d.foot - foot, [ink]); plop(); return;
  }
  const l = { points: line, color: name, closed: kit.isClosed(line), width }; if (sheet.length && sheet.every((o) => apart(o, l))) rise(); sheet.push(l); inked.add(l); paint();
  if (sheet.length >= 24) rise(); else rest();
}
function undo() {
  if (reading) return; lieDown(); hush();
  if (sheet.length) { busyDrawing(); wipe([sheet.pop()]); plop(); rest(); store(); return; }
  if (history.at(-1)?.cleared) { const { who, guest } = history.pop().cleared; history = who.map(({ seed, ops }, i) => { const b = birth(ops, { seed, quick: true }); b.guest = guest[i]; return { b, made: true }; }).filter(({ b }) => !b.guest); plop(); fit(); store(); refresh(); return welcome(); }
  const last = history.pop(); if (!last || (!last.gone && !beings.includes(last.b))) return last && undo();
  plop(); box.let(); if (last.back) last.back(); else if (last.made) { const { photo } = last.b; leave(last.b); if (photo && (history.at(-1)?.cleared || history.at(-1)?.b?.photo === photo)) return undo(); } else { last.b.d.undo(); last.b.ops.pop(); last.b.script = settle(last.b, null, 0); }
  if (beings.length) fit(); store(); refresh();
}

// ---- the hand
const EYES = new THREE.Vector3();
let hand = null, pointer = null, seenPointer = 0;
const things = () => beings.flatMap((b) => [...b.d.pieces.map((p) => p.mesh), ...b.d.eyes.map((e) => e.group), ...b.d.stuck.flatMap((s) => s.lumps.map((l) => l.mesh))]);
function touched(e) {
  aim(e); const hit = ray.intersectObjects(things(), true)[0]; if (!hit) return null;
  let stuck; const b = beings.find((q) => { let o = hit.object; while (o) { stuck ??= o.userData.stuck; if (o === q.d.group) return true; o = o.parent; } return false; });
  return { ...hit, b, piece: hit.object.userData.piece, stuck };
}
// The same spot on the clay at rest, before it was bent into this pose: marks belong to the clay, not to the pose.
function atRest({ face, piece, point, object }) {
  const g = object.geometry.attributes, w = new THREE.Vector3(), at = object.worldToLocal(point.clone()), P = [face.a, face.b, face.c].map((i) => new THREE.Vector3().fromBufferAttribute(g.position, i));
  THREE.Triangle.getBarycoord(at, ...P, w); const mix = (arr) => [0, 1, 2].map((k) => arr[face.a * 3 + k] * w.x + arr[face.b * 3 + k] * w.y + arr[face.c * 3 + k] * w.z);
  const n = mix(piece.baseN), l = hypot(...n) || 1; return { p: mix(piece.base).map((v) => +v.toFixed(3)), n: n.map((v) => +(v / l).toFixed(3)) };
}
// A thumb on an old print presses over it: prints do not add up to a hole.
function smooth(b, { r, path: [{ p }] }) {
  for (const op of b.ops.filter((o) => o.mark && hypot(...o.mark.path[0].p.map((v, k) => v - p[k])) < r * 1.7)) {
    const same = (m) => m?.path === op.mark.path, at = b.d.marks.findIndex(same); if (at < 0) continue;
    b.d.marks.splice(at, 1); b.d.done.splice(b.d.done.findIndex((o) => same(o.mark)), 1); b.ops.splice(b.ops.indexOf(op), 1); history.splice(history.findLastIndex((q) => q.b === b && !q.made && !q.back), 1);
  }
}
// Which piece wears the face is a guess, and the button beside the sticker box is for when it is wrong: press it, tap a piece.
const facer = $('#faces'); let choosing = false;
const wearers = () => beings.filter((b) => !b.guest && b.ops.length < MOST_OPS && b.d.seats().length > 1);
function chooseFace(on) {
  choosing = on; facer.setAttribute('aria-pressed', String(on)); facer.lastElementChild.textContent = on ? 'Done' : 'Face'; canvas.classList.toggle('choosing', on); if (on) { carry(false); erase(false); ink_(false); }
  for (const b of beings) if (!moving(b)) { if (on) b.life.freeze({ sway: 0, squash: 1 }); else b.life.hold = null; }      // they hold still for it
  if (on) { box.let(); note('Tap the piece that should have the face.'); } else hush();
}
function wearFace(b, x, y) {
  const op = { face: [x, y] }; if (!b.d.faceAt(x, y)) return note('No room for a face there. Try another piece.');
  chooseFace(false); did(b, op); b.life.play('giggle'); plop(); say('The face has moved.'); refresh();
}
if (facer) {
  facer.onclick = () => { begin(); chooseFace(!choosing); };
  addEventListener('keydown', (e) => {
    if (!choosing || open) return; if (e.key === 'Escape') { chooseFace(false); return facer.focus(); }
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], b = wearers().at(-1); if (!step || !b || document.activeElement !== facer) return;
    // Without a finger to point with, the arrows go round the pieces of whoever was drawn last.
    e.preventDefault(); const all = b.d.seats(), p = all[(all.indexOf(b.d.head ?? b.d.body) + step + all.length) % all.length], at = b.d.middleOf(p); wearFace(b, ...at); chooseFace(true);
  });
}
// The hand: while its button is down, a finger picks a creature up and puts it somewhere else instead of drawing.
const mover = $('#move'); let carrying = false;
function carry(on) {
  if (!mover || on === carrying) return; carrying = on; mover.setAttribute('aria-pressed', String(on)); mover.lastElementChild.textContent = on ? 'Done' : 'Move'; canvas.classList.toggle('carrying', on);
  if (on) { if (choosing) chooseFace(false); erase(false); ink_(false); box.let(); if (sheet.length) rise(); note('Drag somebody to another place.'); } else hush();
}
// A finger is thick and some creatures are thin: near one is as good as on it.
const nearby = ([x, y]) => beings.filter((b) => b.d.group.visible && x > extent(b)[0] - 0.15 && x < extent(b)[1] + 0.15 && y > b.life.at[1] - 0.15 && y < b.life.at[1] + b.d.height + 0.15).sort((p, q) => Math.abs(p.d.origin[0] - x) - Math.abs(q.d.origin[0] - x))[0];
function pickUp(e) {
  const at = onSheet(e), b = touched(e)?.b ?? nearby(at); if (!b?.d.group.visible) return;
  if (b.goes != null) { b.d.origin[0] = b.goes; b.goes = null; } b.guest = false; b.fresh = null; b.script = null; b.hangs = false;
  hand = { kind: 'carry', id: e.pointerId, b, at, x: b.d.origin[0], y: b.life.at[1], was: { op: b.ops[0], x: b.d.origin[0], up: b.up, row: beings.map((q) => [q, standsAt(q)]) }, seen: b.d.origin[0], loose: 0 };
  b.life.freeze({ squash: 1.06, sway: 0, look: [0, -0.6], mouth: 'oh' }); squeak(); navigator.vibrate?.(9); b.life.step(); refresh();
}
let following = 0;
function carryTo(e) {
  const { b, at, x, y } = hand, [px, py] = onSheet(e), edge = half() - 0.1, r = canvas.getBoundingClientRect(), top = onSheet({ clientX: r.left, clientY: r.top + 70 })[1] - b.d.height, lo = -edge - b.d.left, hi = edge - b.d.right;
  hand.moved ||= hypot(px - at[0], py - at[1]) > 0.06; if (!hand.moved) return;
  b.d.origin[0] = lo < hi ? min(hi, max(lo, x + px - at[0])) : x; b.life.at[1] = max(0, min(max(top, y), y + py - at[1]));
  following ||= requestAnimationFrame(() => { following = 0; if (hand?.b === b && hand.kind === 'carry') { b.life.step(); refresh(); } });
}
function putDown({ b, was, moved }) {
  if (!moved) { b.life.hold = null; b.life.at[1] = b.up; b.life.play('giggle'); return store(); }
  const from = b.life.at[1]; shift(b, b.d.origin[0] - was.x, was.up ? from - was.up : 0); b.up = was.up ? aloft(b.ops, b.d) : 0;             // a sun that is hung lower is still a sun, until it is too low
  history.push({ b, back() { b.ops[0] = was.op; b.goes = null; b.d.origin[0] = was.x; b.up = was.up; b.script = null; b.life.hold = null; b.life.at[1] = b.up; b.life.play('look'); for (const [q, x] of was.row) if (q !== b && beings.includes(q) && Math.abs(x - standsAt(q)) > 0.01) moves.push(shuffle(q, x - standsAt(q))); } });
  b.script = comeDown(b, from); makeRoom(b); store(); say('Moved.'); if (calm.matches) refresh();
}
function* comeDown(b, from) {
  if (!calm.matches && from - b.up > 0.02) for (const y of fall(from - b.up)) { b.life.at[1] = b.up + y; yield; }
  b.life.at[1] = b.up; b.life.hold = null; if (!b.up) thup(0.7); b.life.play(b.up ? 'look' : 'drop'); yield* until(b);
}
if (mover) {
  mover.onclick = () => { if (reading) return; begin(); carry(!carrying); };
  addEventListener('keydown', (e) => {
    if (!carrying || open) return; if (e.key === 'Escape') { carry(false); return mover.focus(); }
    // Without a finger the arrows carry whoever came last.
    const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key], b = history.findLast((h) => beings.includes(h.b))?.b ?? beings.at(-1); if (!way || !b || hand || document.activeElement !== mover) return;
    e.preventDefault(); if (b.goes != null) return; const was = { op: b.ops[0], x: b.d.origin[0], up: b.up, row: beings.map((q) => [q, standsAt(q)]) }, edge = half() - 0.1, x = min(edge - b.d.right, max(-edge - b.d.left, was.x + way * 0.25)); if (Math.abs(x - was.x) < 0.01) return;
    b.guest = false; b.fresh = null; b.d.origin[0] = x; putDown({ b, was, moved: true });
  });
}
// The eraser. What was drawn or stuck on goes at a touch; a shape that is rubbed in from its edge loses what was rubbed,
// and a place in the middle of a coloured drawing takes the colour round it. One Undo takes back one stroke of it.
const rubber = $('#rub'); let rubbing = false;
function erase(on) {
  if (!rubber || on === rubbing) return; rubbing = on; rubber.setAttribute('aria-pressed', String(on)); rubber.lastElementChild.textContent = on ? 'Done' : 'Eraser'; canvas.classList.toggle('rubbing', on);
  if (on) { carry(false); ink_(false); if (choosing) chooseFace(false); box.let(); if (sheet.length) rise(); note('Rub away what you do not want.'); } else hush();
}
const rubReach = () => max(13 / unit(), 0.075 * max(1, Math.sqrt(thick)));
function rubDown(e) {
  sculptOn(); for (const b of beings) { if (b.goes != null) { b.d.origin[0] = b.goes; b.goes = null; } if (b.d.group.visible && b.script) { b.script = null; b.hangs = false; b.life.at[1] = b.up; } b.life.freeze({ sway: 0, squash: 1 }); b.life.step(); }
  hand = { kind: 'rub', id: e.pointerId, points: [], rub: rubReach(), backs: [], who: null, whole: false, loose: 0 }; inked.add(hand); refresh(); rubOn([e]);
}
// The thing under the eraser: a line, a shape, a sticker or a limb that was put on somebody, as its entry in d.done.
function thingAt(e, p, r) {
  const h = touched(e), b = h?.b; if (b) {
    const { done, pieces, pulls } = b.d, [x, y] = local(b, p); if (h.stuck) return [b, done.find((o) => o.stuck === h.stuck)];
    if (h.piece && h.piece !== b.d.body) return [b, done.find((o) => o.piece === h.piece)];
    const on = pieces.findLast((q) => q !== b.d.body && q.path && gapTo([x, y], q.path) < q.r + r * 0.4); if (on) return [b, done.find((o) => o.piece === on)];
    const limb = pulls.findLast((q) => gapTo([x, y], q.path) < q.r * 1.2); if (limb && !(b.d.body.surface?.(x, y) > 0)) return [b, done.find((o) => o.pull === limb)];
    if (h.piece) { const at = atRest(h).p, mark = done.findLast((o) => o.mark?.path.some((m) => hypot(...m.p.map((v, k) => v - at[k])) < o.mark.r + r * 0.4)); if (mark) return [b, mark]; }
    return [b, null];
  }
  for (const q of beings) { if (!q.d.group.visible) continue; const at = local(q, p), on = q.d.pieces.findLast((l) => l !== q.d.body && l.path && gapTo(at, l.path) < l.r + r * 0.6); if (on) return [q, q.d.done.find((o) => o.piece === on)]; }
  return null;
}
function rubOn(moves) {
  for (const m of moves) {
    const p = onSheet(m), l = hand.points.at(-1); if (l && hypot(p[0] - l[0], p[1] - l[1]) < 0.012) continue;
    const steps = l ? max(1, Math.ceil(hypot(p[0] - l[0], p[1] - l[1]) / 0.05)) : 1, r = canvas.getBoundingClientRect(); hand.points.push(p); if (hand.whole) continue;
    for (let k = 1; k <= steps; k++) {                         // a quick hand skips over thin things
      const q = l ? [l[0] + (p[0] - l[0]) * k / steps, l[1] + (p[1] - l[1]) * k / steps] : p, [sx, sy] = toScreen(...q), at = thingAt({ clientX: sx + r.left, clientY: sy + r.top }, q, hand.rub); if (!at) continue;
      const [b, o] = at; b.guest = false; b.fresh = null; if (!o) { if (!hand.backs.length) { hand.whole = true; break; } continue; }      // on the shape itself: from here on it is the shape that is rubbed
      hand.who ??= b; hand.backs.push(takeOff(b, o));
    }
  }
  paint();
}
function takeOff(b, o) {
  const foot = b.d.foot, { gone, back } = b.d.takeOff(o), ops = b.ops.slice(); for (const i of gone) b.ops.splice(i + 1, 1);
  plop(); b.life.step(); refresh(); if (b.d.foot !== foot) fit(); return () => { back(); b.ops = ops; };
}
// The clay of somebody made anew from other ops, in the same place. The old clay waits for Undo.
function remake(b, ops) {
  const was = { d: b.d, life: b.life, ops: b.ops, up: b.up }, d = kit.doodle([], { seed: b.seed, gpu: true }), kept = [];
  for (const o of ops) { const s = perform(d, o); if (s === false) continue; if (o.sticker) s.op = o; kept.push(o); }
  was.d.group.removeFromParent(); stage.scene.add(d.group); Object.assign(b, { d, ops: kept, life: kit.alive(d, { seed: b.seed, calm: calm.matches }), up: aloft(kept, d) }); b.life.at[1] = b.up; (b.old ??= new Set()).add(was.d);
  return () => { const x = b.d.origin[0]; b.d.dispose(); b.old.delete(was.d); Object.assign(b, was); b.d.origin[0] = x; b.script = null; b.life.hold = null; b.life.at[1] = b.up; stage.scene.add(b.d.group); };
}
function rubShape(b, path, r) {
  const [first, ...rest] = b.ops, [x0, y0, x1] = spanOf(first.stroke), from = [(x0 + x1) / 2, y0], poly = first.stroke.map(([x, y]) => [x - from[0], y - from[1]]), filled = Boolean(first.paint) || kit.isClosed(first.stroke);
  if (filled && !crosses(poly, path) && first.paint) { const paint = heal(first.paint, poly, path, r, { pack: kit.packPaint, unpack: kit.unpackPaint }); return paint && remake(b, [{ ...first, paint }, ...rest]); }
  const left = filled ? cut(poly, path, r) : cutLine(poly, path, r); if (left === poly) return null;
  if (!left || (filled && !first.paint && !kit.isClosed(left))) return goneWith(b); 
  const [a, low, c] = spanOf(left), by = [(a + c) / 2, low], off = ([x, y]) => [x - by[0], y - by[1]], floor = b.up ? y0 + by[1] : y0, all = simplify(left.map((p) => { const [x, y] = off(p); return [x + from[0] + by[0], y + floor]; }), first.paint ? 0.004 : 0.006);
  const holds = (p) => (filled ? !crosses(left, [p]) : false), near = (p) => holds(p) || gapTo(p, left) < 0.2, rubbed = (p) => gapTo(p, path) < r;
  // What was on the clay that went goes with it.
  const stays = (o) => (o.sticker ? near(o.at) && !rubbed(o.at) : o.face ? holds(o.face) : o.mark ? holds(o.mark.path[0].p) : (o.stroke ?? o.limb).some(near) && (o.stroke ?? o.limb).filter(rubbed).length < (o.stroke ?? o.limb).length / 2);
  const moved = (o) => (o.sticker ? { ...o, at: off(o.at) } : o.face ? { face: off(o.face) } : o.mark ? { mark: { ...o.mark, path: o.mark.path.map(({ p, n }) => ({ p: [...off(p), p[2]], n })) } } : o.limb ? { limb: o.limb.map(off) } : { ...o, stroke: o.stroke.map(off) });
  const sheetOf = (q) => ({ ...q, rect: [...off(q.rect), ...off(q.rect.slice(2))], eyes: q.eyes?.filter(([x, y]) => holds([x, y]) && !rubbed([x, y])).map(([x, y, e]) => [...off([x, y]), e]) });
  return remake(b, [{ ...first, stroke: all, ...(first.paint && { paint: sheetOf(first.paint) }) }, ...rest.filter(stays).map(moved)]);
}
function goneWith(b) {
  const i = beings.indexOf(b), { group } = b.d; beings.splice(i, 1); group.removeFromParent(); b.gone = nearer = true;
  return () => { beings.splice(min(i, beings.length), 0, b); b.gone = false; b.script = null; b.life.hold = null; stage.scene.add(group); };
}
function rubbed({ points, rub, backs, who }) {
  const on = [...beings].filter((b) => b.d.group.visible && (!who || b.gone)), least = points.length > 1 ? points : [points[0], points[0]]; let missed = false;
  if (!who) for (const b of on) {
    const path = least.map((p) => local(b, p)), body = b.d.body, over = path.some(([x, y]) => (body.surface ? body.surface(x, y) > 0 : gapTo([x, y], body.path) < body.r + rub)); if (!over) continue;
    b.guest = false; b.fresh = null; const back = rubShape(b, path, rub); if (back) { backs.push(back); who ??= b; } else missed = true;
  }
  for (const b of beings) { b.life.hold = null; } paint(); if (!who) { if (missed) note('Rub in from the edge to take clay away.'); return refresh(); }
  const last = who, all = backs.slice().reverse(); plop(); history.push({ b: last, gone: last.gone, back() { for (const f of all) f(); for (const b of beings) { b.life.hold = null; b.life.step(); } } });
  for (const b of beings) b.life.step(); fit(); store(); say('Rubbed away.'); refresh(); welcome();
}
if (rubber) {
  rubber.onclick = () => { if (reading) return; begin(); erase(!rubbing); };
  addEventListener('keydown', (e) => { if (rubbing && !open && e.key === 'Escape') { erase(false); rubber.focus(); } });
}
// While Draw is down, a finger on the clay draws on it, with the clay that was picked, and a tap is a dot. Without it a
// finger on the clay presses and pulls.
let penning = false;
function ink_(on) { if (!lines || on === penning) return; lines.click(); }

function poke(e, h) {
  const { b } = h, size = max(b.d.width, b.d.height), r = min(0.17, 0.07 + size * 0.07);
  const mark = { r, depth: r * 0.32, path: [atRest(h)], most: min(r * 0.55, size * 0.09) }; b.script = null; b.life.at[1] = b.up; smooth(b, mark);
  const [dx, dy] = [h.point.x - b.d.group.position.x, h.point.y / (b.d.height || 1)];
  b.life.freeze({ squash: 0.965, bend: -Math.sign(dx || 1) * 0.05 * min(1, dy + 0.3), shut: dy > 0.5 ? 0.5 : 0.2, mouth: 'oh', sway: 0 });
  b.d.mark(mark); hand = { kind: 'press', b, mark, id: e.pointerId, age: 0, foot: b.d.foot, points: picked && color !== b.ops[0].color ? [onSheet(e)] : null }; thup(); navigator.vibrate?.(9); b.life.step(); refresh();
}
function press(e, moves) {
  const { b, mark, points } = hand; let out = null;
  if (points) {                                                                    // another colour was picked up: a line is a stripe to stick on, not a dent
    for (const m of moves) points.push(onSheet(m)); if (sizeOf(points) < 0.07) return;
    b.d.undo(); b.life.freeze({ sway: 0, squash: 1 }); hand = { kind: 'draw', id: hand.id, points, color, on: b, width: thick }; inked.add(hand); return paint();
  }
  for (const m of moves) {
    const h = touched(m); if (!h?.piece || h.b !== b) { out = m; break; }
    const spot = atRest(h), last = mark.path.at(-1).p; if (hypot(...spot.p.map((v, k) => v - last[k])) > mark.r * 0.4 && mark.path.length < 60) { mark.path.push(spot); hand.dirty = true; }
  }
  if (!out) return;
  // off the edge: this was never a dent, it is a handful of clay being pulled
  b.d.undo(); const a = mark.path[0].p, z = mark.path.at(-1).p;
  Object.assign(hand, { kind: 'pull', path: mark.path.length > 1 && hypot(a[0] - z[0], a[1] - z[1]) > 0.12 ? [[(a[0] + z[0]) / 2, (a[1] + z[1]) / 2], [z[0], z[1]]] : [[a[0] * 0.8, a[1]], [a[0], a[1]]] });
  squeak(); pull(moves.slice(moves.indexOf(out)));
}
function pull(moves) {
  const { b, path } = hand, most = max(b.d.width, b.d.height, 0.6) * 1.8;
  for (const m of moves) { const [px, py] = onSheet(m), p = [px - b.d.origin[0] - b.life.at[0], py - b.life.at[1] + hand.foot], l = path.at(-1);   // from where it stood: a growing leg lifts it
    if (hypot(p[0] - l[0], p[1] - l[1]) > 0.045 && (hand.length ?? 0) < most) { hand.length = (hand.length ?? 0) + hypot(p[0] - l[0], p[1] - l[1]); path.push(p); hand.dirty = true; } }
  const [x] = path.at(-1); b.life.hold = { squash: 1 + min(0.1, (hand.length ?? 0) * 0.05), bend: Math.sign(x) * min(0.14, (hand.length ?? 0) * 0.09), look: [Math.sign(x) * 0.9, 0.2], mouth: 'oh', shut: 0, sway: 0 };
}
// Clay fills out again when the finger has gone, and keeps a little of the dent.
function* ease(b, mark, to) { for (let i = 0; i < 9 && !b.gone; i++) { mark.depth += (to - mark.depth) * 0.36; if (i === 8) mark.depth = to; b.d.remark(); yield; } }
// Once per pose while a hand is on the clay: work the clay itself, which costs too much to do for every move.
const work = () => {
  if (!hand || hand.kind === 'draw' || hand.kind === 'rub') return; if (hand.kind === 'sticker') return box.work(hand);
  if (hand.kind === 'carry') { const x = hand.b.d.origin[0]; hand.b.life.hold.bend = max(-0.16, min(0.16, (hand.seen - x) * 0.7)); hand.seen = x; return; }               // it trails after the hand
  const { b, mark } = hand;
  if (hand.kind === 'press') { 
    hand.age++; const d = min(mark.most, mark.r * (0.32 + hand.age * 0.03)); if (d !== mark.depth || hand.dirty) { mark.depth = d; b.d.remark(); }
    const k = min(1, hand.age / 18); Object.assign(b.life.hold, { squash: 0.965 - 0.2 * k, sway: k * 0.5 * (hand.age % 2 ? 1 : -1), shut: max(b.life.hold.shut, k * 0.8) });   // held down it sinks, and strains
    if (k > 0.5) b.life.hold.bend = (hand.age % 2 ? 0.03 : -0.03) * k;
  }
  else if (hand.dirty) b.d.pull(simplify(hand.path, 0.012));
  hand.dirty = false;
};
// Once everybody has turned to look, the table is not drawn again until the line is done: the graphics card is then
// free for the crayon, which has to keep up with the hand.
let held = false;
const moving = (b) => b.script && !b.hangs;
const letGo = () => { if (held) { held = false; run(); } };
const step = live.update; live.update = (...a) => { sculptOn(40); box.follow(); if (crowded && !reading && !moves.length && (rested() || calm.matches)) seeAll(); work(); for (const b of beings) if (b.up && !b.script && !calm.matches) b.life.at[1] = bob(b.up, floats++ / beings.length); dry(); look(); company(); step(...a); if (hand?.kind === 'draw' && !moves.length && !beings.some(moving)) { held = true; stage.pause(); } };

// Left alone together they do things to each other: one starts, and the other answers a beat later.
let quiet = 40, turn = 0, floats = 0;
const DUETS = [
  function* copycat(a, b, toB) { const act = a.d.pulls.length ? 'wave' : 'hop'; yield* glance(a, b, toB); for (let i = 0; i < 2; i++) { a.life.play(act, { mirror: toB < 0 }); yield* beats(7); b.life.play(act, { mirror: toB > 0 }); yield* beats(9); } },
  function* push(a, b, toB) { a.life.play('shove', { mirror: toB < 0 }); yield* beats(3); b.life.play('topple', { mirror: toB < 0 }); yield* beats(24); b.life.play('huff'); yield* beats(3); a.life.play('giggle'); yield* beats(8); },
  function* sneeze(a, b, toB) { a.life.play('sneeze', { mirror: toB < 0 }); yield* beats(8); b.life.play('spring'); yield* beats(12); b.life.play('look', { mirror: toB > 0 }); yield* beats(10); },
  function* together(a, b, toB) { yield* glance(a, b, toB); a.life.play('dance'); b.life.play('dance', { mirror: true }); yield* beats(14); a.life.play('hop'); b.life.play('hop'); yield* beats(12); },
];
function* beats(n) { for (let i = 0; i < n; i++) yield; }
function* glance(a, b, toB) { a.life.freeze({ look: [toB, 0.1], bend: 0.05 * toB }); b.life.freeze({ look: [-toB, 0.1], bend: -0.05 * toB }); yield* beats(6); a.life.hold = b.life.hold = null; }
let duet = null, pair = [];
function company() {
  const free = beings.filter((b) => !b.script && !b.up && b.d.group.visible);
  if (duet && (hand || sheet.length || pair.some((b) => b.gone || b.script))) { duet = null; quiet = 30; for (const b of pair) if (!b.script && hand?.b !== b && hand?.kind !== 'draw') b.life.hold = null; }
  if (duet) { if (duet.next().done) { duet = null; quiet = 50 + Math.random() * 40; } return; }
  if (calm.matches || hand || sheet.length || free.length < 2 || --quiet > 0) return;
  const row = free.sort((p, q) => p.d.origin[0] - q.d.origin[0]), i = Math.floor(Math.random() * (row.length - 1)); pair = Math.random() < 0.5 ? [row[i], row[i + 1]] : [row[i + 1], row[i]];
  duet = DUETS[turn++ % DUETS.length](...pair, Math.sign(pair[1].d.origin[0] - pair[0].d.origin[0]) || 1);
}

const eventsOf = (e) => { const list = e.getCoalescedEvents?.() ?? []; return list.length ? list : [e]; };
canvas.addEventListener('pointerdown', (e) => {
  if (e.button || hand || reading) return;
  canvas.setPointerCapture(e.pointerId); pointer = e; seenPointer = performance.now(); begin(); hush(); if (rubbing) return rubDown(e); if (carrying) sculptOn(); else lieDown();
  if (choosing) {
    const t = touched(e); if (!t || t.b.guest) return chooseFace(false);
    if (t.piece?.trace && !t.stuck) wearFace(t.b, ...atRest(t).p.slice(0, 2)); return;                                                       // a tap on the face it has changes nothing
  }
  if (carrying) return pickUp(e);
  const held = sheet.length ? null : waiting(onSheet(e)), h = sheet.length || held ? null : touched(e);                                   // a drawing that is not finished goes on, whoever is behind it
  busyDrawing(); if (h) h.b.guest = false; box.let(); if (h?.stuck && !penning) { hand = box.grab(e, h); return; }
  const onto = penning && h ? h.b : null; if (onto && onto.ops.length >= MOST_OPS) return note('No more clay fits on this one.');
  const eye = h && !onto && !h.piece && h.b.ops.length < MOST_OPS ? h.b : null;                  // a tap on an eye is a poke in it, a line from there is a drawing
  if (h && !eye && !onto && h.b.ops.length < MOST_OPS) return poke(e, h);
  if (onto) { onto.script = null; onto.life.at[1] = onto.up; onto.fresh = null; } for (const b of beings) if (!moving(b)) b.life.freeze({ sway: 0, squash: 1 });
  began = performance.now(); if (sheet.length) pace = min(1900, max(pace, (began - lifted) * 1.8));
  hand = { kind: 'draw', id: e.pointerId, points: [onSheet(e)], color, on: eye ?? onto, eye, held, loose: 0, width: thick }; inked.add(hand);
});
canvas.addEventListener('pointermove', (e) => {
  pointer = e; seenPointer = performance.now();
  if (!hand || e.pointerId !== hand.id) { if (e.pointerType === 'mouse') canvas.classList.toggle('over', Boolean(touched(e))); return; }
  if (e.pointerType === 'mouse' && !e.buttons) { if (++hand.loose > 2) let_go(e); return; }        // the button came up somewhere we could not see. One such move can be a late one from before the press
  hand.loose = 0;
  const moves = eventsOf(e);
  if (hand.kind === 'press') return press(e, moves);
  if (hand.kind === 'pull') return pull(moves);
  if (hand.kind === 'sticker') return box.move(hand, e);
  if (hand.kind === 'carry') return carryTo(e);
  if (hand.kind === 'rub') return rubOn(moves);
  for (const m of moves) { const p = onSheet(m), l = hand.points.at(-1); if (hypot(p[0] - l[0], p[1] - l[1]) > 0.012) hand.points.push([p[0], max(-0.35, p[1])]); }
  paint();
});
const onSomebody = (points) => Boolean(ownerOf(points));
function let_go(e) {
  if (!hand || e.pointerId !== hand.id) return;
  const h = hand; hand = null; letGo(); lifted = performance.now(); const free = () => { for (const b of beings) if (!moving(b)) b.life.hold = null; };
  if (h.kind === 'carry') return putDown(h);
  if (h.kind === 'rub') { inked.delete(h); return rubbed(h); }
  if (h.kind === 'draw') {
    inked.delete(h);
    const l = h.points.reduce((s, p, i) => s + (i ? hypot(p[0] - h.points[i - 1][0], p[1] - h.points[i - 1][1]) : 0), 0);
    free(); if (h.eye && l <= 0.16) { h.eye.life.play('huff'); squeak(); return paint(); } if (sizeOf(h.points) > 0.04) return drawn(h.points, h.color, h.on, h.held, h.width);
    if (h.on) { const [x, y] = h.points[0], r = 0.05 * h.width; return drawn(Array.from({ length: 18 }, (_, i) => [x + Math.cos(i * 0.37) * r, y + Math.sin(i * 0.37) * r]), h.color, h.on); }
    // a dot: part of the drawing being made, or a pea of clay with a face on it
    if (h.held?.fresh) backToPaper(h.held, { points: h.points });
    const [x, y] = h.points[0], r = sheet.length ? 0.05 * h.width : 0.17 * Math.sqrt(h.width), up = sheet.length ? y : max(y, r);
    if (!onSomebody(h.points)) return drawn(Array.from({ length: 18 }, (_, i) => [x + Math.cos(i * 0.37) * r, up + Math.sin(i * 0.37) * r])); paint(); if (sheet.length) rest(); return;
  }
  const { b } = h; b.life.hold = null; if (h.kind === 'sticker') return box.drop(h);
  if (h.kind === 'press') {
    const now = performance.now(), { most, ...mark } = h.mark; b.poked = now - (b.last ?? 0) < 2600 ? b.poked + 1 : 1; b.last = now;
    mark.depth = +min(h.mark.depth * 0.4, mark.r * 0.14).toFixed(3); did(b, { mark }); moves.push(ease(b, h.mark, mark.depth));
    if (h.age > 9) b.life.play('spring'); else if (b.poked >= 4) { b.poked = 0; b.life.play('topple', { mirror: h.mark.path[0].p[0] > 0 }); } else b.life.play(h.mark.path.length > 8 || b.poked === 3 ? 'huff' : 'giggle');
  }
  else { const path = level(simplify(h.path, 0.012), b.d, h.foot), foot = b.d.foot; if (path.length > 1) { b.d.pull(path, true); did(b, { limb: path }); } b.script = settle(b, null, b.d.foot - foot); plop(); }
  if (calm.matches) refresh();
}
canvas.addEventListener('pointerup', let_go); canvas.addEventListener('pointercancel', let_go); canvas.addEventListener('lostpointercapture', let_go);

function look() {
  const watch = pointer && performance.now() - seenPointer < 2600, p = watch ? onSheet(pointer) : null;
  for (const b of beings) { if (!p) { b.life.look = null; continue; } EYES.copy(b.d.eyes[0]?.group.position ?? EYES).add(b.d.group.position); const x = p[0] - EYES.x, y = p[1] - EYES.y, m = max(0.5, hypot(x, y)); b.life.look = [x / m, y / m]; if (b.life.hold && hand?.kind === 'draw') b.life.hold.look = b.life.look; }
}

// ---- the tools
const say = (t) => { $('#say').textContent = t; };
function choose(name, quietly) { color = name; if (!quietly) { carry(false); erase(false); box.tint(name); chosen = picked = true; lifted = performance.now(); if (sheet.length) rest(); plop(); say(name[0] === '#' ? 'Your own colour' : `${name} clay`); } for (const b of lumps.children) { b.setAttribute('aria-checked', String(b.dataset.color === name)); if (b.tagName === 'BUTTON') b.tabIndex = b.dataset.color === name ? 0 : -1; } doc.style.setProperty('--now', css(name)); layPalette(); refresh(); }
for (const [i, name] of Object.keys(COLORS).entries()) { const b = document.createElement('button'); b.type = 'button'; b.dataset.color = name; b.title = `${name} (${i + 1})`; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', name); b.onclick = () => { begin(); choose(name); }; lumps.append(b); }
// The last one is any colour at all: the browser's own picker lies over that lump, unseen.
const other = document.createElement('span'), picks = document.createElement('input'); other.className = 'any'; picks.type = 'color'; picks.value = any ?? '#2fa7a0'; picks.title = 'Any colour you like'; picks.setAttribute('aria-label', 'Any colour you like'); other.append(picks); lumps.append(other); other.dataset.color = any ?? 'any';
const mixed = () => { any = picks.value.toLowerCase(); other.dataset.color = any; storeSet('any', any); live.palette.at(-1).wear(any); };
picks.oninput = () => { begin(); mixed(); choose(any, true); box.tint(any); }; picks.onchange = () => { mixed(); choose(any); }; picks.onclick = () => { begin(); if (any) choose(any); };
lumps.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const all = [...lumps.querySelectorAll('button'), picks], now = all.indexOf(document.activeElement), b = all[(now + d + all.length) % all.length]; b.focus(); if (b !== picks) b.click(); else if (any) choose(any); });
$('#undo').onclick = undo;
const clean = () => { lieDown(); busyDrawing(); sheet.length = 0; inked.clear(); wipe(); if (!beings.length) return;
  history = [{ cleared: { who: recipe(), guest: beings.map((b) => Boolean(b.guest)) } }]; for (const b of [...beings]) leave(b); store(); erase(false); };
$('#clear').onclick = () => { if (reading) return; const some = beings.length; clean(); if (!some) return; note('A clean sheet. Undo brings them back.'); plop(); if (tall > 3.3) moves.push(dolly(3.3)); refresh(); };
addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey && !e.target.closest('input, dialog')) { e.preventDefault(); undo(); } });
addEventListener('keydown', (e) => { const name = !open && !box.typing() && colorFromKey(e, [...Object.keys(COLORS), any]); if (name) { begin(); choose(name); } });
// How thick the next line is. A page that is made from this one may leave the slider out.
const thickness = $('#thick'), lines = $('#lines'), setThick = (n) => { thickness.value = n; thick = thickness.value / 10; lines?.style.setProperty('--thick', thickness.value); };
if (thickness) {
  setThick(10); thickness.oninput = () => { begin(); setThick(thickness.value); };
  // The slider is put away behind a button, which opens and shuts it as the sticker box's does.
  if (lines) {
    const panel = $('#thickness'); pad(lines, panel, { beside: true }); lines.onclick = () => { const open = panel.hidden; penning = open; if (open) { carry(false); erase(false); if (choosing) chooseFace(false); box.let(); note('Draw on anybody. A tap is a dot.'); } else hush(); canvas.classList.toggle('penning', open); panel.hidden = !open; lines.setAttribute('aria-expanded', String(open)); lines.lastElementChild.textContent = open ? 'Done' : 'Draw'; begin(); };
    addEventListener('keydown', (e) => { if (e.key !== 'Escape' || panel.hidden || !$('#tray').hidden || document.querySelector('dialog[open]')) return; lines.click(); lines.focus(); });
  }
  addEventListener('keydown', (e) => { if (!open && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('textarea, dialog, input:not(#thick)') && '[]'.includes(e.key)) { begin(); setThick(+thickness.value + (e.key === '[' ? -3 : 3)); say(`Lines ${thick} thick`); } });
}
const soundButton = $('#sound'), nameSound = () => { soundButton.textContent = soundOn() ? 'Mute' : 'Unmute'; };
soundButton.onclick = () => { setSound(!soundOn()); nameSound(); }; nameSound();

const recipe = () => beings.map(({ seed, ops }) => ({ seed, ops }));
let keeper = null;                                   // keep.js, once it is here
const store = () => { const who = recipe(); keeper?.drawnOn(); history.length = min(history.length, 200); window.history.replaceState(null, '', who.length ? '#' + encode(who) : location.pathname + location.search); storeSet('mine', location.hash); $('#keep').disabled = !who.length; $('#clear').disabled = !who.length; $('#undo').disabled = !history.length; if (mover) { mover.hidden = !who.length; if (mover.hidden) carry(false); } if (rubber) { rubber.hidden = !who.length; if (rubber.hidden) erase(false); } if (proof && !reading && !ofPhoto()) proof.hidden = true; if (facer) { facer.hidden = !wearers().length; if (facer.hidden && choosing) chooseFace(false); } tell(); };
const HINTS = ['Your turn. Draw anything.', 'Pull its head. Poke its tummy.', 'Give it legs, or draw it a friend.', ''];
let noting = 0; const note = (t) => { clearTimeout(noting); $('#hint').textContent = t; say(t); noting = setTimeout(() => { noting = 0; tell(); }, 6000); };
// Who leads the film: the last one drawn, unless it is a small thing beside somebody big. A link keeps the order it was sent with.
const cast = (mine) => {
  mine.reverse().sort((a, b) => Boolean(b.photo) - Boolean(a.photo)).sort((a, b) => (a.seed === 46) - (b.seed === 46) || Boolean(a.up) - Boolean(b.up)); if (given) return mine;
  if (mine[0].photo) return mine;                    // somebody's own drawing on paper has the lead
  const size = (b) => b.d.height * (b.d.pulls.length || b.d.pieces.some((p) => p.over) ? 1.4 : 1), big = mine.reduce((a, b) => (size(b) > size(a) ? b : a)); if (mine[0].seed !== 46 && size(mine[0]) < size(big) * 0.75) mine.unshift(...mine.splice(mine.indexOf(big), 1));
  return mine;
};
const limbed = () => beings.some((b) => !b.guest && (b.d.pulls.length || b.d.pieces.some((p) => p.over)));
const tell = () => { if (noting) return; if (proof && !proof.hidden && history.length < 3 && !reading) { $('#hint').textContent = 'Now make a film of it.'; $('#keep').classList.add('nudge'); return; } $('#keep').classList.remove('nudge'); const mine = history.length, at = doc.classList.contains('begun') || mine ? min(mine, 3) : 0; $('#hint').textContent = at === 2 && limbed() ? 'Now draw it a friend.' : HINTS[at]; };
const hush = () => { if (noting) { clearTimeout(noting); noting = 0; tell(); } };
let begun = false; function begin() { if (begun) return; begun = true; doc.classList.add('begun'); }
// Nobody here but the cat that was here first: the page is as it was when somebody came in.
const welcome = () => { if (beings.length && beings.every((b) => b.guest) && !sheet.length) { begun = false; doc.classList.remove('begun'); hush(); tell(); } };

// The box of ready-made pieces is a file of its own. This is all of the page it can reach.
const box = stickerBox({
  kit, canvas, toScreen, onSheet, unit, local, beings, birth, stand, did, note, say, begin, plop, squeak, refresh, room, calm,
  colour: () => color, last: () => history.findLast((h) => beings.includes(h.b))?.b, full: (b) => b.ops.length >= MOST_OPS, crowd: () => beings.length >= MOST && !beings.some((b) => b.guest),
  remember(b, back) { b.fresh = null; history.push({ b, back }); fit(); store(); }, watch(e) { pointer = e; seenPointer = performance.now(); },
  finish() { busyDrawing(); if (sheet.length) rise(); sculptOn(); }, settle(b, piece, from) { b.script = settle(b, piece, from); },
});

// A photo of a drawing on paper (photo.js, which arrives when somebody has one). What is made of it stands at the right of
// whoever is here already, and the row moves up to make room. Returns how far to the right, and whether the table was so
// full that it had to be cleared first, which Undo takes back. The cat that was here first does not count: it leaves.
const NORMAL = 3.3, WIDEST = 3.9;                    // a link keeps places up to 4 from the middle
async function seat([x0, , x1, y1], again, many) {
  $('#sketch')?.remove(); sculptOn(); if (again) { const old = beings.filter((b) => lastPrint?.who.has(b)); history = history.filter((h) => !old.includes(h.b)); for (const b of old) leave(b); }
  const see = (need) => { if (Math.abs(need - tall) > 0.05) { tall = need; view(kit, stage.camera, canvas.clientWidth / canvas.clientHeight, tall); layPalette(); } refresh(); }, settled = async () => { for (let i = 0; i < 40 && (moves.length || beings.some((b) => b.script)); i++) await new Promise((r) => setTimeout(r, 50)); };
  const gap = 0.15, high = (y1 + 0.06) / 0.68; let row = beings.filter((b) => !b.guest); if (row.length) await settled();
  row = beings.filter((b) => !b.guest); const stand = row.filter((b) => !b.up), L = min(...stand.map((b) => extent(b)[0])), R = max(...stand.map((b) => extent(b)[1])), wide = stand.length ? R - L + gap + x1 - x0 : x1 - x0;
  const need = max(NORMAL, headroom(), high, tall * (wide / 2 + 0.15) / half());
  if (!row.length || row.length + many > MOST || wide / 2 > WIDEST || need > 9) { const full = row.length > 0; if (beings.length) clean(); see(max(NORMAL, high, tall * (x1 + 0.15) / half())); return { dx: 0, full }; }
  for (const b of beings.filter((q) => q.guest)) moves.push(goHome(b));
  const by = stand.length ? -wide / 2 - L : 0; if (Math.abs(by) > 0.01) for (const b of stand) moves.push(shuffle(b, by)); if (Math.abs(need - tall) > 0.05) moves.push(dolly(need)); await settled(); see(need);
  return { dx: stand.length ? wide / 2 - x1 : 0, full: false };
}
const picker = $('#photoFile'), swap = $('#swap'), proof = $('#proof'); let photographer = null, lastPrint = null, reading = false;
const ofPhoto = () => (lastPrint && beings.some((b) => lastPrint.who.has(b)) ? lastPrint.image : null);
const fromPhoto = async (file) => {
  if (!file || reading || open) return; begin();
  photographer ??= import('./photo.js').then((m) => m.photos({
    note, card: proof, sheet: proof.querySelector('canvas'), calm: () => calm.matches, thud: () => thup(0.7), size: () => [canvas.clientWidth, canvas.clientHeight],
    // As wide as leaves the print its corner, and as large on a full table as on an empty one.
    half: () => { const [w, h] = [canvas.clientWidth, canvas.clientHeight], k = NORMAL / tall; return w < h ? half() * 0.84 * k : min(1.75, k * max(half() * 0.6, half() - 210 / unit())); },
    place([x0, y0, x1, y1]) { return [...toScreen(x0, y1), ...toScreen(x1, y0)]; },
    reading(on) { table.classList.toggle('reading', on); }, busy(on) { reading = on; $('#turn').disabled = on; if (on) { carry(false); erase(false); ink_(false); lifted = -1e9; rise(); swap.hidden = true; if (choosing) chooseFace(false); box.let(); } }, holds: () => Boolean(ofPhoto()), back: welcome, burst,
    ready: seat,
    clay: { pack: kit.packPaint, colors: COLORS, line: (p) => simplify(p, 0.004) },
    raise: (all, image) => new Promise((up) => {
      const who = new Set(); lastPrint = { image, who };
      for (const { seed, ops } of all) rising.push({ photo: true, lines: [], ops, d: kit.doodle([], { seed, gpu: true }), i: 0, done() { const b = birth(ops, { seed, lines: [], made: this.d }); b.photo = lastPrint; who.add(b); stand(b, null); if (who.size === all.length) up(); } });
      if (calm.matches) sculptOn();
    }),
    ways(how, other) { swap.dataset.how = how === 'whole' ? 'figure' : 'whole'; swap.lastElementChild.textContent = how === 'whole' ? 'Only the figure' : 'The whole picture'; swap.hidden = !other; },
  }));
  (await photographer.catch(() => { photographer = null; note('That did not load. Try again.'); }))?.take(file);
};
if (picker) {
  swap.onclick = async () => { if (reading) return; (await photographer)?.again(swap.dataset.how); }; $('#turn').onclick = async () => { if (!reading) (await photographer)?.turn(); };
  for (const b of document.querySelectorAll('[data-photo]')) b.onclick = () => picker.click(); picker.onchange = () => { fromPhoto(picker.files[0]); picker.value = ''; };
  for (const b of document.querySelectorAll('[data-sample]')) b.onclick = async () => { const r = await fetch(`draw/samples/${b.dataset.sample}.jpg`).catch(() => null); if (!r?.ok) return note('That did not load. Try again.'); fromPhoto(await r.blob()); };
  setTimeout(() => import('./photo.js').catch(() => {}), 2500);                // so that it is here when the first one comes
  const pictureIn = (list) => [...(list ?? [])].find((f) => f.type.startsWith('image/'));
  addEventListener('paste', (e) => { const f = pictureIn(e.clipboardData?.files); if (f) { e.preventDefault(); fromPhoto(f); } });
  const hover = (on) => table.classList.toggle('dropping', on); table.addEventListener('dragover', (e) => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); hover(true); } }); table.addEventListener('dragleave', (e) => { if (!table.contains(e.relatedTarget)) hover(false); });
  table.addEventListener('drop', (e) => { hover(false); const f = pictureIn(e.dataTransfer?.files); if (f) { e.preventDefault(); fromPhoto(f); } });
}

// Crumbs of its own clay fly off when it jumps out of the paper.
function burst([a, b, c, d], colors) {
  tada();   if (calm.matches) return; const box = document.createElement('div'); box.className = 'burst'; box.setAttribute('aria-hidden', 'true'); box.style.cssText = `left:${(a + c) / 2}px;top:${(b + d) / 2}px`;
  for (let i = 0; i < 22; i++) { const p = document.createElement('i'), t = i / 22 * 6.283 + Math.random() * 0.3, r = 0.55 + Math.random() * 0.35, s = 9 + Math.random() * 17; p.style.cssText = `--x:${Math.cos(t) * (c - a) * r}px;--y:${Math.sin(t) * (d - b) * r}px;width:${s}px;height:${s * 0.86}px;background-color:#${colors[i % colors.length].toString(16).padStart(6, '0')}`; box.append(p); }
  table.append(box); setTimeout(() => box.remove(), 1000);
}

// for scripts/draw-reel.mjs and the console
window.draw = { get tall() { return tall; }, stage, fromPhoto, box, beings, kit, birth, drawn, recipe, where: (b, [x, y]) => toScreen(x + b.d.origin[0], y - b.d.foot), get hand() { return hand; }, get sheet() { return sheet; } };

// ---- a drawing that makes itself, line by line: the first thing on the page, and "Draw one for me"
let next = Math.floor(Math.random() * SKETCHES.length), drawingOne = false;
const lineOf = (line, x, h) => new THREE.CatmullRomCurve3(line.map(([a, b]) => new THREE.Vector3(x + (a - 50) / 100 * h, (97 - b) / 100 * h, 0)), false, 'centripetal').getPoints(line.length * 5).map((p) => [p.x, p.y]);
function room(w) {                                    // a gap that is wide enough, or the emptier end of the row
  const at = beings.map(extent).sort((a, b) => a[0] - b[0]), h = half(); if (!at.length) return 0;
  const lo = at[0][0], hi = at.at(-1)[1], gap = at.findIndex((e, i) => i && e[0] - at[i - 1][1] > w + 0.24); if (gap > 0) return (at[gap - 1][1] + at[gap][0]) / 2;
  const left = lo + h, right = h - hi; return left >= right ? max(lo - w / 2 - 0.15, min(lo - w / 2 - 0.15, -h + left / 2)) : min(hi + w / 2 + 0.15, max(hi + w / 2 + 0.15, h - right / 2));
}
$('#one').onclick = async () => {
  if (drawingOne || reading) return; begin(); carry(false); erase(false); drawingOne = true; $('#one').setAttribute('aria-disabled', 'true');                  // looks pressed until the drawing is done
  const { name, lines } = SKETCHES[next++ % SKETCHES.length], names = Object.keys(COLORS), h = 1.35, x = room(h); say(`Drawing ${name}`); if (Math.abs(x) + h / 2 + 0.1 > half()) { stepBack(Math.abs(x) + h / 2 + 0.1); await new Promise((q) => setTimeout(q, calm.matches ? 50 : 620)); }
  const worn = beings.map((b) => b.ops[0].color); const coat = !chosen || worn.includes(color) ? names.slice(0, 6).find((n) => !worn.includes(n)) ?? names[0] : color, at = max(0, names.indexOf(coat)); let c = coat;         // the colour in hand stays what it is
  for (const [i, line] of lines.entries()) {
    busyDrawing();                                    // the clay waits for the last line, however long a slow phone takes over each one
    const p = lineOf(line, x, h), k0 = names.indexOf(c); if (i) c = names[((k0 < 0 ? at : k0) + (i > 1 && lines.length > 3 ? 2 : 1)) % 6];
    if (!calm.matches) for (let k = 3; k <= p.length; k += 5) { const l = { points: p, color: c, upTo: k }; inked.add(l); paint(); inked.delete(l); await new Promise((r) => setTimeout(r, 28)); }
    drawn(p, c, null, null, 1); await new Promise((r) => setTimeout(r, calm.matches ? 0 : 160));
  }
  drawingOne = false; $('#one').removeAttribute('aria-disabled'); say(`${name[0].toUpperCase()}${name.slice(1)} is on the table`);
};
for (const b of document.querySelectorAll('[data-copy]')) b.onclick = async () => { const el = $(b.dataset.copy); try { await navigator.clipboard.writeText(el.textContent); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren(el); b.textContent = 'Selected'; } setTimeout(() => { b.textContent = 'Copy'; }, 1600); };
const films = new IntersectionObserver((list) => { for (const { target: v, isIntersecting } of list) { if (isIntersecting && !calm.matches) v.play().catch(() => {}); else v.pause(); } }, { threshold: 0.4 });
for (const v of document.querySelectorAll('.films video')) films.observe(v);

// The cat in the page's own HTML is already being drawn in crayon while this file loads. Here it turns to clay.
const cat = () => { const wide = canvas.clientWidth > canvas.clientHeight, x = wide ? 1.35 : 0.62, h = wide ? 1.4 : 1.02, path = $('#sketch path'), l = path.getTotalLength(); return Array.from({ length: 140 }, (_, i) => path.getPointAtLength(l * i / 139)).map((p) => [x + (p.x - 50) / 100 * h, (97 - p.y) / 100 * h]); };
size(); choose(color, true);
const [drawnBy, place, words] = location.hash.slice(1).split('.'), shared = decode(drawnBy), given = shared && place && { place, words: decodeURIComponent(words ?? '') };
if (shared) { shared.forEach((w) => birth(w.ops, { seed: w.seed, quick: true })); fit(); begin(); store(); for (const b of beings) b.life.play('wave'); if (storeGet('mine') !== location.hash) note('Somebody made this for you. Draw one back.'); }
else Promise.race([$('#sketch path').getAnimations?.()[0]?.finished.catch(() => {}), new Promise((r) => setTimeout(r, 1600))]).then(() => { if ($('#sketch') && !recipe().some((w) => w.seed === 46)) { birth([{ stroke: simplify(cat(), 0.004), color: 'tomato' }], { seed: 46 }).guest = true; $('#keep').disabled = false; } });
// What was drawn before all this was here (see index.html), and the line that is still under the hand.
const early = window.early?.take();
if (early?.now || early?.lines.length) {
  const r = canvas.getBoundingClientRect(), laid = (line) => line.map(([x, y]) => onSheet({ clientX: x + r.left, clientY: y + r.top })).map(([x, y]) => [x, max(-0.35, y)]); begin(); lifted = performance.now();
  for (const line of early.lines.map(laid)) if (sizeOf(line) > 0.04) drawn(line);
  if (early.now) { busyDrawing(); began = performance.now(); hand = { kind: 'draw', id: early.now.id, points: laid(early.now.points), color, on: null, eye: null, held: null, loose: 0, width: thick }; inked.add(hand); } paint();
}
layPalette(); doc.classList.add('live'); storeDel('again'); tell(); if (calm.matches) { for (const b of beings) b.life.step(); refresh(); }
addEventListener('hashchange', () => { sculptOn(); const w = decode(location.hash.slice(1).split('.')[0]); if (w) { [...beings].forEach(leave); w.forEach((q) => birth(q.ops, { seed: q.seed, quick: true })); refresh(); } });

// A graphics card short of memory can drop the whole table. The browser mostly gives it back; if not, start again: the drawing is in the address.
canvas.addEventListener('webglcontextlost', () => setTimeout(() => { if (stage.renderer.getContext().isContextLost()) window.noClay('The clay went missing.'); }, 1500));
let seen = true, open = false;
const run = () => (seen && !open && !held ? stage.play() : stage.pause());
new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(table); run();
import('./keep.js').then((m) => { keeper = m.keep({ finish() { rise(); sculptOn(); }, recipe: () => { const mine = beings.filter((b) => !b.guest); return (mine.length ? cast(mine) : beings).map(({ seed, ops }) => ({ seed, ops })); }, encode, sceneCode, kit, given, photo: ofPhoto, still() { stage.redraw(); const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = canvas.width; c.height = canvas.height; g.drawImage(canvas, 0, 0); if (inked.size) g.drawImage(ink, 0, 0, c.width, c.height); return c; }, focus() { const mine = beings.filter((b) => !b.guest), all = mine.length ? mine : beings; if (!all.length) return null; const xs = all.flatMap(extent), [x, y] = toScreen((min(...xs) + max(...xs)) / 2, all.reduce((s, b) => s + b.d.origin[1] + b.d.foot + b.d.height / 2, 0) / all.length); return [x / canvas.clientWidth, y / canvas.clientHeight]; }, setOpen(v) { open = v; run(); } }); keeper.drawnOn(); });
