# Set, light and lens

## The set: `kit.claySet(scene, opts)`

The stage builds this for you from `meta.set` and `meta.light`. It is a sweep backdrop (a floor that curves up into a wall, like a paper sweep in a photo studio) made of the clay material, plus a three-light rig and soft shadows scaled to the set.

| `meta.set` option | Default | Meaning |
| --- | --- | --- |
| `backdrop` | `0xead2bd` | colour of the sweep |
| `floor` | `null` | a colour for a round clay mat on the floor under the subject |
| `size` | 6 | width of the usable floor. Scales the lights and shadows too, so make it match the scene (a character close up: 4; a diorama: 6 to 8) |
| `sweep` | `true` | `false` for a flat floor only |
| `back` | `size × 0.45` | how far back the floor runs before it curves up |
| `shadowSize` | `size × 0.7` | half-width of the shadow box. Raise it if shadows cut off at the edge of a big set; lower it for crisper shadows on a small one |
| `pool` | 1 | strength of the pool of light on the sweep behind the subject, falling off to darker edges as a studio lamp throws on paper. 0 for an evenly lit backdrop. It is gentler at night and in the rain |

Inside `build`, `ctx.set` has `{ root, key, fill, rim, backdrop, exposure, setLight(name) }`. You can hide the backdrop for an outdoor scene (`set.backdrop.visible = false`, then a `scene.background` colour and `scene.fog` in the same colour). You can move `set.root` to carry the lights and the shadow box along with a travelling camera, as pad-hop does.

## Depth: build a world, not a subject on a table

A subject alone on a plain sweep reads as a product shot. Even a still life gains from a surface under it and a few things behind it (the breakfast example: a plank table, a jam jar and a vase of daisies out of focus). Most scenes look far richer with three layers:

- **Foreground:** a few things close to the camera, low in the frame, that the lens blurs: reeds, grass tufts, pebbles, fallen leaves. They frame the subject and give the set scale.
- **Middle:** the subject, in the focus band, with its ground dressed around it so it sits in a place.
- **Back:** larger, simpler shapes that the lens blurs: hills, tree trunks, ferns, clouds. Make them paler, bluer and less contrasty the farther away they are, as distance does to colour. That one rule does more for depth than any amount of blur.

Cheap ways to build the layers:

- **Ground:** a `PlaneGeometry` with vertex colours under a shared `kit.clay(c, { vertexColors: true })` material, coloured in patches with `kit.noise3` (grass and bare earth, moss and leaf litter). It costs nothing to sculpt.
- **Big background shapes:** plain three.js geometry (half spheres for hills, a `LatheGeometry` for a trunk with a root flare) under the clay material. They are out of focus, so they do not need sculpting.
- **Repeats:** sculpt one leaf, fern frond, daisy or pebble and clone it many times with different turns and sizes, in two or three colours. See lily-pond and snail-log.
- **Foreground for free:** clone the tufts, daisies or clouds you already sculpted, scale them up two to three times and stand them at the bottom corners, just inside the frame. The lens turns them into soft shapes to look past (lily-pond's grass, balloon-hill's low clouds). Big blurred pieces can be sculpted at low detail too.
- **Fill the frame.** Check the tall and the wide render separately. Each needs its own target and width, and each should have something worth looking at in every part of the frame, not a strip of empty floor.
- **Something alive in the back.** A dragonfly, birds, chimney smoke or drifting clouds moving on twos make the world feel lived in, at very little cost.

A world built this way often runs past the end of the sweep. Raise `size` and `back` so the backdrop sits behind the last layer, and set `shadowSize` to the area the shadows really need.

Pick the backdrop colour from the subject's world, desaturated: a pale sky blue for outdoors, warm cream or peach for a kitchen or toy-box look, a soft green for a garden. A saturated backdrop fights the subject.

## Light presets (`meta.light`)

| Name | Mood | Use for |
| --- | --- | --- |
| `studio` | neutral, warm key from the front left, cool rim | characters, products, anything on a plain sweep |
| `morning` | soft warm key, cool blue fill | outdoor days, gardens, ponds |
| `golden` | low, orange key from the right, long shadows | evenings, cosy scenes, nostalgia |
| `overcast` | flat, soft, shadowless | calm, diagrammatic, small icons |
| `rainy` | cool, soft, low contrast, slightly dim | wet days, grey skies, melancholy scenes. Pair with a blue-grey backdrop |
| `night` | blue moonlight with a strong rim | night scenes. Add warm `PointLight`s in windows or lamps for contrast |

`set.setLight('golden')` switches light at run time. A custom preset is an array in the same form as `kit.LIGHTS` entries: `[keyColour, keyIntensity, [x, y, z], skyColour, groundColour, fillIntensity, rimColour, rimIntensity, exposure]`.

## Framing: `kit.frame(camera, aspect, opts)`

Do not place the camera by hand. Give the region that must be seen, and `frame` backs off until it fits any screen shape:

```js
const fit = (a) => kit.frame(camera, a, {
  target: [0, 0.4, 0],       // what to look at
  dir: [0, 0.45, 1],         // the direction from the target to the camera (any length)
  tallDir: [0, 1.2, 1],      // optional: a higher view for tall screens, so a wide set fills the height
  width: 6, height: 3.4,     // the window around the target that must fit
  fov: 30, tallFov: 40,      // a long lens (25 to 35) reads as a miniature
});
fit(aspect);
return { update, resize: fit };
```

A low camera (`dir` y around 0.3 to 0.5 of z) feels like looking into a diorama at eye level. A high one (y greater than z) feels like a board game. Long lenses (`fov` 25 to 35) flatten the space like a macro photo. A wide lens breaks the miniature feeling. For tall screens, pass a different `width` (for example `a >= 1 ? 7.4 : 4.8`), so a phone shows the heart of the scene rather than a tiny whole.

For a tall frame made on purpose (a reel or a story), turn the set so long things run diagonally away from the camera rather than straight across: put everything in one group and rotate it (`world.rotation.y = -0.4`). Let the ends run off the frame. Keep the subject in the upper middle, and leave the empty backdrop above it for captions (snail-log).

## The lens: `meta.lens`

`claypost.js` adds the macro look after the light: a band in focus with the top and bottom going soft (tilt-shift), a vignette and fine grain.

| Option | Default | Meaning |
| --- | --- | --- |
| `focus` | 0.45 | screen height of the sharp band (0 bottom, 1 top). Put it on the subject's eyes |
| `band` | 0.16 | half-height of the sharp band. Raise it (0.25 to 0.3) when the subject is tall |
| `blur` | 2.5 | strength. 0 is off, 2.5 is a believable macro lens, 5 is a strong toy-model look |
| `vignette` | 0.28 | edge darkening. Use 0 on a page where the scene must blend into the page colour |
| `grain` | 0.03 | film grain, new every stop-motion frame |

Set `lens: false` to turn it off, for example for pixel-exact tests. On the command line, `--nolens` and `--grain 0` do the same.

## Artefacts and their causes

- **Sawtooth or stair steps where water meets a pad, or where two pieces intersect.** This is depth precision. WebGL1 render targets get a 16-bit depth buffer, so the near plane must not come close. The stage uses near 0.25 and far 80, which suits sets up to about 20 units deep. Never lower the near plane. Instead, move a very close camera back and use a longer lens. Changing the shadow bias does not fix this.
- **Shadow acne (fine stripes on lit surfaces).** Raise `set.key.shadow.normalBias` slightly (0.02 to 0.04).
- **Shadows cut off in a straight line.** The shadow box is too small: raise `meta.set.shadowSize`.
- **Blurry shadows everywhere on a big set.** The shadow box is too big for its 2048 map. Lower `shadowSize`, or make the set smaller.
- **A stray shadow across the backdrop from something high up (a cloud, a lamp).** Set `castShadow = false` on that piece.
- **Everything looks flat and grey.** Check that pieces kept their contact shading (`vertexColors: true` on shared materials), that the light preset suits the backdrop, and that the backdrop is not grey under warm light.
