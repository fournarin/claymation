# Timing by hand: a comparison

Clay films made by people are uneven: a quiet pose stands a little longer, and a piece that was picked up never goes back to quite the same spot. Every scene here moves on an exact beat instead. This page plays one scene three ways, in step, so the difference can be judged by eye:

1. **Now**: every pose stands for one frame.
2. **Uneven holds**: a quiet pose may stand for two or three frames. A fast one never does, the film keeps its length, and the pose after a hold is on time again.
3. **Uneven holds and drift**: the same, and every piece that moves is put down a hair off, sideways or round.

Nothing in the kit or in any scene uses this. It is here to decide whether something like it should become a choice.

```bash
npx serve .          # in the root of this repo
```

Then open `/evals/timing/`, or `/evals/timing/?scene=bunny`. The scenes to compare are `lily-pond`, `bunny`, `snail-log` and `balloon-hill`.

The numbers to play with are in `timing.js`: `share`, `often` and `longest` for the holds, `slip` and `turn` for the drift. The same seed always gives the same film.

What it cannot do: characters that bend inside the clay (drawings, for one) are picked up whole, and the camera and the light stay steady.
