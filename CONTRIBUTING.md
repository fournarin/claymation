# Contributing

Thanks for wanting to help. Bring your own idea: a scene, a game, a new trick for the kit, a fix, a translation, better docs. It doesn't have to be on the issue list and you don't have to ask first, a pull request is enough. If it's a big one, [tell us what you're up to](https://github.com/fournarin/claymation/discussions) before you put days into it.

Two things to keep in mind: characters are your own, not from films or studios, and children use this too.

Once your first pull request is merged you get a clay creature in the README, next to your GitHub picture. Tell us in the pull request if you'd like a certain colour or animal, or if you'd rather not have one.

## Something small

No install needed for these, the pencil button on GitHub is enough:

- **A language you speak.** When somebody is sent a film, its card opens in their language. Add yours in two places: the greeting (`SAY` in [site/index.html](site/index.html)) and the buttons ([site/draw/gift.js](site/draw/gift.js), copy a line and translate it). Write it the way you'd say it to a friend, please no machine translation.
- **A sentence in the docs** that confused you.
- **A drawing that came out wrong.** Post it in [the drawings thread](https://github.com/fournarin/claymation/discussions/32) and say what it was meant to be. That is how the eyes and mouths got fixed.

No idea yet? There are more under [good first issue](https://github.com/fournarin/claymation/labels/good%20first%20issue). Leave a comment on the one you want so two people don't do the same thing. Write "I'd like to work on this" or `/take` and it's yours right away, up to three at a time. A [bigger job](https://github.com/fournarin/claymation/labels/bigger%20job) needs a few lines about your plan first. If you won't get to it within a few days, drop a quick note so someone else can pick it up. On a first pull request, GitHub pauses the checks until a maintainer clicks approve.

For **v2.0** work (9:16 vertical clips, multi-shot scenes, and MP4 export), read the [Roadmap to v2.0](https://github.com/fournarin/claymation/discussions/305) first. If you'd like to help triage issues or test PRs, say hello in [#294](https://github.com/fournarin/claymation/discussions/294).

Children use this too, so be kind and keep it suitable for them.

## Set up

You need Node 24 or newer. ffmpeg is only needed for video output.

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

4. Open a PR with a still or a WebP loop in the description. The scene's own file is all it takes: the playground offers it under the file's name, and nothing else has to be changed.

A loop has to close (the pose at `t = seconds` matches `t = 0`), and the build should stay under about 6 s and 2 M triangles so it runs on a phone.

## Adding a drawing to "Draw one for me"

One file in `site/draw/sketches/`, and the button finds it by itself. [cat.js](site/draw/sketches/cat.js) is a good one to copy: a name and a few loose lines in a 100 by 100 box, the body first, the feet at 97. To see it, run `npm run setup && npm run site && npx serve _site`.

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
