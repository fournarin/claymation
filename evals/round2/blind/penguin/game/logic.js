// Slide! The rules for a penguin belly-sliding down an endless snowy hill. Plain JavaScript, no three.js, so
// it can be tested in node and the clay scene only draws what this says.
//
// The run is measured in `s`, distance down the slope (0 at the start, growing). There are three lanes at
// x = -LANE, 0, +LANE. Every GAP along the slope there is a row of obstacles: pine trees and rocks fill some
// lanes (steer round them), and now and then a log lies across all three (jump it). Fish lie in the free
// lanes between rows. Speed grows from V0 to VMAX. Score is metres slid plus FISH points per fish.

export const LANE = 1.25;        // lane spacing
export const LANES = [-1, 0, 1];
export const V0 = 6;             // starting speed, units per second
export const VMAX = 13;          // top speed
export const ACC = 0.12;         // speed gained per second
export const GAP = 8;            // distance between obstacle rows
export const FIRST = 22;         // distance of the first row (time to settle in)
export const LANE_T = 0.2;       // seconds to slide over one lane
export const JUMP_T = 0.6;       // seconds in the air
export const JUMP_H = 0.75;      // height of a jump
export const HIT = 0.55;         // a tree or rock within this x of the penguin hits it
export const CLEAR = 0.3;        // a jump this high clears a log
export const FISH = 10;          // points per fish

// mulberry32: a small seeded random, so a seed always builds the same hill.
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Distance slid after `tau` seconds of play: speed rises linearly to VMAX, then holds.
const TCAP = (VMAX - V0) / ACC;
export const speedAt = (tau) => (tau <= 0 ? V0 : Math.min(VMAX, V0 + ACC * tau));
export const distAt = (tau) => {
  if (tau <= 0) return 0;
  if (tau <= TCAP) return V0 * tau + 0.5 * ACC * tau * tau;
  return V0 * TCAP + 0.5 * ACC * TCAP * TCAP + VMAX * (tau - TCAP);
};

// Row k of the hill for a seed. Each row is { k, s, kind, lanes: [obstacle per lane or null], fish: [lane, s] }.
// kind 'block': trees and rocks in one or two lanes. kind 'log': one log across the whole slope.
// Fairness: every row leaves a way through, a block row always leaves free a lane next to (or on) a lane
// that was free in the row before, so it is never more than one lane-change away, and the row after a log
// is open on the middle lane, so a landing penguin needs no long dash.
const rowCache = new Map();
export function makeRow(k, seed = 1) {
  const key = seed + ':' + k;
  if (rowCache.has(key)) return rowCache.get(key);
  let row;
  if (k < 0) row = { k, s: FIRST + k * GAP, kind: 'none', lanes: [null, null, null], free: [0, 1, 2], fish: [] };
  else {
    const prev = makeRow(k - 1, seed);
    const r = rng(seed * 7919 + k * 104729 + 17);
    const level = Math.min(k / 40, 1);
    const s = FIRST + k * GAP;
    const logChance = k < 3 || prev.kind === 'log' ? 0 : 0.12 + level * 0.08;
    if (r() < logChance) {
      row = { k, s, kind: 'log', lanes: ['log', 'log', 'log'], free: [], fish: [] };
    } else {
      // Lanes reachable from the previous row's free lanes (one step at most).
      const from = prev.kind === 'log' ? [1] : prev.free;
      const near = [0, 1, 2].filter((l) => from.some((f) => Math.abs(f - l) <= 1));
      const keep = near[Math.floor(r() * near.length)];
      const blocked = r() < 0.35 + level * 0.4 ? 2 : 1;
      const others = [0, 1, 2].filter((l) => l !== keep);
      if (others.length > 1 && r() < 0.5) others.reverse();
      const lanes = [null, null, null];
      for (let n = 0; n < blocked; n++) lanes[others[n]] = r() < 0.55 ? 'tree' : 'rock';
      if (prev.kind === 'log') lanes[1] = null;
      row = { k, s, kind: 'block', lanes, free: [0, 1, 2].filter((l) => !lanes[l]), fish: [] };
    }
    // A short line of fish halfway to the next row, in a lane that is free there.
    if (r() < 0.6) {
      const l = row.kind === 'log' ? 1 : row.free[Math.floor(r() * row.free.length)];
      for (let j = 0; j < 3; j++) row.fish.push({ lane: l, s: s + GAP * 0.35 + j * 0.9, id: k * 10 + j });
    }
    row.seed = r();
  }
  rowCache.set(key, row);
  return row;
}
export const rowIndexAt = (s) => Math.floor((s - FIRST) / GAP);

const smooth = (p) => p * p * (3 - 2 * p);

export class Game {
  constructor(seed = 1) { this.seed = seed; this.reset(0); }
  row(k) { return makeRow(k, this.seed); }

  reset(t) {
    this.state = 'ready';          // ready -> playing -> over
    this.t0 = null;                // game clock when play began
    this.t = t;
    this.s = 0;                    // distance slid
    this.lane = 1;                 // target lane index 0..2
    this.laneFrom = 1; this.laneAt = -9;   // lane change in progress: from lane, start time
    this.jumpAt = null;            // start time of the current jump
    this.queued = null;            // a press made mid-jump or mid-change, used as soon as it can be
    this.fish = 0; this.got = new Set();
    this.overAt = null; this.cause = null;
    this.lastS = 0;
  }

  get score() { return Math.floor(this.s) + this.fish * FISH; }
  playTime(t) { return this.t0 == null ? 0 : t - this.t0; }
  speed(t = this.t) { return this.state === 'playing' ? speedAt(this.playTime(t)) : this.state === 'over' ? 0 : 0; }

  // x of the penguin at time t (lane slides are smoothstepped).
  x(t = this.t) {
    const p = Math.min(Math.max((t - this.laneAt) / LANE_T, 0), 1);
    return (this.laneFrom + (this.lane - this.laneFrom) * smooth(p) - 1) * LANE;
  }
  height(t = this.t) {
    if (this.jumpAt == null) return 0;
    const p = (t - this.jumpAt) / JUMP_T;
    return p >= 1 || p < 0 ? 0 : Math.sin(p * Math.PI) * JUMP_H;
  }
  changing(t) { return t - this.laneAt < LANE_T; }
  airborne(t) { return this.jumpAt != null && t - this.jumpAt < JUMP_T; }

  // 'left' | 'right' | 'jump'. Any press starts a ready game. Returns true when the press was taken.
  input(cmd, t) {
    if (this.state === 'over') return false;
    if (this.state === 'ready') { this.state = 'playing'; this.t0 = t; if (cmd === 'start') return true; }
    return this.#act(cmd, t, true);
  }

  #act(cmd, t, canQueue) {
    if (cmd === 'jump') {
      if (this.airborne(t)) { if (canQueue) this.queued = cmd; return canQueue; }
      this.jumpAt = t; return true;
    }
    if (cmd === 'left' || cmd === 'right') {
      const to = this.lane + (cmd === 'left' ? -1 : 1);
      if (to < 0 || to > 2) return false;
      if (this.changing(t)) { if (canQueue) this.queued = cmd; return canQueue; }
      this.laneFrom = this.lane; this.lane = to; this.laneAt = t; return true;
    }
    return false;
  }

  // Advance to time t. Call once per frame with increasing t.
  step(t) {
    this.t = t;
    if (this.state !== 'playing') return;
    this.lastS = this.s;
    this.s = distAt(this.playTime(t));
    if (this.jumpAt != null && !this.airborne(t)) this.jumpAt = null;
    // Everything crossed since the last step.
    for (let k = Math.max(0, rowIndexAt(this.lastS) - 1); k <= rowIndexAt(this.s); k++) {
      const row = this.row(k);
      for (const f of row.fish) if (f.s > this.lastS && f.s <= this.s && !this.got.has(f.id) && Math.abs(this.x(t) - (f.lane - 1) * LANE) < 0.6) { this.got.add(f.id); this.fish++; this.lastFish = t; }
      if (row.s > this.lastS && row.s <= this.s) {
        if (row.kind === 'log' && this.height(t) < CLEAR) return this.#end(t, 'log');
        if (row.kind === 'block') {
          const x = this.x(t);
          for (let l = 0; l < 3; l++) if (row.lanes[l] && Math.abs(x - (l - 1) * LANE) < HIT) return this.#end(t, row.lanes[l]);
        }
      }
    }
    if (this.queued) { const q = this.queued; if (this.#act(q, t, false)) this.queued = null; }
  }

  #end(t, cause) { this.state = 'over'; this.overAt = t; this.cause = cause; this.queued = null; this.jumpAt = null; }

  // What the scene needs to draw the penguin: x, s along the slope, y above the snow, lean (radians, into a
  // turn), how far through a jump (0..1, or 0 when grounded), and time since a crash.
  pose(t = this.t) {
    const dx = this.changing(t) ? (this.lane - this.laneFrom) : 0;
    const p = this.changing(t) ? (t - this.laneAt) / LANE_T : 1;
    return {
      x: this.x(t), s: this.s, y: this.height(t),
      lean: dx * Math.sin(p * Math.PI) * 0.45,
      air: this.airborne(t) ? (t - this.jumpAt) / JUMP_T : 0,
      speed: this.speed(t),
      crash: this.state === 'over' ? t - this.overAt : null,
    };
  }
}

// A simple player for the demo: steer to a lane that is free at the next row (fish if it can), jump logs.
export function autopilot(game, t) {
  if (game.state === 'ready') return 'start';
  if (game.state !== 'playing') return null;
  const v = game.speed(t), s = game.s;
  let k = rowIndexAt(s) + 1; if (k < 0) k = 0;
  let row = game.row(k);
  if (row.s - s > v * 1.4) {
    // Nothing close: drift towards fish ahead, if their lane is safe at the next row.
    const f = game.row(k - 1).fish.find((f) => f.s > s && !game.got.has(f.id));
    if (f && (row.kind === 'log' || !row.lanes[f.lane]) && f.lane !== game.lane && !game.changing(t)) return f.lane < game.lane ? 'left' : 'right';
    return null;
  }
  if (row.kind === 'log') return row.s - s < v * JUMP_T * 0.5 && !game.airborne(t) ? 'jump' : null;
  if (!row.lanes[game.lane] || game.changing(t)) return null;
  const free = row.free.slice().sort((a, b) => Math.abs(a - game.lane) - Math.abs(b - game.lane));
  return free[0] < game.lane ? 'left' : 'right';
}
