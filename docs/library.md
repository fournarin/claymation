# Using the kit in your own code

No agent needed: write scenes by hand, put them on your own pages, and render or export them from the command line.

```bash
npm install claymation three@0.162.0
```

A scene is one small module. This one is the whole file:

```js
// hello.js: a scene is a module that exports meta and build()
export const meta = { seconds: 2, light: 'golden', set: { backdrop: 0xf1d9c4 } };

export function build({ kit, scene, camera, aspect }) {
  const { sd, piece, text, hop, squash } = kit;
  kit.frame(camera, aspect, { target: [0.3, 0.45, 0], width: 5.6, height: 2.6 });

  const word = text('HELLO', [0xd8574a, 0xeea64a, 0x7fae58, 0x5a9fd6, 0xb07cc6], { size: 0.8 });
  const ball = piece(sd.sphere(0, 0.25, 0, 0.25), [-0.3, 0, -0.3, 0.3, 0.55, 0.3], 0xe8848f);
  ball.position.set(2.3, 0, 0.3);
  scene.add(word, ball);

  return {
    update(t) {   // called on twos: 12 new poses a second
      word.children.forEach((letter, i) => {
        const h = hop(t - i * 0.15, 1, 0.25);
        letter.position.y = h.y;
        squash(letter, h.s);
      });
    },
  };
}
```

Render it, or take it into another program:

```bash
npx claymation hello.js --still 1 --size 4k   # out/hello.png
npx claymation hello.js --webp                # a loop for a README or a post (--mp4, with sound, and --gif too)
npx claymation hello.js --glb                 # out/hello.glb, motion included
npx claymation hello.js --obj --at 0.5        # one pose as .obj + .mtl, for a slicer or a sculpting app
```

On npm 12, run `npm install-scripts approve gl` and then `npm rebuild gl` once before the first render. npm 12 skips the install scripts of packages you haven't approved, and without its build `gl` stops the render with "Could not locate the bindings file".

Or play it live on a page (with three mapped in an import map, or through any bundler):

```js
import { mountStage } from 'claymation/mount';
import * as hello from './hello.js';

await mountStage({ scene: hello, canvas: document.querySelector('#hero') });
```

`clear: true` leaves out the paper behind the set, so the scene floats on the page's own colour. It suits things that stand on nothing, such as the balloon island: a shadow on the paper goes with the paper.

In Vue, with a bundler (`npm install claymation three`):

```vue
<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { mountStage } from 'claymation/mount';
import * as island from 'claymation/scenes/balloon-hill.js';

const props = defineProps({ scene: { type: Object, default: () => island } });
const canvas = ref(null);
let stage;

onMounted(() => {
  stage = mountStage({ scene: props.scene, canvas: canvas.value, clear: true });
});
onBeforeUnmount(() => stage.then((s) => s.dispose()));
</script>

<template>
  <canvas ref="canvas" style="display: block; width: 100%; aspect-ratio: 16 / 9"></canvas>
</template>
```

The scene is read once, when the component mounts. To swap scenes, give the component a different `:key`.

And in Svelte:

```svelte
<script>
  import { onMount } from 'svelte';
  import { mountStage } from 'claymation/mount';
  import * as island from 'claymation/scenes/balloon-hill.js';

  let { scene = island } = $props();
  let canvas;

  onMount(() => {
    const stage = mountStage({ scene, canvas, clear: true });
    return () => stage.then((s) => s.dispose());
  });
</script>

<canvas bind:this={canvas} style="display: block; width: 100%; aspect-ratio: 16 / 9"></canvas>
```

Again, the scene is read on mount; wrap it in `{#key scene}` to swap scenes.

In Next.js, with the App Router, save this as `app/clay.js`:

```jsx
'use client';

import { useEffect, useRef } from 'react';
import { mountStage } from 'claymation/mount';
import * as island from 'claymation/scenes/balloon-hill.js';

export default function Clay() {
  const box = useRef(null);
  useEffect(() => {
    const canvas = box.current.appendChild(document.createElement('canvas'));
    canvas.style.cssText = 'display: block; width: 100%; height: 100%';
    const stage = mountStage({ scene: island, canvas, clear: true });
    return () => { canvas.remove(); stage.then((s) => s.dispose()); };
  }, []);
  return <div ref={box} style={{ aspectRatio: '16 / 9' }} />;
}
```

Then put `<Clay />` on any page, with `import Clay from './clay';` in `app/page.js`. `'use client'` lets the component use the browser, and the effect runs only there, so nothing is sculpted on the server. Import the scene in this file: a server page can't hand it over as a prop.

In Astro, save this as `src/components/Clay.astro`:

```astro
<clay-stage style="display: block; aspect-ratio: 16 / 9"></clay-stage>

<script>
  import { mountStage } from 'claymation/mount';
  import * as island from 'claymation/scenes/balloon-hill.js';

  class ClayStage extends HTMLElement {
    stage?: ReturnType<typeof mountStage>;
    connectedCallback() {
      const canvas = this.appendChild(document.createElement('canvas'));
      canvas.style.cssText = 'display: block; width: 100%; height: 100%';
      this.stage = mountStage({ scene: island, canvas, clear: true });
    }
    disconnectedCallback() {
      this.replaceChildren();
      this.stage?.then((s) => s.dispose());
    }
  }
  customElements.define('clay-stage', ClayStage);
</script>
```

Then put `<Clay />` on any page, with `import Clay from '../components/Clay.astro';` in its frontmatter (the path is relative to the page, so a page in `src/pages/blog/` needs `../../components/Clay.astro`). Astro runs the `<script>` only in the browser, so nothing is sculpted at build time. The stage lives in a custom element: it is mounted on a new canvas when `<clay-stage>` comes onto the page, and disposed when it leaves. With Astro's view transitions (`<ClientRouter />`) that happens on every navigation, so the island is there again after going to another page and back. Tried with Astro 7.5.8, three 0.188.0 and claymation 1.9.0.

People, places, cuts and sound are in the kit as well: `claymation/scenes/pie.js` is a whole film in five shots. What each can do is in [characters.md](../skills/claymation/references/characters.md) and [film.md](../skills/claymation/references/film.md).

The pieces are there on their own too, for a three.js app of your own: `piece()`, `clay()`, `claySet()` and the rest from `claymation/kit`, the lens from `claymation/post`, `createStage()` from `claymation/stage`, people from `claymation/folk`, places from `claymation/sets`, and `soundtrack()` from `claymation/sound`. Types are included (add `@types/three@0.162` for three's own).

## Drawings that come alive

`doodle()` takes lines somebody drew and makes them clay. A line that closes is a body, an open one is a rolled coil, and the first line gets the face. `alive()` moves it on, one pose at a time, and gives it things to do. `d.stick({ sticker: 'glasses', ...kit.fitting(d, 'glasses') })` presses a ready-made piece on where it belongs; `Object.keys(kit.STICKERS)` names them all. `kit.spelling(d, [..."MIA"])` says where the letters of a word go (they are stickers too, `A` to `Z` and `n0` to `n9`).

```js
const d = kit.doodle([{ points: [[0, 0], [0.5, 1.2], [1, 0], [0, 0]], color: 0xdb3f28 }], { seed: 3 });
d.pull([[0.2, 0.5], [0.8, 0.9]], true);      // clay pulled out of the body along a path: an arm
scene.add(d.group);

const life = kit.alive(d, { seed: 3 });
life.play('hop');                            // every act is in the table below
return { update() { life.step(); } };
```

The acts it knows:

| Act | What it looks like |
|---|---|
| `born` | fills in from the line, puffs up past its size and settles; the eyes come last |
| `hop` | crouches, jumps and squashes as it lands |
| `look` | looks to one side, then to the other |
| `wave` | waves its arms; a creature without arms does `bow` instead |
| `dance` | sways from side to side, twice |
| `sneeze` | leans one way and holds its breath, then sneezes to the other side |
| `peek` | turns to one side to look, then turns back |
| `shy` | turns away, looks down, peeks back, then turns away again |
| `stretch` | grows tall with its eyes shut and its mouth open |
| `yawn` | slows down, shuts its eyes and holds a wide yawn before exhaling back to rest |
| `puzzled` | looks up with its body tilted |
| `drop` | lands flat, as if you let go of it, and bounces back |
| `giggle` | shakes quickly with its eyes nearly shut |
| `huff` | frowns with its eyes half shut |
| `topple` | wobbles, falls on its side, lies there a moment and gets up |
| `spring` | shoots up, as if you let go after holding it down, and lands |
| `shove` | leans back, pushes to one side and smiles |
| `walk` | steps a little way on its legs, and back |
| `creep` | ripples along like a caterpillar, and back |
| `waddle` | rocks from edge to edge a little way, and back |
| `bow` | dips its head to one side with its eyes shut |
| `nod` | a little dip, a lift, then two nods down, as if saying yes |
| `no` | shakes left, right, left with its eyes going along, as if saying no |
| `shiver` | pulls in with its eyes half shut and trembles, then breathes out |
| `cheer` | two quick little jumps with its arms up and a big smile |
| `spin` | crouches, hops through one full turn with its arms out, then squashes on landing |
| `dizzy` | sways round with its eyes circling, nearly falls, then shakes it off |
| `sleep` | nods off, breathes slowly twice, then wakes with a start and looks round |
| `hiccup` | three little jumps that take it by surprise, eyes wide while it waits for the next one, then relief |
| `amazed` | pops up with its mouth open |
| `go` | picks the walk that suits the body: `walk` with legs, `creep` if it is long and low, `waddle` for the rest |

`mirror: true` flips an act left to right: `life.play('peek', { mirror: true })`.

Each pose bends every point of the clay on the processor and sends them to the graphics card again, about 2.4 ms for a creature with two arms and two legs. With `kit.doodle(strokes, { gpu: true })` the vertex shader bends it instead, shadows included, and a pose costs a few numbers. The `position` and `normal` arrays of its meshes then hold what was last baked: `d.bake()` bends them on the processor, as the shader does, when you want to read them. `toGLB()` and `toOBJ()` do that by themselves. Picking with a `THREE.Raycaster` works without it: it bends only the few points near the ray, so after a hit the corners of that triangle are right and the rest may not be. The front page uses it.

To put a drawing in another scene, give it the star's place. The lily pond, the balloon island and the letters say who their star is. With the letters, `say: 'HAPPY NEW YEAR'` changes the words:

```js
import { starring } from 'claymation/doodle';
import * as pond from 'claymation/scenes/lily-pond.js';
export const { meta, build } = starring(pond, { who: [{ seed: 3, ops: [{ stroke: [[0, 0], [0.5, 1.2], [1, 0], [0, 0]], color: 'sky' }] }] });
```

The front page's **Copy the code** gives you a scene file built on the same thing, with the drawing in it:

```bash
npx claymation creature.js --mp4 --size post
npx claymation creature.js --size reel --fps 15 --mp4-fps 30   # for Reels, TikTok or Shorts: 30 fps, each pose held for two frames
```

## Words and logos

`text()` rolls letters from coils of clay, one mesh per letter, so each one can hop or wave on its own. Three styles: `coil` (rolled snakes), `slab` (cut from a pressed sheet) and `puffy`. The built-in font has A to Z, 0 to 9, common punctuation and $ € £ ¥ @ % = ¿ ¡, and the Latin capitals with accents, like É È Ê Ë Ñ Ü Ç Ã Å Č. Lower case is drawn as upper case.

```js
const sign = kit.text('OPEN', 0xf4e9d6, { style: 'slab', size: 0.6 });
const heart = kit.logo('M12 21C5 15 2 11 2 7.5A4.5 4.5 0 0 1 12 5a4.5 4.5 0 0 1 10 2.5C22 11 19 15 12 21z', 0xe8848f, { size: 0.6 });
```

`logo()` presses any SVG path into a slab: your logo, an icon, or a hand-lettered word. In a browser `text()` rolls any alphabet, traced from the machine's own font; on the command line, which has no fonts, a word in Thai or Japanese goes through `logo()` too. Convert the text to a path in any vector editor, copy its `d`, and pass it in (with `fillRule: 'nonzero'` if the letters come out with holes where their strokes cross). `textShape()` and `logoShape()` give you the shape instead of a mesh, to carve a hole or press a label onto another piece.

## Exporting

`--glb` writes the pieces with their lumps and dents, their colours and baked shadow, how matte or waxy each one is, the camera the scene is framed with, and the loop as stop-motion keyframes, so it plays on twos in Blender or any glTF viewer. `--at 1.5` exports one pose instead, `--set` brings the backdrop, and `--scale 0.05` makes it a true-size miniature in metres for AR. The finger marks and the boil are drawn by the clay shader, so they stay behind, and so does `kit.weather`; the lumps and dents come along because they are in the mesh. In code, `toGLB(stage.scene, { stage })` and `toOBJ(scene)` from `claymation/export` do the same in a browser.

Clay that bends its own points, like a `doodle()` that squashes and waves or the waves of a `sea()`, comes out in one pose. Add `--shapes` (`shapes: true` in code) and every shape it takes goes into the file as a glTF morph target, switched on twos like the rest. A shape that comes back is stored once, and pieces that keep their shape add nothing. It makes a big file: the 8 second doodle scene goes from 9 MB to 213 MB, so keep the loop short. The colours stay those of the resting pose, foam on a sea included, and a sea made with `gpu: true` stays flat, because only the shader knows its waves.

`--shapes` works on the loop that `--glb` writes: without `--glb`, or with `--at`, it does nothing. It follows plain meshes only. Skinned and instanced meshes, meshes that already have morph targets of their own, and geometry whose positions or normals are interleaved or not plain `Float32Array`s export as they do without it, and so does a mesh that gets new geometry each frame.

## Running the examples yourself

The browser needs nothing installed. Open the [live demos](https://fournarin.github.io/claymation/), or serve the assets folder and open a page:

```bash
cd skills/claymation/assets && npx serve .
# then open /stage/?scene=../scenes/breakfast.js, /games/pad-hop/ or /pages/landing/
```

Add `?orbit` to look around, `?t=1.5` to hold a frame, and `?light=golden` (or `night`) to relight. On `/stage/`, `?safezone` shows a 9:16 frame with the parts that TikTok, Reels and Shorts cover shaded. Space pauses, and `s` saves a PNG.

Headless rendering, which the agent uses to check its work, needs Node 22+ (ffmpeg too, for video). It needs no display or GPU:

```bash
npm run setup                                   # three 0.162.0, headless-gl, pngjs
node skills/claymation/scripts/render.mjs skills/claymation/assets/scenes/breakfast.js --still 1.2
node skills/claymation/scripts/render.mjs skills/claymation/assets/scenes/lily-pond.js --webp --size square
```

`npm run gallery` renders the gallery again, `npm run reel` the showreel and `npm run figures` the pictures above. `npm run clip` films the front page and takes the social preview, and `npm run site` builds the whole site into `_site`.

## What is inside

```
skills/claymation/
  SKILL.md                 the workflow, the look rules and the checklist the agent follows
  references/              characters, film, shapes, motion, set-light-lens, web-and-games: detail it reads as needed
  assets/lib/              claykit.js (shapes, sculpting, materials, set, clock), claywasm.js (WASM SIMD128
                           sculptor), claypost.js (lens), claystage.js (one stage for the browser and the
                           headless renderer), claytext.js (letters and logos), claydoodle.js and clayalive.js
                           (a drawn line becomes a creature, and acts), claypose.js, clayfolk.js and claysets.js (people
                           and places), clayfx.js, claysound.js and claycaptions.js (small effects, sound, what is said),
                           clayexport.js (GLB and OBJ)
  assets/scenes/           ball.js (the shortest), bunny.js, starter.js, doodle.js (the front page's drawings) and more worked
                           scenes, each with what it shows on its first lines
  assets/games/pad-hop/    a complete game: pure rules, clay view, HTML input and HUD
  assets/pages/landing/    a landing page with a live clay hero that blends into the page
  assets/stage/            mountStage() for any page, and a full-window viewer
  scripts/render.mjs       headless renders: --still, --sheet, --mp4, --webp, --gif, --check, --stats, --glb, --shapes, --obj
types/                     TypeScript declarations for the npm package
```

## Good to know

- **The renderer uses headless-gl 10** (a release candidate), which ships ready-made builds for Node 22, 24 and 26 on Linux, macOS and Windows. The older 8.x has none for Node 24 or newer. If it still will not load, the agent says so and gives you the browser viewer to look at instead. Everything still works in the browser.
- **Rendering from the command line needs three.js 0.162.0**, the last release that runs on headless-gl's WebGL1. In a page, newer releases work too: 0.162, 0.170, 0.181 and 0.188 were tried.
- **Sculpting runs on the CPU**, so a detailed scene takes a few seconds to build before the first frame.
- **Sets use soft shadows by default.** `claySet()` and `meta.set` use `lampSize: 0.09`, so a shadow is crisp where the clay touches the table and softer further off. Set `lampSize: 0` in a scene or in `meta.set` to opt back into sharp, even shadows; it is also quicker to draw, and `fastClay: true` keeps them.
- **A sheet with no thickness needs both its sides to cast a shadow.** Clay casts its shadow from the side that faces the lamp, so a flat plane lit from behind casts none. Make it with `clay(color, { side: THREE.DoubleSide })`. Pieces made with `piece()`, `text()` and `logo()` are solid and need nothing.

## Tests

```bash
npm test
```

The tests cover sculpting (every piece comes out as a closed mesh, even where its bounds cut it), letters and logos (every character in every style, SVG paths with curves, arcs and holes, the right way up), exporting (valid GLB and OBJ from real scenes, motion on twos, files that load back into three.js), the npm package (what it ships, and types that match the exports), the game rules (determinism, every level solvable, the autopilot surviving 40+ rows), the browser stage under a stand-in DOM with a real WebGL context (playing on twos, pause, held frames, reduced motion, tall screens, orbit, the game's input) and the landing page's own script (matching the sky, playing only on screen, the pause button), the front page (any scribble becomes a creature that stands, undo, links that open as the same drawing) and the site (every file a page names is there).
