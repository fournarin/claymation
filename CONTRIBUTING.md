# Contributing

Thanks for wanting to help. New scenes, fixes to the look, and better docs are all welcome.

## Set up

You need Node 22 or newer. ffmpeg is only needed for video output.

```bash
git clone https://github.com/fournarin/claymation
cd claymation
npm run setup     # three 0.162.0, headless-gl, pngjs, into skills/claymation
npm test
```

To look at things in the browser:

```bash
cd skills/claymation/assets && npx serve .
# open /stage/?scene=../scenes/starter.js
```

## Adding a scene

1. Copy `skills/claymation/assets/scenes/starter.js` and put the prompt in quotes on its first line.
2. Build it with the kit, following `SKILL.md` and `references/shapes.md`. Letting your own agent do the first pass with the skill installed is fine, then tidy it up.
3. Render it and go through the checklist at the end of `SKILL.md`:

   ```bash
   node skills/claymation/scripts/render.mjs path/to/scene.js --still 1 --out out/myscene
   node skills/claymation/scripts/render.mjs path/to/scene.js --sheet 6 --out out/myscene
   node skills/claymation/scripts/render.mjs path/to/scene.js --stats
   ```

4. Open a PR with a still or a WebP loop in the description.

A loop has to close (the pose at `t = seconds` matches `t = 0`), and the build should stay under about 6 s and 2 M triangles so it runs on a phone.

## Changing the kit

`claykit.js`, `claypost.js` and `claystage.js` are shared by every scene, so a change there changes all of them. Before you open the PR:

- run `npm test`
- render the four gallery scenes before and after your change and compare them (`npm run gallery` renders them all)
- add a test when you fix a bug that can be checked without looking, like the closed-mesh test in `tests/claykit.test.mjs`

When you add or change something the kit exports, update its declaration in `types/` too. `npm test` checks that the names match, and `npm run types` (after `npm install` in the repo root, for TypeScript) checks the signatures against `types/check.ts`.

three.js stays pinned to 0.162.0, the last release that runs on headless-gl's WebGL1.

## Style

- Plain ES modules, no build step, no new dependencies unless there is no way around it.
- Comments say why, in plain sentences.
- Original characters only. Please don't recreate characters or sets from existing films or studios.

## Reporting a problem

Use the issue templates. For anything visual, a render or screenshot saves a lot of back and forth.
