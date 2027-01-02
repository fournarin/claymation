# Changelog

## 1.10.0 (2027-01-02)

### On the site
- A drawing on paper gets up as clay. **Bring a paper drawing to life** takes a photo or opens one, and so does pasting a picture or dropping one on the page. It keeps its own colours and lines: a creature drawn alone is cut out whole, and a page full of things gets up as one slab, with a button to switch. It is read in the browser and never sent anywhere. A link holds the clay, not the photo. The film can begin with the photo.
- Another photo stands beside whoever is already on the table, and the row moves up to make room. It used to clear the table. Only a table that is full gets cleared, and Undo brings everybody back. Lines that were not clay yet stay too.
- **Eraser**: touch a line, a sticker or a limb and it comes off. Rub in from the edge and the clay there goes, rub inside a drawing from a photo and the place takes the colour round it. One Undo takes back one stroke of it.
- **Draw**, which was Lines: while it is down, a finger draws on clay that is already there, a photo too, and a tap is a dot. How thick the line is can be set beside it, as before.
- The last lump of clay is any colour you like. A link and the code for a web page keep it.
- A line comes out in the colour that was picked. It used to turn black, or take the colour of the creature it touched, and the clay in hand changed by itself after the first drawing and after **Draw one**.
- **Move**, the button with a hand: drag somebody to another place. The others make room, and Undo puts everybody back.
- Lines drawn while the page is still loading are kept and become clay. They used to be lost.
- A finger that begins on a button on the first page no longer pulls the page away, and the page no longer jumps while its letters load.
- Quick taps on the buttons no longer zoom the page on a phone, and the camera no longer comes closer by itself while somebody is being poked.
- Four drawings to try it with, for whoever has none at hand. The creature jumps out of the paper, and the paper stays beside it.
- A round arrow beside the paper turns a drawing that was photographed from the side.
- What a crayon filled in becomes one even patch of clay, and a pair of big drawn eyes becomes a pair of big clay eyes.
- Teeth, petals and whatever else was left white on purpose stay white, a drawing that runs off the edge of the photo keeps its shape, and the corner of a table in the photo stays out of the clay. A photo is read about twice as fast, and a small one as well as a large one.
- The buttons under the paper have pictures, **Keep it** is now **Make a film**, and Undo after the first drawing brings the first page back.
- The film window goes on answering while its film plays, on a slow machine too: it used to draw pictures faster than such a machine could make them.
- The link to star the repo is a button in the film window, right where the film is saved.
- On laptops the words on the first page no longer stand on the lumps of clay. On small phones the red button is no longer half hidden, and the four drawings to try are there as well.

### README
- It opens with a drawing getting up as clay, two buttons, and what to type to give the kit to an agent. Installing used to be three screens down. The translations open the same way.
- Ways to support the work: a star, or a sponsorship. `npm fund` shows it too.
- Three badges: [Trendshift](https://trendshift.io/repositories/435966), where claymation was the number one JavaScript repository of the day on 29 December 2026, and [Trendoday Rising](https://trendoday.com/github/rising/2026/12/28) and [Upstar](https://upstar.dev/r/fournarin/claymation), where it was number one on 28 December, among agent skills on Upstar.
- The README in Turkish, by qwist1233-cpu (#433).

### Films with a story
- People: `kit.person()` with hair, hats, clothes, five faces and fifteen moods. They act from pose to pose, walk without sliding, look at things, talk, sit and hold. `animal: 'raccoon'` (or cat, dog, fox, bear, mouse, rabbit, pig) makes an animal that does all of it on two legs.
- Places: `ground`, `hill`, `tree`, `house`, `room`, furniture and `scatter`.
- `kit.shots()`: a film in several shots, with cuts, glides and a slow push in.
- Sound in the MP4: return `sound` from `build()` for music in six moods, some fifty sounds and wordless voices, and the air of a place. All of it is made by code, so there is nothing to license.
- `kit.splash()`, `puff()`, `sparkle()` and `sign()` for the small things that make an action land.
- `--check` measures what first renders get wrong (feet that slide, clay in the air, a face out of focus or under a phone app's buttons) and says how to fix it. `--draft` renders small and rough, about three times as fast, to judge the timing.
- `frame(..., { safe: true })` keeps the action clear of the buttons of Reels, Shorts and TikTok.
- Two examples: `pie.js`, a film in five shots with sound, and `kite.js`, a loop.
- On npm: `claymation/folk`, `/sets`, `/fx` and `/sound`. Pages that have no people or places in them don't download any of it.

### Added
- Three scenes for the playground: a little steam train on its track, by 73anthonyL (#422), and two tall ones for a phone, an ice cream that gets one scoop too many (#425) and a snow globe that gets a shake (#427), by Saurav-kan.
- "Draw one for me" knows a hedgehog, by Saurav-kan (#424), and an elephant, by rickyjohndeluna-sys (#430).
- Pad Hop can be played with a game controller: the D-pad or stick hops, A hops or starts again, and Start pauses. By Saurav-kan (#426).
- The creatures can get the hiccups: three little jumps, a wait for a fourth that never comes, and relief. `life.play('hiccup')`. By mo0skoza (#416).
- Comma and period step one frame back or forward in the stage viewer, and S and F save a picture and go full screen in the playground. By kami2k1 (#411, #413).
- How to put a scene on a Next.js page, in `docs/library.md`. By morizhafi (#410).
- The creatures can fall asleep: `life.play('sleep')`, and they nod off by themselves when left alone. By lschiaffino (#402).
- `doodle().takeOff()` takes one thing off a creature from anywhere in the pile and can put it back, and the drawings in `claymation/doodle` take any colour as `'#rrggbb'`.
- `doodle().add()` and the drawings in `claymation/doodle` take `paint`: a sheet of up to 8 clays laid over a shape. `packPaint()` makes one short enough for a link.

### Fixed
- Words with accents, like CAFÉ, SEÑOR or ÇA, can be rolled from clay on the command line, and so can ¿ and ¡. The letters É È Ê Ë Ñ Ü Ç Ã Å and the other common Latin accents used to stop with "no clay letter" outside a browser. By MikeFTV (#409).
- An MP4 plays in the colours it was made in. Films used to come out in the colours of old standard-definition video, so pink icing turned a bit orange. By denodell (#418).
- `--mp4` takes an odd size such as 1200x675, and leaves out the last row or column. By patrick-immometrica (#415).
- A canvas with no size in CSS keeps one size on a sharp screen. It used to grow with every resize. By patrick-immometrica (#414).
- A typo in a scene's own `light` stops with the names it knows. By biggybird (#406).
- A folder, or a file with no `build()`, gets one clear line instead of a stack trace. By biggybird (#408).
- `--at` and `--scale` stop on a value that isn't a number, instead of writing a broken file, and `--gif-width` is named when it is the one that is wrong. By Krrishkumar125 (#401).

### Tests
- They run on Windows and macOS too. By hdphuc201 (#405).
- The browser tests wait until the page is ready, also on a slow computer. By mo0skoza (#419).
- The photo reader is checked against light from one side, a dim room, a hand's shadow, ruled paper, a table round the sheet, sheets with nothing on them, a table's corner behind a hand, and white left inside what was coloured in.

## 1.9.0 (2027-01-01)

### Added
- A shared film opens in Bengali, by AyushX1602 (#364), and in Ukrainian (#365).
- Two more prompts to copy in `docs/prompts.md`: pearly bubbles with nothing behind them, and a paper boat for a 4:5 post. By yadaklinus (#341), with a new boat (#365).
- The README in Thai (#365).

### Fixed
- `SKILL.md` names every scene that ships, so an agent hears about the giraffe and seven others too (#365).
- The stage viewer leaves out a `?t=` or `?fps=` that makes no sense, such as `?fps=abc` or `?fps=0`, and plays the scene the way it was written. It used to stop without a word. `?t=0` still holds the first frame. By Sinchu-xD (#360).

### On the site
- The playground buttons are big enough for a thumb on a phone, and the full screen button says when it is on. By qwist1233-cpu (#328), with the full screen button kept beside the clock (#365).
- Every gallery and showcase picture was made again with the softer shadows from 1.8.1 (#361).

### Tests
- A picture missing from somebody else's site no longer fails ours. By suresh-3x (#363).
- The links between our Markdown files are checked, headings included. By hansliu-dev (#362).

## 1.8.1 (2027-01-01)

### Changed
- Shadows are crisp where a piece touches the ground and softer further off, as under a softbox. Scenes you already have get this too, and take a little longer to draw. `lampSize: 0` brings the old edge back, and `fastClay: true` keeps it (#352).
- Pieces touch their shadows. A thin bright line used to run between the clay and its shadow. A sheet with no thickness now needs `side: THREE.DoubleSide` to cast one when the light is behind it (#348).
- The clay's surface is worked out with less repeated work, to the same pixels (#347).
- Finger marks on a `doodle()` are changed in place, so moving one takes a fraction of the time. By rickyjohndeluna-sys (#308, #340).
- `mountStage()` rests while its canvas is off screen and carries on when it is back, as the README said it did. A canvas that is in no page plays on (#342).
- A hat added to a `doodle()` no longer takes its face. `d.faceAt(x, y)` puts the face on another piece (#344).
- The README in other languages moved to `docs/readme/`, because npm showed the Chinese one on the package's page (#342).

### Fixed
- `dispose()` of a mounted stage gives back its shapes, materials, pictures, shadows and lens, and the WebGL context of a canvas that has left the page. Opening and closing a scene about 16 times used to make the browser drop the oldest one. `createStage()` has a `dispose()` too (#342).
- `kit.fitting()`, `kit.spelling()` and `kit.STICKERS` work inside a scene, as the docs show them (#342).
- The birds in `balloon-hill.js` no longer fly through the house, the balloon and the cloud, nor the dragonfly in `lily-pond.js` through the frog (#343).
- The Svelte example in the docs had a sentence in the middle of its code (#342).

### On the site
- Keep it can make a vertical 9:16 film or picture, with your creature clear of the buttons that TikTok, Reels and Shorts lay on top (#345).
- A Face button chooses which piece has the face (#344).

## 1.8.0 (2026-12-31)

### Added
- `--mp4-fps` sets the frame rate of an MP4 apart from the rate the clay is posed at. `--size reel --fps 15 --mp4-fps 30` makes a 30 fps file for Reels, TikTok or Shorts, with each pose held for two frames. By PallaviBobde (#326).
- `--glb --shapes` (`shapes: true` in `toGLB()`) exports clay that bends its own points, like a `doodle()` or a `sea()`, as morph targets, so it moves in the file too. The file gets big, so keep the loop short. By Hritik-Kumar-dev (#322).
- `kit.doodle(strokes, { gpu: true })` bends a creature on the graphics card, shadows included, and `d.bake()` gives you the bent shape when you want to read it. By bitboxx (#280).
- `kit.sea({ gpu: true })` moves the waves and the foam on the graphics card, for a large sea in a live game. By bitboxx (#219).
- Fast clay for live scenes: `fast: true` on a material, or `fastClay: true` for a whole stage. The bumps, prints and dents stay, and only the finest changes in colour and roughness go. By bitboxx (#225).
- A `dusk` light, by Puneet-S16 (#295), and an `underwater` light, by Himanshu-0FFicial (#198, #217).
- Clay creatures shiver, by Juste012 (#215), cheer, by rohith200589 (#232), act shy, by aaxb360-star (#259), and spin, by dharamdan01 (#302). They do it by themselves when nothing is going on, or when you ask with `life.play('cheer')`.
- `width` on a stroke makes a line of a `doodle()` thin or fat. By StarAtNyte (#175, #185).
- Clay letters can spell @ % and =. By ruchipotamsetti (#236).
- More scenes to start from: a rocket, by rickyjohndeluna-sys (#177), a flower and a rain cloud, by aaxb360-star (#259), a campfire, by rohith200589 (#275), a birthday cake, by PallaviBobde (#277), a jellyfish, by rohith200589 (#283), a moon relay rover, by 42potatohead (#300), and a tall giraffe for a 9:16 clip, by PhysBY (#335).
- `?safezone` in the stage viewer shades the parts of a 9:16 clip that TikTok, Reels and Shorts cover. By PallaviBobde (#327).
- The skill looks at a reel's opening, middle and end before it renders the whole clip. By Saksham576 (#325).
- [Six prompts to copy](https://github.com/fournarin/claymation/blob/main/docs/prompts.md), for a card, a README, a vertical clip, a web page, a sticker and a post. By PhysBY (#331).

### Changed
- Pointing at a `doodle()` with a `THREE.Raycaster` tries only the triangles near the ray, so it is many times faster. By Hritik-Kumar-dev (#324).
- A `sea()` on the processor takes about half the time to pose, and `toOBJ()` is faster and needs less memory. By bitboxx (#238).

### Fixed
- `--still` of a scene with `loop: false` skipped the very first pose, so the picture could differ from the same moment in the video. By PallaviBobde (#326).
- `toGLB()` puts the scene back as it was when an export fails part way. By bitboxx (#280).

### On the site
- Lines on the front page can be thin or fat: the Lines button above the stickers, or the keys [ and ]. By StarAtNyte (#175, #185, #222).
- The Lines and Stickers buttons can be dragged out of the way, and stay where you put them (#222).
- Draw one for me knows many more: a whale and a penguin (#196, #200), a butterfly and a crab (#281, #282), by AtharvVhanalkar, a snail, by Himanshu-0FFicial (#227), a turtle, by arry043 (#230, #234), a cactus, a snowman and an octopus, by aaxb360-star (#259), an owl, by Ankitkumar1141 (#274), a cat and a dog, by PhysBY (#292, #298), and a frog, by lschiaffino (#301).
- A shared film opens in more languages: Indonesian, by flaviomartil (#100), Italian and Swedish, by Himanshu-0FFicial (#231, #297), Dutch, Vietnamese, Turkish, Hindi, Russian and Polish, by aaxb360-star (#259), and Greek and Arabic, by AyushX1602 (#278, #321). Arabic reads from right to left.
- The front page bends its creatures on the graphics card, by bitboxx (#280), and so does the film in Keep it, by hdphuc201 (#306).
- The front page keeps drawing when the browser blocks storage. By Dev-priyaa (#176).
- Undo says which keys do the same, by wrvnnull (#193), the clay colours show their number keys, by Himanshu-0FFicial (#228), and the stickers show their names, by aaxb360-star (#259).
- The playground remembers whether its console is open. By volkan-creator (#216).
- The README in Chinese, Japanese, Korean and Spanish (#214), and in German, French and Portuguese, by aaxb360-star (#259).
- [A lesson for ages 12 and up](https://github.com/fournarin/claymation/blob/main/docs/classroom.md) in the playground. By flaviomartil (#131, #239).
- More on [Made by you](https://fournarin.github.io/claymation/made/) (#178, #179, #221, #260, #332).

## 1.7.0 (2026-12-29)

### Added
- Letters and numbers in clay, in the sticker box, to spell a name on a creature. Tap them one after another, or type, and they line up on its tummy.
- `kit.spelling()` says where the letters of a word go, and `d.arrange()` moves several stickers at once.
- Give your agent a picture, such as a photo of your cat, and the skill now says how to make a clay one like it.
- `match.mjs`: measures a picture on a grid in scene units and checks the clay against it, outline over outline, so that shapes come out right by numbers.
- `kit.critter()` can sit, and takes colours for the eyes (`iris`), the stripes (`stripe`) and the hollow of the ears (`ear`). The tips of a cat's and a fox's ears lean out now.
- The README shows the version on npm and whether the tests pass. The site draws these pictures again whenever it is published, and every 6 hours.

## 1.6.0 (2026-12-29)

### Added
- `render.mjs --watch` draws a still again every time you save the scene, `--serve` keeps a renderer warm and takes scenes as lines of JSON, and `--fast` skips the PNG compression. By samccone (#84).
- `op.noise()` adds lumps to a shape without slowing the sculpting down. By samccone (#84).
- A `candle` light: warm, dim and low, for bedtime scenes. By ruchipotamsetti (#121).
- Clay creatures yawn when nothing is going on, by volkan-creator (#114), and nod, by flaviomartil (#91). `life.play('yawn')` and `life.play('nod')` ask for it.
- The docs list everything a creature can do, by devkappiushon (#73), and show the kit in Vue, by AbdulJAbbarMahar (#76), and Svelte, by AyushX1602 (#132).

### Changed
- Sculpting and rendering are much faster: shapes made of `kit.sd` and `kit.op` are compiled to WebAssembly. On an M1 Max a still takes about half a second where it took over two. By samccone (#84).
- A video no longer leaves a folder of PNG frames beside it. Add `--frames` to get the folder. By samccone (#84).

### Fixed
- `render.mjs` stops on a misspelled option (`Unknown option --szie. Did you mean --size?`) instead of quietly ignoring it and rendering the wrong thing. By sarthakshetty94 (#116).

### On the site
- [Made by you](https://fournarin.github.io/claymation/made/), a page of things other people made with claymation. Each piece names its maker and links to the original, and pictures come straight from their makers' own pages. A few open the front page and the README too. Send yours with the "Show something you made" form.
- Draw one for me can draw a dinosaur. By MikeFTV (#99).
- Keys 1 to 8 pick the clay colour on the front page. By webdevsamran (#92).
- Esc closes the sticker box. By zeyadsleem (#117).
- The front page remembers Mute. By VSK-18 (#78).
- The playground steps one frame back or forward, by hansliu-dev (#80), has keys for play, pause and frames, by CabbageCannon (#119), and a Clear button for its console, by arry043 (#127).
- Double click the playground's divider to put it back in the middle. By VSK-18 (#83).
- P pauses Pad Hop. By volkan-creator (#113).
- [A one page activity for a classroom](https://github.com/fournarin/claymation/blob/main/docs/classroom.md). By judelahage (#95).
- On a phone, saving a film or copying its link brings the answer into view. It used to come up below the edge of the card.
- The menu shows how many stars the repo has. The number is written in when the site is published, so your browser asks nobody.
- The little clay face in the browser tab was cut short on every page but the front one.

## 1.5.0 (2026-12-29)

### Added
- A box of clay stickers on the front page: eyes, glasses, noses, moustaches, hats, ears, ties, shoes, stars, hearts and more. Drag one onto a creature, or tap it and it goes where it belongs. It is real clay that bends and hops along, sticker eyes and mouths become the face, and stickers travel in the link and the film. Links from before still open as they were.
- `d.stick()`, `kit.fitting()` and `kit.sticker()` do the same in code, for any creature made with `kit.doodle()`.
- `render.mjs --clear` leaves out the paper behind a scene, so a still or a WebP is see-through round the clay. The title of the README is made with it, from `scripts/title.js`.
- Show it to others, in the Keep it card, copies your drawing's link ready to paste and points to the thread where people post theirs. The bottom of the front page links there too.
- Everybody who helps gets a clay creature in the README. `scripts/people.js` makes them.
- Home and End move the playground's divider all the way, and screen readers hear where it is. By jay23606 (#71).
- A broken link on the site ends on a page of its own, with a squashed lump of clay and the way back to drawing. By yuvvalhushcoder (#61).

### Changed
- After Keep it, the card says what it is doing while the film is made: three lumps of clay hop, it counts the pieces as they are shaped, and the heading says the film is being made until it is ready. In a gift it says so in the opener's language.
- Picking another place is quick: while the card is open the other places are sculpted ahead, and a place you go back to is kept.

### Fixed
- Pad Hop never started where the browser blocks storage, and showed no end card after a record run where storage is full. Both now work, and the best score lasts until the page is closed. By imanhaikal (#65).
- Pad Hop's end card said "1 rows", and called a run that only equalled the best one your best yet. By Song-d-s (#48).
- A mistyped scene path now prints one line with the missing path and exits 1 instead of Node's import stack. A scene that exists but has a syntax error still shows the full Node diagnostic. By humoge7502 (#69).
- A misspelt `--light` wrote a black picture. It now stops and lists the names there are. By MalcolmChen97 (#57).
- A cartoon face could come out with big black lumps for eyes and a second pair of eyes on its hair. Big round eyes, touching ones and one that hangs over the edge of the face are now the eyes, with the pupils that were drawn in them.
- An outline that was coloured in stayed a black lump with stripes on it. It now takes the colour it was filled with, and what was drawn inside stays on top.
- A head drawn in open lines round big eyes stayed a bent wire. It is now a head.
- A mouth of ours could appear beside the one that was drawn, or across a door or a beak. It no longer does, and eyes keep clear of a drawn nose.
- Hair drawn over a head took the face. The face goes on the head.
- Save the film or Save a picture pressed before the film was up did nothing. It now says it will save once the film is ready, and does.
- Draw one for me gave no sign that it was still drawing, so a second press seemed to do nothing. It now dims until the drawing is done.
- The faded picture behind the wait showed the middle of the table, often the cat that was already there. It now shows what was drawn, crayon lines included.
- On a slow phone, Draw one for me could come apart: the clay rose before the last lines were down, and the figure's legs stood up as a creature of their own.
- Pages other than the front page had no icon, so browsers asked for a `/favicon.ico` the site does not have.
- With three.js 186 or newer in a page, three.js warned on every stage that soft shadow maps are gone. The kit now asks for the shadow map those releases use anyway.
- `npx claymation bunny.js --still` in a project whose package.json names no `"type"` printed a warning from Node about the module type. It no longer does.
- When part of the film did not arrive, the card only showed a small note under the buttons. It now says the film did not come out and offers Try again.

## 1.4.0 (2026-12-28)

### Added
- **Draw something and it comes alive.** The site's front page is a sheet of paper: draw a line and it swells into clay, opens its eyes and gets up. Pull limbs out of it, press it, draw it friends, then watch it play the lead in a clay pond, on a floating island or beside your own words in clay letters, and save the film.
- `kit.doodle()` turns drawn lines into a clay creature, and `kit.alive()` gives it things to do. `assets/scenes/doodle.js`, also `claymation/doodle` in the npm package, is a whole scene from a drawing, and its `starring()` puts a drawing in the star's place in another scene. `say` sets the words of `clay-letters.js`, in up to three rows, on steps of clay.
- A face you draw is the face it gets: the line of its mouth, its eyes where you put them, in their colours, one eye or three. Coloured dots lower down stay spots. Without one the face goes where there is room for it, clear of any door or window.
- A creature hangs where it was drawn until your hand has rested, and nothing else on the table moves meanwhile, so a slow drawer can go on with it.
- **A link to the film.** Copy the link and whoever opens it sees the film you made, in the place you chose and with your words. The card they open is in their own language, in eight of them.
- Clay letters have a heart, `♥`, and in a browser every alphabet: Thai, Japanese, Cyrillic or an accented É is traced from the machine's own font and rolled from the same coils. The small marks over Thai letters are drawn larger than a font has them, so that two vowels cannot be taken for each other. `kit.canSpell()` says whether a text can be made.
- **Copy for a web page.** The playground and the panel under a drawing give you a whole page that plays what you just made.
- Seven creatures fit on the table and all of them are in the film, at the sizes they were drawn. What was drawn high up, like a sun, stays in the sky.
- `mountStage({ clear: true })` leaves out the paper behind a scene, so it floats on the page's own colour. The example landing page uses it.
- The playground stops a loop that never ends and names the line.
- The README has a whole page with a clay hero to copy, a React component beside it, and the example page has a button for the first. The scenes are in the npm package, as `claymation/scenes/lily-pond.js` and so on.
- The playground says so when a piece is cut flat because it outgrew its box, and names the line.
- Creatures move the way they are built: on legs they walk, something long creeps like a caterpillar, a ball waddles, and whoever has no arms bows instead of waving. `life.play('go')` picks the one that fits.
- `clay({ hand: 1 })`: a surface for close-ups, with thumbed cups that meet in soft ridges, drag lines, and light that soaks through the edges. `clay({ rest: true })` keeps the marks on clay that is bent.
- `claySet({ lampSize })`: a key lamp with a size, so shadows are crisp at the feet and soft further off.
- `flats` in `piece()` and `handmade()`: broad facets where a thumb flattened the clay. `grip` and `offset` in `clay()`: darker hollows, and marks that differ between pieces of the same shape.
- `assets/scenes/bunny.js`, the shortest whole scene. The playground opens on it.
- The scene viewer takes `&poster=picture.jpg` and shows it while the clay is sculpted. The showcase uses it, so a scene no longer starts as an empty page.
- The playground lists the clay letters and a drawing that comes alive, and the showcase links each live scene to it.
- **A fresh pair of eyes on a part you doubt.** Step 4 of SKILL.md now lets the agent show a reviewer that has seen nothing the still and one yes-or-no question about a part it is unsure of. In a test on old renders (`evals/fresh-eyes/`) it saw a known flaw when the question named it, but it is not a way to find flaws nobody suspected: with questions written from the prompt alone it caught 1 of 6. Idea from u/WillowFar6967 on r/ClaudeCode.
- `kit.sculpted()`: run a scene's build in a worker, send over what it sculpted, and build the scene on the page without sculpting.

### Changed
- Fingerprints are finer, fewer and softer, and smudges wander, so they look pressed in and less like wood grain.
- `sd.coil` skips the parts of a long coil that are far away. The shape is the same; the lily pond's rim sculpts in about three quarters of the time.
- The landing page example matches the set's paper to the page, not the page to the paper. Its sky keeps the blue it was given and the edge of the canvas no longer shows.
- The island and the snail scene open in the playground without a warning about a piece cut flat, and a test keeps it so for every scene listed there.
- `mountStage()` listens for Space and `s` only when it fills the page, so a hero inside a page no longer stops Space from scrolling. Pass `keys: true` to keep them.
- A disposed clay material is let go. The kit used to hold on to every one it had made.
- The Films page leads with what agents made from one sentence, and it and the playground now look like the front page.
- A lens with `blur: 0` skips the blur passes, and the lamp's soft shadows no longer leave a light line under feet.
- Highlights at the very edge of a clay piece are held back. One white pixel there used to turn into a glowing bead in the lens.
- The pages load the minified three.js.
- The outline of dark clay in front of bright paper is smooth on low-resolution screens too.
- Eyes blink less often, and pupils no longer poke through closed lids.
- The kit works in pages with newer three.js, up to 0.188. Clay shadows used to stop compiling after 0.165. The command line still needs 0.162.
- The stills in `evals/` are JPEG now, so the files that installing the skill fetches come to about 48 MB instead of 137 MB.

### Fixed
- **Keep it** made the page stand still for up to four seconds while the film's set was sculpted. A worker does that now, and begins when the hand has rested, so the film is often there at once.
- The crayon lagged behind the hand. Creatures are posed in a third of the time, those that hold still are not posed at all, and the table is not drawn again while a line is.
- The site could stand there without any clay when the CDN it loads three.js from was slow. It now serves its own copy.
- Crayon lines vanished when the window changed size or the page lowered its picture quality while somebody was drawing.
- A drawing of many lines made the page stand still for about a second while it was sculpted. Its pieces are now made a few at a time while the crayon is still on the paper.
- A shape drawn in several lines, a house in six or a cat shaded in with thirty, came out as clay wire. The lines of a drawing are now read together: what they close off or shade in is a body, what sticks out of it is a limb, and a face drawn inside is its face.
- Opening the site shortly after a release could run new pages on the old files the browser still had, and the film then failed with a line of code for a message. Every release now has its own file addresses, and a fault says what to do about it.

## 1.3.0 (2026-12-23)

Most of this release comes from a second round of evals: the five prompts that came out "ok" and the two that came out "weak" were run again, the causes went into the kit and the skill, and then fresh agents redid all seven from the prompt alone. Those seven went from 0 good, 5 ok and 2 weak to 4 good, 3 ok and none weak. Everything is in `evals/round2/`, including the blind runs and what still looks wrong.

### Added
- **The sea.** `kit.sea()` is a stretch of water made of long swells that lean and break, with foam on the crests and round the shores you give it. It loops cleanly, and `heightAt(x, z, t)` tells a boat or a buoy where the surface is. The lighthouse eval, which had a flat sheet for a sea, uses it.
- **Four-legged animals.** `kit.critter()` builds a cat, a fox, a dog, a mouse or a bear cub standing, curled up or as a loaf, with a choice of ears, muzzle and tail, open or closed eyes, coat, belly, points and stripes. The cat and fox evals were rebuilt on it, and blind agents picked it up on their own.
- **Colour in patches.** `piece(..., { paint })` and `kit.paintGeometry()` colour a piece by position and normal, so a belly, a stripe or a scorched crust is paint on one shape and not a second shape on top.
- **Baked food.** `kit.baked()` paints a dark crust, pale sides, a scored cut and a dusting of flour on bread, buns and pies.
- `op.folds()` creases a shape in soft folds, for cloth, a sack, or a balloon lying on the grass.
- `kit.reach()` measures how far ahead the camera can see along a track, and the docs give the rule for a runner game: two seconds ahead at the starting speed, one at top speed, on a phone as well as a wide screen. The penguin game went from 1.2 s to 3.3 s of look-ahead on a phone.
- `kit.overlap()` says how much of one character the one in front hides. The snail used to hide 61% of the turtle in the race eval; now 13%. There is a line for it in the skill's checklist.
- `render.mjs --stats` shows how big each piece's sculpting cells are on screen, and lists the pieces whose detail is finer than the screen can show. The balloon eval took 26 s and 3.5 M triangles to build; trimming what the list pointed at brought it to 4 s and 1.7 M.
- `npm run bench` (`scripts/bench-build.mjs`): each scene's build time and a digest of its geometry, to show a speed change moved no vertex.
- **A rainy light.** `light: 'rainy'` is cool, soft and a little dim, for wet days and grey skies; it suits a blue-grey backdrop. It sits beside `studio`, `morning`, `golden`, `overcast` and `night` in `kit.LIGHTS`, the playground's picker, `?light=` links and the `LightName` type. Thanks [@flaviomartil](https://github.com/flaviomartil) (#14).
- **Sound in Pad Hop.** A soft plop for each hop, a splash when the frog misses a pad and a thud when the run ends any other way, all made in Web Audio with no sound files. A sound button (or <kbd>M</kbd>) mutes it, and the choice is remembered. Thanks [@flaviomartil](https://github.com/flaviomartil) (#13).
- A test that fails when a new light preset is missing from the playground, the link loader or the types.

### Changed
- **Scenes build about 40% faster, with the same clay.** `sculpt()` no longer allocates in the loops that visit every grid cell, and the value noise behind lumps and dents makes no closures per sample. Every vertex, normal, colour and index is byte for byte what it was: on the example scenes and the eval scenes, build time went from 29.0 s to 17.0 s and from 60.5 s to 35.6 s in total on one Linux CPU, and the geometry digests did not change.
- The README links the playground and the evals.
- `.claude-plugin/plugin.json` carries the package version again; it had stayed at 1.0.0.

## 1.2.0 (2026-12-13)

### Changed
- `sd.cone` is now a real cone: a flat base at `cy`, straight sides, rounded edges (new optional `r`). It used to be a tapered capsule whose round base bulged below `cy` and wider than `rb`, so tent roofs and hats came out as blobs. The old shape is still there as `sd.drop`, and the bundled scenes use it, so they look exactly as before.

### Fixed
- Loops no longer repeat and skip frames. Wrapping time into the loop with floating point landed some frames a hair before their boundary, so a third of the frames of a 12 fps loop were shown twice while their neighbours never appeared (and some at 15 and 30 fps even without wrapping). Every clip and the gallery were affected; they play smoothly now.
- The breakfast scene's steam and yolk now go round a whole number of times in the loop, so it no longer jumps where it wraps.
- A page that overrides one lens or set option (`overrides: { lens: { blur: 2 } }`) keeps the scene's other options instead of losing them.

### Added
- The playground can save the scene you are editing as a GLB model.
- **Glows, beams and flames.** `kit.glow()` is a material for visible light: added on top and fading out at its outline, so a cone reads as a soft beam and a sphere as a halo. A new section in `set-light-lens.md` gives the recipes for flames (unlit, colours at most 1), the light they throw, and beams.
- `render.mjs --crop x,y,w,h` zooms into a box of a still, drawn at `--ss` times the size, in place of ImageMagick. `--still end` shoots the last frame of the loop. `--loopcheck` measures whether a loop jumps where it wraps.
- `render.mjs --stats` lists the pieces that take longest to sculpt and draw the most triangles, with their colour and position.
- `kit.frame()` takes `tallTarget`, `tallWidth` and `tallHeight`, so a phone can show the heart of a wide scene.
- Notes in the skill for things a first render usually gets wrong: empty edges and floor, white going beige under warm light, torn stripes on thin skins.
- `evals/`: ten prompts run through the skill from scratch, with every round, the scores and what went wrong. The fixes in this release come from it.

## 1.1.0 (2026-12-13)

### Fixed
- Pieces cut by their bounds (a foot pressed flat on the floor, a bowl cut level) are now closed with a flat face. They used to be open underneath, which showed as a ring in the shadow when a piece lifted off the floor.
- The lens blur no longer breaks small bright spots, like the highlight on a bead eye, into a grid of dots. It now takes 17 taps instead of 7 at the same blur size.
- Small nicks in the clay surface have softer edges, so they read as dents rather than stamped marks.
- The starter scene: the bird's head stays in focus through the hop, the snail shell is a real rolled spiral, and the mushroom's spots are pressed into the cap instead of hovering above it.

### Added
- **Use it without an agent.** The kit is an npm package, `claymation`, with TypeScript types: `import { text, piece, createStage } from 'claymation'`, `mountStage` from `claymation/mount`, and `npx claymation scene.js --webp` for the renderer. three stays a peer dependency at 0.162.
- **Export to GLB and OBJ.** `render.mjs --glb` writes the pieces with their colours, baked shadow and clay finish, the scene's camera, and the loop as stop-motion keyframes that play on twos in Blender or any glTF viewer. `--at` exports one pose, `--obj` one pose with the colours baked into the vertices, `--set` brings the backdrop and `--scale` sets the size in metres. In the browser: `toGLB()` and `toOBJ()` from `clayexport.js`.
- **Words and logos in clay.** `text()` rolls letters from coils (or cuts them from a slab), one mesh per letter so each can move; `logo()` turns any SVG path into a clay slab. New scene `clay-letters.js` and a gallery entry.
- `stage.pose(t)` poses a scene without rendering it.
- Tests for letters and logos, for exporting real scenes, and for the package's files and types.
- Tests for closed meshes, a test workflow on Node 22 and 24, issue templates, and this changelog.

## 1.0.0 (2026-12-13)

First release. See the [release notes](https://github.com/fournarin/claymation/releases/tag/v1.0.0).
