// The sticker box: ready-made pieces of clay to press onto a drawing, like dressing a potato. Drag one out and it goes
// where it is let go; tap it and it goes where such a thing belongs. A piece that is on somebody can be dragged somewhere
// else, off the edge to take it away, or tapped for bigger, smaller and turn.
import { COLORS, colorOf, STICKER_NAMES as NAMES } from '../scenes/doodle.js';
import { pad } from './pads.js';

const $ = (s) => document.querySelector(s), { hypot, max, min, round, PI } = Math;
const CALLED = { eyes: 'eyes', glasses: 'glasses', nose: 'nose', moustache: 'moustache', smile: 'mouth', ears: 'ears', tophat: 'top hat', bow: 'bow tie', star: 'star', heart: 'heart', shades: 'sunglasses', bunny: 'bunny ears', crown: 'crown', tie: 'tie', flower: 'flower', shoes: 'shoes', party: 'party hat', eye: 'one eye' };
const RAINBOW = ['tomato', 'mustard', 'sky', 'leaf', 'pink', 'plum'], PIECES = NAMES.indexOf('A');
const LIKES = { eyes: 'look', eye: 'look', glasses: 'look', shades: 'dance', tophat: 'bow', crown: 'bow', party: 'dance', bunny: 'hop', shoes: 'hop', bow: 'wave', tie: 'wave', star: 'hop', flower: 'dance' };       // what somebody does who is given one
const INSTEAD = { tomato: 'pink', mustard: 'tomato', sky: 'mustard', pink: 'mustard', leaf: 'mustard', liquorice: 'bone', bone: 'pink', plum: 'mustard' };                    // a red heart does not show on a red cat
const ICONS = { smaller: ['Smaller', 'M5 12h14'], bigger: ['Bigger', 'M5 12h14M12 5v14'], turn: ['Turn', 'M19 12a7 7 0 1 1-2.2-5.1M19 3.500v4h-4'], off: ['Take it off', 'M6 6l12 12M18 6L6 18'] };

export function stickerBox({ kit, canvas, toScreen, onSheet, unit, local, beings, birth, stand, did, note, say, begin, plop, squeak, refresh, room, calm, colour, last, full, crowd, remember, watch, finish, settle }) {
  const button = $('#box'), tray = $('#tray'), grip = $('#grip'), bench = $('.bench'), root = document.documentElement, { STICKERS, fitting } = kit;
  pad(button, tray);
  const nameOf = (hex) => Object.keys(COLORS).find((c) => COLORS[c] === hex), like = (c) => { const v = (n) => [n >> 16, (n >> 8) & 255, n & 255], a = v(colorOf(c)), far = (n) => v(COLORS[n]).reduce((t, w, i) => t + (w - a[i]) ** 2, 0); return Object.keys(COLORS).reduce((p, q) => (far(q) < far(p) ? q : p)); },       // the box has pictures in eight colours: for any other, the nearest
    sheetOf = (c, abc) => `url("${new URL(`./stickers/${abc ? 'abc-' : ''}${c ? like(c) : 'own'}.webp`, import.meta.url)}")`;
  const isLetter = (name) => Boolean(STICKERS[name].letter), called = (name) => STICKERS[name].letter ?? CALLED[name];
  let paint = null, chosen = null;                                          // the colour the box is in, or its own; the piece the buttons are for: { b, s }

  const cell = (i) => { const n = i < PIECES ? i : i - PIECES; return `--x:${n % 6};--y:${Math.floor(n / 6)}`; };
  const key = (cls, label, inner) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label); b.title = label; b.innerHTML = inner; tray.append(b); return b; };
  // The two boxes are one tray: a tile swaps the pieces for the letters, and back.
  const swap = key('swap', 'Letters and numbers', '<span aria-hidden="true"><b>A</b><b>B</b><b>C</b></span><i aria-hidden="true"></i>');
  NAMES.forEach((name, i) => { const b = key(isLetter(name) ? `letter ${name}` : 'piece', called(name), `<i style="${cell(i)}"></i>`); b.dataset.name = name; });
  const back = key('erase', 'Take off the last letter', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h12v14H9l-7-7zM12 9l6 6M18 9l-6 6"/></svg>');
  let dressed = false;
  const wear = (c) => { paint = c; root.style.setProperty('--sheet', sheetOf(c)); if (dressed) root.style.setProperty('--abc', sheetOf(c, true)); };
  const turnTo = (abc) => { tray.classList.toggle('abc', abc); const label = abc ? 'Back to the stickers' : 'Letters and numbers'; swap.setAttribute('aria-label', label); swap.title = label; if (abc) { dressed = true; wear(paint); } tray.scrollLeft = tray.scrollTop = 0; let_(); };
  wear(null);
  swap.onclick = () => turnTo(!tray.classList.contains('abc'));
  button.onclick = () => { const open = tray.hidden; word = null; tray.hidden = !open; button.setAttribute('aria-expanded', String(open)); button.lastElementChild.textContent = open ? 'Done' : 'Stickers'; begin(); let_(); wear(null); if (open && !beings.some((b) => b.d.stuck.length)) note('Drag one onto your clay.'); };
  addEventListener('keydown', (e) => { if (e.key !== 'Escape' || tray.hidden || document.querySelector('dialog[open]')) return; button.click(); button.focus(); });

  // ---- on somebody
  const coat = (b) => nameOf(b.d.coat);
  // Letters take the colours of the rainbow, passing over the one before and the colour of the clay.
  const rainbow = (b, name) => { const last = b.d.stuck.filter((s) => isLetter(s.sticker)).at(-1), before = last && (last.op.color ?? nameOf(STICKERS[last.sticker].color)), own = nameOf(STICKERS[name].color); let i = RAINBOW.indexOf(own); while ([before, coat(b)].includes(RAINBOW[i % 6])) i++; return RAINBOW[i % 6] === own ? undefined : RAINBOW[i % 6]; };
  const shade = (b, name) => paint ?? (isLetter(name) ? rainbow(b, name) : nameOf(STICKERS[name].color) === coat(b) && STICKERS[name].how !== 'eyes' ? INSTEAD[coat(b)] : undefined);
  const tidy = (v) => +v.toFixed(3), loose = (name) => isLetter(name) || ['star', 'heart', 'flower'].includes(name);
  // A place for a piece whose middle was let go at p, in the creature's space: near enough to where it belongs it goes there.
  function spot(d, name, p, fit) {
    const [mid] = STICKERS[name].frame, at = [p[0], p[1] - mid * fit.size]; if (name === 'shoes') return fit.at;
    if (!loose(name) && hypot(at[0] - fit.at[0], at[1] - fit.at[1]) < max(fit.size * 0.3, 0.07)) return fit.at;
    if (name === 'ears') { const [x, y] = d.nearest(...at); return [x, y]; }
    if (STICKERS[name].how === 'wear' && [0, 0.15, 0.3].some((k) => d.top(at[0], at[1] - k * fit.size) > 0)) return at;
    return d.nearest(...at, fit.size * 0.2);
  }
  function put(b, name, p) {
    if (full(b)) { note('That is all it can carry. Undo one, or dress somebody else.'); return; }
    if (!p && isLetter(name)) return write(b, name);
    const { d } = b, fit = fitting(d, name), sized = isLetter(name) && d.stuck.filter((s) => isLetter(s.sticker)).at(-1); if (sized) fit.size = sized.size;
    const color = shade(b, name), op = { sticker: name, at: (p ? spot(d, name, p, fit) : fit.at).map(tidy), size: tidy(fit.size), turn: tidy(fit.turn), ...(color && { color }) }, foot = d.foot;
    b.guest = false; const s = d.stick({ ...op, color: colorOf(color) }); s.op = op; did(b, op); b.life.hold = null;
    swellIn(b, s, d.foot - foot); const like = LIKES[name]; b.after = like; plop(); if (calm.matches) { s.pop = 1; d.pose(); refresh(); }
    say(`${called(name)} on`); pick(b, s);
  }
  // ---- a word: letters tapped one after another make room for each other. It ends when one of them is moved by hand.
  let word = null;                                                          // { b, ops, y }
  const spelt = (b) => (word?.b === b && !b.gone ? word.ops.map((o) => b.d.stuck.find((s) => s.op === o)).filter(Boolean) : []);
  const place = (s) => ({ at: s.at, size: s.size }), move_ = (b, list) => { for (const [s, to] of list) { Object.assign(s.op, to); s.pop = 1; } b.d.arrange(list); };
  function write(b, name) {
    const { d } = b, were = spelt(b), y = were.length ? word.y : undefined;
    const spots = kit.spelling(d, [...were.map((s) => s.sticker), name], { y }).map((q) => ({ at: q.at.map(tidy), size: tidy(q.size) }));
    const color = shade(b, name), op = { sticker: name, ...spots.pop(), turn: 0, ...(color && { color }) }, old = were.map((s) => [s, place(s)]), foot = d.foot;
    if (old.length) move_(b, were.map((s, i) => [s, spots[i]]));
    b.guest = false; const s = d.stick({ ...op, color: colorOf(color) }); s.op = op; b.ops.push(op); b.life.hold = null;
    word = { b, ops: [...were.map((q) => q.op), op], y: y ?? op.at[1] };
    remember(b, () => { const at = b.ops.indexOf(op), mine = b.d.stuck.find((q) => q.op === op); if (at >= 0) b.ops.splice(at, 1); if (mine) b.d.unstick(mine); move_(b, old.map(([q, to]) => [b.d.stuck.find((n) => n.op === q.op), to]).filter(([n]) => n)); settle(b, null, 0); });
    let_(); swellIn(b, s, d.foot - foot); plop(); if (calm.matches) { s.pop = 1; d.pose(); refresh(); } say(`${called(name)} on`);
  }
  function erase() {
    const b = word?.b && !word.b.gone ? word.b : last() ?? beings.at(-1); if (!b) return;
    const were = spelt(b), s = were.at(-1) ?? b.d.stuck.filter((q) => isLetter(q.sticker)).at(-1); if (!s) return;
    begin(); finish(); let_();
    if (were.length < 2) { word = null; return off(b, s); }
    const rest = were.slice(0, -1), old = rest.map((q) => [q.op, place(q)]), op = s.op, i = b.ops.indexOf(op), foot = b.d.foot, gone = place(s);
    const at = b.d.unstick(s); b.ops.splice(i, 1);
    move_(b, rest.map((q, n) => { const p = kit.spelling(b.d, rest.map((r) => r.sticker), { y: word.y })[n]; return [q, { at: p.at.map(tidy), size: tidy(p.size) }]; }));
    word = { ...word, ops: rest.map((q) => q.op) };
    remember(b, () => { move_(b, old.map(([o, to]) => [b.d.stuck.find((n) => n.op === o), to]).filter(([n]) => n)); const n = b.d.stick({ ...op, ...gone, color: colorOf(op.color) }, at); n.op = op; b.ops.splice(min(i, b.ops.length), 0, op); settle(b, n, 0); });
    settle(b, null, b.d.foot - foot); plop(); say(`${called(op.sticker)} off`); if (calm.matches) refresh();
  }
  back.onclick = erase;
  addEventListener('keydown', (e) => {
    if (tray.hidden || !tray.classList.contains('abc') || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('input, textarea, dialog')) return;
    const c = e.key.toUpperCase(), name = /^[A-Z]$/.test(c) ? c : /^[0-9]$/.test(c) ? `n${c}` : null;
    if (e.key === 'Backspace') erase(); else if (name) type(name); else return; e.preventDefault();
  });
  // A lump that came with the piece has not come down yet: cutting off its arrival would leave it unseen.
  function swellIn(b, s, from) { if (!b.d.group.visible) return; s.pop = 0.4; settle(b, s, from); }
  // Whose clay is at a point of the paper, or near enough to it.
  function whose(p, reach) { let best = null, gap = reach; for (const b of beings) { if (b.gone) continue; const [x, y] = local(b, p), [u, v] = b.d.nearest(x, y, 0), g = hypot(u - x, v - y); if (g < gap || (g === 0 && gap === 0)) { gap = g; best = b; } } return best; }
  // Nobody there: a star or a heart gets up by itself, and anything else comes with a lump of clay to wear it.
  function alone(name, [x, y]) {
    if (crowd()) return note('Seven fit on the table. Undo one, or start a clean sheet.');
    const { line, color } = STICKERS[name], own = loose(name) && line, r = own ? 0.95 : isLetter(name) ? 0.62 : 0.42, c = own ? paint ?? nameOf(color) : colour(), ring = own ? [...line, line[0]] : Array.from({ length: 28 }, (_, i) => [0.9 * Math.cos(i / 27 * PI * 2), Math.sin(i / 27 * PI * 2)]), low = min(...ring.map((q) => q[1])) * r;
    const b = birth([{ stroke: ring.map(([u, v]) => [tidy(x + u * r), tidy(max(y, -low) + v * r)]), color: c }], {}); stand(b, null); if (!own) put(b, name);
  }

  // ---- out of the box
  let carry = null, skip = false;
  const box = () => canvas.getBoundingClientRect(), inBox = (e) => [button, tray].some((el) => { const r = el.getBoundingClientRect(); return r.width && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top - 4 && e.clientY < r.bottom; });
  tray.addEventListener('pointerdown', (e) => { const b = e.target.closest('button[data-name]'); skip = false; if (!b || e.button || carry) return; carry = { id: e.pointerId, name: b.dataset.name, x: e.clientX, y: e.clientY, up: e.pointerType === 'touch' ? 46 : 0 }; for (const c of new Set(beings.map((q) => shade(q, b.dataset.name)))) if (c) new Image().src = sheetOf(c, isLetter(b.dataset.name)).slice(5, -2); });
  const seat = (e) => { const p = onSheet({ clientX: e.clientX, clientY: e.clientY - carry.up }), who = whose(p, 0.45); if (who !== carry.who || !carry.px) { carry.who = who; const d = (who ?? last() ?? beings.at(-1))?.d, size = d ? fitting(d, carry.name).size : 0.4; carry.px = size * STICKERS[carry.name].frame[1] * unit(); carry.sheet = sheetOf(who ? shade(who, carry.name) : paint, isLetter(carry.name)); } return p; };
  addEventListener('pointermove', (e) => {
    if (!carry || e.pointerId !== carry.id) return;
    if (!carry.el) {
      // A finger that runs along the box turns its pages, one that runs across takes the piece out. A mouse has a wheel for the first.
      const dx = e.clientX - carry.x, dy = e.clientY - carry.y, row = tray.scrollWidth > tray.clientWidth + 1, column = tray.scrollHeight > tray.clientHeight + 1, along = row ? Math.abs(dx) : Math.abs(dy), across = row ? Math.abs(dy) : Math.abs(dx);
      if (hypot(dx, dy) < 7) return; if (carry.up && (row || column) && (carry.roll ? across < 44 : along > across * 1.4)) { carry.roll ??= [tray.scrollLeft, tray.scrollTop]; tray.scrollLeft = carry.roll[0] - dx; tray.scrollTop = carry.roll[1] - dy; carry.speed = row ? (carry.was ?? e.clientX) - e.clientX : (carry.was ?? e.clientY) - e.clientY; carry.was = row ? e.clientX : e.clientY; return; }
      begin(); finish(); let_();
      const el = carry.el = document.createElement('div'), i = NAMES.indexOf(carry.name); el.className = isLetter(carry.name) ? 'carried letter' : 'carried'; el.style.cssText = cell(i); document.body.append(el); squeak();
    }
    e.preventDefault(); watch(e); carry.at = seat(e); const { el, px, up, sheet } = carry; el.style.width = el.style.height = `${px}px`; el.style.setProperty(isLetter(carry.name) ? '--abc' : '--sheet', sheet); el.style.transform = `translate(${e.clientX - px / 2}px, ${e.clientY - up - px / 2}px) rotate(${carry.who ? 0 : -5}deg)`;
  }, { passive: false });
  const glide = (v) => { if (Math.abs(v) < 0.6 || carry) return; if (tray.scrollWidth > tray.clientWidth + 1) tray.scrollLeft += v; else tray.scrollTop += v; requestAnimationFrame(() => glide(v * 0.93)); };
  const done = (e) => {
    if (!carry || e.pointerId !== carry.id) return; const c = carry; carry = null; if (c.roll) { skip = true; setTimeout(() => { skip = false; }, 60); if (!c.el) glide(c.speed ?? 0); } if (!c.el) return; c.el.remove(); skip = true; setTimeout(() => { skip = false; }, 60);
    const r = box(); if (e.type === 'pointercancel' || inBox(e) || e.clientY > r.bottom || e.clientY < r.top) return;
    if (c.who && !c.who.gone) put(c.who, c.name, local(c.who, c.at)); else alone(c.name, c.at);
  };
  addEventListener('pointerup', done); addEventListener('pointercancel', done);
  tray.addEventListener('dragstart', (e) => e.preventDefault()); tray.addEventListener('contextmenu', (e) => e.preventDefault());
  function type(name) {
    begin(); finish(); const who = (word?.b && !word.b.gone && word.b) || (chosen && !chosen.b.gone && chosen.b) || last() || beings.at(-1);
    if (who) put(who, name); else alone(name, [room(1), 0.6]);
  }
  tray.addEventListener('click', (e) => { const b = e.target.closest('button[data-name]'); if (b && !skip) type(b.dataset.name); });

  // ---- what a hand does to a piece that is on somebody
  const same = (s) => ({ at: s.at, size: s.size, turn: s.turn, color: s.op.color });
  function change(b, s, to, from = same(s)) {
    if (isLetter(s.sticker)) word = null;
    const set = (v) => { const { color, ...rest } = v; Object.assign(s.op, v); if (!color) delete s.op.color; b.d.restick(s, { ...rest, color: colorOf(color) }); };
    const foot = b.d.foot; set({ ...from, ...to }); remember(b, () => { set(from); settle(b, null, 0); }); settle(b, s, b.d.foot - foot); if (calm.matches) { s.pop = 1; b.d.pose(); refresh(); }
  }
  function off(b, s) {
    if (isLetter(s.sticker)) word = null;
    const i = b.ops.indexOf(s.op), op = s.op, foot = b.d.foot; let_(); const at = b.d.unstick(s); b.ops.splice(i, 1); plop();
    remember(b, () => { const n = b.d.stick({ ...op, color: colorOf(op.color) }, at); n.op = op; b.ops.splice(min(i, b.ops.length), 0, op); settle(b, n, 0); }); settle(b, null, b.d.foot - foot); say(`${CALLED[op.sticker]} off`); if (calm.matches) refresh();
  }
  const grab = (e, { b, stuck: s }) => { b.script = null; b.life.at[1] = b.up; for (const q of b.d.stuck) q.pop = 1; b.life.freeze({ sway: 0, squash: 1, mouth: 'oh' }); const p = local(b, onSheet(e)); return { kind: 'sticker', id: e.pointerId, b, s, from: same(s), off: [p[0] - s.at[0], p[1] - s.at[1]], x: e.clientX, y: e.clientY }; };
  function move(h, e) {
    if (!h.went && hypot(e.clientX - h.x, e.clientY - h.y) < 7) return; if (!h.went) { h.went = true; h.b.d.held = true; squeak(); }
    const p = local(h.b, onSheet(e)); h.at = [p[0] - h.off[0], p[1] - h.off[1]]; h.dirty = true;
  }
  // Off the edge is off. Shoes and ears keep their own places, so for those it is the hand that has to be away.
  function far({ b, s, at, off }) {
    const { how, frame: [mid] } = STICKERS[s.sticker], pair = how === 'pair', x = at[0] + (pair ? off[0] : 0), y = at[1] + (pair ? off[1] : how === 'wear' ? 0 : mid * s.size), [u, v] = b.d.nearest(x, y, 0); return hypot(u - x, v - y) > (pair ? 0.4 : max(0.22, s.size * 0.6));
  }
  // Once per pose: following every move would cost more than anybody can see.
  function work(h) { if (!h.dirty) return; h.dirty = false; h.gone = far(h); if (h.s.sticker !== 'shoes') h.b.d.restick(h.s, { at: h.at }); h.s.pop = h.gone ? 0.6 : 1.06; }
  function drop(h) {
    const { b, s } = h; b.d.held = false; s.pop = 1; if (!h.went) { settle(b, s, 0); plop(); return pick(b, s); }
    h.dirty = true; work(h); s.pop = 1; if (h.gone) { b.d.restick(s, { at: h.from.at }); return off(b, s); }
    const mid = STICKERS[s.sticker].frame[0] * s.size, at = spot(b.d, s.sticker, [h.at[0], h.at[1] + mid], { ...fitting(b.d, s.sticker), size: s.size, at: [9, 9] }).map(tidy); change(b, s, { at: s.sticker === 'shoes' ? h.from.at : at }, h.from); plop(); pick(b, s);
  }

  // ---- the buttons beside a piece
  for (const [what, [label, path]] of Object.entries(ICONS)) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.what = what; b.setAttribute('aria-label', label); b.title = label; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`; grip.append(b);
    b.onclick = () => {
      if (!chosen) return; const { b: who, s } = chosen; idle = performance.now(); if (what === 'off') return off(who, s);
      if (what === 'turn') change(who, s, { turn: tidy(((s.turn + PI / 8 + PI) % (PI * 2)) - PI) }); else change(who, s, { size: tidy(max(0.06, min(1.6, s.size * (what === 'bigger' ? 1.2 : 1 / 1.2)))) }); plop();
    };
  }
  let idle = 0;
  function pick(b, s) { chosen = { b, s }; idle = performance.now(); grip.querySelector('[data-what=turn]').hidden = ['shoes', 'ears', 'eye'].includes(s.sticker); grip.hidden = false; follow(); }
  function let_() { chosen = null; grip.hidden = true; }
  function follow() {
    for (const b of beings) if (b.after && !b.script) { b.life.play(b.after); b.after = null; }
    if (!chosen) return; const { b, s } = chosen; if (b.gone || !b.d.stuck.includes(s) || (performance.now() - idle > 7000 && !grip.matches(':focus-within, :hover'))) return let_();
    const { d } = b, [x, y] = toScreen(d.origin[0] + (d.left + d.right) / 2, b.up), w = grip.offsetWidth;            // under its feet, where it hides nobody's face
    const low = bench.offsetTop - grip.offsetHeight - 2, side = toScreen(d.origin[0] + d.left, 0)[0] - w - 10, beside = y - low > 20 && side > 8;                        // on a phone held sideways there is no room there, so beside it
    grip.style.transform = `translate(${round(beside ? side : max(8, min(canvas.clientWidth - w - 8, x - w / 2)))}px, ${round(min(y + 14, low))}px)`;
  }
  return {
    grab, move, work, drop, follow, put, let: let_, typing: () => !tray.hidden && tray.classList.contains('abc'),
    // A colour picked while the box is open is for the pieces in it, and for the one that is being looked at. Again: their own.
    tint(c) { if (tray.hidden) return; wear(paint === c ? null : c); if (chosen && !chosen.b.gone) { const { b, s } = chosen; change(b, s, { color: paint ?? undefined }); idle = performance.now(); } },
  };
}
