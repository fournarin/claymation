// An experiment: the same scene with today's timing, and with the timing of somebody's hands. No scene and nothing in
// the kit changes. Open evals/timing/ in a browser to compare, see README.md.

// A small random number from 0 to 1, always the same for the same two whole numbers, so a loop closes and a film repeats.
export function dice(seed, n) {
  let h = Math.imul(seed + 1, 0x9e3779b1) ^ Math.imul(n + 1, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

// Which pose stands in front of the camera at each frame of the loop. Today that is 0, 1, 2, 3... An animator lets a quiet
// pose stand for two or three frames and never holds a fast one. `moves[f]` says how much moves from frame f to the
// next; the film keeps its length and every pose that follows a hold is on time again.
export function holds(moves, { seed = 1, share = 0.5, often = 0.75, longest = 3 } = {}) {
  const quiet = [...moves].sort((a, b) => a - b)[Math.floor((moves.length - 1) * share)], out = [0];
  for (let f = 1, held = 1; f < moves.length; f++) {
    const hold = held < longest && moves[f - 1] <= quiet && dice(seed, f) < often / held;
    out.push(hold ? out[f - 1] : f); held = hold ? held + 1 : 1;
  }
  return out;
}

const parts = (scene) => { const all = []; scene.traverse((o) => { if (o !== scene && !o.isLight && !o.isCamera) all.push(o); }); return all; };
const shape = (o) => [...o.position.toArray(), ...o.quaternion.toArray(), ...o.scale.toArray()];

// Plays the loop once without drawing it. Returns how much moves after each frame, and the pieces that a hand has to move.
export function watch(stage) {
  const n = Math.round(stage.meta.seconds * stage.meta.fps), all = parts(stage.scene), film = [];
  for (let f = 0; f <= n; f++) { stage.pose((f % n) / stage.meta.fps); film.push(all.map((o) => ({ at: shape(o), seen: o.visible }))); }
  const by = (f, i) => Math.max(...film[f + 1][i].at.map((v, k) => Math.abs(v - film[f][i].at[k])));
  const moved = new Set(all.filter((o, i) => film.some((_, f) => f < n && by(f, i) > 1e-6)));
  // A piece that rides on another moves with it: only the lowest one is picked up, and counts. Beating wings do not.
  const picked = [...moved].filter((o) => { for (let p = o.parent; p; p = p.parent) if (moved.has(p)) return false; return true; }), at = picked.map((o) => all.indexOf(o));
  return { moves: Array.from({ length: n }, (_, f) => Math.max(0, ...at.filter((i) => film[f][i].seen && film[f + 1][i].seen).map((i) => by(f, i)))), picked };
}

// Wraps a scene so that every pose puts the picked pieces down a hair away from where they should be. It is gone again before the
// scene works out the next pose, so it never adds up. Sideways and round only: nothing leaves the ground.
export function handled(mod, { seed = 1, slip = 0.012, turn = 0.014 } = {}) {
  const hand = { picked: [] }, off = [];
  // The angles are put back as angles: worked out again from a quaternion they can come back as another set for the same
  // turn, and a scene that then sets only one of them would flip the piece over.
  const back = () => { for (const [o, p, r] of off.splice(0)) { o.position.copy(p); o.rotation.copy(r); } };
  const scene = { meta: mod.meta, build: async (ctx) => {
    const live = (await mod.build(ctx)) || {};
    return { ...live, update(t, frame, clock) {
      back(); live.update?.(t, frame, clock);
      hand.picked.forEach((o, i) => {
        off.push([o, o.position.clone(), o.rotation.clone()]);
        const by = (k) => dice(seed + i * 7 + k, frame) * 2 - 1;
        o.position.x += by(0) * slip; o.position.z += by(1) * slip; o.rotateY(by(2) * turn); o.rotateZ(by(3) * turn * 0.6);
      });
    } };
  } };
  return { scene, hand };
}
