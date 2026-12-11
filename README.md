<h1 align="center">claymation</h1>

<p align="center"><b>An agent skill that makes stop-motion clay scenes, loops, web pages and games in three.js.</b><br>
Plasticine with finger marks, frames that boil, movement on twos, a tabletop set and a macro lens.</p>

<p align="center"><img src="gallery/lily-pond.webp" width="720" alt="A clay frog hopping between lily pads on a little clay pond"></p>

<p align="center"><i>"A frog hopping between lily pads on a little clay pond, stop-motion, seamless loop."</i></p>

---

Ask your coding agent for something in clay, and it sculpts it from soft signed-distance shapes, lights it like a miniature set, and animates it the way stop-motion animators do. Everything is code, so you can change it, re-render it at any size, or put it live on a web page.

```bash
npx skills add fournarin/claymation
```

Or in Claude Code:

```
/plugin marketplace add fournarin/claymation
/plugin install claymation@claymation
```

Then ask for things like:

- *"A clay cat asleep on a windowsill while rain runs down the glass, as a 6 second loop."*
- *"Put a claymation hero on my bakery's landing page: a loaf rising in a little oven."*
- *"Build a small clay game where a penguin slides down an endless hill."*
- *"Render our mascot as a plasticine figure, 4K still, golden light."*

## Gallery

Every example below is one scene file in [`skills/claymation/assets`](skills/claymation/assets), rendered by the skill's own renderer, and the prompt is the first line of each file. The snail began as the test of a fresh install: an agent made it from its prompt by following the skill, in five rounds of render and fix. It got its wood (ferns, trunks, leaf litter) in a later pass on depth, which is now part of the skill. Stills render at any size up to 4K, and the same scenes play live in the browser.

| | |
| --- | --- |
| <img src="gallery/breakfast.webp" width="420" alt="A clay breakfast on a wooden table: fried egg on toast, strawberries, a steaming mug, a butter knife, a jar of jam and a vase of daisies"><br>*"A clay breakfast on a wooden table: fried egg on toast, strawberries, a mug of coffee with steam, jam and daisies."* | <img src="gallery/balloon-hill.webp" width="420" alt="A red and cream clay hot-air balloon bobbing beside a floating island with a cottage and a tree"><br>*"A hot-air balloon bobbing beside a little floating clay island with a cottage and a tree, birds and clouds drifting by. Loops."* |
| <img src="gallery/pad-hop.webp" width="420" alt="Pad Hop: a clay frog hopping across drifting lily pads, playing itself"><br>**Pad Hop**, a playable game: *"A frog crosses an endless pond by hopping onto drifting lily pads."* | <img src="gallery/snail-log.webp" width="300" alt="A clay snail on a mossy log among ferns and fallen leaves, poking out its eye stalks, in a tall 9:16 frame"><br>*"A clay snail on a mossy log in a little wood pokes out its eye stalks and looks around, then tucks them back. A 4 second loop for a reel."* |

## What makes it look like clay

A model only reads as clay when several things are true together. Drop one and it looks like plastic CG.

- **Pressed shapes.** Pieces are signed-distance shapes, melted together at the joins, then sculpted into meshes with lumps and thumb dents baked in. Nothing is perfectly round.
- **A waxy, matte material.** The surface carries finger smudges, fingerprints and tool pits, and the colour is uneven. Only the eyes and buttons are glossy beads.
- **Stop-motion time.** Poses change 12 times a second ("on twos"). Between frames every surface shifts slightly, as if the animator touched it. That shift is called the boil.
- **A miniature set.** There is a paper-sweep backdrop, a warm key light with soft contact shadows baked into each piece, and a tilt-shift macro lens with grain.

The skill teaches the agent all of this, plus the lessons that took many rounds of fixing: how wide a blend can be before a leg melts, how to press a belly patch onto a body, why a rim should be a rolled coil, and why the near plane must not come close. It also makes the agent render its work and check it against a list before it calls anything done.

## What is inside

```
skills/claymation/
  SKILL.md                 the workflow, the look rules and the checklist the agent follows
  references/              shapes, motion, set-light-lens, web-and-games: detail it reads as needed
  assets/lib/              claykit.js (shapes, sculpting, materials, set, clock), claypost.js (lens),
                           claystage.js (one stage for the browser and the headless renderer)
  assets/scenes/           starter.js and three worked scenes
  assets/games/pad-hop/    a complete game: pure rules, clay view, HTML input and HUD
  assets/pages/landing/    a landing page with a live clay hero that blends into the page
  assets/stage/            mountStage() for any page, and a full-window viewer
  scripts/render.mjs       headless renders: --still, --sheet, --mp4, --webp, --gif, --stats
```

## Running the examples yourself

The browser needs nothing installed. Serve the assets folder and open a page:

```bash
cd skills/claymation/assets && npx serve .
# then open /stage/?scene=../scenes/breakfast.js, /games/pad-hop/ or /pages/landing/
```

Add `?orbit` to look around, `?t=1.5` to hold a frame, and `?light=golden` (or `night`) to relight. Space pauses, and `s` saves a PNG.

Headless rendering (what the agent uses to check its work) needs Node 20+ and ffmpeg:

```bash
npm run setup                                   # three 0.162.0, headless-gl, pngjs
node skills/claymation/scripts/render.mjs skills/claymation/assets/scenes/breakfast.js --still 1.2
node skills/claymation/scripts/render.mjs skills/claymation/assets/scenes/lily-pond.js --webp --size square
```

On Linux without a display, put `xvfb-run -a` in front. `npm run gallery` re-renders everything above.

## Tests

```bash
xvfb-run -a npm test
```

The tests cover:

- the game rules: determinism, every level solvable, and the autopilot surviving 40+ rows
- the browser stage, run under a stand-in DOM with a real WebGL context: playing on twos, pause, held frames, reduced motion, resizing to tall screens, orbit, the game's input
- the landing page's own script: matching the sky, playing only on screen, the pause button

## License

MIT
