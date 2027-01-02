# People, animals and places

Everything here is clay from the kit: sculpted once in `build()`, posed in `update(t)`. One unit is about the height of a child. A person is about 1.2 tall and faces +z; a critter is about 1 long and faces +x. `assets/scenes/kite.js` uses most of it. An option or a name the kit does not know throws an error that lists the ones it does.

## People: `kit.person(opts)`

```js
const ana = kit.person({ hair: 'bob', hairColor: 0x2e2422, skin: 0xc98a5e, face: 'heart', top: { color: 0x4f8fc0 }, seed: 3 });
scene.add(ana.group);
ana.act(t, [[0, 'stand'], [0.8, 'wave'], [2.4, { ...kit.POSES.akimbo, mood: 'proud' }]], { loop: meta.seconds });
```

| Option | Values |
| --- | --- |
| `face` | `round` `oval` `square` `pear` `heart` |
| `nose` | `button` `round` `big` `long` `none` |
| `hair` | `short` `tuft` `bob` `long` `bun` `ponytail` `pigtails` `curly` `spiky` `balding` `bald`, with `hairColor` |
| `hat` | `cap` `beanie` `straw` `chef` `hood` `party` `crown`, or `{ kind, color }` |
| `beard` | `moustache` `full` `goatee` |
| `top` | `{ color, kind: 'shirt' \| 'dress' \| 'coat', sleeves: 'long' \| 'short', stripes: colour, buttons: true }` |
| `bottom`, `shoes`, `apron`, `scarf`, `glasses` | `{ color }`, then colours (`glasses: true` is white) |
| `build`, `legs`, `headSize` | thin 0.8 to stout 1.5, short 0.55 to long 1.5, about 1. A child: `legs: 0.65, headSize: 1.15` |
| `skin`, `eyes`, `cheeks` | a colour, `{ size, iris }`, `false` for no blush |
| `animal` | `cat` `dog` `fox` `raccoon` `bear` `mouse` `rabbit` `pig`, with `coat`, `belly`, `points` (see "Animals that act like people") |

What you leave out (`face`, `nose`, `build`, `legs`, the colours of the clothes) differs by `seed`. In a film with several people, choose them on purpose.

This is where a character starts, not where it ends. Give each one thing nobody else has, made for this story: a tool belt, a letter bag, a bandage on the nose, one odd sock. `piece()` it and add it to a bone: `ana.bones.chest.add(bag)` (also `hips`, `neck`, `handL`, `handR`), or `ana.head.add(...)`.

### Acting

`act(t, keys, { loop, with })` goes from pose to pose the way an animator does: hold, a small wind-up, a quick move, a little too far, settle. A key is `[time, pose]` or `[time, pose, { move: 0.33, snap: 1 }]`; `snap: 0` with a longer `move` is soft and slow. A pose is a name, an object, or a function of the seconds since its time, for something that goes on (a knock, a nod). Give `loop: meta.seconds` when the film loops. Hold each pose 0.5 s or more: three or four strong poses in 4 seconds is plenty.

- **Names** (`kit.POSES`): `stand` `wave` `cheer` `akimbo` `point` `think` `shrug` `bow` `scared` `clap` `dance` `jump` `nod` `no` `carry` `crouch` `sleep` `facepalm` `laugh` `knock` (start the `knock` sound with the pose for three taps and a wait) `sneeze` (winds up for half a second, then goes). Build on one: `{ ...kit.POSES.point, mood: 'angry' }`. Some are functions: `(s) => ({ ...kit.POSES.wave(s), mood: 'sad' })`.
- **Moods**: `neutral` `happy` `joy` `sad` `angry` `surprised` `scared` `sleepy` `asleep` `proud` `sly` `thinking`, `laugh` and `content` (eyes shut with joy), `ouch` (eyes screwed up). Or set the parts: `mouth` (`flat` `smile` `smirk` `grin` `laugh` `frown` `oh` `oo` `ah` `ee` `wobble`), `eyes` (`open` `shut` `happy` `squeeze`), `lids` 0 to 1, `brows: [up, inner end up]`.
- **Body**: `handL` and `handR` are `[out, up from the shoulders, forward]`, at most about 0.33 away; `footL`/`footR`, `hips: [x, y, z]`, `lean`, `sway`, `twist`, `nod`, `turn`, `tilt`, `shrug`, `lift`. `gripL`/`gripR`: `relaxed` `open` `fist` `point`; `palmL` and `fingersL` are directions. L is the figure's own left.
- **Looking**: `gaze: [x, y, z]` turns the eyes to a point in the world. `look: [side, up]`, -1 to 1, turns them by hand. At something close the eyes cross by themselves; `cross: 1` crosses them anyway. Look first, then move: a glance one beat before the action tells the audience what is coming.
- **Touching**: `touchL`/`touchR: [x, y, z]` puts the hand on a point in the world (a door, a friend's shoulder).
- **Sitting**: `{ ...kit.sitting(chair.userData.seat), ... }`, with the figure's group where the chair is.
- **Talking**: `const say = kit.mouthing('Good night!', t - 0.5, 1.2);` then `act(t, keys, { with: say ? { mouth: say } : {} })`.
- **Blinking**: `blink: kit.blink(t, meta.seconds, seed)`.
- **Holding**: `hold('R', thing)` once in `build()`. A `kit.mug()` stays level; give `upright: true` for your own cup or candle. `carry(thing)` is for both arms, with the `carry` pose.

Each move lands a hair off, and no two steps are alike, so it feels handmade. `touch: 0` in a pose turns that off. Don't add jitter of your own.

### Walking

```js
const way = kit.path([[-2, 0.4], [-0.6, 0.6], [0.8, 0]]);            // [x, z] points, { closed: true } for a round trip
ana.walkAlong(way, Math.min(1, t / 2.5) * way.length, { mood: 'happy' });   // moves and turns the group too; call it before act() as well, so that the place never depends on the frame before
```

Distance drives the feet, so they never slide. About 0.9 units a second is a stroll. `run: true` runs. Hands given in the options (`handL`) carry something while the legs walk. Once it has arrived, `act()` with keys that start at the time it arrives; change `group.rotation.y` a little per frame to turn round. To walk on the spot, `walk(d)` and roll the set by `d`.

## Animals that act like people

`kit.person({ animal: 'raccoon', scarf: 0xe2b33c })` is an animal on two legs with everything a person has: poses, moods, `act`, `walkAlong`, `hold`, hats and clothes (`top: { color }` dresses it, otherwise it wears its fur). Use it when the animal does something with its hands: cooks, steals a pie, reads. `wag` in a pose swings the tail.

## Animals on four legs: `kit.critter(opts)`

`pose`: `stand` `sit` `loaf` `curl`. `ears`: `cat` `fox` `round` `floppy` `long` `none`. `tail`: `thin` `brush` `stub` `none`. `muzzle` 0 (cat) to 1 (wolf), `legs`, `plump`, `stripes`, `colors: { coat, belly, points, nose }`. Scale the group: a cat beside a person is about 0.45, a dog 0.6.

- `walkAlong(path, d, { gait: 'walk' | 'trot' | 'run', wag })`, for one made with `pose: 'stand'`. A dog trots at about 1.2 units a second at scale 0.6.
- `pose({ y, pitch, bend, turn, neck, wag, tail, blink, feet: { FL: [x, y, z] } })`. `wag: Math.sin(t * 14)` is a happy dog.
- `sit` from 0 to 1, in `pose` or `walkAlong`, for one made with `pose: 'stand'`: it goes down on its haunches and comes up again, and the paws stay where they are. Let it come to a stop first, with `end`: `dog.walkAlong(path, d, { end: 2, sit, wag })`. To walk on, `start: 2` and a new `end`. The longer the `legs`, the more upright it sits: 0.7 or more for a dog or a cat that sits up, and with very short ones it nearly lies down.

## Places

Each stands on y = 0 with its front to +z. Clone, scale and turn them freely.

- **Outdoors**: `ground({ color, patch, rise, level })` with `userData.heightAt(x, z)`; `hill({ color, width, height })`, paler the farther; `tree({ kind: 'round' | 'pine' | 'palm' | 'bare', height })`, `bush({ berries })`, `tuft`, `flower({ kind: 'daisy' | 'tulip', color })`, `rock`, `cloud`, `fence({ length })`, `bench({ width })` for two to sit on (`userData.seat`, like `chair`), `lamp({ lit })`, `house({ wall, roof, width, door, windows, lit, open })` with `userData.hinge` (turn its y to open the door) and `userData.door`.
- **Indoors**: `room({ wall, floor, width, depth, window: { x, y, width, view } })`, its floor at y 0.035. Make it wider than the frame. `chair` and `sofa` (`userData.seat`), `table({ round, cloth })` (`userData.top`), `bed` (`userData.top`, `userData.head`), `rug`, `picture`, `mug`. Use the `lamplight` or `morning` light: `night` and `candle` are very dark indoors.
- **`scatter([kit.tuft(), kit.flower()], { count, area: [x0, z0, x1, z1], avoid: [[x, z, radius]], on: lawn })`** sows small things and keeps them off the path of the action.

Three layers make a place: something low and near in front (a tuft, a rug), the action, and something paler behind (a hill, a wall with a window). Make `set: { size }` 12 or more when the camera sees the horizon.
