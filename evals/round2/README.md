# Round 2: the two weak prompts and the one over budget

Round 1 (`../README.md`) rated two prompts weak, and both for the same kind of reason: the skill had no tool or
rule for the thing that went wrong, so six rounds of looking and fixing could not get there. Round 2 adds those
to the skill, then rebuilds the two scenes with them. It also takes the balloon festival, which was rated ok
but ended far over the web budget.

These are not blind reruns. I changed the round 1 scene files by hand, using only what the skill now says. A
blind rerun (a fresh agent, the prompt, and nothing else) is still to do.

| # | Prompt | Round 1 | Cause | What changed in the skill | Round 2 |
|---|---|---|---|---|---|
| 6 | Lighthouse on a rock at night, waves crashing, beam turning | weak | No way to make waves. Coils laid on a flat slab read as white sausages on a floor. | `kit.sea()`: one slab pushed up into two or three swells that travel a whole number of wavelengths per loop, foam on the crests and round the rocks, `heightAt(x, z, t)` to float things or time a splash. "Waves and the sea" recipe in `references/shapes.md`, one line in SKILL.md. | Real swells with foam, spray timed to the big crest reaching the rock. Loop closes (`--loopcheck` 1.0x). |
| 3 | Penguin sliding down an endless hill, small game | weak | A side-scroller on a tall phone shows about 1 s ahead, and nothing in the skill measures it. | `kit.reach(camera, from, along)` gives the distance the camera sees ahead. "Frame the run for a phone too" in `references/web-and-games.md`: on tall screens move the camera behind the player; aim for 2 s at the starting speed and over 1 s at top speed. | Phone: 3.85 to 10.5 units ahead (1.2 s to 3.3 s at the start, 0.6 s to 1.6 s at top speed). Wide: 4.25 to 7.4 units (1.3 s to 2.3 s, 0.65 s to 1.1 s). |
| 10 | Hot air balloon festival over hills, wide loop | ok, over budget | Every colour was its own piece, and each piece samples its whole bounds: one hill with field and hedge skins cost four hills, and the same balloon was sculpted eight times. `--stats` named the heavy pieces but not why. | `paint` on `piece()` and `paintGeometry()` colour one sculpt in patches. `--stats` shows each piece's cell size on screen in pixels and lists pieces sculpted finer than the screen. SKILL.md's budget line gives the order to fix things in. | Build 26 s to 4 s and 3.49 M to 1.71 M triangles (both measured in this container), now inside the budget. Fields meet with no gap. The balloon lying on the ground still looks like an airship. |

![lighthouse](compare-lighthouse.jpg)
![penguin on a phone](compare-penguin-phone.jpg)
![balloons](compare-balloons.jpg)

`scenes/` has the three rebuilt scenes and `results/` their stills and WebPs (`penguin-slide-phone.webp` is a
12 s autopilot run at 9:16). The look-ahead numbers come from `kit.reach` at 4 s of play, at the penguin's height,
along the run.

Still open from round 1: the other four prompts rated ok were not redone, and no prompt has had a blind rerun.
