---
name: claymation
description: Make 3D scenes, loops, web pages and small games that look like stop-motion claymation, with plasticine models that show finger marks and tool dents, frames that "boil", movement on twos, and a tabletop set under soft studio light seen through a shallow macro lens. Built on three.js. Runs in the browser, or renders headless to PNG, MP4, WebP and GIF. Also turns a picture the user sends (a photo of a cat, a child's drawing) into a clay version of what is in it. Use when the user asks for clay, claymation, plasticine, modelling clay, stop motion, a handmade or tactile 3D look, a clay character or diorama, or a clay-style hero section, landing page, game, loop or animation.
---

# Claymation

This skill makes things that look as if they were sculpted from plasticine and photographed one frame at a time on a tabletop set. A real clay model reads as clay because of a few things together, and a scene that drops any one of them looks like plastic CG:

1. **Lumpy, pressed shapes.** Pieces melt into each other at their joins. Nothing is perfectly round or straight, and thumb dents and tool marks stay in the surface.
2. **A matte, waxy material.** It is soft and slightly translucent at the edges. The only shiny things are beads, such as eyes and buttons.
3. **Stop-motion time.** The world moves on twos (12 poses a second), never smoothly. Between frames the whole surface shifts very slightly, as if re-touched by hand. This is "the boil".
4. **A miniature set.** There is a sweep backdrop, a warm key light with soft contact shadows, and a macro lens that keeps a band in focus while the near and far edges go soft.

The kit in `assets/lib/` handles 2 to 4 for you, and has people, animals and places ready made. Your job is the story: who is there, the one thing they do, how it ends, and a frame that shows it at a glance.

## What is in this folder

| Path | What it is |
| --- | --- |
| `assets/lib/claykit.js` | Shapes (`sd`, `op`), `sculpt`, `piece`, `strip`, the `clay` and `bead` materials, `eye`, `claySet` with light presets, `Clock`, `squash`, `hop`, `ease` and `frame` |
| `assets/lib/clayfolk.js`, `claypose.js` | `person`: people that act, walk, talk, sit and hold things. `act`, `path`, `rig` and `blink` for anything that moves |
| `assets/lib/claysound.js`, `clayfx.js` | Music, sounds and voices for the MP4, all made by code; `splash`, `puff`, `sparkle` and `sign` |
| `assets/lib/claysets.js` | Places: `ground`, `hill`, `tree`, `house`, `room`, furniture, `scatter` and more |
| `assets/lib/claywasm.js`, `claypost.js`, `claystage.js` | The fast sculptor, the lens (`clayLens`) and the stage core (`createStage`) that the browser and the renderer share |
| `assets/lib/claytext.js` | `text` (words rolled or cut from clay, one mesh per letter) and `logo` (any SVG path as a clay slab), plus `textShape` and `logoShape` for the shapes alone |
| `assets/lib/clayexport.js` | `toGLB` and `toOBJ`: the scene as a 3D model, with the loop as stop-motion keyframes |
| `assets/stage/` | `stage.js` (`mountStage` for any web page) and `index.html` (a full-window viewer for any scene) |
| `assets/scenes/` | `ball.js` (the shortest whole scene), `bunny.js`, `starter.js` (copy this for one object), `pie.js` (copy this for a story: five shots, acting, sound, wide and tall), `kite.js` (copy this for a loop with somebody in it), `lily-pond.js`, `breakfast.js`, `balloon-hill.js`, `snail-log.js` (a tall 9:16 reel), `giraffe.js` (a 9:16 loop that fills a phone), `snow-globe.js` (a 9:16 loop with a shake and settling snow), `ice-cream.js` (a 9:16 loop of scoops stacking and tipping), `clay-letters.js` (a word and a logo in clay), `birthday-cake.js` (candlelight and flames), `campfire.js` (fire and sparks), `flower.js` (petals that open in turn), `jellyfish.js` (swimming, with parts that follow late), `little-train.js` (things that follow a track, and smoke that stays where it was puffed), `rain.js` (drops that fall in a loop), `relay-rover.js` (a small machine, and a light that pulses), `rocket.js` (shake, hop and land), `doodle.js` (a drawing that swells into clay and comes alive; its `starring()` gives a drawing the lead in the pond, the hill or the letters) |
| `assets/games/pad-hop/` | A complete endless hopper game. Pure rules in `logic.js`, clay view in `scene.js`, HUD and input in `index.html` |
| `assets/pages/landing/` | A landing page with a live clay hero that blends into the page |
| `scripts/render.mjs` | Headless renderer for stills, contact sheets, MP4 with sound, WebP, GIF, `--check` and `--stats`, and `--glb` / `--obj` export |
| `references/` | Detail, read as needed (see the end of this file) |

## Workflow

### 1. Pin the brief

Settle these before you model, from the user's words or sensible defaults:

- **Subject, and the story in one line:** a start, one clear action, an end. "A postman knocks, and a small dog runs out to meet him."
- **Output:** a story film with a beginning, a turn and an end (any request where something happens: read `references/film.md` and give it several shots and sound), a looping clip, a still, a web page or hero section, or a game.
- **Screen shape.** 16:9 by default. Use `square`, `post` (4:5) or `reel` (9:16) for social.
- **Length.** A story film is 6 to 9 seconds. A loop is 2 to 6.

Write the brief as one sentence in quotes at the top of the scene file, like the examples do. Then pick the light (`studio`, `morning`, `golden`, `dusk`, `overcast`, `rainy`, `underwater`, `night`, `lamplight` (a room in the evening), `candle` or `snow`) and a backdrop colour that suits the subject. A soft, warm, desaturated colour almost always works best.

#### When the user gives a picture

A photo, a drawing or a screenshot of a cat means: make that cat, in clay. It should be recognisable, not exact. Open the picture and look at it before anything else, and don't trace its outline: that gives a flat cut-out.

1. Write down what makes it *this* one: what it is, its pose and which way it faces, two or three colours read from the picture, its markings, and the one or two things around it that matter (a hedge, a ball). Put that in the brief at the top of the scene file. Leave the rest out.
2. Build it with the kit's own shapes: `kit.critter()` for an animal with four legs, the recipes in `references/shapes.md` for the rest. Take the pose, the crop and the screen shape from the picture. Colours come out warmer and darker under the lamp than in the file, so judge them in a render.
3. Measure instead of guessing. `node <skill>/scripts/match.mjs plan picture.jpg` lays a numbered grid in scene units over the picture (in a photo, give the subject's place with `--box left,top,right,bottom`, as parts of the picture). Read each part's middle, width and height from `plan.png`, list them in the brief, and model at those numbers. `match.mjs check scene.js --only <group>` then renders the clay on the same grid beside the picture, draws its outline over it and says where clay is missing or too much; `--zoom x0,y0,x1,y1` does the same for a face or a hand, and `match.mjs turn scene.js` shows the form from the side and back.
4. Put your still next to the picture and look at both. Fix the biggest difference first: outline and pose, then the face, then colours and markings. Stop when somebody who knows the original would say "that's the one".
5. If the subject is unclear or there are several, take the biggest one in focus and tell the user. A person becomes a `kit.person()` with their hair, clothes and colours, not a likeness of the face. For a character from a film or a studio, make an original one in the same spirit, and say so.

### 2. Make the scene file

Copy `assets/scenes/starter.js` (or `pie.js` for a story, `kite.js` for a loop with somebody in it) into the user's project, for example `clay/scenes/<name>.js`, and replace its pieces. A scene is a plain ES module that gets three.js and the whole kit handed to it, so it needs no imports and can live anywhere. (It may still import its own helpers, as the game's scene imports its rules.) Put a `package.json` with `{ "type": "module" }` in the scenes folder, or Node warns about the module type on every render:

```js
export const meta = {
  size: [1280, 720], fps: 12, seconds: 4, loop: true, light: 'morning',
  set: { backdrop: 0xf0dcc0, size: 6 },            // claySet options
  lens: { focus: 0.45, band: 0.2, blur: 2.5 },     // clayLens options, or false
};
export function build({ THREE, kit, scene, camera, aspect, headless }) {
  const fit = (a) => kit.frame(camera, a, { target: [0, 0.5, 0], dir: [0, 0.6, 1], width: 6, height: 3.4, safe: true });
  fit(aspect);
  // ... sculpt pieces with kit.piece(...), add them to scene ...
  return {
    update(t, frame, clock) { /* pose everything for time t (seconds, already on twos) */ },
    resize: fit,                                     // reframe for a new screen shape
    subject: hero,                                   // who --check looks at: a group, or a list
  };
}
```

`update(t)` must be a pure function of `t` for a loop: the same `t` gives the same pose, and `t = seconds` matches `t = 0`. A story film sets `loop: false`. A game or simulation does too and may keep state, because the stage then poses every frame in order (see `references/web-and-games.md`).

### 3. Model in clay

**People, animals and places come first.** Read `references/characters.md` for any scene with somebody in it:

- People are `kit.person({ hair, top, hat, face, ... })`. They `act()` through named poses and moods, `walkAlong()` a path without sliding, look at things, talk, sit and hold. Never build a person from blobs.
- An animal on all fours is `kit.critter()`, which walks, trots and runs. One that uses its hands is `kit.person({ animal: 'fox' })`, which acts like a person. Never a loaf with a face blended on.
- Places are `kit.ground()`, `hill`, `tree`, `house`, `room`, `sofa`, `table`, `scatter` and so on. Build what only this story has yourself, and spend your time there.

Read `references/shapes.md` before modelling anything else. The short version:

- Build each piece as a signed distance shape from `kit.sd` primitives combined with `kit.op`, then call `kit.piece(shape, bounds, colour, opts)`. It sculpts a lumpy mesh, applies the clay material and bakes contact shading.
- One colour of clay is one piece. A patch of another colour pressed onto a body (a belly, a cheek, a label) is `op.skin(body, region)`, as its own piece.
- Joins melt with `op.blend(k, ...)`. Keep k smaller than the thinnest part being joined, or the thin part dissolves.
- Bounds must hold the whole shape after every transform, with a little air. Give a thin part at least 4 cells across: `detail` is cells per world unit.
- Rims, handles, tails and ropes are rolled coils (`sd.coil`). Steam is a few separate puffs. Long runs like banks, roads and walls are `kit.strip`, not one huge sculpt.
- Eyes are `kit.eye()` with bead pupils. Glossy details use `kit.bead()`.
- Waves and seas: `kit.sea()` (see "Waves and the sea" in `references/shapes.md`), never coils laid on a flat slab.
- Flames, glows and beams are not clay: an unlit flame, a warm point light, and `kit.glow()` for visible light. See "Flames, glows and beams" in `references/set-light-lens.md`.
- Words are `kit.text('HELLO', colours, { style })`, one mesh per letter, each standing on its own foot so it can hop. Logos, icons and any script the built-in font lacks (it has A to Z, 0 to 9, punctuation and $ € £ ¥ @ % =) are `kit.logo(svgPathData, colour)`. See "Words and logos" in `references/shapes.md`.

### 4. Look at it, then fix it

Measure first, then look. `--check` finds what code can measure (feet that slide, clay that hangs loose, things that pass through each other, an empty or cut frame, a face out of focus or under a phone app's buttons, a loop that jumps) and names the fix. Run it after every change until it says nothing is left to fix, at each shape you deliver. It can't tell whether the scene is any good, so then render a still and a contact sheet and look at them:

```bash
cd <skill folder> && npm install            # once: three 0.162.0, gl (headless WebGL), pngjs. Needs Node 22+
node scripts/render.mjs path/to/scene.js --check                      # add --size reel for a 9:16 film
node scripts/render.mjs path/to/scene.js --still 1.5 --out out/name   # no display needed, also on Linux
node scripts/render.mjs path/to/scene.js --still 1.5 --fast --watch   # warm re-render on save with fast lossless PNG
node scripts/render.mjs --serve --size hd --fast                      # persistent JSON-lines stdio renderer: send {scene,still,out,...}, get {ok,file,ms,...}
node scripts/render.mjs path/to/scene.js --sheet 6 --out out/name     # 6 poses across the loop
node scripts/render.mjs path/to/scene.js --mp4 --draft --out out/d     # the timing, small and rough, three times as fast
node scripts/render.mjs path/to/scene.js --still 1.5 --crop 600,200,320,180 --ss 4 --out out/zoom  # a box, drawn 4x
node scripts/render.mjs path/to/scene.js --loopcheck                  # does the last frame lead into the first?
node scripts/render.mjs path/to/scene.js --clear --webp               # no paper behind it: a title or logo for a page
node scripts/render.mjs path/to/scene.js --stats                      # build time, triangles, the costliest pieces
```

For a 9:16 film, give `kit.frame` `safe: true` and run everything with `--size reel`. The window then lands in the part that Reels, Shorts and TikTok leave clear (of 1080x1920: 288 to 1248 down, 120 to 888 across). Fill what is above and below with sky and ground, and look at `--still 0`, the main action and `--still end`.

Then check every item of the checklist below. Zoom into joins, eyes and edges with `--crop x,y,w,h` (a box in pixels of the full image): it is drawn at `--ss` times the size, so the detail is real, not blown-up pixels. Expect two or three rounds. The first render is never the one to deliver.

For one part you suspect but keep talking yourself out of, get fresh eyes: give a new subagent (or the user) that PNG and one yes-or-no question about how the part looks ("Do the waves read as water rolling in?"), and nothing else. It catches a flaw only when the question names it. A NO is the next fix. If the same question fails twice and the references don't cover it, deliver and say what does not read yet.

If `gl` will not load and you are on npm 12 or newer, run `npm install-scripts approve gl` and then `npm rebuild gl` in the skill folder. If the headless renderer still cannot run (Node older than 22, or no `gl` build for the platform), say so. Then deliver the browser viewer and ask the user to look: `assets/stage/index.html?scene=<url of the scene>`, served over http.

### 5. Deliver

- **Still:** `--still t --size fullhd` (or `4k`). For the cleanest edges on a still up to full HD, add `--ss 3`.
- **Clip:** `--mp4` (24 fps file, poses on twos, with the sound if there is any). For Reels, TikTok or Shorts, `--size reel --fps 15 --mp4-fps 30` makes a 30 fps file with each pose held for two frames. For a README or a post, use `--webp --width 640`. Animated WebP keeps the soft gradients that a GIF bands, at about a tenth of the size. Use `--gif` only where WebP is not accepted.
- **Web page or hero section:** copy `assets/lib/` and `assets/stage/stage.js` into the site, keeping `lib/` and `stage/` side by side, then call `mountStage` on a canvas. See `references/web-and-games.md` and the landing page example. Pages need an import map for three 0.162.0 and must be served over http, not opened as a file.
- **Game:** follow `assets/games/pad-hop/`. Keep the rules in a pure module with tests, keep the clay view separate, and put the HUD in HTML.
- **3D model** (for Blender, a game engine, AR or a 3D print): `--glb` writes the pieces, the camera and the loop as stop-motion keyframes; `--glb --at t` one pose; `--glb --shapes` also the clay that bends its own points, like a `doodle()` or a `sea()` (a big file, so keep the loop short); `--obj --at t` one pose with the colours baked into the vertices. Add `--scale 0.05` for a true-size miniature in metres. Tell the user the finger marks and the boil are drawn by the shader and do not come along; the lumps and dents do.
- **Code the user keeps working on without you:** the kit is the npm package `claymation` (`npm install claymation three@0.162.0`), with types, `npx claymation scene.js --webp` and `mountStage` from `claymation/mount`. Point them at "Use it in your own code" in the README.

Tell the user what you made, where the files are, and how to view or re-render them.

## Check before you deliver

Look at the actual frames, not at the code.

- [ ] **Reads as clay at first glance.** The surfaces are matte, with visible lumps and marks. Nothing looks like smooth plastic or glossy CG, except the beads.
- [ ] **Joins melt.** No hard seams where one blob meets another of the same colour. No gaps either: pieces that should touch press into each other.
- [ ] **No sculpting faults.** No missing chunks cut off by tight bounds, no stair-stepping on thin parts, no holes, and nothing floating above the floor. Zoom in on thin parts.
- [ ] **Characters don't hide each other.** Where two characters are level (a race, a chase, a pair), `kit.overlap(camera, front, back)` stays under about 0.3 at the worst moment. A low camera with lanes one behind the other fails this: raise the camera, spread the lanes, or scale the far one up.
- [ ] **Faces read.** The eyes have a bead highlight and look at what matters. The face is readable at the delivered size, and two people in one film don't look like one mould: change `face`, `nose`, `hair`, `build` and `legs`, not only colours.
- [ ] **The story reads.** Somebody who sees only the six poses of `--sheet 6` can say who does what. Every noun and verb of the request is there, the first frame already moves, and the faces are seen close at the moment that matters.
- [ ] **Contact.** Everything that stands on something has a soft contact shadow under it. Nothing hovers.
- [ ] **Framing.** `--check` is clean at every shape you deliver. No empty strip of floor in front and no bare corners. For a reel, the faces, the action and any words sit in the safe part. For games, check `kit.reach` too (see "Frame the run for a phone too" in `references/web-and-games.md`).
- [ ] **Stop motion.** Motion moves on twos, with anticipation, squash on landing and an overshoot to settle. A loop closes: `--loopcheck` says so, and the last pose (`--still end`) is one small step from the first (`--still 0`).
- [ ] **No depth or shadow artefacts.** No sawtooth along waterlines or intersections. If you see one, the near plane is too close (the stage uses 0.25); do not bring it nearer. No shadow acne and no stray shadows across the backdrop.
- [ ] **Colour.** At most 5 or 6 main clay colours, in one family of warmth, with the backdrop quieter than the subject.
- [ ] **Depth.** Unless it is a deliberate still life, there is something in front of the subject and something behind it, and the far things are paler and softer than the near ones. No large empty strips of floor or backdrop. See "Depth" in `references/set-light-lens.md`.
- [ ] **Budget for the web.** `--stats` shows a build under about 6 s and fewer than about 2 M triangles. A phone has to carry it. It lists the pieces that cost most, with each one's cell size on screen. Fix in this order: a shape sculpted more than once (sculpt it once, then clone it, or `paintGeometry` a cloned geometry for other colours); pieces that only split a shape into colours (one piece with `paint`); then lower `detail` where a cell is under about 1 px.

## The look, in rules

- Favour chunky proportions. Small parts are bigger than life, because a real animator could not make them smaller with their fingers: thick legs, big eyes, fat leaves.
- Give everything a little asymmetry. Change `seed` per piece, so that two clones of one shape still differ.
- Use soft colours, not saturated ones. Shadows go warm and slightly darker, never black.
- Hold poses. Stop-motion characters snap into strong poses and hold them for a few frames. A constant drift looks like CG.
- Turn characters three-quarters toward the camera. A profile or a back view hides the eyes, and the eyes carry the character. When a character looks away, it should be for a beat, not most of the loop.
- Show things from the side that says what they are. A mushroom seen from above is an orange disc, and a leaf seen edge-on is a line.
- In one shot, move the camera rarely. A slow push-in or a small pan is fine, an orbit rarely is. To get closer, cut (`kit.shots`).
- Never name or imitate a real studio's characters or productions. Make original characters.

## References (read when needed)

- `references/characters.md`: `person`, `critter` in motion, acting, walking, talking, holding, and every ready-made place.
- `references/film.md`: telling a story in shots, `kit.shots`, sound, small effects.
- `references/shapes.md`: every `sd` and `op` function, `sculpt`, `piece`, `strip`, materials, and the modelling lessons, with recipes for faces, food, plants, water, buildings and characters.
- `references/motion.md`: `Clock`, on twos and ones, `hop`, `squash`, `ease`, walk cycles, loops that close, replacement-style effects (ripples, steam, splashes) and non-looping simulations.
- `references/set-light-lens.md`: `claySet`, the light presets, `frame()` for any aspect, the lens settings, and fixing depth and shadow artefacts.
- `references/web-and-games.md`: `mountStage` and its URL options, embedding a scene in a page, blending it into the page colour, pausing off screen and for reduced motion, the game pattern, input and testing.
