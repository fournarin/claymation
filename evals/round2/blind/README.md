# Blind reruns

A fresh agent got only the prompt and a copy of the skill as it is on this branch (no access to the repository,
round 1, or the hand-rebuilt scenes in `../scenes`), and followed SKILL.md the way round 1 did: render, look, fix,
at most 6 rounds. I graded the final renders with the same scale as round 1 (good / ok / weak).

| # | Prompt | Round 1 | Blind round 2 | Rounds | Time | Build s | Triangles | New skill parts it used | Note |
|---|---|---|---|---|---|---|---|---|---|
| 6 | Lighthouse on a rock, waves, night, 9:16 reel | weak | good | 6 (cap) | 19 min | 4.3 | 0.44 M | `kit.sea` (swells, shore foam, `heightAt` to time the spray), `paint` | The waves now read as a sea, with foam round the rocks and turning beams. The spray still looks like round balls and the rock is dark and plain. |
| 3 | Penguin sliding down an endless hill, small game | weak | ok | 6 (cap) | 19 min | 2.9 | 1.62 M | `kit.reach` (2.8 s ahead at the start on a phone, 1.3 s at top speed), the camera-behind rule | Playable on both shapes now. But the camera behind hides the face, much of the frame is still plain snow, and the hill barely reads as a slope. |
| 10 | Hot air balloon festival over hills, wide loop | ok, over budget | good | 5 | 11 min | 3.2 | 1.09 M | `paint` and `paintGeometry` (one envelope sculpted once, painted per balloon; fields painted on one hill), `op.folds` for the balloon on the ground | Inside the budget on its own (round 1: 20 s, 3.5 M). Clean fields, and the balloon on the ground reads as a half-filled balloon. The motion is a calm bob, and the middle hills are one smooth saturated band. |

Each folder has the scene the agent wrote and its final renders.
