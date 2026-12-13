# Changelog

## Unreleased

### Fixed
- Pieces cut by their bounds (a foot pressed flat on the floor, a bowl cut level) are now closed with a flat face. They used to be open underneath, which showed as a ring in the shadow when a piece lifted off the floor.
- The lens blur no longer breaks small bright spots, like the highlight on a bead eye, into a grid of dots. It now takes 17 taps instead of 7 at the same blur size.
- Small nicks in the clay surface have softer edges, so they read as dents rather than stamped marks.
- The starter scene: the bird's head stays in focus through the hop, the snail shell is a real rolled spiral, and the mushroom's spots are pressed into the cap instead of hovering above it.

### Added
- Tests for closed meshes, a test workflow on Node 22 and 24, issue templates, and this changelog.

## 1.0.0 (2026-12-13)

First release. See the [release notes](https://github.com/fournarin/claymation/releases/tag/v1.0.0).
