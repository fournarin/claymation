# A film people share: shots, sound, captions and small effects

For anything with a story in it. `assets/scenes/pie.js` does all of this in 8 seconds: copy it.

## Shape it first

Write it as beats, one line each, with times, before any code:

1. **Hook (0 to 1.5 s).** Something already moves in the very first frame, and we see who wants what.
2. **Turn.** One thing goes wrong or arrives. Stop everything for half a second just before or after it: no music, no movement, only eyes.
3. **Reaction, close.** The face is the joke or the tear. Give it at least 0.8 s.
4. **Ending.** Something we did not expect but should have. Hold the last pose for a second.

Six to nine seconds, two to five shots. Keep what the person asked for word by word: every noun in the request is on screen, every verb happens.

## Shots: `kit.shots(camera, aspect, list, { set, seconds })`

```js
export function build({ kit, scene, camera, aspect, set }) {
  const cut = kit.shots(camera, aspect, [
    [0,   { target: [0, 0.7, 0], dir: [0.05, 0.16, 1], width: 3.5, height: 1.95, tallWidth: 2.5, safe: true }],   // wide: where are we
    [2.6, { target: [-0.4, 0.95, 0.2], dir: [0.7, 0.1, 1], width: 1.5, height: 0.95, push: 1.12, safe: true }],              // close: a face, creeping in
    [5,   { target: [0, 0.75, 0], dir: [0.05, 0.14, 1], width: 2.5, height: 1.5, move: 0.5, safe: true }],              // glides back out
  ], { set, seconds: meta.seconds });
  return { resize: cut.resize, update(t) { cut(t); /* then the acting */ } };
}
```

Each shot takes what `kit.frame` takes, and `move` (seconds to glide there; 0 is a cut), `push` (creeps in while it lasts), `focus` and `band`. The backdrop turns with the camera. Pass `set`, return `cut.resize`, and don't call `kit.frame` as well.

- Cut on a move or a look, never in the middle of a hold. He looks up: cut to what he sees.
- A close-up of somebody 1.2 tall: target their head (y about 0.95), width 1.4, height 0.9. Put the camera on the side they look towards, so that both eyes show.
- Two people who face each other: keep the camera on one side of them in every shot, so that left stays left.
- Use `loop: false` in `meta`. Nothing else changes, as long as `update(t)` depends only on `t`.
- Props near a face in one shot may be in the way in the next. Look at one still from every shot.

## Sound

A film without sound is scrolled past. Return `sound` from `build()`, and `--mp4` puts it in the file. It is all made by the kit (`assets/lib/claysound.js`), so there is no licence to ask for.

```js
sound: {
  music: 'sneaky',                     // playful tender sneaky sad triumph lazy waltz. It ends when the film ends
  ambient: 'birds',                    // birds sea wind rain night room city machine, or a list
  hush: [[3.7, 6.2]],                  // the music stops here: just before the turn, until the release
  at: [[0.4, 'step'], [3.9, 'thud'], [6.2, 'laugh', { pitch: 1.5, pan: -0.4 }]],
}
```

- **Body and things**: `step` `pop` `plop` `boing` `whoosh` `thud` `bump` `slam` `crash` `clatter` `splash` `squeak` `polish` `click` `tap` `knock` `ding` `bike` (a bell) `sparkle` `magic` `creak` `rustle` `flap` `rise` `fall` (slide whistles) `skid` `roll` (wheels) `sizzle`.
- **Voices**, without words: `laugh` `giggle` `ah` `oh` `hm` `huh` `wow` `yay` `gasp` `sigh` `ouch` `scream` `cry` `sneeze` `snore` `talk`, and `meow` `bark` `honk` `quack` `chirp`. `pitch` 1 is a grown-up, 1.5 a child, 0.75 somebody big.
- **Options**: `gain` (1; steps about 0.3), `pitch`, `pan` -1 to 1, `length` in seconds.

Give a sound to everything that touches, and to every change of face. Put it on the exact frame of the contact, taken from the same constants that time the acting. `talk` goes with `kit.mouthing`. Too many at once is mud: one lead sound at a time.

## Captions

Most people watch with the sound off. Return what is said as `captions`, next to `sound`, and it is in the MP4, WebP and GIF:

```js
captions: [
  [0.4, 'Who took my pie?'],
  [3.2, 'Not me.', { length: 1 }],      // seconds. Without it a caption stays as long as it takes to read
]
```

- **The browser preview does not show them**, and neither do stills, sheets and `--frames`: ffmpeg writes them over the finished film. To see one, take a picture out of the MP4 (`--draft` will do): `ffmpeg -ss 1 -i out/pie.mp4 -frames:v 1 out/look.png`.
- Any language: ffmpeg finds a font that has the letters, and the render does not start if there is none. Leave emoji out: they come out as white line drawings, and on a Mac ffmpeg has no font for them.
- Two lines at most: about 40 letters in a 9:16 film and 80 in a wide one, half as many in Chinese, Japanese or Korean. Say a longer one in two captions. `\n` begins the second line where you want it. A single word that is longer than a line, such as a link, makes the letters of all captions smaller.
- The next caption takes the place of the last one, so nothing has to be timed twice.
- In a 9:16 film they stand at the bottom of the window that `safe: true` keeps clear, 55 to 65 % of the way down. Keep faces, hands and props above that.
- Next to the MP4 is a `.srt` with the same words and times, for YouTube and others that take subtitles as a file. VLC and mpv open it by themselves and show the words twice: move it away to see the film as it is.
- The ffmpeg needs libass. Homebrew's plain `ffmpeg` has none: `brew install ffmpeg-full`, and put `$(brew --prefix ffmpeg-full)/bin` first on the PATH.

They are white with a dark edge, which reads well over any picture. A film can have a look of its own, and so can one caption, such as a colour for each speaker:

```js
captions: {
  font: 'Georgia', size: 1.1, color: 0xfff3d6, edge: 0x3a2418,
  at: [[0.4, 'Who took my pie?'], [3.2, 'Not me.', { color: 0xffd84a, top: true }]],
}
```

`font` is the name of one that is installed, and the render stops if ffmpeg does not know it. `size` is 1 for the usual one and 4 at most. `top: true` puts the words at the top of the clear part, for a moment that needs the room further down.

## Small effects

Each is a group. Make it and place it in `build()`, then `play(t - when)` in `update`. It hides itself before and after.

| | |
| --- | --- |
| `kit.splash({ color, size, length })` | a crown of water, drops and rings: for somebody falling in |
| `kit.puff({ color, size })` | dust from a landing, a skid, a quick start |
| `kit.confetti({ colors, size, count, length })` | flat bits in a few colours that fly up, turn over and fall: for the moment somebody wins. `seed` says where each one flies |
| `kit.sparkle({ color, size })` | a glint with a glow. It faces +z: copy `camera.quaternion` in a turned shot |
| `kit.sign(kind, { size, count, length })` | over a head: `heart` `star` (dizzy, they go round) `question` `exclaim` `note` `z` `drop` (sweat, tears) |
| `kit.weather(kind, { seconds, count, speed, wind, width, height, depth, color, size })` | `snow` `rain` `hail` (it jumps) `leaves` (autumn) `sand` (a storm), over an area round the group and down to its floor. It goes on all the time: give it `seconds: meta.seconds` and it closes with the loop, then `play(t)` |

One sign says what a face can't at the size of a phone. Two in one film is the limit. Put it inside the frame of its shot, beside the head rather than high above it.

`wind` blows the weather to the right, below 0 to the left. Make its area wider than the shot, and keep it in front of a house: it falls through roofs. `ambient: 'rain'` or `'wind'` is the sound to go with it.

## Rendering it

`--mp4 --draft` first: an 8 second film takes about half a minute, with sound. Get the timing right there. The real render takes a few minutes, so run it in the background and wait for it.
