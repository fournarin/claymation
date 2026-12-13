# An eval of 10 prompts

I ran ten prompts through the claymation skill as a new user would. For each one I followed `skills/claymation/SKILL.md`: write a scene, render a still and a six-pose sheet, look at them (with zoomed crops), fix, and render again. I stopped when the checklist at the end of SKILL.md passed or after 6 rounds. I did not touch the kit (`assets/lib`) during the eval. Where the kit was the problem, I wrote it down below.

## Setup

- `npm run setup` and `npm test` on `main` went through cleanly: 28 tests, 28 passed. Node 24.14.1, npm 11.11.0, macOS.
- The skill was installed in a scratch folder outside the repo with `npx skills add fournarin/claymation`. It worked, and the installed copy matched `skills/claymation` byte for byte. `npm install` inside it built headless-gl without trouble.
- ImageMagick is not installed on this machine, so the `convert` crop that SKILL.md asks for failed. I made the zoomed crops with ffmpeg instead (more on this below).

## Results

Time is wall-clock minutes from starting the prompt to writing the final files, so it includes writing the scene. Build time and triangles come from `--stats` on the final scene.

| # | Prompt | Rating | Rounds | Time | Build s | Triangles | Note |
|---|---|---|---|---|---|---|---|
| 1 | Cat asleep on a windowsill, rain on the glass, 6 s loop | ok | 5 | 7.2 min | 4.3 | 0.21 M | Reads as a cat asleep by a rainy window, but the body is a long featureless loaf and the drops on the glass are small enough to miss. |
| 2 | Bread rising in a little oven, bakery hero | ok | 5 | 5.8 min | 2.2 | 0.33 M | The oven and the rise read clearly, but it is a plain dome on a big slab, more toy than appetising, with dark edge lines round the crumb. |
| 3 | Penguin sliding down an endless hill, small game | weak | 6 (cap) | 7.5 min | 2.0 | 1.38 M | Plays, and reads as a clay penguin game on a wide screen, but much of the frame is empty snow and on a phone you see under half a second of the run ahead. |
| 4 | Red fox curled under a tree, autumn leaves, 4K still | ok | 4 | 3.6 min | 1.5 | 1.79 M | Warm and readable with real depth, but the fox is a smooth orange lump with no paws and its face is small even at 4K. |
| 5 | Tiny robot watering a plant, 4 s loop, square | good | 4 | 2.8 min | 1.4 | 0.22 M | Clear, likeable motion (wind-up, pour, hop, blink); the water reads as a string of beads rather than a stream. |
| 6 | Lighthouse on a rock, waves, night, 9:16 reel | weak | 6 (cap) | 6.0 min | 3.4 | 0.36 M | The lighthouse and its turning beam read well, but the waves look like white sausages sliding over a flat blue floor, not waves rolling in. |
| 7 | Ramen with steam, chopsticks lifting noodles, 3 s loop | good | 3 | 4.2 min | 5.0 | 0.52 M | Clear and appealing; the chopsticks float in with no hand and the pork swirl looks a little like a cinnamon roll. |
| 8 | Snail racing a turtle across a garden path, 5 s loop | ok | 5 | 5.2 min | 2.4 | 0.87 M | Reads as a race (bunting, the lead swapping), but the lawn is flat green and when they are level the snail hides most of the turtle. |
| 9 | Birthday cake, flickering candles, still, studio light | good | 5 | 3.3 min | 3.0 | 0.62 M | A clean, cheerful cake that reads at once; it took three rounds before the flames looked like flames and the strawberries like strawberries. |
| 10 | Hot air balloon festival over hills, wide loop | ok | 6 (cap) | 13.3 min | 20.3 | 3.52 M | Reads as a balloon festival at a glance, but the field edges on the hills are ragged, the balloon on the ground looks like an airship, and it is far over the budget. |

Ratings: 3 good, 5 ok, 2 weak. Three prompts hit the 6-round cap. On the lighthouse the waves never got good. On the penguin game the framing never got good. The balloon scene ended over the build-time and triangle budget.

Files:

- `results/`: the final full HD still for every prompt (`--still`, `--size fullhd`, `--ss 3`) and a 640 px WebP for every loop. Prompt 4 also has `fox-autumn-4k.png` (3840x2160). Prompt 5 also has the square original, `robot-plant-square.png`. Prompt 6 also has the reel original, `lighthouse-night-reel.png`. The penguin WebP is a 12 s autopilot run, not a loop. The cake is a still, so it has no WebP.
- `scenes/`: one scene file per prompt. `scenes/penguin-slide/` holds the game: `logic.js`, `logic.test.mjs` (7 tests, all pass), `scene.js` and `index.html`. `scenes/bakery-page/index.html` is the hero page for prompt 2. Like the skill's own page templates, both pages expect the kit's `lib/` and `stage/` folders copied next to them.
- `demo/`: every render of prompt 1, round by round, for the demo clip (see the end).

## What went wrong on the first render

These are the checklist items that failed on round 1, plus anything else that was plainly wrong.

1. **Cat.** No sculpting faults: there was a gap between tail and body. Framing: the cat was small in the frame. Colour: a saturated orange. Depth: nothing in front, and the trees outside floated with no ground under them. The drops on the glass looked like plastic pins.
2. **Bread.** The loaf sat dark and hidden inside the oven mouth. The table plane z-fought the sweep floor and left a ragged edge (depth artefacts). Colour: cream on cream. The brick arch stood off the dome. The peel read as a ladle and the flour sack as an urn. The tall frame had an empty floor.
3. **Penguin.** Colour: the snow went beige under the `morning` preset. Framing: the penguin was small. Snow lumps looked like obstacles. The far hills floated. The fish and logs were too small to read.
4. **Fox.** Depth, and the brief itself: the fox was not "in leaves", because the leaves were sparse and read as coins. The tail tip was huge and the ears were fully dark. The body looked like smooth plastic. The foreground was out of frame. The far trunks looked like CG pillars.
5. **Robot.** The water ran upward out of the can. The arm crossed the chest and the can read as a claw. The wall behind was empty (depth, framing).
6. **Lighthouse.** The beam was a flat, hard-edged wedge. The waves were thin foam lines. The moon was out of frame. The foam ring round the rock had sunk under the sea plane.
7. **Ramen.** The eggs showed their white backs instead of the cut face. The steam was opaque white balls that looked like dumplings. The chopsticks ran out of the top of the frame.
8. **Snail and turtle.** The bunting flags did not appear at all: I had built them from `sd.cone`, see problem 4 below. The snail was as big as the turtle and covered it. The number bibs misread. Colour: the lawn was too saturated. White flecks showed where the sweep floor poked through the lawn. Depth: the bottom 40% of the frame was empty grass.
9. **Cake.** The piped border was a row of separate balls. The flames were pale pink, not yellow. The strawberries read as tomatoes. The bow on the present was missing.
10. **Balloons.** A band of sky showed under the middle hills, because nothing joined the rows of hills. Fog washed out the middle row. The foreground was empty. The tent roof came out flat, again because of `sd.cone`.

## Top 5 problems, most frequent first

1. **The zoom step needs a tool that isn't there (10 of 10 prompts).** SKILL.md tells you to crop with ImageMagick `convert`. ImageMagick isn't a dependency, isn't checked by setup, and wasn't installed here. On recent ImageMagick the command is `magick` anyway. Every prompt hit this at the zoom step. ffmpeg worked (`ffmpeg -i in.png -vf "crop=400:300:600:200,scale=iw*2:ih*2" zoom.png`), but only because it happened to be installed. *Change:* `skills/claymation/SKILL.md:93`. Either add a `--crop x,y,w,h` option to `scripts/render.mjs` so the kit can zoom by itself, or list both commands and say which one is needed.

2. **Looping renders repeat some frames and skip others (8 of 10: every loop).** `skills/claymation/assets/lib/claystage.js:34` wraps time with `((seconds % meta.seconds) + meta.seconds) % meta.seconds`. That loses a little precision, so a time exactly on a frame boundary floors to the frame before. For a 6 s loop at 12 fps, 24 of the 72 frames come out as a copy of the previous pose and 24 poses never appear. It was 16 of 48 for 4 s, 12 of 36 for 3 s and 20 of 60 for 5 s. `--still 1/12` shows frame 0. The checklist's own loop test (`--still <seconds minus 1/12>`, SKILL.md:116) compares the wrong frame. Nothing fails loudly; the motion just stutters. I worked around it by adding 0.001 s to every time I checked. *Change:* `claystage.js:34`. Work in whole frames (`Math.round(seconds * fps) % (meta.seconds * fps)`), or add a small epsilon before flooring.

3. **The first render leaves empty floor or empty frame edges (8 of 10).** Cat, bread, penguin, fox, robot, ramen, snail and balloons all failed Framing or Depth on round 1. Usually it was a strip of empty floor across the bottom, or a subject too small in the frame. The penguin game never recovered in the tall shape. The advice exists ("Fill the frame", "Foreground for free" in set-light-lens.md), but it sits in a reference file. The checklist item only says what is wrong, not what to do. `kit.frame` also has a `tallDir` and a `tallFov` but no `tallTarget` or `tallWidth`, so every scene grows an `aspect >= 1 ? a : b` ternary. *Change:* `skills/claymation/SKILL.md:119` (and `:115`). Fold the two concrete fixes into the checklist line: clone props big into the bottom corners, and raise the camera or lower the target until the floor strip is gone. Add `tallTarget` and `tallWidth` to `frame()` at `skills/claymation/assets/lib/claykit.js:617`.

4. **`sd.cone` is not a cone (4 of 10).** `skills/claymation/assets/lib/claykit.js:58` builds it as a tapered capsule whose base is a ball of radius `rb`, centred `rb/2` above `cy`. When the base is wide compared with the height you get a ball, not a cone. Even a tall cone bulges below its base. This made the lighthouse roof squat, the party hat bulge at the bottom and the tent roof flat, and it made the bunting flags vanish (I had intersected a cone with a thin box). shapes.md:15 describes it as "rounded cone from the base at `cy` up `h`" and suggests it for spikes and tree tops, so you only find out from the render. *Change:* `claykit.js:58`. Write a real rounded cone SDF (a capped cone with a small rounding radius). At least fix the description at `skills/claymation/references/shapes.md:15` to say it is a capsule, and that the base sticks out below `cy` by `rb/2`.

5. **No guidance for things that give off light (3 of 10).** Candle flames, the lighthouse beam and the oven glow all took extra rounds. An emissive material with intensity above about 1 goes pale pink or white under the tone mapping. My first flames were salmon pink, and the loaf in the oven mouth stayed dark. A beam made as a plain transparent cone is a hard flat wedge. What worked: a `MeshBasicMaterial` with `toneMapped: false` and vertex colours graded from a pale root to an orange tip; additive blending with the fade baked into vertex colours (black adds nothing) for beams and halos; and a warm `PointLight` placed inside the opening for the oven. None of this is in the references. *Change:* `skills/claymation/references/set-light-lens.md:48`. The night row already says "add warm PointLights in windows or lamps". Add a short "Flames, glows and beams" section next to it with the three recipes above.

## Other things I noticed

- `SKILL.md:50` says a scene "can live anywhere", but outside a folder whose package.json has `"type": "module"`, Node prints a MODULE_TYPELESS warning on every render. I added a one-line `package.json` to the scenes folder to quiet it.
- The same line says a scene has "no imports of its own", but the game pattern in `references/web-and-games.md` has `scene.js` import `logic.js`. Both work; the sentence is just too strong.
- `assets/scenes/breakfast.js:146` and `:158` (steam at `t * 0.45`, yolk wobble on `sin(frame * 1.7)`) do not close over its 3 s loop. That breaks the loop rule in `references/motion.md`, in the example people copy from.
- Page overrides replace whole objects (`claystage.js:19` is a shallow spread). Passing `overrides: { lens: { blur: 2 } }` drops `focus` and `band`, so the bakery page had to repeat every lens field.
- `--stats` warnings fired twice. The fox had 553 meshes, over the 400 draw-call line, from cloned leaves. The balloons took 20 s to build with 3.5 M triangles. Even after I lowered the hill detail it stayed far over the budget the checklist sets (about 6 s and 2 M), and I hit the round cap before finding what else was heavy. The warning text says "lower detail on big flat pieces" but doesn't say which pieces cost the most; a per-piece breakdown in `--stats` would have saved a round.
- Thin skins with stripe patterns (field strips on the hills, the striped tent roof) come out with ragged, torn edges at normal detail. Splitting a shape into two complementary slices, the way the balloon example does, gave clean seams every time. shapes.md could say so.
- The `morning` preset turned white snow beige. Snow needed a custom cool light array.

## Demo clip material (prompt 1)

`demo/` holds every render of prompt 1, the cat on the windowsill, in order:

- `cat-round1.png` to `cat-round5.png`: the still from each round (1920x1080).
- `cat-round1-sheet.png` to `cat-round5-sheet.png`: the six-pose sheet from each round.
- `cat-round3-zoom-*.png` to `cat-round5-zoom-*.png`: the zoomed crops I judged from (face, drops on the glass).
- `cat-final.png` and `cat-final.webp`: the delivered full HD still and the 640 px loop.

Round by round:

1. Round 1 has a small, plain orange cat on a bare sill. Round trees float outside with no ground, and the wool ball reads as a rattle.
2. Round 2 makes the cat larger with tabby stripes. It adds curtains, a mug in the foreground, a proper wool ball, and a hedge with trees on trunks outside.
3. Round 3 curls the cat up, head on its paws and tail wrapped round the front, and gives the wool a loose strand.
4. Round 4 brings the camera lower and closer, so the cat fills more of the frame.
5. Round 5 makes small fixes to the face and to the drops on the glass. It matches the final.

The biggest jump is from round 1 to round 2. Rounds 3 to 5 are small changes, so the clip may want to hold longer on the first two.
