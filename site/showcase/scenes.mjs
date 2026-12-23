// The scenes on the showcase page, in the order they are shown.
// `prompt` must be the exact sentence the scene was made from: for the skill's own examples it is the first line of
// the scene file, and tests/showcase.test.mjs checks that it still is. `from` says how the scene was made, and the
// page words each kind differently, so no example is passed off as one-shot output.
//   example: a worked example that ships with the skill, built up over many rounds while the skill was written
//   eval:    made from scratch from the sentence alone in an eval run, with no hand edits after it ended
// `media` names files in site/showcase/media: <media>.mp4 and <media>.jpg (the poster, or the image for a still).

export const INSTALL = 'npx skills add fournarin/claymation';

export const SCENES = [
  {
    id: 'pad-hop', title: 'Pad Hop', from: 'example', media: 'pad-hop', aspect: '16 / 9',
    prompt: 'A frog crosses an endless pond by hopping onto drifting lily pads.',
    source: 'skills/claymation/assets/games/pad-hop/scene.js', file: 'skills/claymation/assets/games/pad-hop/scene.js',
    live: 'games/pad-hop/', liveLabel: 'Play it',
    note: 'A playable game: arrow keys or tap to hop. The clip is its autopilot. It ships with the skill and was worked on over many rounds.',
  },
  {
    id: 'lily-pond', title: 'Lily pond', from: 'example', media: 'lily-pond', aspect: '16 / 9',
    prompt: 'A frog hopping between lily pads on a little clay pond, stop-motion, seamless loop.',
    file: 'skills/claymation/assets/scenes/lily-pond.js', live: 'stage/?scene=../scenes/lily-pond.js',
  },
  {
    id: 'breakfast', title: 'Breakfast', from: 'example', media: 'breakfast', aspect: '16 / 9',
    prompt: 'A clay breakfast on a wooden table: fried egg on toast, strawberries, a mug of coffee with steam, jam and daisies.',
    file: 'skills/claymation/assets/scenes/breakfast.js', live: 'stage/?scene=../scenes/breakfast.js',
  },
  {
    id: 'balloon-island', title: 'Balloon island', from: 'example', media: 'balloon-hill', aspect: '16 / 9',
    prompt: 'A hot-air balloon bobbing beside a little floating clay island with a cottage and a tree, birds and clouds drifting by. Loops.',
    file: 'skills/claymation/assets/scenes/balloon-hill.js', live: 'stage/?scene=../scenes/balloon-hill.js',
  },
  {
    id: 'snail-log', title: 'Snail on a log', from: 'example', media: 'snail-log', aspect: '9 / 16',
    prompt: 'A clay snail on a mossy log in a little wood pokes out its eye stalks and looks around, then tucks them back. A 4 second loop for a reel.',
    file: 'skills/claymation/assets/scenes/snail-log.js', live: 'stage/?scene=../scenes/snail-log.js',
    note: 'It began as the test of a fresh install: an agent made it from this sentence alone in five rounds. It ships with the skill and was worked on after that.',
  },
  {
    id: 'hello', title: 'HELLO in clay', from: 'example', media: 'clay-letters', aspect: '16 / 9',
    prompt: 'Rolled clay letters spelling HELLO hop one after another on a craft table, then the clay heart cut from a sheet beside them beats twice. Loops.',
    file: 'skills/claymation/assets/scenes/clay-letters.js', live: 'stage/?scene=../scenes/clay-letters.js',
  },
  {
    id: 'lighthouse', title: 'Lighthouse at night', from: 'eval', media: 'lighthouse', aspect: '9 / 16',
    prompt: 'A lighthouse on a rock with waves rolling in, at night, 9:16 reel.',
    how: 'A fresh agent got only this sentence and the skill. 6 rounds, 19 min.',
    off: 'The spray looks like round balls and the rock is plain.',
    file: 'evals/round2/blind/lighthouse/lighthouse.js', eval: 'evals/round2/blind/README.md',
  },
  {
    id: 'balloon-festival', title: 'Balloon festival', from: 'eval', media: 'balloons', aspect: '16 / 9',
    prompt: 'A hot air balloon festival over hills, wide 16:9 loop.',
    how: 'A fresh agent got only this sentence and the skill. 5 rounds, 11 min.',
    off: 'The motion is a calm bob, and the middle hills are one flat band of green.',
    file: 'evals/round2/blind/balloons/balloons.js', eval: 'evals/round2/blind/README.md',
  },
  {
    id: 'snail-turtle-race', title: 'Snail vs turtle', from: 'eval', media: 'race', aspect: '16 / 9',
    prompt: 'A snail racing a turtle across a garden path, 5 second loop.',
    how: 'A fresh agent got only this sentence and the skill. 6 rounds, 21 min.',
    off: 'The dust puffs look like floating pebbles and the path is empty.',
    file: 'evals/round2/blind/race/race.js', eval: 'evals/round2/blind/README.md',
  },
  {
    id: 'robot', title: 'Robot and plant', from: 'eval', media: 'robot', aspect: '1 / 1',
    prompt: 'A tiny robot watering a potted plant on a desk, 4 second loop, square.',
    how: 'Made from scratch from this sentence by following the skill. 4 rounds, 3 min.',
    off: 'The water is a string of beads more than a stream.',
    file: 'evals/scenes/robot-plant.js', eval: 'evals/README.md', small: true,
  },
  {
    id: 'ramen', title: 'Ramen', from: 'eval', media: 'ramen', aspect: '16 / 9',
    prompt: 'A bowl of ramen with steam, chopsticks lifting noodles, 3 second loop.',
    how: 'Made from scratch from this sentence by following the skill. 3 rounds, 4 min.',
    off: 'The chopsticks float with no hand.',
    file: 'evals/scenes/ramen.js', eval: 'evals/README.md', small: true,
  },
  {
    id: 'fox', title: 'Fox in autumn leaves', from: 'eval', media: 'fox', aspect: '16 / 9', still: true,
    prompt: 'A red fox curled up under a tree in autumn leaves, golden light, 4K still.',
    how: 'A fresh agent got only this sentence and the skill. 6 rounds, 12 min.',
    off: 'The leaves look like beans and the tree is only a trunk.',
    file: 'evals/round2/blind/fox/fox-tree.js', eval: 'evals/round2/blind/README.md',
  },
  {
    id: 'birthday-cake', title: 'Birthday cake', from: 'eval', media: 'birthday-cake', aspect: '16 / 9', still: true,
    prompt: 'A birthday cake with candles flickering, still, studio light.',
    how: 'Made from scratch from this sentence by following the skill. 5 rounds, 3 min.',
    file: 'evals/scenes/birthday-cake.js', eval: 'evals/README.md',
  },
];
