// Penguin Slide, the rules. Plain JavaScript with no three.js, so it can be tested in node.
//
// The penguin belly-slides along an endless hill (x grows down the hill). Speed rises with time up to a cap.
// Rocks and logs lie across the run: jump them (one button). A jump lasts JUMP_TIME and can only start on the
// snow; a press made just before landing is kept and used on landing. Fish hang over the snow: slide or jump
// through one to collect it. Hitting an obstacle ends the run. Score = metres slid + 10 per fish.

export const V0 = 3.2;            // starting speed, units per second
export const ACCEL = 0.06;        // speed gained per second
export const VMAX = 6.5;
export const JUMP_TIME = 0.62;    // seconds in the air
export const JUMP_H = 0.9;        // peak height
export const BUFFER = 0.15;       // a press this close to landing is used on landing
export const SEG = 8;             // the hill is generated in segments this long
export const START = 6;           // no obstacles before here

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Speed and distance as pure functions of play time.
export const speedAt = (t) => Math.min(V0 + ACCEL * t, VMAX);
export function distAt(t) {
  const tc = (VMAX - V0) / ACCEL;
  if (t <= tc) return V0 * t + 0.5 * ACCEL * t * t;
  return V0 * tc + 0.5 * ACCEL * tc * tc + VMAX * (t - tc);
}
export function timeAt(d) { // inverse of distAt
  const tc = (VMAX - V0) / ACCEL, dc = distAt(tc);
  if (d <= dc) return (-V0 + Math.sqrt(V0 * V0 + 2 * ACCEL * d)) / ACCEL;
  return tc + (d - dc) / VMAX;
}

// Obstacles have a half length along the run and a height. A jump clears an obstacle when the penguin is
// higher than its height for the whole time it is over it.
export const KINDS = { rock: { half: 0.28, h: 0.34 }, log: { half: 0.25, h: 0.38 }, bigrock: { half: 0.4, h: 0.44 } };

// Segment k of the hill for a seed: obstacles and fish. Gaps between obstacles always leave room to land and
// jump again at the speed the penguin will have there, so every run can go on forever with good timing.
export function makeSegment(k, seed = 1) {
  const r = rng(seed * 7919 + k * 104729);
  const x0 = k * SEG, obstacles = [], fish = [];
  if (x0 + SEG <= START) return { k, obstacles, fish };
  let x = Math.max(x0, START) + r() * 2;
  for (;;) {
    const v = speedAt(timeAt(x));
    // keep a full gap free before the segment's end, so the next segment's first obstacle is always reachable
    if (x + v * (JUMP_TIME + BUFFER) + 1.0 > x0 + SEG) break;
    const level = Math.min((v - V0) / (VMAX - V0), 1);
    const kind = r() < 0.15 + 0.25 * level ? 'bigrock' : r() < 0.5 ? 'rock' : 'log';
    obstacles.push({ x, kind, ...KINDS[kind], spin: r() * 6.28 });
    if (r() < 0.55) fish.push({ x: x, y: JUMP_H * 0.85, got: false });            // over the obstacle: a reward for jumping
    const minGap = v * (JUMP_TIME + BUFFER) + 1.0;                                     // land, then time to jump again
    const gap = minGap + (1 - level * 0.7) * (2 + r() * 4);
    if (r() < 0.4) fish.push({ x: x + gap * 0.5, y: 0.3, got: false });             // on the snow between
    x += gap;
  }
  return { k, obstacles, fish };
}

export class Game {
  constructor(seed = 1) { this.seed = seed; this.segs = new Map(); this.reset(); }
  seg(k) { let s = this.segs.get(k); if (!s) { s = makeSegment(k, this.seed); this.segs.set(k, s); } return s; }
  reset() {
    this.state = 'ready';      // ready -> playing -> over
    this.t0 = 0; this.t = 0; this.jumpAt = null; this.queued = null;
    this.fish = 0; this.overAt = null; this.hit = null; this.landedAt = null; this.prevX = 0;
    this.segs.clear();
  }
  // Play time (time since the run started).
  play(t) { return this.state === 'ready' ? 0 : Math.max(0, (this.state === 'over' ? this.overAt : t) - this.t0); }
  x(t) { return distAt(this.play(t)); }
  height(t) {
    if (this.jumpAt == null) return 0;
    const p = (t - this.jumpAt) / JUMP_TIME;
    return p > 0 && p < 1 ? JUMP_H * 4 * p * (1 - p) : 0;
  }
  airborne(t) { return this.jumpAt != null && t - this.jumpAt < JUMP_TIME; }
  get score() { return Math.floor(distAt(this.state === 'ready' ? 0 : (this.overAt ?? this.t) - this.t0)) + this.fish * 10; }

  // 'jump'. The first press starts the run.
  input(cmd, t) {
    if (cmd !== 'jump' || this.state === 'over') return false;
    if (this.state === 'ready') { this.state = 'playing'; this.t0 = t; this.prevX = 0; return true; }
    if (!this.airborne(t)) { this.jumpAt = t; return true; }
    if (this.jumpAt + JUMP_TIME - t <= BUFFER) { this.queued = t; return true; }
    return false;
  }

  // Advance to time t (call every frame with increasing t). Checks everything passed since the last step, so a
  // fast penguin cannot skip over a rock between two frames.
  step(t) {
    this.t = t;
    if (this.state !== 'playing') return;
    if (this.jumpAt != null && t - this.jumpAt >= JUMP_TIME) {
      this.landedAt = this.jumpAt + JUMP_TIME; this.jumpAt = null;
      if (this.queued != null) { this.queued = null; this.jumpAt = this.landedAt; }
    }
    const x1 = this.x(t), x0 = this.prevX;
    for (let k = Math.floor((x0 - 1) / SEG); k <= Math.floor((x1 + 1) / SEG); k++) {
      const s = this.seg(k);
      for (const o of s.obstacles) {
        if (o.x + o.half < x0 || o.x - o.half > x1) continue;
        // when was the penguin over this obstacle, and how high was it then?
        const ta = this.t0 + timeAt(Math.max(0, o.x - o.half)), tb = this.t0 + timeAt(o.x + o.half);
        let low = Infinity;
        for (let i = 0; i <= 6; i++) { const tt = ta + (tb - ta) * i / 6; low = Math.min(low, this.heightAt(tt)); }
        if (low < o.h) { this.state = 'over'; this.overAt = Math.max(ta, this.t0); this.hit = o; return; }
      }
      for (const f of s.fish) {
        if (f.got || f.x < x0 - 0.3 || f.x > x1 + 0.3) continue;
        const tf = this.t0 + timeAt(f.x);
        if (Math.abs(this.heightAt(tf) + 0.3 - f.y) < 0.45) { f.got = true; f.gotAt = tf; this.fish++; }
      }
    }
    this.prevX = x1;
  }
  // Height at an earlier or later moment of the current or last jump (used for the swept checks).
  heightAt(tt) {
    const j = this.jumpAt ?? (this.landedAt != null ? this.landedAt - JUMP_TIME : null);
    if (j == null) return 0;
    const p = (tt - j) / JUMP_TIME;
    return p > 0 && p < 1 ? JUMP_H * 4 * p * (1 - p) : 0;
  }

  // What to draw: x along the run, height y, squash s, tilt, and how far into the tumble after a crash.
  pose(t) {
    const x = this.x(t), y = this.height(t);
    const p = this.jumpAt != null ? (t - this.jumpAt) / JUMP_TIME : -1;
    const since = this.landedAt != null ? t - this.landedAt : 9;
    let s = 1;
    if (p >= 0 && p < 1) s = 1 + 0.2 * Math.sin(p * Math.PI) * (p < 0.5 ? 1 : 0.4);
    else if (since < 0.25) s = 1 - 0.28 * Math.sin((since / 0.25) * Math.PI);
    const tumble = this.state === 'over' ? Math.min((t - this.overAt) / 0.7, 1) : 0;
    return { x, y, s, air: p >= 0 && p < 1 ? p : 0, tumble, speed: this.state === 'playing' ? speedAt(this.play(t)) : 0 };
  }
}

// Jump when the next obstacle will be under the penguin near the middle of a jump.
export function autopilot(game, t) {
  if (game.state === 'ready') return 'jump';
  if (game.state !== 'playing' || game.airborne(t)) return null;
  const x = game.x(t), v = speedAt(game.play(t));
  for (let k = Math.floor(x / SEG); k <= Math.floor(x / SEG) + 1; k++) {
    for (const o of game.seg(k).obstacles) {
      const d = o.x - x;
      if (d > 0 && d < v * JUMP_TIME * 0.5 + 0.15) return 'jump';
    }
  }
  return null;
}
