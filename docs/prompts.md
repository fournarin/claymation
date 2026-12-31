# Prompt recipes

Copy a prompt into your coding agent to start a scene. Ask it to save the scene as `scene.js`, render the command shown, and look at the result before calling it done. Change the subject, colours or set to make it yours.

The first sculpt usually takes a few seconds on the CPU. In the published scene evaluations, an agent took about 3 to 21 minutes to make a scene; your scene and machine may take more or less. The clip length below is playback time, not a promise about render time. More detail and more frames take longer.

## A still

> Make a single-frame clay still of a small red fox curled up in a yellow armchair beside a rainy window. Keep the fox, chair and window clearly readable, with soft handmade shapes and a simple set. Save it as `scene.js`, render the still below, and inspect the image for framing and clean clay joins.

```bash
node skills/claymation/scripts/render.mjs scene.js --still 1 --size fullhd --light studio --out out/fox-still
```

**Output:** one 1920 × 1080 PNG at 1 second into the scene.

## A short loop

> Make a seamless 4-second clay loop of a sleepy hedgehog slowly stretching, yawning and settling back into its exact starting pose. Keep the motion small enough to read clearly in a square frame. Save it as `scene.js`, render the WebP below, and check that the loop closes smoothly.

```bash
node skills/claymation/scripts/render.mjs scene.js --webp --size square --seconds 4 --fps 12 --light morning --out out/hedgehog-loop
```

**Output:** a 1080 × 1080 animated WebP, 4 seconds long.

## A vertical clip

> Make a 6-second, 9:16 clay clip of a tiny baker carrying a cake across a kitchen, with one clear action and a readable silhouette on a phone screen. Save it as `scene.js`, render the MP4 below, and inspect the frames for cropped details and consistent motion.

```bash
node skills/claymation/scripts/render.mjs scene.js --mp4 --size reel --seconds 6 --fps 12 --light golden --out out/baker-reel
```

**Output:** a 1080 × 1920 MP4, 6 seconds long. MP4 rendering needs `ffmpeg`.

## A web hero

> Make a transparent 4-second clay loop of three colourful bubbles bobbing gently upward and returning to their starting places. Keep the subject centred with room around it, and use no floor or paper backdrop so it can sit over a web page. Save it as `scene.js`, render the WebP below, and check the edges against a coloured background.

```bash
node skills/claymation/scripts/render.mjs scene.js --clear --webp --size hd --width 640 --seconds 4 --fps 12 --light overcast --out out/bubbles-hero
```

**Output:** a transparent animated WebP, 640 pixels wide, 4 seconds long.

## A portrait post

> Make a 4-second clay loop of a paper boat sailing across a little puddle as raindrops make ripples. Compose it for a 4:5 portrait crop, keep the boat away from the edges, and use a soft rainy-day palette. Save it as `scene.js`, render the WebP below, and check that the boat stays in frame throughout.

```bash
node skills/claymation/scripts/render.mjs scene.js --webp --size post --width 640 --seconds 4 --fps 12 --light rainy --out out/boat-post
```

**Output:** a 1080 × 1350 animated WebP, 640 pixels wide, 4 seconds long.

## Sizes and lights used here

The renderer's presets are `hd` (1280 × 720), `square` (1080 × 1080), `post` (1080 × 1350) and `reel` (1080 × 1920). The light names in these commands—`studio`, `morning`, `golden`, `overcast` and `rainy`—are built-in presets. Use `--light` followed by one of those names.
