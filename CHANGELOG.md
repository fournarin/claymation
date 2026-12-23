# Changelog

## Unreleased

### Added
- **A fresh pair of eyes on a part you doubt.** Step 4 of SKILL.md now lets the agent show a reviewer that has seen nothing the still and one yes-or-no question about a part it is unsure of. In a test on old renders (`evals/fresh-eyes/`) it saw a known flaw when the question named it, but it is not a way to find flaws nobody suspected: with questions written from the prompt alone it caught 1 of 6. Idea from u/WillowFar6967 on r/ClaudeCode.

## 1.3.0 (2026-12-23)

Most of this release comes from a second round of evals: the five prompts that came out "ok" and the two that came out "weak" were run again, the causes went into the kit and the skill, and then fresh agents redid all seven from the prompt alone. Those seven went from 0 good, 5 ok and 2 weak to 4 good, 3 ok and none weak. Everything is in `evals/round2/`, including the blind runs and what still looks wrong.

### Added
- **The sea.** `kit.sea()` is a stretch of water made of long swells that lean and break, with foam on the crests and round the shores you give it. It loops cleanly, and `heightAt(x, z, t)` tells a boat or a buoy where the surface is. The lighthouse eval, which had a flat sheet for a sea, uses it.
- **Four-legged animals.** `kit.critter()` builds a cat, a fox, a dog, a mouse or a bear cub standing, curled up or as a loaf, with a choice of ears, muzzle and tail, open or closed eyes, coat, belly, points and stripes. The cat and fox evals were rebuilt on it, and blind agents picked it up on their own.
- **Colour in patches.** `piece(..., { paint })` and `kit.paintGeometry()` colour a piece by position and normal, so a belly, a stripe or a scorched crust is paint on one shape and not a second shape on top.
- **Baked food.** `kit.baked()` paints a dark crust, pale sides, a scored cut and a dusting of flour on bread, buns and pies.
- `op.folds()` creases a shape in soft folds, for cloth, a sack, or a balloon lying on the grass.
- `kit.reach()` measures how far ahead the camera can see along a track, and the docs give the rule for a runner game: two seconds ahead at the starting speed, one at top speed, on a phone as well as a wide screen. The penguin game went from 1.2 s to 3.3 s of look-ahead on a phone.
- `kit.overlap()` says how much of one character the one in front hides. The snail used to hide 61% of the turtle in the race eval; now 13%. There is a line for it in the skill's checklist.
- `render.mjs --stats` shows how big each piece's sculpting cells are on screen, and lists the pieces whose detail is finer than the screen can show. The balloon eval took 26 s and 3.5 M triangles to build; trimming what the list pointed at brought it to 4 s and 1.7 M.
- `npm run bench` (`scripts/bench-build.mjs`): each scene's build time and a digest of its geometry, to show a speed change moved no vertex.
- **A rainy light.** `light: 'rainy'` is cool, soft and a little dim, for wet days and grey skies; it suits a blue-grey backdrop. It sits beside `studio`, `morning`, `golden`, `overcast` and `night` in `kit.LIGHTS`, the playground's picker, `?light=` links and the `LightName` type. Thanks [@flaviomartil](https://github.com/flaviomartil) (#14).
- **Sound in Pad Hop.** A soft plop for each hop, a splash when the frog misses a pad and a thud when the run ends any other way, all made in Web Audio with no sound files. A sound button (or <kbd>M</kbd>) mutes it, and the choice is remembered. Thanks [@flaviomartil](https://github.com/flaviomartil) (#13).
- A test that fails when a new light preset is missing from the playground, the link loader or the types.

### Changed
- **Scenes build about 40% faster, with the same clay.** `sculpt()` no longer allocates in the loops that visit every grid cell, and the value noise behind lumps and dents makes no closures per sample. Every vertex, normal, colour and index is byte for byte what it was: on the example scenes and the eval scenes, build time went from 29.0 s to 17.0 s and from 60.5 s to 35.6 s in total on one Linux CPU, and the geometry digests did not change.
- The README links the playground and the evals.
- `.claude-plugin/plugin.json` carries the package version again; it had stayed at 1.0.0.

## 1.2.0 (2026-12-13)

### Changed
- `sd.cone` is now a real cone: a flat base at `cy`, straight sides, rounded edges (new optional `r`). It used to be a tapered capsule whose round base bulged below `cy` and wider than `rb`, so tent roofs and hats came out as blobs. The old shape is still there as `sd.drop`, and the bundled scenes use it, so they look exactly as before.

### Fixed
- Loops no longer repeat and skip frames. Wrapping time into the loop with floating point landed some frames a hair before their boundary, so a third of the frames of a 12 fps loop were shown twice while their neighbours never appeared (and some at 15 and 30 fps even without wrapping). Every clip and the gallery were affected; they play smoothly now.
- The breakfast scene's steam and yolk now go round a whole number of times in the loop, so it no longer jumps where it wraps.
- A page that overrides one lens or set option (`overrides: { lens: { blur: 2 } }`) keeps the scene's other options instead of losing them.

### Added
- The playground can save the scene you are editing as a GLB model.
- **Glows, beams and flames.** `kit.glow()` is a material for visible light: added on top and fading out at its outline, so a cone reads as a soft beam and a sphere as a halo. A new section in `set-light-lens.md` gives the recipes for flames (unlit, colours at most 1), the light they throw, and beams.
- `render.mjs --crop x,y,w,h` zooms into a box of a still, drawn at `--ss` times the size, in place of ImageMagick. `--still end` shoots the last frame of the loop. `--loopcheck` measures whether a loop jumps where it wraps.
- `render.mjs --stats` lists the pieces that take longest to sculpt and draw the most triangles, with their colour and position.
- `kit.frame()` takes `tallTarget`, `tallWidth` and `tallHeight`, so a phone can show the heart of a wide scene.
- Notes in the skill for things a first render usually gets wrong: empty edges and floor, white going beige under warm light, torn stripes on thin skins.
- `evals/`: ten prompts run through the skill from scratch, with every round, the scores and what went wrong. The fixes in this release come from it.

## 1.1.0 (2026-12-13)

### Fixed
- Pieces cut by their bounds (a foot pressed flat on the floor, a bowl cut level) are now closed with a flat face. They used to be open underneath, which showed as a ring in the shadow when a piece lifted off the floor.
- The lens blur no longer breaks small bright spots, like the highlight on a bead eye, into a grid of dots. It now takes 17 taps instead of 7 at the same blur size.
- Small nicks in the clay surface have softer edges, so they read as dents rather than stamped marks.
- The starter scene: the bird's head stays in focus through the hop, the snail shell is a real rolled spiral, and the mushroom's spots are pressed into the cap instead of hovering above it.

### Added
- **Use it without an agent.** The kit is an npm package, `claymation`, with TypeScript types: `import { text, piece, createStage } from 'claymation'`, `mountStage` from `claymation/mount`, and `npx claymation scene.js --webp` for the renderer. three stays a peer dependency at 0.162.
- **Export to GLB and OBJ.** `render.mjs --glb` writes the pieces with their colours, baked shadow and clay finish, the scene's camera, and the loop as stop-motion keyframes that play on twos in Blender or any glTF viewer. `--at` exports one pose, `--obj` one pose with the colours baked into the vertices, `--set` brings the backdrop and `--scale` sets the size in metres. In the browser: `toGLB()` and `toOBJ()` from `clayexport.js`.
- **Words and logos in clay.** `text()` rolls letters from coils (or cuts them from a slab), one mesh per letter so each can move; `logo()` turns any SVG path into a clay slab. New scene `clay-letters.js` and a gallery entry.
- `stage.pose(t)` poses a scene without rendering it.
- Tests for letters and logos, for exporting real scenes, and for the package's files and types.
- Tests for closed meshes, a test workflow on Node 22 and 24, issue templates, and this changelog.

## 1.0.0 (2026-12-13)

First release. See the [release notes](https://github.com/fournarin/claymation/releases/tag/v1.0.0).
