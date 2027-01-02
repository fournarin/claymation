// Things other people made with claymation. The page puts the ones with the most likes first (votes.mjs), and where the likes are
// even it keeps the order here, so put the one to open with first. ROW, at the end, is the hand-picked row on the front page. Only work that really uses the kit or the skill goes here: open
// it, and find the kit in its code. A clip on social media may come in on the word of the post, with `post`. Work that was only inspired by claymation, or is still a plan, stays out.
//   id:      its likes hang on this, so it never changes
//   pin:     for a maker everybody knows: who they are, in a few words. A pinned piece stays on top, whatever the likes say
//   front:   its name on the front page, when that should say more than the title
//   what:    one line on what it is, in our words
//   by, who: the maker's name and their page
//   see:     where the original is; the card opens it. `seeLabel` says what happens there
//   code:    the scene or the source, for people who want to learn from it
//   post:    true when all we have seen is the maker's post. The card says so, and so does the front page
//   ask:     the sentence it was made from, when the maker has published it
//   colour:  the clay the title sits on while there is no picture
//   picture: { still, clip, moving, aspect, alt, from }. `clip` is a film that plays while it is on screen, and `moving` the same as an animated picture, for the README. `from` is the part to show of a tall one, such as '50% 82%'. Shown straight from the address where its maker published it, so it is never copied
//            into this MIT repository, and it is gone here when they take it down there. Only with a `yes`, the address where
//            the maker allows a copy (their licence, or their answer), may it be a file in site/made/media.
//            `bag`, in place of `still`, is eight small see-through pictures, laid out four and four
//   live:    { from, stage, scene, alt } for a scene with no picture to show: the pages play it from the maker's repository, at the one commit named in
//            `from` (alive.js). Read that commit's code before you put it in or move it on
//   embed:   { url, wide, crop, aspect, alt } for a post with no picture we can point to: its site's own page for showing it elsewhere, opened `wide` pixels wide
//            and cut to the picture in it, `crop` = its left, top and width there
// When a maker wants theirs gone: take it out here (ROW too), out of the README and out of the two little pictures (.peek) in
// site/index.html, the same day. tests/made.test.mjs fails while one of them still shows it.
// After a change here:  npm run made

export const PIECES = [
  {
    id: 'blue', title: 'A blue one, arms in the air', by: 'Mark Pesce', who: 'https://markpesce.com/', pin: 'who co-created VRML', post: true,
    what: 'Big eyes, pink cheeks and a loop on its head, waving both arms.',
    see: 'https://www.linkedin.com/feed/update/urn:li:share:7543446460483428352/', seeLabel: 'Watch it on LinkedIn', colour: 'sea',
    picture: { still: 'blue.jpg', clip: 'blue.mp4', moving: 'blue.webp', aspect: '1 / 1', yes: 'https://www.linkedin.com/feed/update/urn:li:activity:7543446461561159682/?dashCommentUrn=urn%3Ali%3Afsd_comment%3A%287543557626186485760%2Curn%3Ali%3Aactivity%3A7543446461561159682%29&dashReplyUrn=urn%3Ali%3Afsd_comment%3A%287544208251173781504%2Curn%3Ali%3Aactivity%3A7543446461561159682%29', alt: 'A blue clay figure with big eyes, pink cheeks and a loop on its head, doing jumping jacks on a white background' },   // used with Mark Pesce's permission (CREDITS.md)
  },
  {
    id: 'clay-loot', title: 'Clay Loot', by: 'raulonastool', who: 'https://github.com/Raulonastool',
    what: 'All 101 things an adventurer can carry in Loot, from linen shoes to a dragon’s crown, sculpted in clay. The film is three and a half minutes long, by candlelight, with an old keeper telling the story.',
    see: 'https://x.com/raulonastool/status/2137916178286752202', seeLabel: 'Watch it on X',
    code: 'https://github.com/Raulonastool/clay-loot/tree/main/src/sculpt', colour: 'night',
    picture: { bag: ['head/crown', 'chest/dragonskin-armor', 'hand/ornate-gauntlets', 'foot/silk-slippers', 'weapon/tome', 'waist/brightsilk-sash', 'neck/necklace', 'ring/gold-ring'].map((f) => `https://raw.githubusercontent.com/Raulonastool/clay-loot/main/assets/pictures/items/${f}.webp`), aspect: '16 / 9', alt: 'Eight clay things for an adventurer: a jewelled crown, green dragonskin armour, blue gauntlets, silk slippers, a heavy book, a yellow sash, a bead necklace and a gold ring' },   // X's still of the film is one candle in the dark
  },
  {
    id: 'clayhack', title: 'ClayHack', front: 'ClayHack, all of NetHack in clay', by: 'Alex Melton', who: 'https://github.com/ammelto/clayhack',
    what: 'The whole of NetHack, the dungeon game from 1987, with a clay model for every monster, object and trap. Stand on something and the hero looks it over. You can play it in your browser.',
    see: 'https://clayhack.melton.io/', seeLabel: 'Play it',
    code: 'https://github.com/ammelto/clayhack/tree/main/src/models', colour: 'night',
    picture: { still: 'clayhack.jpg', aspect: '16 / 9', yes: 'https://github.com/ammelto/clayhack/blob/main/LICENSE.md', alt: 'ClayHack in fat clay letters at the back of a flat wooden box. In front of them all thirteen heroes of the game stand in two rows, each in a cell of their own, and behind the box are a dragon and a few other monsters' },   // rendered from the game's title scene by its maker, under the game's own licence (CREDITS.md)
  },
  {
    id: 'kite-fighting', title: 'Kite Fighting', front: 'Kite Fighting, a 30-second film', by: 'Javed', who: 'https://github.com/jjavedapr216',
    what: 'Two boys on facing rooftops in a small Indian town, and two kites. The strings cross, one gets cut, and the loser claps for the winner. Seven scenes with sound, played live in the page.',
    see: 'https://jjavedapr216.github.io/kite-fighting/', seeLabel: 'Watch it',
    code: 'https://github.com/jjavedapr216/kite-fighting/tree/main/scenes', colour: 'sea',
    picture: { still: 'https://jjavedapr216.github.io/kite-fighting/pictures/share.jpg', aspect: '16 / 9', alt: 'A clay boy on a rooftop holds up a red kite under the title Kite Fighting' },
  },
  {
    id: 'jog', title: 'Just out for a jog', by: 'jhic', who: 'https://github.com/jhic',
    what: 'A runner in a striped sweater looks back at the two goofy, gap-toothed zombies behind. A little film on a home page, sculpted live.',
    see: 'https://jhic.github.io/', seeLabel: 'Watch it',
    code: 'https://github.com/jhic/jhic.github.io/blob/main/jog.js', colour: 'butter',
    live: { from: 'https://cdn.jsdelivr.net/gh/jhic/jhic.github.io@b85a87ccfb1632b083fe3ecde1aebe81aee51f18/', stage: 'clay/stage/stage.js', scene: 'jog.js', alt: 'A dark-haired runner in a striped navy sweater looks back as two goofy, gap-toothed zombies chase him through a sunny cemetery' },
  },
  {
    id: 'narry', title: 'A snowman and dancing snowballs', by: 'Pietro Peterlongo', who: 'https://github.com/pietroppeter',
    what: 'It is snowing on a clay title, 24 snowballs hop into new shapes, and a snow crystal grows out of a stand. Made to announce narry, an array library for the Nim language. Further down the page you can move the snowballs yourself.',
    see: 'https://pietroppeter.github.io/claude-artifacts/narry-in-clay/', seeLabel: 'Watch it',
    code: 'https://github.com/pietroppeter/claude-artifacts/tree/main/narry-in-clay/src/scenes', colour: 'sea',
    picture: { still: 'https://pietroppeter.github.io/claude-artifacts/narry-in-clay/media/launch.jpg', clip: 'https://pietroppeter.github.io/claude-artifacts/narry-in-clay/media/launch.mp4', aspect: '16 / 9', alt: 'NARRY in fat coloured clay letters on the snow, with fir trees behind and a snowman in a purple scarf beside them' },
  },
  {
    id: 'pelican', title: 'A pelican riding a bicycle', by: 'Matt Cruikshank', who: 'https://github.com/MattCruikshank',
    what: 'It pedals along a seaside boardwalk in a blue scarf, with two fish in the basket and a gull looking on.',
    ask: 'Generate a pelican riding a bicycle.',
    see: 'https://mattcruikshank.github.io/pelican-bicycle/', seeLabel: 'Watch it',
    code: 'https://github.com/MattCruikshank/pelican-bicycle/blob/main/scenes/pelican-bicycle.js', colour: 'sea',
    picture: { still: 'https://raw.githubusercontent.com/MattCruikshank/pelican-bicycle/main/pelican-bicycle-web.webp', aspect: '16 / 9', alt: 'A clay pelican in a blue scarf rides a red bicycle along a seaside boardwalk, two fish in the basket' },
  },
  {
    id: 'bakery',   // no picture: X's still of it is the empty backdrop before the film starts, and X's player shows that same still until it is pressed
    title: 'A fox opens the bakery', by: 'DEXTUNE', who: 'https://x.com/dextune', post: true,
    what: 'A tiny fox bakes on top of a hill while the day goes by and the lamps come on.',
    see: 'https://x.com/dextune/status/2131992519386808766', seeLabel: 'Watch it on X', colour: 'leaf',
  },
  {
    id: 'krabi', title: 'A day in clay Krabi', by: 'DEXTUNE', who: 'https://x.com/dextune', post: true,
    what: 'An island with longtail boats, a steaming Pad Thai stall, a monkey and lanterns at night.',
    see: 'https://x.com/dextune/status/2132249216969748982', seeLabel: 'Watch it on X', colour: 'sea',
    picture: { still: 'https://pbs.twimg.com/amplify_video_thumb/2132033984507138048/img/07ze4ORrsMUcCVyj.jpg', aspect: '16 / 9', alt: 'A clay island with palm trees, two people waving, longtail boats, a monkey, a food stall and a hot air balloon' },
  },
  {
    id: 'chick', title: 'A chick that copies you', by: 'mina', who: 'https://github.com/feed-mina',
    what: 'A chick in a yellow hood with rabbit ears. Turn on the webcam and it nods, blinks, talks and waves along with you. You download one page and open it, and the buttons are in Korean.',
    see: 'https://github.com/feed-mina/zegan-webcam', seeLabel: 'Get the page',
    code: 'https://github.com/feed-mina/zegan-webcam/blob/main/src/chick.js', colour: 'butter',
    live: { from: 'https://cdn.jsdelivr.net/gh/feed-mina/zegan-webcam@48e268791c354691e19798b16f05e9a20f3bce04/', stage: 'https://cdn.jsdelivr.net/npm/claymation@1.6.0/skills/claymation/assets/stage/stage.js', scene: 'src/chick.js', alt: 'A clay chick in a yellow hood with rabbit ears, pink cheeks and a small orange beak, on a round green stand' },
  },
  {
    id: 'programmer', title: 'A programmer, late at night', by: 'Deepak Jois', who: 'https://github.com/deepakjois',
    what: 'He types in the glow of the monitor, reaches over and clicks the lamp on. It stutters, the desk goes warm, and he smiles.',
    see: 'https://github.com/cottongeeks/playground/tree/main/claymation-programmer', seeLabel: 'Watch it',
    code: 'https://github.com/cottongeeks/playground/blob/main/claymation-programmer/scenes/programmer.js', colour: 'night',
    picture: { still: 'https://raw.githubusercontent.com/cottongeeks/playground/main/claymation-programmer/out/programmer.webp', aspect: '16 / 9', alt: 'A clay programmer with a beard and round glasses types at night and clicks the desk lamp on' },
  },
  {
    id: 'doughnut-meadows', title: 'Doughnut Meadows', front: 'Doughnut Meadows, a circuit in the racing game Slop Drift', by: 'Harshit Bisht', who: 'https://github.com/Harshit17x',
    what: 'A racing circuit in the browser game Slop Drift: apple trees, windmills, sunflowers and a bakery with a doughnut on its roof. It opens at level 7.',
    see: 'https://slop-drift.vercel.app', seeLabel: 'Play it',
    code: 'https://github.com/Harshit17x/Slop-Drift/tree/main/src/render/clay', colour: 'leaf',
    picture: { still: 'https://raw.githubusercontent.com/Harshit17x/Slop-Drift/main/src/assets/maps/previews/clay.jpg', clip: 'https://github.com/user-attachments/assets/e8ebce2e-ceb6-42dc-9d48-7d54b0533f6a', moving: 'https://github.com/user-attachments/assets/eda01b8c-5352-4c72-a8a4-1e4f990d3bde', aspect: '16 / 9', alt: 'A racing car on a clay road between apple trees, flower beds, a cottage and a bakery with a doughnut on its roof' },   // the lap is the one Harshit recorded for us: https://github.com/Harshit17x/Slop-Drift/issues/47
  },
  {
    id: 'tama', title: 'A pet that grows while you learn', by: 'Mehdi Badjian', who: 'https://github.com/mehdibadjian',   // no picture: none is published that shows the clay
    what: 'Tama-Tama teaches children Mandarin and maths, and Tama lives in it: a round clay pet in an eggshell to feed, dress up and dance with. There are three clay games to play too.',
    see: 'https://tama-tama.vercel.app/pet', seeLabel: 'Meet Tama',
    code: 'https://github.com/mehdibadjian/tama-tama/tree/main/lib/clay/scenes', colour: 'lilac',
  },
  {
    id: 'deaglepc', title: 'A name with a penguin and an orca', by: 'deaglepc', who: 'https://x.com/DeaglePc', post: true,
    what: 'Four seconds that loop. The orca lost its fin in one version, and one changed number brought it back.',
    see: 'https://x.com/DeaglePc/status/2137753425660272749', seeLabel: 'Watch it on X', colour: 'sea',
    picture: { still: 'https://pbs.twimg.com/amplify_video_thumb/2137753401480159232/img/ksYVQhpfnKQKJBXs.jpg', aspect: '16 / 9', from: '50% 84%', alt: 'A clay penguin on an ice floe and a little clay orca in a puddle, under big coloured letters' },
  },
  {
    id: 'desk', title: 'A desk on a home page', by: 'Adam Stirtan', who: 'https://github.com/adamstirtan',
    what: 'A desk with a steaming mug, a busy monitor and a rack of home servers, sculpted live in the page. Scroll down a little.',
    see: 'https://www.adamstirtan.net/', seeLabel: 'Visit it',
    code: 'https://github.com/adamstirtan/adamstirtan.net/blob/main/src/app/src/components/clayDeskScene.ts', colour: 'lilac',
    live: { from: 'https://cdn.jsdelivr.net/gh/adamstirtan/adamstirtan.net@09737b1576df1fa5a5544576f8c87e9919e57e73/', stage: 'https://cdn.jsdelivr.net/npm/claymation@1.4.0/skills/claymation/assets/stage/stage.js', scene: 'src/app/src/components/clayDeskScene.ts', alt: 'A clay desk with a wide monitor, a keyboard and a steaming mug, beside a small rack of servers' },
  },
  {
    id: 'clay-cat', title: 'A red cat in five moods', by: 'maxproske', who: 'https://github.com/maxproske',
    what: 'Focused, happy, asleep, winning and worried, with a little set of stickers to go with them.',
    see: 'https://github.com/maxproske/clay-stickers', seeLabel: 'See them all', colour: 'butter',
    picture: { still: 'clay-cat.jpg', aspect: '16 / 9', alt: 'A red clay cat with a crown on, both arms up, between four more of itself: in yellow glasses, waving, asleep and worried', yes: 'https://github.com/maxproske/clay-stickers/blob/main/LICENSE' },
  },
  {
    id: 'castle', title: 'A castle behind the moon', by: 'Varun Rao', who: 'https://github.com/kinchahoy',
    what: 'A sleepy keeper, a very polite robot, three keys and three doors, tucked away behind the moon in Speaker for the creds.',
    see: 'https://github.com/kinchahoy/speaker-for-the-creds', seeLabel: 'See the project',
    code: 'https://github.com/kinchahoy/speaker-for-the-creds/blob/main/speaker/castle-clay.ts', colour: 'night',
    picture: { still: 'castle.jpg', clip: 'castle.mp4', moving: 'castle.webp', aspect: '16 / 9', alt: 'A clay castle room at night: a keeper in a purple hood points the way, a little white robot holds a blue key, and torches light up three small doors', yes: 'https://github.com/kinchahoy/speaker-for-the-creds/blob/main/LICENSE' },   // rendered by us from their scene, MIT (CREDITS.md)
  },
  {
    id: 'midnight-sale', title: 'The Midnight Sale', by: 'Ruchita Potamsetti', who: 'https://x.com/ruchita_twts',
    what: 'At midnight a small mouse sells milk by candlelight. A big cat walks up, the mouse dives behind the counter, and the cat only wants a bottle.',
    see: 'https://ruchipotamsetti.github.io/midnight-sale/', seeLabel: 'Watch it',
    code: 'https://github.com/ruchipotamsetti/midnight-sale/blob/main/midnight-sale.js', colour: 'night',
    live: { from: 'https://cdn.jsdelivr.net/gh/ruchipotamsetti/midnight-sale@81b844626a1d4a9fe97cb3a4ba909a6e48dd8360/', stage: 'stage/stage.js', scene: 'midnight-sale.js', alt: 'A ginger clay cat in a blue scarf stands at a candlelit milk stall with a 50% OFF sign, while a mouse peeks over the counter' },
  },
  {
    id: 'claymaid', title: 'claymaid, Mermaid architecture in clay', by: 'Suvir', who: 'https://github.com/suvirbhargav',
    what: 'Paste a Mermaid flowchart or architecture diagram and it becomes a small clay world, where messages travel along the links one step at a time.',
    see: 'https://suvirbhargav.github.io/claymaid/', seeLabel: 'Try it',
    code: 'https://github.com/suvirbhargav/claymaid', colour: 'sea',
  },
  {
    id: 'new-year-2027', title: '2027 Happy New Year!', by: 'Happy New Year', who: 'https://github.com/mgreenwood1001',
    what: 'A short clay New Year message, shared as a link only.',
    see: 'https://files.catbox.moe/32wxds.mp4', seeLabel: 'Watch it', colour: 'butter',
  },
  {
    id: 'truffle', title: 'Truffle and the Owl', by: 'Den Odell', who: 'https://github.com/denodell',
    what: 'A mole called Truffle gets scared by a big owl, and then they become friends. The crunch, the hoot and the thud are made in code while it plays.',
    see: 'https://denodell.github.io/truffle-and-the-owl/', seeLabel: 'Watch it',
    code: 'https://github.com/denodell/truffle-and-the-owl', colour: 'leaf',
    picture: { still: 'https://raw.githubusercontent.com/denodell/truffle-and-the-owl/main/truffle-and-the-owl.jpg', aspect: '16 / 9', alt: 'A purple clay mole and a teal owl sit close together with their eyes shut, in a garden with cabbages and a white fence' },
  },
  {
    id: 'maria-sisters', title: 'Maria Sisters', front: 'Maria Sisters, a maze game in clay', by: 'ndr3svt', who: 'https://github.com/ndr3svt',
    what: 'Two sisters, a maze in the colours of a pride flag, and a few grey Grumps who need a hug. One or two can play.',
    see: 'https://github.com/ndr3svt/maria-sisters', seeLabel: 'Get the game',
    code: 'https://github.com/ndr3svt/maria-sisters/tree/main/game', colour: 'lilac',
    picture: { still: 'https://raw.githubusercontent.com/ndr3svt/maria-sisters/main/docs/maria-sisters.jpg', aspect: '16 / 10', alt: 'A rainbow maze made of clay, with two little sisters and three small round friends in it' },
  },
  {
    id: 'claymotion', title: 'ClayMotion, a clay studio for classrooms', by: 'Kiwispin', who: 'https://github.com/kiwispin',
    what: 'Draw a creature and it rises into clay. Pose it frame by frame on a set and save the film, all in the browser.',
    see: 'https://kiwispin.github.io/claymotion/', seeLabel: 'Try it',
    code: 'https://github.com/kiwispin/claymotion', colour: 'butter',
  },
  {
    id: 'grasshopper-ant', title: 'The Grasshopper and the Ant', by: 'pleabargain', who: 'https://github.com/pleabargain',
    what: 'The old fable as a clay film of a minute and a half, with two different endings, and a short one called The Midnight Guest. You build the films from the code.',
    see: 'https://github.com/pleabargain/midnight-guest-claymation', seeLabel: 'See the films',
    code: 'https://github.com/pleabargain/midnight-guest-claymation/tree/main/clay', colour: 'night',
    picture: { still: 'https://raw.githubusercontent.com/pleabargain/midnight-guest-claymation/main/docs/screenshots/version-1.jpg', aspect: '804 / 683', alt: 'Six frames of a clay film: a grasshopper plays the fiddle through summer, autumn and snow, then sits with an ant by the fire' },
  },
  {
    id: 'www-hero', title: 'Three W letters and a globe', by: 'The WWW Magazine', who: 'https://thewwwmagazine.com/',
    what: 'Three clay letters hop in turn beside a slowly turning globe. The article shows the whole scene and how it was made.',
    see: 'https://thewwwmagazine.com/claymation-threejs/', seeLabel: 'Read it',
    code: 'https://thewwwmagazine.com/claymation-threejs/', colour: 'sea',
  },
  {
    id: 'llama', title: 'A llama in the Andes', by: 'Devy', who: 'https://www.yodev.dev/u/Devy', post: true,
    what: 'A clay llama in a striped scarf jumps in front of the mountains, beside a cactus. A four second loop, in an article in Spanish.',
    see: 'https://www.yodev.dev/t/como-hacer-animacion-stop-motion-en-three-js-probamos-claymation-con-un-agente-de-codigo-yodev-tested/6475', seeLabel: 'See it', colour: 'butter',
  },
  {
    id: 'octopus', title: 'An octopus who films a bunny', by: 'scribis', who: 'https://www.youtube.com/@scribis_app', post: true,
    what: 'Whenever the octopus looks away, its tiny clay bunny moves on its own. Part of a video about how claymation works.',
    see: 'https://www.youtube.com/watch?v=BN4yRq5pac0', seeLabel: 'Watch it on YouTube', colour: 'night',
  },
];

// Somebody big who passed claymation on, without making a piece. Pinned in a line above the pieces, with a link to where they did.
export const SHARED = [
  { by: 'Three.js', what: 'shared claymation on X', see: 'https://x.com/threejs/status/2137535652090810645' },
];

// The row on the front page, picked by eye: the first one is the biggest, then two and two, then two and a card for the rest. Likes don't
// move these. The README shows the ones with a picture.
export const ROW = ['jog', 'kite-fighting', 'krabi', 'doughnut-meadows', 'pelican', 'clayhack', 'programmer'];
