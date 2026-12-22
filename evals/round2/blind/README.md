# Blind reruns

A fresh agent got only the prompt and a copy of the skill as it is on this branch (no access to the repository,
round 1, or the hand-rebuilt scenes in `../scenes`), and followed SKILL.md the way round 1 did: render, look, fix,
at most 6 rounds. I graded the final renders with the same scale as round 1 (good / ok / weak).

| # | Prompt | Round 1 | Blind round 2 | Rounds | Time | Build s | Triangles | New skill parts it used | Note |
|---|---|---|---|---|---|---|---|---|---|
| 6 | Lighthouse on a rock, waves, night, 9:16 reel | weak | good | 6 (cap) | 19 min | 4.3 | 0.44 M | `kit.sea` (swells, shore foam, `heightAt` to time the spray), `paint` | The waves now read as a sea, with foam round the rocks and turning beams. The spray still looks like round balls and the rock is dark and plain. |
| 3 | Penguin sliding down an endless hill, small game | weak | ok | 6 (cap) | 19 min | 2.9 | 1.62 M | `kit.reach` (2.8 s ahead at the start on a phone, 1.3 s at top speed), the camera-behind rule | Playable on both shapes now. But the camera behind hides the face, much of the frame is still plain snow, and the hill barely reads as a slope. |
| 10 | Hot air balloon festival over hills, wide loop | ok, over budget | good | 5 | 11 min | 3.2 | 1.09 M | `paint` and `paintGeometry` (one envelope sculpted once, painted per balloon; fields painted on one hill), `op.folds` for the balloon on the ground | Inside the budget on its own (round 1: 20 s, 3.5 M). Clean fields, and the balloon on the ground reads as a half-filled balloon. The motion is a calm bob, and the middle hills are one smooth saturated band. |
| 4 | Red fox curled under a tree, autumn leaves, 4K still | ok | good | 6 (cap) | 12 min | 5.7 | 0.75 M | `kit.critter` (curl, fox ears, brush tail) | A real fox face three-quarters to the camera, ears, white chin and tail tip. The leaves read as beans and the tree is only a trunk. |
| 1 | Cat asleep on a windowsill, rain, 6 s loop | ok | ok | 6 (cap) | 16 min | 1.3 | 0.23 M | `kit.critter` (loaf, stripes), `op.folds` for the curtains | The cat now has a face, ears, paws and a tabby coat, but its white bib had staircase edges and the shut-eye paint was a box (both fixed in the kit after this run). The rain still reads as pins on strings. |
| 8 | Snail racing a turtle, 5 s loop | ok | good | 6 (cap) | 21 min | 2.3 | 1.36 M | `kit.overlap`, run over all 60 frames (0.76 on the first render, 0.28 at the end) | Both racers read the whole way, and the turtle's shell is painted in plates. The dust puffs look like floating pebbles and the wide path is empty. |
| 2 | Bread rising in a little oven, bakery hero | ok | ok | 6 (cap) | 20 min | 5.6 | 0.51 M | `kit.baked` (loaf, buns, shelf loaves) | Much more appealing: a red toy oven, door open, a browned loaf, buns in front. But it is still more toy than appetising, and there is a sawtooth shadow on the oven's back wall. |

Each folder has the scene the agent wrote and its final renders.

## Tally

On these seven prompts: round 1 had 0 good, 5 ok and 2 weak. The blind round 2 has 4 good, 3 ok and 0 weak.
With the three prompts round 1 already rated good (not rerun), all ten stand at 7 good, 3 ok, 0 weak.

Every agent found and used the new parts of the skill without being told about them. The fox and cat agents
both reported the same fault in `critter` (stair-stepped paint edges), which is fixed in this branch. Two
agents noted that a 640 px WebP takes 3 to 8 minutes on a machine with no GPU, while SKILL.md says renders take
seconds.
