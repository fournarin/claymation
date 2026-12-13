# Changelog

## Unreleased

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
