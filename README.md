<h1 align="center">claymation</h1>

<p align="center"><b>Type a sentence. Get a stop-motion clay film, web page or game.</b><br>
An agent skill for Claude Code, Codex, Cursor and other coding agents. All three.js code: no 3D models, no image or video AI.</p>

<p align="center">
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-c2703d" alt="MIT license"></a>
<a href="skills/claymation/SKILL.md"><img src="https://img.shields.io/badge/Agent%20Skill-SKILL.md-5f8c38" alt="Agent Skill"></a>
<a href="#install"><img src="https://img.shields.io/badge/install-npx%20skills%20add-e5533d" alt="Install with npx skills add"></a>
<a href="https://github.com/fournarin/claymation/actions/workflows/test.yml"><img src="https://github.com/fournarin/claymation/actions/workflows/test.yml/badge.svg" alt="Tests"></a>
<a href="https://threejs.org"><img src="https://img.shields.io/badge/three.js-0.162-33291f" alt="three.js 0.162"></a>
</p>

<p align="center"><img src="gallery/reel.webp" width="960" alt="A showreel of five clay scenes from the repo, each captioned with the one-line request it answers: a frog on a lily pond, a breakfast table, a floating island at night, a playable frog game and a snail on a mossy log"></p>

<p align="center">
<a href="https://fournarin.github.io/claymation/games/pad-hop/"><b>Play Pad Hop in your browser</b></a> &nbsp;·&nbsp;
<a href="https://fournarin.github.io/claymation/">All live demos</a> &nbsp;·&nbsp;
<a href="#install">Install</a> &nbsp;·&nbsp;
<a href="#gallery">Gallery</a> &nbsp;·&nbsp;
<a href="#from-shapes-to-clay">How it looks like clay</a>
</p>

---

Ask for something in clay, and your agent sculpts it from soft shapes, presses thumb marks into it, lights it like a tabletop set and animates it the way stop-motion animators do: 12 poses a second, with the surface crawling slightly between frames. Then it renders its own work, checks it against a list and fixes what is off before it shows you.

Every frame on this page came out of the skill's own renderer. Because the result is code, you can change it, render it again at any size, or put it live on a web page.

## Install

```bash
npx skills add fournarin/claymation
```

That installs it for Claude Code, Codex, Cursor, OpenCode and the dozens of other agents that [`skills`](https://github.com/vercel-labs/skills) supports. It is tested most with Claude Code, which can also add it as a plugin:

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

Each example is one scene file in [`skills/claymation/assets`](skills/claymation/assets), and its prompt is the first line of the file. The snail began as the test of a fresh install: an agent made it from the prompt alone by following the skill, in five rounds of render and fix.

| | |
| --- | --- |
| <img src="gallery/breakfast.webp" width="420" alt="A clay breakfast on a wooden table: fried egg on toast, strawberries, a steaming mug, a butter knife, a jar of jam and a vase of daisies"><br>*"A clay breakfast on a wooden table: fried egg on toast, strawberries, a mug of coffee with steam, jam and daisies."* | <img src="gallery/balloon-hill.webp" width="420" alt="A red and cream clay hot-air balloon bobbing beside a floating island with a cottage and a tree"><br>*"A hot-air balloon bobbing beside a little floating clay island with a cottage and a tree, birds and clouds drifting by. Loops."* |
| <img src="gallery/pad-hop.webp" width="420" alt="Pad Hop: a clay frog hopping across drifting lily pads, playing itself"><br>**Pad Hop**, a game you can [play](https://fournarin.github.io/claymation/games/pad-hop/): *"A frog crosses an endless pond by hopping onto drifting lily pads."* | <img src="gallery/snail-log.webp" width="300" alt="A clay snail on a mossy log among ferns and fallen leaves, poking out its eye stalks, in a tall 9:16 frame"><br>*"A clay snail on a mossy log in a little wood pokes out its eye stalks and looks around, then tucks them back. A 4 second loop for a reel."* |

## From shapes to clay

<p align="center"><img src="gallery/breakdown.jpg" width="960" alt="The same clay frog three times: smooth plastic-looking shapes, then the same shapes pressed with lumps and dents, then with the clay surface, set light and lens"></p>

The same frame three times, rendered by [`scripts/figures.mjs`](scripts/figures.mjs). Most 3D stops at the first one. A model only reads as clay when several things are true together, and the skill teaches the agent all of them:

- **Pressed shapes.** Pieces are signed-distance shapes, melted together at the joins and sculpted into meshes with lumps and thumb dents. Nothing is perfectly round.
- **A waxy, matte surface.** Finger smudges, prints and tool pits, uneven colour, and soft contact shadow baked into every piece. Only eyes and beads shine.
- **Stop-motion time.** Poses change 12 times a second ("on twos"), and between frames every surface shifts a little, as if touched again. Animators call that the boil.
- **A miniature set.** A paper backdrop, a warm key light and a tilt-shift macro lens with grain, so it looks a hand's width tall.

It also carries the lessons that took many rounds of fixing: how wide a blend can be before a leg melts, how to press a belly patch onto a body, why a rim should be a rolled coil, why the near plane must stay away, and how to dress a set in depth so it never looks like a model on a plate.

## One scene, any light, any size

<p align="center"><img src="gallery/relight.jpg" width="960" alt="The floating balloon island three times: in studio light, in golden evening light and at night"></p>

Relight any scene with one word, and render it as a PNG still up to 4K, or as an MP4, WebP or GIF loop in 16:9, square or a 9:16 reel. The same file plays live in the browser, as a full-window scene, as the hero of a [landing page](https://fournarin.github.io/claymation/pages/landing/) that blends into the page, or as a game.

## What it is good for

- **A hero for a landing page** that plays live, blends into the page colour, pauses off screen and holds still for reduced motion. See the [landing page demo](https://fournarin.github.io/claymation/pages/landing/).
- **Loops for social posts and reels**: 9:16, square or 4:5, rendered to MP4 or WebP from the same file.
- **Small browser games** with a handmade look, like [Pad Hop](https://fournarin.github.io/claymation/games/pad-hop/). The rules stay in a plain module you can test.
- **A mascot or product as a plasticine figure**, as a still up to 4K in any light.

## Why code, and not a video model

| | claymation | AI image or video |
| --- | --- | --- |
| Change one thing | Edit a line, render again. Everything else stays put. | Prompt again and hope the rest holds. |
| Loops | Close exactly, by construction. | Usually a visible jump. |
| Size and shape | Any size up to 4K, any aspect, from one file. | Fixed by the model. |
| On a web page | Runs live: the examples are 0.4 to 1 M triangles. | A video file. |
| Cost | Free, runs on a laptop CPU. | Per generation. |

## How it works

```mermaid
flowchart LR
  A["your sentence"] --> B["shapes<br>(signed distance)"]
  B --> C["sculpted mesh<br>lumps, dents, shadow"]
  C --> D["clay material<br>set light, lens"]
  D --> E["render and check<br>against the list"]
  E -- "something is off" --> B
  E -- "looks right" --> F["loop, still, page or game"]
```

The agent writes one small scene file using the kit in [`assets/lib`](skills/claymation/assets/lib), renders stills and a contact sheet of poses headless, looks at them, and goes back to fix what the checklist in [`SKILL.md`](skills/claymation/SKILL.md) catches: plastic shine, melted joins, a floating foot, a frame that is too empty.

## What is inside

```
skills/claymation/
  SKILL.md                 the workflow, the look rules and the checklist the agent follows
  references/              shapes, motion, set-light-lens, web-and-games: detail it reads as needed
  assets/lib/              claykit.js (shapes, sculpting, materials, set, clock), claypost.js (lens),
                           claystage.js (one stage for the browser and the headless renderer)
  assets/scenes/           starter.js and four worked scenes
  assets/games/pad-hop/    a complete game: pure rules, clay view, HTML input and HUD
  assets/pages/landing/    a landing page with a live clay hero that blends into the page
  assets/stage/            mountStage() for any page, and a full-window viewer
  scripts/render.mjs       headless renders: --still, --sheet, --mp4, --webp, --gif, --stats
```

## Running the examples yourself

The browser needs nothing installed. Open the [live demos](https://fournarin.github.io/claymation/), or serve the assets folder and open a page:

```bash
cd skills/claymation/assets && npx serve .
# then open /stage/?scene=../scenes/breakfast.js, /games/pad-hop/ or /pages/landing/
```

Add `?orbit` to look around, `?t=1.5` to hold a frame, and `?light=golden` (or `night`) to relight. Space pauses, and `s` saves a PNG.

Headless rendering, which the agent uses to check its work, needs Node 22+ (ffmpeg too, for video). It needs no display or GPU:

```bash
npm run setup                                   # three 0.162.0, headless-gl, pngjs
node skills/claymation/scripts/render.mjs skills/claymation/assets/scenes/breakfast.js --still 1.2
node skills/claymation/scripts/render.mjs skills/claymation/assets/scenes/lily-pond.js --webp --size square
```

`npm run gallery` renders the gallery again, `npm run reel` the showreel and `npm run figures` the pictures above and the social preview.

## Good to know

- **The renderer uses headless-gl 10** (a release candidate), which ships ready-made builds for Node 22, 24 and 26 on Linux, macOS and Windows. The older 8.x has none for Node 24 or newer. If it still will not load, the agent says so and gives you the browser viewer to look at instead. Everything still works in the browser.
- **three.js is pinned to 0.162.0**, the last release that runs on headless-gl's WebGL1. The pages load the same version.
- **Sculpting runs on the CPU**, so a detailed scene takes a few seconds to build before the first frame.

## Tests

```bash
npm test
```

The tests cover sculpting (every piece comes out as a closed mesh, even where its bounds cut it), the game rules (determinism, every level solvable, the autopilot surviving 40+ rows), the browser stage under a stand-in DOM with a real WebGL context (playing on twos, pause, held frames, reduced motion, tall screens, orbit, the game's input) and the landing page's own script (matching the sky, playing only on screen, the pause button).

## Contributing

New scenes, fixes and ideas are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) has the setup and what to check before a PR, and there are a few [good first issues](https://github.com/fournarin/claymation/labels/good%20first%20issue).

## License

MIT. If claymation made you something you like, a star helps other people find it.
