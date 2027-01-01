// What the eraser does to one shape. Rubbed in from its edge a shape gets smaller, and whatever comes loose falls off; a
// place rubbed in the middle of a coloured drawing takes the colour that lies round it. All of it in the creature's own
// space: a path is the points the eraser went over and r how far it reaches.
import { edge, areaOf } from './mend.js';

const { hypot, max, min, floor, ceil } = Math;
const spanOf = (p) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return [min(...xs), min(...ys), max(...xs), max(...ys)]; };
export const gapTo = ([x, y], path) => { let d = Infinity; for (let i = 0; i < path.length; i++) { const [ax, ay] = path[max(0, i - 1)], [bx, by] = path[i], ex = bx - ax, ey = by - ay, t = min(1, max(0, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))); d = min(d, hypot(x - ax - ex * t, y - ay - ey * t)); } return d; };
// Every place of a grid that lies inside an outline, which may cross itself.
function fill(poly, { x0, y0, cell, nx, ny }) {
  const set = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    const y = y0 + j * cell + 1e-6, xs = []; poly.forEach(([ax, ay], i) => { const [bx, by] = poly[(i + 1) % poly.length]; if (ay > y !== by > y) xs.push([ax + (y - ay) * (bx - ax) / (by - ay), by > ay ? 1 : -1]); }); xs.sort((p, q) => p[0] - q[0]);
    for (let i = 0, n = 0, w = 0; i < nx; i++) { while (n < xs.length && xs[n][0] < x0 + i * cell) w += xs[n++][1]; if (w) set[i + nx * j] = 1; }
  }
  return set;
}
const inside = (poly, p) => { let w = 0; poly.forEach(([ax, ay], i) => { const [bx, by] = poly[(i + 1) % poly.length]; if (ay > p[1] !== by > p[1] && p[0] < ax + (p[1] - ay) * (bx - ax) / (by - ay)) w += by > ay ? 1 : -1; }); return w !== 0; };
// The places the eraser goes over, each once.
function* under(path, r, { x0, y0, cell, nx, ny }) {
  const [a, b, c, d] = spanOf(path);
  for (let j = max(0, floor((b - r - y0) / cell)); j <= min(ny - 1, ceil((d + r - y0) / cell)); j++) for (let i = max(0, floor((a - r - x0) / cell)); i <= min(nx - 1, ceil((c + r - x0) / cell)); i++) { const g = gapTo([x0 + i * cell, y0 + j * cell], path); if (g < r * 1.9) yield [i + nx * j, g]; }
}
function largest(set, nx) {
  const left = set.slice(); let best = [];
  for (let s = 0; s < left.length; s++) if (left[s]) { const all = [s]; left[s] = 0; for (let i = 0; i < all.length; i++) for (const n of [all[i] - 1, all[i] + 1, all[i] - nx, all[i] + nx]) if (left[n]) { left[n] = 0; all.push(n); } if (all.length > best.length) best = all; }
  const out = new Uint8Array(set.length); for (const q of best) out[q] = 1; return [out, best.length];
}

// Whether the eraser came in over the edge, or went over the edge, of a filled shape.
export const crosses = (poly, path) => path.some((p) => !inside(poly, p));
// The outline of what is left: null when that is next to nothing, and the same outline when nothing was taken.
export function cut(poly, path, r) {
  const [a, b, c, d] = spanOf(poly), cell = max(c - a, d - b) / 180, g = { cell, x0: a - 3 * cell, y0: b - 3 * cell, nx: ceil((c - a) / cell) + 7, ny: ceil((d - b) / cell) + 7 }, set = fill(poly, g); let all = 0, took = 0;
  for (const v of set) all += v; for (const [q, gap] of under(path, r, g)) if (gap < r && set[q]) { set[q] = 0; took++; }
  if (!took) return poly; const [left, n] = largest(set, g.nx); if (n < all * 0.14 || n < 40) return null;
  let line = edge(left, g.nx).map((q) => [g.x0 + (q % g.nx) * cell, g.y0 + floor(q / g.nx) * cell]);
  for (let k = 0; k < 3; k++) line = line.map((p, i) => [0, 1].map((m) => p[m] / 2 + (line.at(i - 1)[m] + line[(i + 1) % line.length][m]) / 4));
  const size = hypot(c - a, d - b); return line.length > 8 && areaOf(line) > size * size * 0.004 ? [...line, line[0]] : null;
}
// A line that is no shape: the longest piece of it that was not gone over.
export function cutLine(line, path, r) {
  const fine = []; line.forEach((p, i) => { const q = line[i - 1]; if (q) { const n = ceil(hypot(p[0] - q[0], p[1] - q[1]) / 0.02); for (let k = 1; k < n; k++) fine.push([q[0] + (p[0] - q[0]) * k / n, q[1] + (p[1] - q[1]) * k / n]); } fine.push(p); });
  const runs = [[]]; for (const p of fine) if (gapTo(p, path) < r) { if (runs.at(-1).length) runs.push([]); } else runs.at(-1).push(p);
  const long = (l) => l.reduce((s, p, i) => (i ? s + hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0), best = runs.reduce((a, l) => (long(l) > long(a) ? l : a)); return best.length === fine.length ? line : long(best) > 0.12 ? best : null;
}
// The sheet of colours with the rubbed places in the clay that lies round most of them, and without the eyes that were
// under the eraser. poly is the outline: the paper outside it says nothing. pack and unpack are the kit's.
export function heal(paint, poly, path, r, { pack, unpack }) {
  const { size: [w, h], rect: [x0, y0, x1, y1], eyes = [] } = paint, labels = unpack(paint.sheet, w, h), cw = (x1 - x0) / w, ch = (y1 - y0) / h, round = Array(8).fill(0), took = [];
  // The sheet counts from its top left and its places need not be square, so they are walked here and not by under().
  const [a, b, c, d] = spanOf(path), far = r * 1.7;
  for (let j = max(0, floor((y1 - d - far) / ch)); j <= min(h - 1, ceil((y1 - b + far) / ch)); j++) for (let i = max(0, floor((a - far - x0) / cw)); i <= min(w - 1, ceil((c + far - x0) / cw)); i++) {
    const p = [x0 + (i + 0.5) * cw, y1 - (j + 0.5) * ch], g = gapTo(p, path); if (g < r) took.push(i + w * j); else if (g < far && inside(poly, p)) round[labels[i + w * j]]++;
  }
  const to = round.indexOf(max(...round)), left = eyes.filter(([x, y, e]) => gapTo([x, y], path) > max(r, e * 0.6)); if (left.length === eyes.length && took.every((q) => labels[q] === to)) return null;
  for (const q of took) labels[q] = to; return { ...paint, sheet: pack(labels, w), eyes: left };
}
