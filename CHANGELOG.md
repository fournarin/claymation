# Changelog

## Unreleased

### Changed
- **Scenes build about 40% faster, with the same clay.** `sculpt()` no longer allocates in the loops that visit every grid cell, and the value noise behind lumps and dents makes no closures per sample. Every vertex, normal, colour and index is byte for byte what it was: on the example scenes and the eval scenes, build time went from 29.0 s to 17.0 s and from 60.5 s to 35.6 s in total on one Linux CPU, and the geometry digests did not change.

### Added
- `npm run bench` (`scripts/bench-build.mjs`): each scene's build time and a digest of its geometry, to show a speed change moved no vertex.

## 1.3.0 (2026-12-22)

### Added
- **A rainy light.** `light: 'rainy'` is cool, soft and a little dim, for wet days and grey skies; it suits a blue-grey backdrop. It sits beside `studio`, `morning`, `golden`, `overcast` and `night` in `kit.LIGHTS`, the playground's picker, `?light=` links and the `LightName` type. Thanks [@flaviomartil](https://github.com/flaviomartil) (#14).
- **Sound in Pad Hop.** A soft plop for each hop, a splash when the frog misses a pad and a thud when the run ends any other way, all made in Web Audio with no sound files. A sound button (or <kbd>M</kbd>) mutes it, and the choice is remembered. Thanks [@flaviomartil](https://github.com/flaviomartil) (#13).
- A test that fails when a new light preset is missing from the playground, the link loader or the types.

### Changed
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
