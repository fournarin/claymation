// Everybody who has helped, in clay: the group photo in the README.
//   npm run gallery -- <login>     fetches their GitHub picture, takes the photo again and puts it all in the README
//   npm run gallery -- faces       only the GitHub pictures and the list
//   WHO=<login> node skills/claymation/scripts/render.mjs scripts/people.js --clear --still 0.5     only this one, to look at
// To add somebody: a line in PEOPLE, before `you`, with something from what they did. `did` and `pr` are
// for the list under the photo.
// Helped, and would rather not be a clay creature. They are among the pictures, not in the photo.
export const SHY = { imanhaikal: { did: 'Pad Hop runs with storage blocked', pr: [65] }, 'qwist1233-cpu': { did: 'Playground buttons big enough for a thumb', pr: [328] } };
export const PEOPLE = {
  fournarin: { color: 0xdf3b2c, ears: 'cat', does: 'wave', did: 'Started it' },
  flaviomartil: { color: 0x55a63a, ears: 'frog', does: 'umbrella', thing: 0xe2452f, did: 'Pad Hop sounds, rainy light, nodding creatures, Indonesian gift page, a lesson for ages 12+', pr: [13, 14, 91, 100, 131] },
  'Song-d-s': { color: 0x2f8fdc, ears: 'none', does: 'cheer', thing: 0xf7b92b, did: 'Pad Hop tells you your best score right', pr: [48] },
  MalcolmChen97: { color: 0x9a5bd0, ears: 'round', does: 'light', thing: 0xffcf2e, did: 'A wrong light says so instead of a black picture', pr: [57] },
  yuvvalhushcoder: { color: 0xf08a24, ears: 'long', does: 'sit', thing: 0xf3dfbd, did: 'The page you get for a wrong link', pr: [61] },
  humoge7502: { color: 0x22a699, ears: 'round', does: 'search', thing: 0xf7b92b, did: 'A missing scene file gets one clear line', pr: [69] },
  jay23606: { color: 0xf7c52b, ears: 'frog', does: 'keys', thing: 0x4a4f63, did: 'Home and End keys in the playground', pr: [71] },
  devkappiushon: { color: 0xf0709c, ears: 'long', does: 'list', thing: 0xfff6e8, did: 'Wrote down everything a creature can do', pr: [73] },
  AbdulJAbbarMahar: { color: 0xa9cc3b, ears: 'cat', does: 'page', thing: 0xfff6e8, did: 'How to put the island on a Vue page', pr: [76] },
  'VSK-18': { color: 0x9b6a48, ears: 'none', does: 'mute', thing: 0xf0709c, did: 'Mute stays muted, and a double click puts the playground divider back', pr: [78, 83] },
  'hansliu-dev': { color: 0x7fc9ee, ears: 'round', does: 'frames', thing: 0x3a3d4d, did: 'One frame back or forward in the playground, and a test for the links in our docs', pr: [80, 362] },
  samccone: { color: 0x5a62d6, ears: 'cat', does: 'rocket', thing: 0xe2452f, did: 'Clay is made many times faster', pr: [84] },
  webdevsamran: { color: 0xffb08f, ears: 'none', does: 'paint', thing: 0xb9804f, did: 'Keys 1 to 8 pick the clay colour on the front page', pr: [92] },
  judelahage: { color: 0xa92f5f, ears: 'none', does: 'teach', thing: 0x2c6653, did: 'A clay film in one lesson, for a classroom', pr: [95] },
  MikeFTV: { color: 0xc3aef0, ears: 'none', does: 'dino', thing: 0x4fae57, did: 'Draw one for me knows a dinosaur, and clay letters have accents', pr: [99, 409] },
  'volkan-creator': { color: 0x9fe3c8, ears: 'none', does: 'yawn', thing: 0x4a5fb5, did: 'P pauses Pad Hop, creatures left alone yawn, a new-best chime, a head shake for no, a pause button for touch screens, a playground console that stays open, and browser tests on Windows', pr: [113, 114, 154, 155, 160, 165, 167, 216] },
  sarthakshetty94: { color: 0x5f7a9b, ears: 'round', does: 'spell', thing: 0xfff1d8, did: 'A misspelt option gets the right one suggested', pr: [116] },
  zeyadsleem: { color: 0xcf6ad0, ears: 'cat', does: 'box', thing: 0xffd66b, did: 'Esc closes the sticker box', pr: [117] },
  CabbageCannon: { color: 0x9bd07c, ears: 'none', does: 'cabbage', thing: 0xf0563c, did: 'Space plays the playground, comma and full stop step a frame', pr: [119] },
  ruchipotamsetti: { color: 0x2f7355, ears: 'round', does: 'candle', thing: 0xffc23d, did: 'A candle light, low and warm with long shadows, and @ % = clay letters', pr: [121, 236] },
  arry043: { color: 0xf6efe2, ears: 'round', does: 'sweep', thing: 0xf0b63c, did: 'A Clear button for the playground console, and a turtle to draw', pr: [127, 230] },
  AyushX1602: { color: 0xa39a35, ears: 'cat', does: 'balloon', thing: 0xff5a2b, did: 'How to put the island on a Svelte page, and Greek, Arabic and Bengali gift cards', pr: [132, 278, 321, 364] },
  wooruang: { color: 0x2463b8, ears: 'none', does: 'penguin', thing: 0xf6a12c, did: 'A shared film says hello in Korean', pr: [138] },
  rohith200589: { color: 0x4b4957, ears: 'round', does: 'coin', thing: 0xf5b72e, did: 'Clay letters can spell $ € £ ¥, Pad Hop pauses when the tab is hidden, creatures can cheer, and a campfire and jellyfish scene for the playground', pr: [139, 166, 232, 275, 283] },
  'rickyjohndeluna-sys': { color: 0x17b4cf, ears: 'frog', does: 'ball', thing: 0xf2503b, did: 'The bouncing ball and the little rocket, two scenes to try in the playground', pr: [156, 177] },
  nourddinak: { color: 0xe07a3a, ears: 'round', does: 'wave', thing: 0x3f9be0, did: 'People can poke the clay on the 404 page', pr: [157] },
  StarAtNyte: { color: 0x7b3f78, ears: 'cat', does: 'model', thing: 0x3f9be0, did: 'Make clay from a picture, by measuring it, and thick or thin lines for your drawings', pr: [161, 175] },
  '73anthonyL': { color: 0xff7d68, ears: 'round', does: 'tip', thing: 0x343a55, did: 'The playground buttons name their keyboard shortcuts', pr: [162] },
  pkray2012: { color: 0xd9a868, ears: 'frog', does: 'help', thing: 0xdf3b2c, did: 'The command line answers --version and -h', pr: [164] },
  lschiaffino: { color: 0x8c2f3e, ears: 'none', does: 'snow', thing: 0x2f6fc4, did: 'A snow light, so white clay stays white, a frog for "Draw one for me", and the nap', pr: [170, 301, 402] },
  'Dev-priyaa': { color: 0xffb3c9, ears: 'cat', does: 'save', thing: 0x3657a8, did: '"Keep it" works with storage blocked', pr: [176] },
  wrvnnull: { color: 0x7d9a86, ears: 'round', does: 'undo', thing: 0xf7b92b, did: 'The Undo button says how to undo from the keyboard', pr: [193] },
  AtharvVhanalkar: { color: 0x48557d, ears: 'none', does: 'whale', thing: 0x3f9be0, did: 'A whale, a penguin, a butterfly and a crab for "Draw one for me"', pr: [196, 200, 281, 282] },
  Juste012: { color: 0x9aa6f0, ears: 'long', does: 'shiver', thing: 0xf2503b, did: 'A creature can shiver', pr: [215] },
  'Himanshu-0FFicial': { color: 0xc9591f, ears: 'none', does: 'dive', thing: 0xf7c52b, did: 'An underwater light, number keys in the colour tooltips, a snail to draw, and Italian and Swedish gift cards', pr: [198, 227, 228, 231, 297] },
  bitboxx: { color: 0x4fc98a, ears: 'round', does: 'surf', thing: 0xf2503b, did: 'Sea waves on the GPU or twice as fast on the CPU, fast clay, lighter OBJ export, and doodles that bend on the graphics card', pr: [219, 225, 238, 280] },
  'aaxb360-star': { color: 0x11707f, ears: 'none', does: 'octopus', thing: 0xf2705a, did: 'READMEs in three more languages, gift cards in six, a cactus, snowman and octopus to draw, rain and flower scenes, a shy act and sticker tooltips', pr: [] },
  Ankitkumar1141: { color: 0x4e67ad, ears: 'none', does: 'owl', thing: 0xc27d3a, did: 'An owl for "Draw one for me"', pr: [274] },
  PallaviBobde: { color: 0x8662b8, ears: 'cat', does: 'cake', thing: 0xee8ca4, did: 'A birthday cake scene for the playground, 12 and 15 fps poses packed into a 30 fps MP4, and a safe zone guide for TikTok, Reels and Shorts in the stage viewer', pr: [277, 326, 327] },
  PhysBY: { color: 0x3a8f8a, ears: 'cat', does: 'dino', thing: 0xf08a24, did: 'A cat and a dog for "Draw one for me", and a steady button test with reduced motion', pr: [292, 298, 307, 331, 335] },
  'Puneet-S16': { color: 0xf2b84b, ears: 'long', does: 'light', thing: 0xf2a65a, did: 'A dusk light preset', pr: [295] },
  '42potatohead': { color: 0x8a9a5b, ears: 'round', does: 'ball', thing: 0x4a4f63, did: 'A moon relay rover scene for the playground', pr: [300] },
  dharamdan01: { color: 0xd94f7a, ears: 'frog', does: 'cheer', thing: 0xf7b92b, did: 'A spin act for clay creatures', pr: [302] },
  hdphuc201: { color: 0x3c7fbf, ears: 'none', does: 'save', thing: 0x3657a8, did: '"Keep it" doodles posed in the vertex shader, and the tests run on Windows and macOS', pr: [306, 405] },
  'Hritik-Kumar-dev': { color: 0x6aa84f, ears: 'long', does: 'list', thing: 0xfff6e8, did: 'The package test reads what npm 12 prints', pr: [309, 322, 324, 333] },
  Saksham576: { color: 0xb06ad0, ears: 'round', does: 'frames', thing: 0x343a55, did: 'A 9:16 preview frame checklist for reel clips', pr: [325] },
  'Sinchu-xD': { color: 0xe8657a, ears: 'cat', does: 'search', thing: 0x2f8fdc, did: 'The stage viewer plays on when ?t= or ?fps= is a typo', pr: [360] },
  'suresh-3x': { color: 0x3fb0a0, ears: 'long', does: 'page', thing: 0xfff6e8, did: 'A missing picture on another site no longer fails our tests', pr: [363] },
  yadaklinus: { color: 0xf3a04a, ears: 'frog', does: 'paint', thing: 0x58b2cc, did: 'Two more prompts to copy: pearly bubbles and a paper boat', pr: [341] },
  Krrishkumar125: { color: 0x2e9d6a, ears: 'round', does: 'list', thing: 0xfff6e8, did: 'A wrong --at or --scale stops the render instead of writing a broken file', pr: [401] },
  denodell: { color: 0x6b5a78, ears: 'none', does: 'mole', thing: 0xf58aa8, did: 'Films keep the colours they were made in', pr: [418] },
  ammelto: { color: 0x7c8a3c, ears: 'cat', does: 'candle', thing: 0xffc23d, did: 'The new ClayHack card on Made by you', pr: [420] },
  mo0skoza: { color: 0x4f9be8, ears: 'long', does: 'cheer', thing: 0xf7b92b, did: 'The creatures hiccup, French that sounds French, and browser tests that wait for a slow computer', pr: [416, 417, 419] },
  'patrick-immometrica': { color: 0xe0823c, ears: 'round', does: 'frames', thing: 0x3a3d4d, did: 'A canvas without CSS keeps its size, and films can have an odd size', pr: [414, 415] },
  kami2k1: { color: 0xb7a4e6, ears: 'frog', does: 'keys', thing: 0x4a4f63, did: 'S and F in the playground, comma and full stop in the stage viewer', pr: [411, 413] },
  morizhafi: { color: 0x2b8f8a, ears: 'cat', does: 'page', thing: 0xfff6e8, did: 'How to put the island on a Next.js page', pr: [410] },
  biggybird: { color: 0xf2c14e, ears: 'round', does: 'light', thing: 0xffcf2e, did: 'A typo in a light of a scene names the lights there are, and a file that is no scene says so', pr: [406, 408] },
  you: { color: 0xcfc3b4, ears: 'none', does: 'peek' },                                    // the lump that is still waiting for somebody
};

// The pose of their own loop each starts from, so the first picture is a good photo too.
const SNAP = { umbrella: 12, rocket: 12, page: 10, cheer: 4, light: 22, wave: 2, mute: 5, search: 6, list: 23, paint: 33, frames: 23, sit: 17, keys: 14, teach: 30, dino: 8, yawn: 13, spell: 30, box: 4, cabbage: 0, candle: 2, sweep: 9, balloon: 16, penguin: 10, coin: 5, ball: 7, model: 20, tip: 14, help: 6, snow: 8, save: 12, undo: 4, whale: 13, shiver: 3, dive: 8, surf: 5, octopus: 6, owl: 6, mole: 8, cake: 0, peek: 24 };

// The group photo: friends squeezed together on a low hill, whoever holds something high at the back and whoever has
// something in front of them at the front. ROOM is how much width each needs, and how far back they belong.
const ROOM = { umbrella: [1.2, 9], rocket: [1.3, 8], page: [1.05, 7], cheer: [1.05, 7], dino: [1.15, 7.5], light: [1.2, 6], wave: [1.15, 5], mute: [1.2, 4], search: [1.15, 4], list: [1.05, 2], teach: [1.2, 0.5], yawn: [1.15, 7.2], spell: [1.4, 0.7], box: [1.15, 0.6], cabbage: [1.2, 0.85], paint: [1.2, 0.9], candle: [1.3, 3], coin: [1.15, 0.83], ball: [1.15, 7.6], model: [1.2, 3.5], tip: [1.45, 9.5], help: [1.4, 0.9], snow: [1.25, 0.7], save: [1.25, 0.75], undo: [1.35, 8.5], whale: [1.25, 4.5], shiver: [1.2, 1.2], dive: [1.25, 2.6], surf: [1.45, 0.65], octopus: [1.3, 4.6], owl: [1.28, 4.7], mole: [1.25, 0.62], cake: [1.25, 0.88], penguin: [1.2, 0.55], balloon: [1.25, 6.5], sweep: [1.3, 0.82], frames: [1.25, 1], sit: [1.4, 1], keys: [1.65, 0.7], peek: [1.25, 0] };
const DEEP = 0.86, CLIMB = 0.5;
let taken;
const photo = () => (taken ??= arrange());
function arrange() {
  const all = Object.keys(PEOPLE).map((login) => [login, ...ROOM[PEOPLE[login].does]]).sort((a, b) => b[2] - a[2]), total = all.reduce((w, a) => w + a[1], 0);
  const shape = (rows) => total / rows / (2.1 + 0.8 * (rows - 1)), deep = [1, 2, 3, 4, 5, 6, 7, 8].reduce((a, b) => (Math.abs(Math.log(shape(b) / 2)) < Math.abs(Math.log(shape(a) / 2)) ? b : a));
  const rows = Array.from({ length: deep }, () => []); let w = 0;
  const ends = rows.map((_, i) => total * ((i + 1) / deep) * (1 - 0.02 * (deep - 1 - i) / 2));                  // a little more room in front
  for (const a of all) { rows[Math.max(0, ends.findIndex((e) => w + a[1] / 2 < e + 1e-6))].push(a); w += a[1]; }
  // Swap people about, and slide the row, until nobody stands right in front of a face. High ears need the most room behind them.
  const shift = rows.map(() => 0), spots = (row, by) => { let x = by - row.reduce((v, a) => v + a[1], 0) / 2; return row.map((a) => (x += a[1]) - a[1] / 2); };
  const ears = (a, d) => (PEOPLE[a[0]].ears === 'long' && (a[2] > 1 || PEOPLE[a[0]].does === 'sit') ? 14 * (Math.max(0, 0.48 - Math.abs(d - 0.2)) ** 2 + Math.max(0, 0.48 - Math.abs(d + 0.2)) ** 2) : 0);
  const bulb = (a, d) => (PEOPLE[a[0]].does === 'light' || PEOPLE[a[0]].does === 'balloon' || PEOPLE[a[0]].does === 'sweep' || PEOPLE[a[0]].does === 'undo' ? 150 * Math.max(0, 0.5 - Math.abs(d - (PEOPLE[a[0]].does === 'sweep' ? -0.5 : 0.5))) ** 2 : 0);      // held up high, right where the next face is
  const hides = (row, by, i) => { const at = spots(row, by), far = spots(rows[i - 1], shift[i - 1]); return by * by * 0.1 + row.reduce((v, a, k) => v + far.reduce((u, x, n) => u + Math.max(0, 0.8 - Math.abs(x - at[k])) ** 2 * (PEOPLE[a[0]].does === 'peek' ? 0.1 : PEOPLE[a[0]].does === 'yawn' ? 8 : PEOPLE[a[0]].does === 'page' || PEOPLE[a[0]].does === 'cheer' ? 6 : PEOPLE[a[0]].ears === 'cat' || PEOPLE[a[0]].does === 'teach' ? 3 : 1) * ({ list: 8, teach: 5, yawn: 3, keys: 6, sit: 16, wave: 2, frames: 2, box: 5, umbrella: 3, rocket: 5, ball: 6, snow: 5, help: 4, save: 4, undo: 4, whale: 5, shiver: 3, dive: 3, surf: 4, octopus: 5, owl: 4, mole: 4, cake: 16, sweep: 2, candle: 5, coin: 6, cabbage: 25, paint: 3 }[PEOPLE[rows[i - 1][n][0]].does] ?? 1) + (PEOPLE[rows[i - 1][n][0]].does === 'sweep' ? 150 * Math.max(0, 0.65 - Math.abs(x - 0.5 - at[k])) ** 2 : 0) + ears(a, x - at[k]) + bulb(a, x - at[k]), 0), 0); };
  const span = (row) => row.reduce((v, a) => v + a[1], 0), most = Math.max(...rows.map(span));
  for (let i = 1; i < deep; i++) {
    let best = [Infinity];
    for (const by of [0, -0.1, 0.1, -0.2, 0.2, -0.3, 0.3, -0.4, 0.4]) {
      if (Math.abs(by) > (most - span(rows[i])) / 2 + 0.11) continue;               // nobody off the edge
      for (let go = 0; go < 60; go++) {                                             // from sixty different orders, so it doesn't stop at the first that will do
        let row = go ? rows[i].map((a, n) => [Math.sin((n + 1) * (go + 1) * 12.9898) * 43758.5453 % 1, a]).sort((a, b) => a[0] - b[0]).map((a) => a[1]) : rows[i], cost = hides(row, by, i);
        for (let again = true; again;) {
          again = false;
          for (let p = 0; p < row.length; p++) for (let q = p + 1; q < row.length; q++) {
            const other = [...row]; [other[p], other[q]] = [other[q], other[p]]; const now = hides(other, by, i);
            if (now < cost - 1e-6) { row = other; cost = now; again = true; }
          }
        }
        if (cost < best[0] - 1e-6) best = [cost, row, by];
      }
    }
    [, rows[i], shift[i]] = best;
  }
  return { rows, at: rows.map((row, i) => spots(row, shift[i])), wide: most + 0.9, high: 3 + 0.8 * (deep - 1) };
}

// Getters, as finding everybody a place takes seconds, and the site build only wants the names from here.
export const meta = {
  get size() { return process.env.WHO ? [480, 520] : [2000, Math.round(2000 * photo().high / photo().wide)]; }, seconds: 3, light: [0xfff3e6, 2.9, [-2.6, 4.2, 3.4], 0xfffaf4, 0xc9b6b0, 1.25, 0xffffff, 0.9, 1.0], still: 0.5,
  set: { get size() { return process.env.WHO ? 5 : photo().wide * 1.15; } }, lens: { blur: 0, vignette: 0, grain: 0 },
};

const LOOP = 36;                                                        // poses, twelve to the second
const wave = (f, n, by = 0) => Math.sin((f / LOOP * n + by) * Math.PI * 2);

// One creature with everything it holds, put into `scene`, which may be a group.
function creature({ THREE, kit }, login, scene) {
  const { sd, op, piece, eye } = kit, who = PEOPLE[login], { color, ears, does } = who;
  const clay = (seed, more) => ({ seed, lumps: 0.8, dents: 2, detail: 60, floor: null, material: { hand: 1, boil: 0 }, ...more });

  if (does === 'sweep') { const other = new THREE.Group(); other.scale.x = -1; scene.add(other); scene = other; }      // left-handed
  const all = new THREE.Group(); scene.add(all);
  const lump = does === 'peek';
  const EARS = {
    none: [],
    cat: [-1, 1].map((s) => op.move(op.rotateZ(sd.drop(0, 0, 0, 0.15, 0.035, 0.34), s * -0.22), s * 0.23, 1.0, 0)),
    frog: [-1, 1].map((s) => sd.sphere(s * 0.2, 1.04, 0.1, 0.17)),
    long: [-1, 1].map((s) => sd.capsule([s * 0.15, 1.0, 0], [s * 0.24, 1.5, 0], 0.1, 0.085)),
    round: [-1, 1].map((s) => sd.sphere(s * 0.32, 1.08, 0, 0.13)),
  }[ears];
  const bird2 = does === 'penguin' || does === 'whale', trunk = bird2 ? op.blend(0.16, sd.ellipsoid(0, 0.5, 0, 0.49, 0.46, 0.42), sd.ellipsoid(0, 0.88, 0, 0.4, 0.37, 0.36)) : does === 'cabbage' ? op.union(sd.ellipsoid(0, 0.57, 0, 0.49, 0.48, 0.48), ...[-1, 1].map((s) => sd.ellipsoid(s * 0.2, 0.08, 0.14, 0.16, 0.1, 0.21))) : lump ? op.blend(0.2, sd.ellipsoid(0, 0.33, 0, 0.62, 0.36, 0.46), sd.ellipsoid(0.1, 0.55, 0, 0.36, 0.3, 0.34))
    : op.blend(0.12, sd.ellipsoid(0, 0.5, 0, 0.47, 0.42, 0.4), sd.ellipsoid(0, 0.82, 0, 0.4, 0.34, 0.36), ...EARS, ...[-1, 1].map((s) => sd.ellipsoid(s * 0.22, 0.1, 0.1, 0.17, 0.11, 0.22)));
  const body = piece(trunk, [-0.8, -0.1, -0.65, 0.8, 1.7, 0.65], color, clay(3 + Object.keys(PEOPLE).indexOf(login), bird2 && { detail: 110, paint: (x, y, z) => (z > 0 && ((x / 0.35) ** 2 + ((y - 0.4) / 0.42) ** 2 < 1 || Math.hypot((Math.abs(x) - 0.14) / 0.19, (y - 0.86) / 0.23) < 1) ? 0xfff6e8 : color) }));
  all.add(body);

  const at = lump ? { x: 0.13, y: 0.6, z: 0.31, mid: 0.1 } : does === 'cabbage' ? { x: 0.14, y: 0.7, z: 0.4, mid: 0 } : ears === 'frog' ? { x: 0.2, y: 1.07, z: 0.22, mid: 0 } : { x: 0.135, y: 0.9, z: 0.33, mid: 0 };
  const eyes = [-1, 1].map((s) => { const e = eye(0.115, { pupilSize: 0.56 }); e.position.set(at.mid + s * at.x, at.y, at.z); body.add(e); return e; });
  let grin, laugh;
  if (bird2) {                                                     // a beak, shut and open, and feet to go with it
    const put = (to, f, box, at, n, c = does === 'whale' ? 0xf6a12c : who.thing) => { const m = piece(f, box, c, clay(n, { lumps: 0.3, dents: 0, detail: 90 })); m.position.set(...at); to.add(m); return m; };
    grin = put(body, op.rotateX(sd.drop(0, 0, 0, 0.085, 0.02, 0.2), Math.PI / 2), [-0.14, -0.14, -0.14, 0.14, 0.14, 0.3], [0, 0.76, 0.36], 311); grin.scale.set(1.25, 0.8, 1);
    laugh = new THREE.Group(); laugh.position.set(0, 0.76, 0.36); laugh.visible = false; body.add(laugh);
    for (const [turn, y, n] of [[-0.3, 0.035, 312], [0.45, -0.035, 313]]) { const half = put(laugh, op.rotateX(sd.drop(0, 0, 0, 0.07, 0.02, 0.19), Math.PI / 2), [-0.14, -0.14, -0.14, 0.14, 0.14, 0.3], [0, y, 0], n); half.scale.set(1.45, 0.55, 1); half.rotation.x = turn; }
    put(laugh, sd.ellipsoid(0, 0, 0, 0.075, 0.04, 0.05), [-0.13, -0.1, -0.1, 0.13, 0.1, 0.1], [0, -0.005, 0.05], 314, 0xc23a35);
    for (const s of [-1, 1]) put(body, op.blend(0.05, sd.ellipsoid(0, 0, 0, 0.13, 0.055, 0.17), ...[-0.08, 0, 0.08].map((x) => sd.sphere(x, 0, 0.15, 0.045))), [-0.2, -0.12, -0.24, 0.2, 0.12, 0.27], [s * 0.21, 0.06, 0.2], 316 + s);
  } else if (!lump) {
    const smile = Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * 1.9; return [Math.sin(a) * 0.13, 0.76 - Math.cos(a) * 0.075, 0.405 - Math.sin(a) ** 2 * 0.02]; });
    grin = piece(sd.coil(smile, 0.024, 0.024), [-0.2, 0.6, 0.3, 0.2, 0.84, 0.5], does === 'coin' ? 0xfff1d8 : 0x3a1512, clay(9, { lumps: 0, dents: 0, detail: 40 })); body.add(grin);
    laugh = new THREE.Group(); laugh.position.set(0, 0.7, 0.385); laugh.rotation.x = 0.12; laugh.visible = false; body.add(laugh);      // for the group photo
    const half = (rx, ry, top) => op.intersect(sd.ellipsoid(0, top, 0, rx, ry, 0.05), sd.box(0, top - 0.3, 0, 0.4, 0.3, 0.3, 0.012)), flat = clay(8, { lumps: 0, dents: 0, detail: 90 });
    laugh.add(piece(half(0.135, 0.15, 0.06), [-0.2, -0.16, -0.1, 0.2, 0.12, 0.1], 0x3a1512, flat));
    const tongue = piece(sd.ellipsoid(0, 0, 0, 0.07, 0.04, 0.025), [-0.12, -0.09, -0.07, 0.12, 0.09, 0.07], 0xf0605c, flat); tongue.position.set(0, -0.045, 0.04); laugh.add(tongue);
    if (does === 'cabbage') for (const m of [grin, laugh]) { m.position.y -= 0.21; m.position.z += 0.085; }
  }

  // Arms turn at the shoulder.
  const arm = (s, to) => { const a = piece(sd.capsule([0, 0, 0], to, 0.09, 0.105), [-0.6, -0.6, -0.3, 0.6, 0.9, 0.5], color, clay(20 + s, { dents: 1 })); a.position.set(s * 0.4, 0.62, 0.05); body.add(a); return a; };
  const up = does === 'cheer' || does === 'page' || does === 'tip', keys = does === 'keys', left = !lump && arm(-1, does === 'tip' ? [-0.24, 0.66, 0.12] : does === 'penguin' ? [-0.045, -0.24, 0.45] : does === 'whale' ? [-0.26, -0.02, 0.1] : does === 'shiver' ? [0.2, -0.14, 0.42] : does === 'coin' ? [0.05, -0.2, 0.42] : does === 'cake' ? [0.06, -0.27, 0.42] : does === 'surf' ? [-0.3, 0.2, 0.08] : does === 'save' ? [0.08, -0.2, 0.42] : does === 'undo' ? [-0.2, 0.7, 0.12] : does === 'snow' ? [0.11, -0.22, 0.42] : does === 'help' ? [-0.1, -0.08, 0.34] : does === 'model' ? [0.1, -0.2, 0.42] : does === 'ball' ? [-0.3, 0.02, 0.1] : does === 'frames' ? [-0.02, -0.16, 0.46] : does === 'paint' ? [-0.02, -0.2, 0.42] : does === 'list' || does === 'mole' || does === 'teach' || does === 'yawn' ? [0.1, -0.2, 0.42] : keys ? [-0.32, 0.06, 0.14] : up ? [0.05, 0.74, 0.14] : [-0.17, -0.24, 0.12]);
  const right = !lump && arm(1, does === 'tip' ? [0.24, 0.66, 0.12] : does === 'penguin' ? [0.045, -0.24, 0.45] : does === 'whale' ? [0.26, -0.02, 0.1] : does === 'shiver' ? [-0.2, -0.2, 0.42] : does === 'coin' ? [-0.05, -0.2, 0.42] : does === 'cake' ? [-0.06, -0.27, 0.42] : does === 'surf' ? [0.2, 0.06, 0.02] : does === 'save' ? [-0.08, -0.2, 0.42] : does === 'undo' ? [0.2, 0.7, 0.12] : does === 'snow' ? [-0.11, -0.22, 0.42] : does === 'help' ? [0.16, 0.24, 0.32] : does === 'model' ? [-0.1, -0.2, 0.42] : does === 'ball' ? [0.3, 0.02, 0.1] : does === 'rocket' ? [0.13, 0.56, 0.1] : does === 'candle' ? [0.1, -0.1, 0.3] : does === 'sweep' ? [0.06, -0.06, 0.34] : does === 'frames' ? [0.02, -0.16, 0.46] : does === 'paint' ? [0.02, -0.2, 0.42] : does === 'list' || does === 'mole' || does === 'teach' || does === 'yawn' ? [-0.1, -0.2, 0.42] : keys ? [0.32, 0.06, 0.14] : does === 'search' ? [0.02, 0.06, 0.3] : up ? [-0.05, 0.74, 0.14] : does === 'wave' || does === 'light' || does === 'balloon' ? [0.22, 0.3, 0.05] : [0.14, 0.02, 0.24]);

  let shade, drops = [];
  if (does === 'umbrella') {
    shade = new THREE.Group(); shade.position.set(0.54, 0.64, 0.29); body.add(shade);
    const dome = op.carve(0.03, sd.ellipsoid(0, 0, 0, 0.6, 0.38, 0.52), op.union(sd.ellipsoid(0, -0.06, 0, 0.56, 0.34, 0.48), sd.box(0, -0.55, 0, 1, 0.5, 1, 0.02)));
    const top = piece(dome, [-0.85, -0.12, -0.72, 0.85, 0.54, 0.72], who.thing, clay(31, { lumps: 0.5, dents: 1, detail: 90, paint: (x, y, z) => (Math.floor((Math.atan2(z, x) / Math.PI + 1) * 4 + 0.5) % 2 ? who.thing : 0xfff6e8) })); top.position.set(-0.27, 0.72, -0.1); shade.add(top);
    const knob = piece(sd.sphere(0, 0, 0, 0.065), [-0.1, -0.1, -0.1, 0.1, 0.1, 0.1], 0xdf3b2c, clay(32)); knob.position.set(-0.27, 1.12, -0.1); shade.add(knob);
    shade.add(piece(sd.capsule([0, -0.2, 0], [-0.24, 1.0, -0.09], 0.034, 0.034), [-0.5, -0.3, -0.3, 0.2, 1.3, 0.2], 0x7a4a2c, clay(33, { dents: 0 })));
    drops = [[-0.73, 0, 0.2], [0.93, 0.45, 0.1], [-0.62, 0.62, 0.35], [0.86, 0.9, 0.3]].map(([x, by, z], i) => { const d = piece(sd.drop(0, 0, 0, 0.05, 0.012, 0.15), [-0.1, -0.1, -0.1, 0.1, 0.2, 0.1], 0x3f9be0, clay(40 + i, { lumps: 0.3, dents: 0 })); all.add(d); return { d, x, by, z }; });
  }

  if (does === 'cheer') {                                           // a cup, held up in both hands
    const cup = op.blend(0.03, op.carve(0.03, sd.ellipsoid(0, 0.3, 0, 0.25, 0.27, 0.22), sd.box(0, 0.62, 0, 0.5, 0.22, 0.5, 0.02)), sd.capsule([0, -0.06, 0], [0, 0.1, 0], 0.05, 0.05), sd.cylinder(0, -0.1, 0, 0.16, 0.045, 0.03), ...[-1, 1].map((s) => sd.torus(0, 0, 0, 0.1, 0.034)).map((f, i) => op.move(op.rotateX(f, Math.PI / 2), i ? 0.25 : -0.25, 0.28, 0)));
    const held = piece(cup, [-0.45, -0.2, -0.3, 0.45, 0.6, 0.3], who.thing, clay(51, { lumps: 0.4, dents: 1 })); held.scale.setScalar(0.78); held.position.set(0, 1.24, 0.12); body.add(held);
  }

  let off, lit;
  if (does === 'light') {                                           // a bulb in the hand, a plain one and one that is on, with its rays
    const bulb = op.blend(0.06, sd.sphere(0, 0.26, 0, 0.19), sd.capsule([0, 0, 0], [0, 0.1, 0], 0.085, 0.1)), box = [-0.26, -0.12, -0.26, 0.26, 0.5, 0.26], hand = new THREE.Group();
    const cap = piece(op.union(...[0, 1, 2].map((i) => sd.torus(0, -0.02 - i * 0.05, 0, 0.055, 0.035))), [-0.14, -0.2, -0.14, 0.14, 0.06, 0.14], 0x8d8a92, clay(61, { lumps: 0.2, dents: 0 }));
    off = piece(bulb, box, 0xd9d2c8, clay(62, { lumps: 0.3 })); lit = new THREE.Group(); lit.add(piece(bulb, box, who.thing, clay(62, { lumps: 0.3 })));
    lit.children[0].material.emissive.set(who.thing); lit.children[0].material.emissiveIntensity = 0.35;
    for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.62, u = [Math.sin(a), Math.cos(a)], at = (d) => [u[0] * d, 0.26 + u[1] * d, 0]; lit.add(piece(sd.capsule(at(0.28), at(0.37), 0.03, 0.03), [-0.45, -0.2, -0.08, 0.45, 0.72, 0.08], who.thing, clay(63 + i, { lumps: 0.2, dents: 0, detail: 70 }))); }
    hand.add(cap, off, lit); hand.scale.setScalar(0.85); hand.position.set(0.64, 1.07, 0.12); body.add(hand);
  }

  let seat, seatEyes;
  if (does === 'sit') {                                            // a small somebody on top of a lump that did not ask for it
    body.scale.setScalar(0.62);
    seat = piece(sd.ellipsoid(0, 0.3, 0, 0.52, 0.3, 0.42), [-0.7, -0.1, -0.6, 0.7, 0.75, 0.6], who.thing, clay(71)); scene.add(seat);
    seatEyes = [-1, 1].map((s) => { const e = eye(0.09, { pupilSize: 0.56 }); e.position.set(s * 0.11, 0.42, 0.32); seat.add(e); return e; });
  }

  let glass;
  if (does === 'search') {                                         // a magnifying glass, and the eye behind it
    glass = new THREE.Group(); glass.position.set(0.42, 0.68, 0.36); body.add(glass);
    const ring = op.union(op.rotateX(sd.torus(0, 0, 0, 0.225, 0.04), Math.PI / 2)), rim = piece(ring, [-0.3, -0.3, -0.08, 0.3, 0.3, 0.08], who.thing, clay(81, { lumps: 0.3, dents: 0 })); rim.position.set(-0.265, 0.24, 0.16); glass.add(rim);
    glass.add(piece(sd.capsule([0.05, -0.08, 0.06], [-0.1, 0.09, 0.15], 0.05, 0.04), [-0.25, -0.2, -0.05, 0.2, 0.2, 0.3], 0x7a4a2c, clay(82, { dents: 0 })));
  }
  if (keys) body.scale.setScalar(0.9);
  const caps = keys ? [-1, 1].map((s) => {                         // Home on the left, End on the right
    const g = new THREE.Group(); g.position.set(s * 0.66, 0, 0.18); scene.add(g);
    g.add(piece(sd.cone(0, 0, 0, 0.235, 0.19, 0.4, 0.05), [-0.36, -0.08, -0.36, 0.36, 0.5, 0.36], who.thing, clay(101 + s, { lumps: 0.4, dents: 1 })));
    const sign = piece(op.union(sd.capsule([-0.07, 0, 0], [0.06, 0, 0], 0.018, 0.018), sd.capsule([0.06, 0, 0], [0.01, 0.055, 0], 0.018, 0.018), sd.capsule([0.06, 0, 0], [0.01, -0.055, 0], 0.018, 0.018), sd.capsule([0.115, -0.07, 0], [0.115, 0.07, 0], 0.018, 0.018)), [-0.12, -0.12, -0.05, 0.16, 0.12, 0.05], 0xfff6e8, clay(104, { lumps: 0.1, dents: 0, detail: 80 }));
    sign.position.set(-s * 0.02, 0.18, 0.222); sign.rotation.set(-0.12, 0, s < 0 ? Math.PI : 0); g.add(sign); return g;
  }) : [];

  const ticks = [];
  if (does === 'list') {                                           // a sheet held in both hands, and the ticks on it
    const sheet = piece(sd.box(0, 0, 0, 0.27, 0.27, 0.03, 0.028), [-0.36, -0.36, -0.09, 0.36, 0.36, 0.09], who.thing, clay(111, { lumps: 0.5, dents: 1 })); sheet.position.set(0, 0.37, 0.5); sheet.rotation.x = -0.12; body.add(sheet);
    const put = (f, box, c, at) => { const m = piece(f, box, c, clay(112, { lumps: 0.1, dents: 0, detail: 80 })); m.position.set(...at); sheet.add(m); return m; };
    for (let i = 0; i < 3; i++) {
      const y = 0.15 - i * 0.15; put(sd.capsule([-0.03, 0, 0], [0.17, 0, 0], 0.018, 0.018), [-0.08, -0.05, -0.04, 0.22, 0.05, 0.04], 0x4a4f63, [0, y, 0.035]);
      ticks.push(put(op.union(sd.capsule([-0.045, 0.005, 0], [-0.015, -0.035, 0], 0.021, 0.021), sd.capsule([-0.015, -0.035, 0], [0.05, 0.05, 0], 0.021, 0.021)), [-0.1, -0.09, -0.05, 0.1, 0.1, 0.05], 0x3fa34d, [-0.15, y, 0.04]));
    }
  }

  let orb;
  if (does === 'mole') {                                           // a long pink snout, hands for digging, and a card with the four colours of the test
    const put = (f, box, c, at, n) => { const m = piece(f, box, c, clay(n, { lumps: 0.3, dents: 0, detail: 90 })); m.position.set(...at); body.add(m); return m; };
    for (const m of [grin, laugh]) m.position.y -= 0.05;
    for (const e of eyes) { e.position.y += 0.06; e.position.x *= 1.15; }
    put(op.blend(0.07, sd.ellipsoid(0, 0, 0, 0.17, 0.12, 0.14), sd.ellipsoid(0, 0.01, 0.15, 0.1, 0.08, 0.12)), [-0.25, -0.2, -0.22, 0.25, 0.2, 0.34], color, [0, 0.85, 0.36], 511);
    put(sd.ellipsoid(0, 0, 0, 0.085, 0.07, 0.065), [-0.14, -0.12, -0.12, 0.14, 0.12, 0.12], who.thing, [0, 0.87, 0.64], 512);
    for (const s of [-1, 1]) put(op.blend(0.03, sd.ellipsoid(0, 0, 0, 0.12, 0.12, 0.07), ...[-0.09, -0.03, 0.03, 0.09].map((x) => sd.capsule([x, 0.06, 0], [x * 1.25, 0.16, 0.01], 0.032, 0.022))), [-0.22, -0.2, -0.14, 0.22, 0.25, 0.14], who.thing, [s * 0.34, 0.38, 0.56], 513 + s).rotation.z = s * 0.35;
    put(sd.box(0, 0, 0, 0.25, 0.2, 0.03, 0.028), [-0.34, -0.3, -0.09, 0.34, 0.3, 0.09], 0xfff6e8, [0, 0.36, 0.5], 516);
    [0xe6235f, 0x6e2d7d, 0x145f69, 0x879128].forEach((c, i) => put(sd.box(0, 0, 0, 0.085, 0.065, 0.02, 0.018), [-0.14, -0.12, -0.07, 0.14, 0.12, 0.07], c, [(i % 2 - 0.5) * 0.21, 0.36 + (0.5 - (i >> 1)) * 0.17, 0.54], 517 + i));
    orb = piece(sd.ellipsoid(0, 0.42, 0, 0.44, 0.42, 0.44), [-0.6, -0.1, -0.6, 0.6, 1, 0.6], color, clay(521, { dents: 3 })); orb.visible = false; all.add(orb);
  }

  let isle;
  if (does === 'page') {                                           // a page held up, with a small island floating in it
    const page = new THREE.Group(); page.position.set(0, 1.41, 0.16); body.add(page);
    const add = (f, box, c, at, n, more) => { const m = piece(f, box, c, clay(n, { lumps: 0.3, dents: 0, ...more })); m.position.set(...at); page.add(m); return m; };
    add(sd.box(0, 0, 0, 0.36, 0.27, 0.035, 0.03), [-0.45, -0.36, -0.1, 0.45, 0.36, 0.1], who.thing, [0, 0, 0], 121, { dents: 1 });
    add(sd.box(0, 0, 0, 0.31, 0.175, 0.02, 0.018), [-0.36, -0.22, -0.06, 0.36, 0.22, 0.06], 0x8fcdec, [0, -0.045, 0.035], 122);
    [0xe2452f, 0xf7b92b, 0x55a63a].forEach((c, i) => add(sd.sphere(0, 0, 0, 0.024), [-0.05, -0.05, -0.05, 0.05, 0.05, 0.05], c, [-0.27 + i * 0.07, 0.19, 0.04], 123 + i));
    isle = new THREE.Group(); isle.position.set(0, -0.06, 0.07); page.add(isle);
    const bit = (f, box, c, n) => isle.add(piece(f, box, c, clay(n, { lumps: 0.3, dents: 0, detail: 80 })));
    bit(op.intersect(sd.ellipsoid(0, 0, 0, 0.14, 0.12, 0.06), sd.box(0, -0.2, 0, 0.3, 0.2, 0.3, 0.01)), [-0.2, -0.17, -0.1, 0.2, 0.05, 0.1], 0x9a6a42, 126);
    bit(sd.ellipsoid(0, 0.005, 0, 0.155, 0.032, 0.07), [-0.2, -0.07, -0.12, 0.2, 0.08, 0.12], 0x66b344, 127);
    bit(sd.capsule([0.05, 0.02, 0], [0.05, 0.07, 0], 0.014, 0.012), [0, -0.02, -0.05, 0.1, 0.12, 0.05], 0x7a4a2c, 128);
    bit(sd.sphere(0.05, 0.095, 0, 0.042), [-0.03, 0.03, -0.08, 0.13, 0.17, 0.08], 0x3f8f3a, 129);
  }
  let notes = [];
  if (does === 'mute') {                                           // earmuffs, and notes that get nowhere
    body.scale.setScalar(0.88);
    const band = Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - 0.5) * Math.PI * 1.04; return [Math.sin(a) * 0.44, 0.84 + Math.cos(a) * 0.4, 0.02]; });
    body.add(piece(sd.coil(band, 0.045, 0.045), [-0.56, 0.7, -0.1, 0.56, 1.34, 0.14], 0x4a4f63, clay(131, { lumps: 0.2, dents: 0 })));
    for (const s of [-1, 1]) body.add(piece(sd.ellipsoid(s * 0.45, 0.82, 0.04, 0.1, 0.18, 0.18), [s * 0.45 - 0.17, 0.56, -0.22, s * 0.45 + 0.17, 1.08, 0.3], who.thing, clay(132 + s)));
    notes = [[-1, 0, 0x3f9be0], [1, 0.5, 0xf7b92b]].map(([s, by, c], i) => { const m = piece(op.union(op.rotateZ(sd.ellipsoid(0, 0, 0, 0.07, 0.052, 0.045), 0.35), sd.capsule([0.06, 0.02, 0], [0.06, 0.25, 0], 0.018, 0.018), sd.capsule([0.06, 0.25, 0], [0.13, 0.17, 0], 0.022, 0.016)), [-0.11, -0.1, -0.08, 0.18, 0.31, 0.08], c, clay(135 + i, { lumps: 0.2, dents: 0, detail: 80 })); scene.add(m); return { m, s, by }; });
  }

  let film;
  if (does === 'frames') {                                         // a strip of film, a ball one pose further in each picture
    film = new THREE.Group(); film.position.set(0, 0.42, 0.47); body.add(film);
    const W = 0.215, H = 0.17, holes = []; for (let i = -5; i <= 5; i++) for (const y of [-1, 1]) holes.push(sd.box(i * W / 2, y * 0.137, 0, 0.022, 0.017, 0.2, 0.01));
    film.add(piece(op.carve(0.01, sd.box(0, 0, 0, W * 2.5 + 0.03, H, 0.028, 0.022), op.union(...holes)), [-0.8, -0.28, -0.08, 0.8, 0.28, 0.08], who.thing, clay(141, { lumps: 0.3, dents: 0, detail: 110 })));
    for (let i = -2; i <= 2; i++) {
      const pic = piece(sd.box(0, 0, 0, 0.092, 0.092, 0.016, 0.014), [-0.16, -0.16, -0.05, 0.16, 0.16, 0.05], 0xfff1d8, clay(144 + i, { lumps: 0.2, dents: 0, detail: 70 })); pic.position.set(i * W, 0, 0.03); film.add(pic);
      const ball = piece(sd.sphere(0, 0, 0, 0.031), [-0.07, -0.07, -0.07, 0.07, 0.07, 0.07], 0xe2452f, clay(150 + i, { lumps: 0.2, dents: 0 })); ball.position.set(i * W + i * 0.016, [-0.05, 0.016, 0.046, 0.016, -0.05][i + 2], 0.044); film.add(ball);
    }
  }

  let flames = [];
  if (does === 'rocket') {                                         // two rockets on the back, and the fire under them
    body.scale.setScalar(0.78);
    for (const s of [-1, 1]) {
      const tank = new THREE.Group(); tank.position.set(s * 0.56, 0.3, -0.2); tank.rotation.z = s * 0.1; body.add(tank);
      const add = (f, box, c, n) => { const m = piece(f, box, c, clay(n, { lumps: 0.4, dents: 1 })); tank.add(m); return m; };
      add(sd.capsule([0, 0.06, 0], [0, 0.42, 0], 0.17, 0.17), [-0.25, -0.2, -0.25, 0.25, 0.68, 0.25], who.thing, 161 + s);
      add(sd.drop(0, 0.5, 0, 0.15, 0.04, 0.27), [-0.24, 0.28, -0.24, 0.24, 0.92, 0.24], 0xfff1d8, 164 + s);
      add(sd.cone(0, -0.2, 0, 0.15, 0.09, 0.14, 0.03), [-0.24, -0.3, -0.24, 0.24, 0.04, 0.24], 0x4a4f63, 167 + s);
      const fire = new THREE.Group(); fire.position.set(0, -0.17, 0); tank.add(fire);
      const lick = (rad, h, c, n, z) => { const m = piece(op.rotateZ(sd.drop(0, 0, 0, rad, 0.015, h), Math.PI), [-0.2, -h - 0.12, -0.2, 0.2, 0.2, 0.2], c, clay(n, { lumps: 0.5, dents: 0, detail: 70 })); m.position.set(0, -0.07, z); m.material.emissive.set(c); m.material.emissiveIntensity = 0.25; fire.add(m); };
      lick(0.12, 0.42, 0xf58a1f, 171 + s, 0); lick(0.075, 0.26, 0xffd23f, 174 + s, 0.085); flames.push(fire);
    }
  }

  const dabs = [];
  if (does === 'paint') {                                          // a painter's cap, and a palette with the eight colours
    const cap = piece(op.blend(0.05, sd.ellipsoid(0, 0, 0, 0.36, 0.1, 0.33), sd.capsule([0.02, 0.08, 0], [0.05, 0.17, 0], 0.025, 0.02)), [-0.45, -0.16, -0.42, 0.45, 0.25, 0.42], 0xc8402f, clay(181, { lumps: 0.5, dents: 1 })); cap.position.set(-0.07, 1.17, 0.02); cap.rotation.z = 0.2; body.add(cap);
    const board = piece(op.carve(0.02, sd.ellipsoid(0, 0, 0, 0.42, 0.27, 0.2), op.union(sd.box(0, 0, 0.64, 1, 1, 0.6, 0.01), sd.box(0, 0, -0.64, 1, 1, 0.6, 0.01), sd.sphere(0.02, -0.02, 0, 0.065))), [-0.5, -0.34, -0.1, 0.5, 0.34, 0.1], who.thing, clay(182, { lumps: 0.4, dents: 1, detail: 90 })); board.position.set(0, 0.42, 0.48); board.rotation.x = -0.12; body.add(board);
    [0xdf3b2c, 0xf08a24, 0xf7c52b, 0x55a63a, 0x2f8fdc, 0x9a5bd0, 0xf0709c, 0xfff6e8].forEach((c, i) => {
      const a = Math.PI * (1.0 - i / 8 * 2) + 0.2, m = piece(sd.ellipsoid(0, 0, 0, 0.058, 0.052, 0.03), [-0.11, -0.1, -0.08, 0.11, 0.1, 0.08], c, clay(183 + i, { lumps: 0.4, dents: 0, detail: 80 })); m.position.set(Math.cos(a) * 0.26, Math.sin(a) * 0.17, 0.05); board.add(m); dabs.push(m);
    });
  }

  const chalk = []; let tassel;
  if (does === 'teach') {                                          // a teacher's cap, and a blackboard on which a cat gets drawn
    const hat = new THREE.Group(); hat.position.set(0, 1.1, 0.0); hat.rotation.set(0.12, 0, -0.1); body.add(hat);
    const put = (to, f, box, c, at, n, more) => { const m = piece(f, box, c, clay(n, { lumps: 0.3, dents: 0, detail: 80, ...more })); m.position.set(...at); to.add(m); return m; };
    put(hat, sd.ellipsoid(0, 0, 0, 0.34, 0.15, 0.32), [-0.44, -0.24, -0.42, 0.44, 0.24, 0.42], 0x343a55, [0, 0, 0], 201);
    put(hat, op.rotateY(sd.box(0, 0, 0, 0.36, 0.028, 0.36, 0.026), Math.PI / 4), [-0.6, -0.12, -0.6, 0.6, 0.12, 0.6], 0x343a55, [0, 0.16, 0], 202, { dents: 2 });
    put(hat, sd.sphere(0, 0, 0, 0.045), [-0.09, -0.09, -0.09, 0.09, 0.09, 0.09], 0xf7b92b, [0, 0.2, 0], 203);
    put(hat, sd.coil([[0, 0, 0], [0.16, 0.005, 0.1], [0.34, 0, 0.19]], 0.018, 0.018), [-0.06, -0.06, -0.06, 0.42, 0.08, 0.27], 0xf7b92b, [0, 0.2, 0], 204);
    tassel = new THREE.Group(); tassel.position.set(0.34, 0.2, 0.19); hat.add(tassel);
    put(tassel, op.blend(0.02, sd.capsule([0, 0, 0], [0, -0.15, 0], 0.018, 0.018), sd.cone(0, -0.29, 0, 0.062, 0.035, 0.14, 0.02)), [-0.12, -0.36, -0.12, 0.12, 0.06, 0.12], 0xf7b92b, [0, 0, 0], 205);
    const board = put(body, sd.box(0, 0, 0, 0.36, 0.265, 0.035, 0.03), [-0.46, -0.36, -0.1, 0.46, 0.36, 0.1], 0xb9804f, [0, 0.36, 0.5], 206, { dents: 1 }); board.rotation.x = -0.12;
    put(board, sd.box(0, 0, 0, 0.305, 0.21, 0.018, 0.016), [-0.36, -0.27, -0.06, 0.36, 0.27, 0.06], who.thing, [0, 0, 0.03], 207);
    const line = (pts, n) => chalk.push(put(board, sd.coil(pts, 0.014, 0.014), [-0.2, -0.2, -0.05, 0.2, 0.2, 0.05], 0xfff6e8, [0, 0, 0.056], n, { lumps: 0.1 }));
    const ring = (from, to, k) => Array.from({ length: k }, (_, i) => { const a = from + (to - from) * i / (k - 1); return [Math.cos(a) * 0.15, Math.sin(a) * 0.115 - 0.035, 0]; });
    line(ring(2.3, 4.71, 9), 208); line(ring(4.71, 7.13, 9), 209);
    line([[-0.1, 0.05, 0], [-0.12, 0.155, 0], [-0.045, 0.085, 0], [0.045, 0.085, 0], [0.12, 0.155, 0], [0.1, 0.05, 0]], 210);
    chalk.push(put(board, op.union(sd.sphere(-0.055, -0.01, 0, 0.021), sd.sphere(0.055, -0.01, 0, 0.021)), [-0.12, -0.08, -0.05, 0.12, 0.06, 0.05], 0xfff6e8, [0, 0, 0.058], 211));
    line([[-0.05, -0.065, 0], [0, -0.09, 0], [0.05, -0.065, 0]], 212);
  }

  let dino, neck;
  if (does === 'dino') {                                           // the dinosaur they drew, out on their head, and the crayon that did it
    body.scale.setScalar(0.86);
    dino = new THREE.Group(); dino.position.set(-0.02, 1.12, 0.02); dino.rotation.y = -0.45; dino.scale.setScalar(1.12); body.add(dino);
    neck = new THREE.Group(); neck.position.set(0.12, 0.24, 0); dino.add(neck);
    const put = (to, f, box, c, n, more) => { const m = piece(f, box, c, clay(n, { lumps: 0.4, dents: 0, detail: 90, ...more })); to.add(m); return m; };
    put(dino, op.blend(0.05, sd.ellipsoid(0, 0.19, 0, 0.2, 0.14, 0.13), sd.capsule([-0.14, 0.19, 0], [-0.32, 0.12, 0], 0.075, 0.045), sd.capsule([-0.32, 0.12, 0], [-0.46, 0.2, 0], 0.045, 0.018), ...[[-0.1, 0.07], [0.1, 0.07], [-0.1, -0.07], [0.1, -0.07]].map(([x, z]) => sd.capsule([x, 0.03, z], [x, 0.14, z], 0.05, 0.05))), [-0.56, -0.06, -0.24, 0.3, 0.42, 0.24], who.thing, 221, { dents: 1 });
    put(neck, op.blend(0.04, sd.capsule([0, -0.02, 0], [0.09, 0.24, 0], 0.085, 0.06), sd.ellipsoid(0.15, 0.31, 0, 0.13, 0.09, 0.09)), [-0.16, -0.18, -0.18, 0.36, 0.48, 0.18], who.thing, 222);
    const spike = (to, x, y, a, h, n) => { const m = put(to, sd.drop(0, 0, 0, 0.045, 0.012, h), [-0.1, -0.1, -0.1, 0.1, h + 0.1, 0.1], 0xf08a24, n); m.position.set(x, y, 0); m.rotation.z = a; };
    spike(dino, -0.15, 0.29, 0.35, 0.12, 223); spike(dino, -0.03, 0.32, 0.1, 0.14, 224); spike(neck, -0.055, 0.11, 0.9, 0.12, 225); spike(neck, 0.02, 0.3, 0.7, 0.11, 226);
    const e = eye(0.05, { pupilSize: 0.6 }); e.position.set(0.15, 0.35, 0.065); e.rotation.y = 0.35; neck.add(e);
    put(neck, sd.coil([[0.15, 0.265, 0.09], [0.2, 0.262, 0.085], [0.25, 0.285, 0.06]], 0.011, 0.011), [0.1, 0.2, 0, 0.32, 0.34, 0.15], 0x3a1512, 227, { lumps: 0 });
    const crayon = put(body, op.blend(0.01, sd.capsule([0, -0.22, 0], [0, 0.2, 0], 0.062, 0.062), sd.drop(0, 0.24, 0, 0.055, 0.014, 0.16)), [-0.13, -0.34, -0.13, 0.13, 0.48, 0.13], 0xf08a24, 228); crayon.position.set(0.56, 0.7, 0.34); crayon.rotation.set(0.1, 0, -0.25);
    const wrap = put(crayon, sd.cylinder(0, 0, 0, 0.07, 0.11, 0.01), [-0.13, -0.18, -0.13, 0.13, 0.18, 0.13], 0xfff1d8, 229); wrap.position.y = -0.04;
  }
  let gape, yawning = false;
  if (does === 'yawn') {                                           // ready for bed: a nightcap, and a pillow with a pause sign on it
    const put = (to, f, box, c, at, n, more) => { const m = piece(f, box, c, clay(n, { lumps: 0.4, dents: 1, detail: 80, ...more })); m.position.set(...at); to.add(m); return m; };
    const cone = op.blend(0.06, sd.ellipsoid(0, 0.02, 0, 0.32, 0.16, 0.3), sd.capsule([0, 0.08, 0], [0.09, 0.3, 0.02], 0.24, 0.16), sd.capsule([0.09, 0.3, 0.02], [0.33, 0.33, 0.06], 0.16, 0.095), sd.capsule([0.33, 0.33, 0.06], [0.47, 0.14, 0.12], 0.095, 0.05));
    put(body, cone, [-0.42, -0.2, -0.4, 0.62, 0.56, 0.4], who.thing, [-0.03, 1.08, 0], 241, { paint: (x, y) => (Math.floor((x * 1.15 + y * 0.75) * 9 + 20) % 2 ? who.thing : 0xfff1d8) });
    put(body, op.move(sd.torus(0, 0, 0, 0.31, 0.062), 0, 0, 0), [-0.44, -0.12, -0.44, 0.44, 0.12, 0.44], 0xfff1d8, [-0.03, 1.08, 0], 242);
    put(body, sd.sphere(0, 0, 0, 0.09), [-0.15, -0.15, -0.15, 0.15, 0.15, 0.15], 0xfff1d8, [0.46, 1.16, 0.13], 243);
    const pillow = put(body, op.blend(0.1, sd.ellipsoid(0, 0, 0, 0.31, 0.21, 0.13), sd.box(0, 0, 0, 0.31, 0.2, 0.05, 0.05)), [-0.44, -0.34, -0.24, 0.44, 0.34, 0.24], 0xfff1d8, [0, 0.36, 0.48], 244, { lumps: 0.7, dents: 2 }); pillow.rotation.x = -0.12;
    for (const x of [-0.065, 0.065]) put(pillow, sd.capsule([0, -0.075, 0], [0, 0.075, 0], 0.036, 0.036), [-0.09, -0.16, -0.08, 0.09, 0.16, 0.08], who.thing, [x, 0, 0.13], 245 + (x > 0 ? 1 : 0), { dents: 0 });
    gape = new THREE.Group(); gape.position.set(0, 0.7, 0.385); gape.rotation.x = 0.12; gape.visible = false; body.add(gape);
    put(gape, sd.ellipsoid(0, 0, 0, 0.105, 0.12, 0.05), [-0.18, -0.2, -0.12, 0.18, 0.2, 0.12], 0x3a1512, [0, 0, 0], 247, { lumps: 0, dents: 0 });
    put(gape, sd.ellipsoid(0, 0, 0, 0.066, 0.045, 0.025), [-0.12, -0.1, -0.08, 0.12, 0.1, 0.08], 0xf0605c, [0, -0.06, 0.036], 248, { lumps: 0, dents: 0 });
  }

  let lid, inside, kept = [];
  if (does === 'box') {                                            // the sticker box, which shuts on Esc
    const box = new THREE.Group(); box.position.set(0, 0.16, 0.58); scene.add(box);
    const add = (to, f, b, c, n, more) => { const m = piece(f, b, c, clay(n, { lumps: 0.4, dents: 1, ...more })); to.add(m); return m; };
    add(box, op.carve(0.02, sd.box(0, 0, 0, 0.33, 0.14, 0.15, 0.04), sd.box(0, 0.11, 0, 0.27, 0.17, 0.095, 0.03)), [-0.42, -0.26, -0.26, 0.42, 0.26, 0.26], who.thing, 261);
    const esc = kit.text('esc', 0x4a5fb5, { size: 0.165, weight: 0.125, seed: 262, wobble: 0.6 }), mid = new THREE.Box3().setFromObject(esc).getCenter(new THREE.Vector3()); esc.position.set(-mid.x, -mid.y - 0.005, 0.165); box.add(esc);
    lid = new THREE.Group(); lid.position.set(0, 0.14, -0.14); box.add(lid);
    add(lid, sd.box(0, 0.03, 0.14, 0.35, 0.04, 0.165, 0.036), [-0.44, -0.1, -0.12, 0.44, 0.17, 0.44], 0xf0a83a, 263);
    inside = new THREE.Group(); box.add(inside);
    kept = [['star', -0.17, 0xf7c52b, 0.25], ['heart', 0.17, 0xdf3b2c, -0.2], ['glasses', 0, 0x2f8fdc, 0.05]].map(([name, x, c, turn], i) => { const m = kit.sticker(name, { color: c, seed: 264 + i }), g = new THREE.Group(), b = new THREE.Box3().setFromObject(m), o = b.getCenter(new THREE.Vector3()), k = 0.21 / Math.max(b.max.x - b.min.x, b.max.y - b.min.y); m.position.sub(o); g.add(m); g.scale.setScalar(k); g.position.set(x, 0, i === 2 ? 0.06 : -0.02); g.rotation.z = turn; inside.add(g); return g; });
  }

  let ball;
  if (does === 'cabbage') {                                        // leaves round a head of cabbage, and headphones on top
    ball = new THREE.Group(); body.add(ball); body.scale.setScalar(0.94);
    const leaf = (R, h, back, ruff, n, open) => (x, y, z) => { const a = Math.atan2(x, z), v = y - 0.55, rad = Math.hypot(x, v * 1.02, z), rim = h - back * Math.cos(a) + ruff * Math.sin(a * n + 1), flare = open * Math.max(0, y - rim + 0.3) ** 2 + 0.012 * Math.sin(a * n * 2) * Math.max(0, y - rim + 0.3) * 4; const d = Math.abs(rad - R - flare) - 0.034, q = y - rim, k = 0.04, m = Math.max(k - Math.abs(d - q), 0) / k; return (Math.max(d, q) + m * m * k / 4) * 0.7; };
    const wrap = (f, c, n) => ball.add(piece(f, [-0.85, 0.0, -0.85, 0.85, 1.25, 0.85], c, clay(n, { lumps: 0.4, dents: 1, detail: 48 })));
    wrap(leaf(0.51, 0.72, 0.36, 0.05, 6, 0.9), 0x7fbd52, 271); wrap(leaf(0.565, 0.44, 0.2, 0.06, 5, 1.6), 0x4c9440, 272);
    const top = piece((x, y, z) => { const d = Math.abs(Math.hypot(x / 1.02, y - 0.57, z) - 0.495) - 0.03, q = 0.9 - 0.5 * x + 0.03 * Math.sin(z * 14) - y, k = 0.04, m = Math.max(k - Math.abs(d - q), 0) / k; return (Math.max(d, q) + m * m * k / 4) * 0.7; }, [-0.62, 0.6, -0.62, 0.62, 1.2, 0.62], 0xb5dd8a, clay(273, { lumps: 0.4, dents: 0 })); ball.add(top);
    const band = Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - 0.5) * Math.PI * 1.02; return [Math.sin(a) * 0.6, 0.62 + Math.cos(a) * 0.55, 0.06]; });
    body.add(piece(sd.coil(band, 0.045, 0.045), [-0.72, 0.5, -0.06, 0.72, 1.3, 0.18], 0x343a55, clay(274, { lumps: 0.2, dents: 0 })));
    for (const s of [-1, 1]) { body.add(piece(sd.ellipsoid(s * 0.6, 0.62, 0.08, 0.1, 0.19, 0.19), [s * 0.6 - 0.17, 0.36, -0.18, s * 0.6 + 0.17, 0.88, 0.34], who.thing, clay(275 + s))); }
    notes = [[-1, 0, 0x4a5fb5], [1, 0.5, 0xf08a24]].map(([s, by, c], i) => { const m = piece(op.union(op.rotateZ(sd.ellipsoid(0, 0, 0, 0.07, 0.052, 0.045), 0.35), sd.capsule([0.06, 0.02, 0], [0.06, 0.25, 0], 0.018, 0.018), sd.capsule([0.06, 0.25, 0], [0.13, 0.17, 0], 0.022, 0.016)), [-0.11, -0.1, -0.08, 0.18, 0.31, 0.08], c, clay(278 + i, { lumps: 0.2, dents: 0, detail: 80 })); scene.add(m); return { m, s, by }; });
  }

  let bounce;
  if (does === 'ball') {                                           // a ball that never touches the ground
    bounce = piece(sd.sphere(0, 0, 0, 0.23), [-0.31, -0.31, -0.31, 0.31, 0.31, 0.31], who.thing, clay(341, { lumps: 0.3, dents: 1, detail: 110, paint: (x, y, z) => (Math.abs(y + 0.35 * x) < 0.06 ? 0xfff6e8 : y + 0.35 * x > 0 ? who.thing : 0xf7c52b) })); all.add(bounce);
  }

  let bird; const drawn = [];
  if (does === 'model') {                                          // a drawing of a bird in the hands, and the bird it turns into
    const card = piece(sd.box(0, 0, 0, 0.31, 0.25, 0.028, 0.024), [-0.4, -0.34, -0.08, 0.4, 0.34, 0.08], 0xfff6e8, clay(351, { lumps: 0.4, dents: 1 })); card.position.set(0, 0.36, 0.52); card.rotation.x = -0.12; body.add(card);
    const line = (pts, n) => { const m = piece(sd.coil(pts, 0.016, 0.016), [-0.3, -0.2, -0.05, 0.3, 0.2, 0.05], 0x2f4f8f, clay(n, { lumps: 0.1, dents: 0, detail: 110 })); m.position.set(0, 0, 0.038); card.add(m); drawn.push(m); };
    const ring = (x, y, rx, ry, k) => Array.from({ length: k }, (_, i) => { const a = i / (k - 1) * Math.PI * 2; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry, 0]; });
    line(ring(-0.03, -0.04, 0.13, 0.11, 13), 352); line(ring(0.1, 0.07, 0.07, 0.07, 10), 353); line([[0.16, 0.09, 0], [0.23, 0.06, 0], [0.16, 0.04, 0]], 354); line([[-0.15, -0.02, 0], [-0.24, 0.05, 0], [-0.2, -0.08, 0], [-0.13, -0.09, 0]], 355);
    bird = new THREE.Group(); body.add(bird);
    const put = (f, box, c, n) => { const m = piece(f, box, c, clay(n, { lumps: 0.3, dents: 0, detail: 90 })); bird.add(m); return m; };
    put(op.blend(0.06, sd.ellipsoid(0, 0.13, 0, 0.17, 0.13, 0.13), sd.sphere(0.11, 0.27, 0.02, 0.1), sd.capsule([-0.13, 0.13, 0], [-0.26, 0.22, 0], 0.055, 0.02)), [-0.34, -0.03, -0.2, 0.26, 0.42, 0.2], who.thing, 356);
    put(op.rotateZ(sd.drop(0, 0, 0, 0.045, 0.01, 0.1), -Math.PI / 2), [-0.1, -0.1, -0.1, 0.16, 0.1, 0.1], 0xf6a12c, 357).position.set(0.19, 0.27, 0.03);
    put(sd.ellipsoid(-0.03, 0.14, 0.12, 0.09, 0.06, 0.035), [-0.17, 0.03, 0.05, 0.11, 0.25, 0.2], 0x2568b8, 358);
    for (const [x, z, n] of [[0.085, 0.1, 359], [0.175, 0.075, 360]]) { const e = eye(0.034, { pupilSize: 0.64 }); e.position.set(x, 0.3, z); e.rotation.y = 0.3; bird.add(e); }
  }

  let bubble; const words = [];
  if (does === 'tip') {                                            // a tooltip held up high, that names one key after another
    bubble = new THREE.Group(); bubble.position.set(0, 1.5, 0.12); body.add(bubble);
    bubble.add(piece(op.blend(0.03, sd.box(0, 0, 0, 0.53, 0.19, 0.045, 0.07), op.rotateZ(sd.drop(0, 0, 0, 0.075, 0.01, 0.17), Math.PI), sd.sphere(0, -0.13, 0, 0.06)), [-0.63, -0.42, -0.12, 0.63, 0.28, 0.12], who.thing, clay(361, { lumps: 0.3, dents: 1, detail: 110 })));
    ['SPACE', 'BACK ,', 'NEXT .'].forEach((word, i) => { const m = kit.text(word, 0xfff6e8, { size: i ? 0.175 : 0.215, weight: 0.12, seed: 362 + i, wobble: 0.3 }), mid = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3()); m.position.set(-mid.x, -mid.y + 0.005, 0.06); bubble.add(m); words.push(m); });
  }

  let buoy, asks; const answers = [];
  if (does === 'help') {                                           // a ring buoy round the middle, and a card that answers
    buoy = new THREE.Group(); buoy.position.set(0, 0.34, 0.02); body.add(buoy);
    buoy.add(piece(sd.torus(0, 0, 0, 0.47, 0.12), [-0.66, -0.18, -0.66, 0.66, 0.18, 0.66], who.thing, clay(371, { lumps: 0.3, dents: 1, detail: 130, paint: (x, y, z) => (Math.floor((Math.atan2(z, x) / Math.PI + 1) * 4) % 2 ? who.thing : 0xfff6e8) })));
    asks = new THREE.Group(); asks.position.set(0.47, 0.82, 0.46); body.add(asks);
    asks.add(piece(sd.box(0, 0, 0, 0.26, 0.17, 0.035, 0.05), [-0.34, -0.25, -0.1, 0.34, 0.25, 0.1], 0xfff6e8, clay(372, { lumps: 0.3, dents: 1 })));
    ['-H', '-V'].forEach((word, i) => { const m = kit.text(word, 0x2f4f8f, { size: 0.21, weight: 0.13, seed: 373 + i, wobble: 0.3 }), mid = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3()); m.position.set(-mid.x, -mid.y, 0.045); asks.add(m); answers.push(m); });
  }

  let man; const flakes = [];
  if (does === 'snow') {                                           // a very white snowman in the arms, a woolly hat, and snow coming down
    man = new THREE.Group(); man.position.set(0, 0.2, 0.55); body.add(man);
    const put = (to, f, box, c, at, n, more) => { const m = piece(f, box, c, clay(n, { lumps: 0.3, dents: 0, detail: 90, ...more })); m.position.set(...at); to.add(m); return m; };
    put(man, op.blend(0.02, sd.sphere(0, 0, 0, 0.19), sd.sphere(0, 0.25, 0, 0.135)), [-0.24, -0.24, -0.24, 0.24, 0.43, 0.24], 0xfbfdff, [0, 0, 0], 381);
    put(man, op.rotateX(sd.drop(0, 0, 0, 0.032, 0.006, 0.11), Math.PI / 2), [-0.07, -0.07, -0.05, 0.07, 0.07, 0.16], 0xf08a24, [0, 0.25, 0.13], 382);
    for (const [x, y, z, n] of [[-0.05, 0.3, 0.12, 383], [0.05, 0.3, 0.12, 384], [0, 0.07, 0.185, 385], [0, -0.02, 0.19, 386]]) put(man, sd.sphere(0, 0, 0, 0.026), [-0.05, -0.05, -0.05, 0.05, 0.05, 0.05], 0x26232b, [x, y, z], n);
    put(body, op.blend(0.02, sd.ellipsoid(0, 0, 0, 0.3, 0.14, 0.27), sd.sphere(0, 0.17, 0, 0.085)), [-0.4, -0.18, -0.36, 0.4, 0.3, 0.36], who.thing, [0, 1.1, 0], 387);
    put(body, op.move(sd.torus(0, 0, 0, 0.27, 0.055), 0, 0, 0), [-0.36, -0.09, -0.36, 0.36, 0.09, 0.36], 0xfbfdff, [0, 1.05, 0], 388);
    [[-0.6, 0, 0.2], [0.62, 0.3, 0.25], [-0.45, 0.55, -0.1], [0.5, 0.75, 0.1], [-0.66, 0.85, 0.1]].forEach(([x, by, z], i) => { const m = piece(sd.sphere(0, 0, 0, 0.042), [-0.07, -0.07, -0.07, 0.07, 0.07, 0.07], 0xfbfdff, clay(390 + i, { lumps: 0.6, dents: 0, detail: 60 })); all.add(m); flakes.push({ m, x, by, z }); });
  }

  let disk, tick;
  if (does === 'save') {                                           // a floppy disk, which means keep it, and a tick when it is kept
    disk = new THREE.Group(); disk.position.set(0, 0.34, 0.55); disk.rotation.x = -0.1; body.add(disk);
    const put = (to, f, box, c, at, n) => { const m = piece(f, box, c, clay(n, { lumps: 0.3, dents: 0, detail: 100 })); m.position.set(...at); to.add(m); return m; };
    put(disk, sd.box(0, 0, 0, 0.3, 0.3, 0.04, 0.035), [-0.38, -0.38, -0.1, 0.38, 0.38, 0.1], who.thing, [0, 0, 0], 401);
    put(disk, sd.box(0, 0, 0, 0.17, 0.085, 0.02, 0.012), [-0.22, -0.14, -0.06, 0.22, 0.14, 0.06], 0xc9ccd6, [-0.01, 0.19, 0.035], 402);
    put(disk, sd.box(0, 0, 0, 0.035, 0.06, 0.018, 0.01), [-0.08, -0.1, -0.05, 0.08, 0.1, 0.05], who.thing, [0.06, 0.19, 0.055], 403);
    put(disk, sd.box(0, 0, 0, 0.22, 0.145, 0.02, 0.015), [-0.28, -0.2, -0.06, 0.28, 0.2, 0.06], 0xfff6e8, [0, -0.11, 0.035], 404);
    tick = put(disk, op.blend(0.02, sd.capsule([-0.11, 0.005, 0], [-0.035, -0.07, 0], 0.033, 0.033), sd.capsule([-0.035, -0.07, 0], [0.12, 0.08, 0], 0.033, 0.033)), [-0.18, -0.14, -0.06, 0.18, 0.14, 0.06], 0x2fa35a, [0, -0.11, 0.065], 405);
  }

  let back;
  if (does === 'undo') {                                           // the undo arrow held up high, turning back on itself
    back = new THREE.Group(); back.position.set(0, 1.56, 0.12); body.add(back);
    const at = (a) => [Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0], a0 = -Math.PI * 0.36, a1 = Math.PI * 0.95;
    const arc = sd.coil(Array.from({ length: 15 }, (_, i) => at(a0 + (a1 - a0) * i / 14)), 0.072, 0.072), tip = at(a1);
    const head = op.move(op.rotateZ(sd.cone(0, 0, 0, 0.17, 0.02, 0.24, 0.035), Math.PI), tip[0], tip[1] - 0.09, 0);
    back.add(piece(op.blend(0.02, arc, head), [-0.52, -0.42, -0.18, 0.44, 0.42, 0.18], who.thing, clay(411, { lumps: 0.3, dents: 1, detail: 120 })));
  }

  let whale; const spray = [];
  if (does === 'whale') {                                          // a little whale riding on the head, blowing
    whale = new THREE.Group(); whale.position.set(0, 1.37, 0.08); body.add(whale);
    const put = (f, box, c, n, more) => { const m = piece(f, box, c, clay(n, { lumps: 0.3, dents: 0, detail: 100, ...more })); whale.add(m); return m; };
    put(op.blend(0.1, sd.ellipsoid(0.05, 0, 0, 0.29, 0.18, 0.2), sd.capsule([-0.15, -0.01, 0], [-0.37, 0.09, 0], 0.09, 0.04), sd.ellipsoid(-0.42, 0.17, 0, 0.055, 0.1, 0.05), sd.ellipsoid(-0.45, 0.07, 0, 0.1, 0.045, 0.06)), [-0.62, -0.24, -0.26, 0.4, 0.34, 0.26], who.thing, 421, { paint: (x, y, z) => (y < -0.055 && x > -0.15 ? 0xfff6e8 : who.thing) });
    const e = eye(0.045, { pupilSize: 0.62 }); e.position.set(0.19, 0.045, 0.165); e.rotation.y = 0.3; whale.add(e);
    for (const [x, y, k] of [[0, 0.27, 0.045], [-0.09, 0.33, 0.038], [0.09, 0.33, 0.038], [0, 0.39, 0.03]]) { const m = put(sd.sphere(0, 0, 0, k), [-0.07, -0.07, -0.07, 0.07, 0.07, 0.07], 0xbfe6ff, 422 + spray.length); m.position.set(x + 0.04, y, 0); spray.push({ m, x: x + 0.04, y }); }
  }

  let owl; const owlWings = [], owlEyes = [];
  if (does === 'owl') {                                            // a little owl perched on the head, blinking and flapping
    owl = new THREE.Group(); owl.position.set(0, 1.15, 0.08); body.add(owl);
    const put = (to, f, box, c, n, more) => { const m = piece(f, box, c, clay(n, { lumps: 0.25, dents: 0, detail: 110, ...more })); to.add(m); return m; };
    const belly = (x, y, z) => (z > 0.02 && (((x / 0.16) ** 2 + ((y - 0.12) / 0.16) ** 2) < 1 || Math.hypot((Math.abs(x) - 0.085) / 0.105, (y - 0.26) / 0.115) < 1) ? 0xfff6e8 : who.thing);
    put(owl, op.blend(0.05, sd.ellipsoid(0, 0.2, 0, 0.23, 0.24, 0.2), ...[-1, 1].map((s) => sd.capsule([s * 0.11, 0.34, -0.01], [s * 0.21, 0.49, -0.02], 0.068, 0.024))), [-0.34, -0.08, -0.26, 0.34, 0.56, 0.26], who.thing, 461, { paint: belly });
    for (const s of [-1, 1]) {
      const e = eye(0.068, { pupilSize: 0.56 }); e.position.set(s * 0.085, 0.255, 0.185); owl.add(e); owlEyes.push(e);
      const wing = new THREE.Group(); wing.position.set(s * 0.21, 0.23, 0.02); owl.add(wing);
      put(wing, op.move(op.rotateZ(sd.ellipsoid(0, -0.08, 0, 0.07, 0.16, 0.12), s * 0.18), s * 0.02, 0, 0), [-0.18, -0.28, -0.16, 0.18, 0.14, 0.16], 0x9e5f27, 462 + (s > 0 ? 1 : 0));
      owlWings.push({ wing, side: s });
      const foot = put(owl, op.blend(0.03, sd.ellipsoid(0, 0, 0, 0.055, 0.028, 0.07), sd.sphere(-0.032, 0, 0.065, 0.02), sd.sphere(0, 0, 0.075, 0.022), sd.sphere(0.032, 0, 0.065, 0.02)), [-0.1, -0.06, -0.1, 0.1, 0.06, 0.13], 0xf6a12c, 465 + (s > 0 ? 1 : 0));
      foot.position.set(s * 0.085, 0.01, 0.09);
    }
    const beak = put(owl, op.rotateX(sd.drop(0, 0, 0, 0.055, 0.016, 0.12), Math.PI / 2 + 0.22), [-0.1, -0.1, -0.1, 0.1, 0.1, 0.18], 0xf6a12c, 464);
    beak.position.set(0, 0.18, 0.22); beak.scale.set(0.95, 0.8, 0.9);
  }

  let octo; const tentacles = [];
  if (does === 'octopus') {                                        // an octopus sitting on the head, arms hanging over
    octo = new THREE.Group(); octo.position.set(0, 1.17, 0.1); body.add(octo);
    const put = (to, f, box, n) => { const m = piece(f, box, who.thing, clay(n, { lumps: 0.3, dents: 0, detail: 100 })); to.add(m); return m; };
    put(octo, sd.ellipsoid(0, 0.09, 0, 0.23, 0.21, 0.2), [-0.3, -0.18, -0.27, 0.3, 0.36, 0.27], 451);
    for (const x of [-0.085, 0.085]) { const e = eye(0.055, { pupilSize: 0.6 }); e.position.set(x, 0.11, 0.19); octo.add(e); }
    [[-1, 0.02], [-1, 0.2], [-1, -0.16], [1, 0.02], [1, 0.2], [1, -0.16]].forEach(([side, z], i) => {
      const arm = new THREE.Group(); arm.position.set(side * 0.12, -0.02, z * 0.6); octo.add(arm);
      const at = [[0, 0.02, 0], [side * 0.18, 0.01, z * 0.5], [side * 0.32, -0.16, z], [side * 0.37, -0.36, z * 1.1], [side * 0.47, -0.37, z * 1.1]];
      put(arm, op.blend(0.03, ...at.slice(1).map((b, k) => sd.capsule(at[k], b, 0.065 - k * 0.01, 0.055 - k * 0.01))), [-0.58, -0.46, -0.34, 0.58, 0.12, 0.34], 452 + i);
      tentacles.push({ arm, side, i });
    });
  }

  if (does === 'shiver') {                                         // wrapped in a long striped scarf, and still cold
    const stripes = { paint: (x, y, z) => (Math.floor((x + y + 3) * 11) % 2 ? who.thing : 0xfff6e8) };
    const wrap = piece(sd.torus(0, 0, 0, 0.4, 0.085), [-0.52, -0.13, -0.52, 0.52, 0.13, 0.52], who.thing, clay(431, { lumps: 0.4, dents: 1, detail: 110, ...stripes })); wrap.position.set(0, 0.6, 0); wrap.rotation.x = 0.1; body.add(wrap);
    const end = piece(sd.capsule([0, 0, 0], [0.04, -0.34, 0.03], 0.085, 0.075), [-0.13, -0.46, -0.1, 0.16, 0.12, 0.14], who.thing, clay(432, { lumps: 0.4, dents: 1, detail: 110, ...stripes })); end.position.set(0.22, 0.52, 0.45); body.add(end);
  }

  const bubbles = [];
  if (does === 'dive') {                                           // a diving mask, a snorkel, and bubbles going up
    for (const e of eyes) { const m = piece(op.rotateX(sd.torus(0, 0, 0, 0.145, 0.038), Math.PI / 2), [-0.22, -0.22, -0.08, 0.22, 0.22, 0.08], who.thing, clay(441, { lumps: 0.2, dents: 0, detail: 100 })); m.position.copy(e.position); m.position.z += 0.085; body.add(m); }
    const [a, b] = eyes.map((e) => e.position);
    const strap = piece(sd.capsule([-0.04, 0, 0], [0.04, 0, 0], 0.035, 0.035), [-0.1, -0.06, -0.06, 0.1, 0.06, 0.06], who.thing, clay(442, { dents: 0 })); strap.position.set((a.x + b.x) / 2, a.y, a.z + 0.085); strap.scale.x = Math.max(0.2, (Math.abs(b.x - a.x) - 0.29) / 0.15); body.add(strap);
    body.add(piece(sd.coil([[0.07, 0.68, 0.45], [0.3, 0.7, 0.42], [0.47, 0.84, 0.25], [0.5, 1.12, 0.14], [0.5, 1.42, 0.12]], 0.045, 0.045), [-0.02, 0.6, 0.02, 0.6, 1.5, 0.54], who.thing, clay(443, { lumps: 0.2, dents: 0, detail: 130 })));
    const top = piece(sd.capsule([0, 0, 0], [0, 0.07, 0], 0.062, 0.062), [-0.1, -0.1, -0.1, 0.1, 0.17, 0.1], 0xdf3b2c, clay(444, { dents: 0 })); top.position.set(0.5, 1.4, 0.12); body.add(top);
    [[0.52, 0, 0.05], [0.62, 0.33, 0.04], [0.47, 0.66, 0.033]].forEach(([x, by, k], i) => { const m = piece(sd.sphere(0, 0, 0, k), [-0.08, -0.08, -0.08, 0.08, 0.08, 0.08], 0xbfe6ff, clay(445 + i, { lumps: 0.2, dents: 0, detail: 60 })); body.add(m); bubbles.push({ m, x, by }); });
  }

  let board; const waves = [];
  if (does === 'surf') {                                           // a surfboard under one arm, and the sea rolling past its feet
    board = new THREE.Group(); board.position.set(0.6, 0.92, -0.02); board.rotation.z = -0.14; body.add(board);
    board.add(piece(sd.ellipsoid(0, 0, 0, 0.19, 0.72, 0.055), [-0.26, -0.8, -0.12, 0.26, 0.8, 0.12], 0xfff6e8, clay(451, { lumps: 0.2, dents: 1, detail: 120, paint: (x, y, z) => (Math.abs(x) < 0.04 || Math.abs(y + 0.2) < 0.07 ? who.thing : 0xfff6e8) })));
    [[0, 0.5, 0.2, 0x2f8fdc, 0.5], [0.16, 0.62, 0.06, 0x57b4ec, 0.36]].forEach(([x, z, y, c, tall], i) => {      // two swells, one behind the other
      const curl = (at) => op.move(op.blend(0.05, sd.coil([[-0.2, -0.02, 0], [-0.08, tall * 0.26, 0], [0.05, tall * 0.4, 0], [0.15, tall * 0.32, 0], [0.14, tall * 0.18, 0], [0.08, tall * 0.2, 0]], 0.08, 0.03), sd.ellipsoid(0, -0.02, 0, 0.26, 0.1, 0.1)), at, 0, 0);
      const m = piece(op.blend(0.08, sd.capsule([-0.62, -0.05, 0], [0.62, -0.05, 0], 0.11, 0.11), curl(-0.4), curl(0.04), curl(0.48)), [-0.86, -0.22, -0.18, 0.86, 0.34, 0.18], c, clay(452 + i, { lumps: 0.3, dents: 0, detail: 150, paint: (px, py) => (py > tall * 0.33 ? 0xfff6e8 : c) }));
      m.position.set(x, y, z); m.scale.x = 0.86; body.add(m); waves.push({ m, x, y });
    });
  }

  let coin; const signs = [];
  if (does === 'coin') {                                           // a coin that is all four of them in turn
    coin = new THREE.Group(); coin.position.set(0, 0.38, 0.54); body.add(coin);
    coin.add(piece(op.union(op.rotateX(sd.cylinder(0, 0, 0, 0.27, 0.035, 0.025), Math.PI / 2), op.rotateX(sd.torus(0, 0, 0, 0.265, 0.045), Math.PI / 2)), [-0.38, -0.38, -0.12, 0.38, 0.38, 0.12], who.thing, clay(331, { lumps: 0.3, dents: 1, detail: 90 })));
    [...'$€£¥'].forEach((c, i) => { const m = kit.text(c, 0x7a3d12, { size: 0.29, weight: 0.12, seed: 332 + i, wobble: 0 }), mid = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3()); m.position.set(-mid.x, -mid.y, 0.045); coin.add(m); signs.push(m); });
  }

  let card; const hello = [];
  if (does === 'penguin') {                                        // a card that says hello, 안녕
    card = piece(sd.box(0, 0, 0, 0.4, 0.23, 0.03, 0.028), [-0.5, -0.33, -0.1, 0.5, 0.33, 0.1], 0xfff1d8, clay(321, { lumps: 0.5, dents: 1 })); card.position.set(0, 0.36, 0.52); card.rotation.x = -0.12; body.add(card);
    const bar = (...p) => sd.capsule([p[0], p[1], 0], [p[2], p[3], 0], 0.023, 0.023), ring = (x, y, k) => op.move(op.rotateX(sd.torus(0, 0, 0, k, 0.022), Math.PI / 2), x, y, 0);
    [[0xdf3b2c, ring(-0.055, 0.075, 0.053), bar(0.075, 0.14, 0.075, -0.02), bar(0.075, 0.065, 0.135, 0.065), bar(-0.08, -0.055, -0.08, -0.135), bar(-0.08, -0.135, 0.1, -0.135)],
      [0x2463b8, bar(-0.12, 0.135, -0.12, 0.03), bar(-0.12, 0.03, -0.02, 0.03), bar(0.1, 0.15, 0.1, -0.02), bar(0.035, 0.115, 0.1, 0.115), bar(0.035, 0.06, 0.1, 0.06), ring(0.02, -0.1, 0.05)]].forEach(([c, ...strokes], i) => {
      const m = piece(op.union(...strokes), [-0.2, -0.21, -0.06, 0.2, 0.21, 0.06], c, clay(322 + i, { lumps: 0.1, dents: 0, detail: 110 })); m.position.set(i ? 0.18 : -0.18, 0, 0.042); card.add(m); hello.push(m);
    });
  }

  let kite;
  if (does === 'balloon') {                                        // slim, which is what svelte means, and the balloon knows it
    body.scale.set(0.84, 1, 0.9);
    kite = new THREE.Group(); kite.position.set(0.63, 0.93, 0.12); body.add(kite); kite.scale.set(1 / 0.84, 1, 1 / 0.9);
    const put = (f, box, c, n, more) => kite.add(piece(f, box, c, clay(n, { lumps: 0.3, dents: 0, detail: 90, ...more })));
    put(op.blend(0.1, sd.ellipsoid(0, 0.72, 0, 0.27, 0.29, 0.26), sd.ellipsoid(0, 0.5, 0, 0.1, 0.11, 0.1)), [-0.38, 0.3, -0.36, 0.38, 1.12, 0.36], who.thing, 301, { dents: 1 });
    put(sd.cone(0, 0.375, 0, 0.055, 0.02, 0.05, 0.012), [-0.12, 0.28, -0.12, 0.12, 0.46, 0.12], 0xd8431c, 302);
    put(sd.coil([[0, -0.1, 0], [0.025, 0.03, 0], [-0.02, 0.18, 0], [0, 0.36, 0]], 0.014, 0.014), [-0.08, -0.16, -0.06, 0.08, 0.42, 0.06], 0xfff1d8, 303);
    put(sd.capsule([-0.13, 0.82, 0.205], [-0.075, 0.9, 0.185], 0.026, 0.026), [-0.2, 0.74, 0.1, 0, 0.97, 0.27], 0xffd9c4, 304);
  }

  let broom, dust = [];
  if (does === 'sweep') {                                          // a broom, and three lines of a console for it
    broom = new THREE.Group(); broom.position.set(0.48, 0.56, 0.46); body.add(broom);
    const put = (f, box, c, n, more) => { const m = piece(f, box, c, clay(n, { lumps: 0.3, dents: 0, detail: 80, ...more })); broom.add(m); return m; };
    put(sd.capsule([0, -0.2, 0], [0, 0.62, 0], 0.036, 0.036), [-0.1, -0.3, -0.1, 0.1, 0.72, 0.1], 0x9b5f38, 291);
    const straw = (x, y, z) => { const v = Math.min(1, Math.max(0, (-0.16 - y) / 0.34)), w = 0.07 + 0.15 * v, d = 0.06 + 0.035 * v + 0.007 * Math.cos(x / w * 14), q = [Math.abs(x) - w + 0.04, Math.abs(y + 0.33) - 0.17 + 0.04, Math.abs(z) - d + 0.04]; return (Math.hypot(...q.map((a) => Math.max(a, 0))) + Math.min(Math.max(...q), 0) - 0.04) * 0.75; };
    put(straw, [-0.3, -0.58, -0.16, 0.3, -0.08, 0.16], who.thing, 292, { detail: 100 });
    put(sd.box(0, -0.2, 0, 0.095, 0.03, 0.078, 0.025), [-0.16, -0.28, -0.14, 0.16, -0.12, 0.14], 0xdf3b2c, 293);
    dust = [[0.14, 0x3f9be0], [-0.17, 0x55a63a], [-0.48, 0xe2452f]].map(([x, c], i) => { const m = piece(op.union(sd.sphere(-0.13, 0, 0, 0.042), sd.capsule([-0.03, 0, 0], [0.12, 0, 0], 0.036, 0.036)), [-0.22, -0.09, -0.09, 0.21, 0.09, 0.09], c, clay(294 + i, { lumps: 0.3, dents: 0, detail: 80 })); scene.add(m); return { m, x, z: 0.68 - i * 0.07 }; });
  }

  let fire, glow;
  if (does === 'candle') {                                         // a candle in its dish, and its light on them
    const dish = new THREE.Group(); dish.position.set(0.5, 0.48, 0.38); body.add(dish);
    const put = (to, f, box, c, n, more) => { const m = piece(f, box, c, clay(n, { lumps: 0.4, dents: 0, detail: 80, ...more })); to.add(m); return m; };
    put(dish, op.blend(0.03, op.carve(0.02, sd.cone(0, 0, 0, 0.13, 0.23, 0.1, 0.025), sd.cone(0, 0.045, 0, 0.1, 0.2, 0.1, 0.01)), op.move(op.rotateX(sd.torus(0, 0, 0, 0.065, 0.026), Math.PI / 2), 0.27, 0.06, 0)), [-0.32, -0.08, -0.32, 0.42, 0.2, 0.32], 0xc98a2e, 281);
    put(dish, op.blend(0.025, sd.capsule([0, 0.08, 0], [0, 0.34, 0], 0.092, 0.088), sd.capsule([-0.075, 0.36, 0.045], [-0.08, 0.2, 0.055], 0.03, 0.036), sd.capsule([0.03, 0.36, 0.085], [0.03, 0.27, 0.092], 0.026, 0.034), sd.capsule([0.085, 0.36, 0.02], [0.09, 0.15, 0.025], 0.024, 0.034)), [-0.2, -0.06, -0.18, 0.2, 0.52, 0.2], 0xfff1d8, 282);
    put(dish, sd.capsule([0, 0.4, 0], [0.005, 0.49, 0], 0.014, 0.014), [-0.06, 0.34, -0.06, 0.06, 0.56, 0.06], 0x3a2a26, 283);
    fire = new THREE.Group(); fire.position.set(0, 0.42, 0); dish.add(fire);
    const lick = (rad, h, c, n, z) => { const m = put(fire, sd.drop(0, 0, 0, rad, 0.012, h), [-0.18, -0.16, -0.18, 0.18, h + 0.1, 0.18], c, n, { detail: 90 }); m.position.set(0, 0.085, z); m.material.emissive.set(c); m.material.emissiveIntensity = 0.12; };
    lick(0.095, 0.31, 0xf58a1f, 284, 0); lick(0.06, 0.18, who.thing, 285, 0.062);
    glow = new THREE.PointLight(0xff9a30, 1, 1.1, 1.6); glow.position.set(-0.12, 0.62, 0.62); dish.add(glow);
  }

  let cakeFlame, cakeGlow;
  if (does === 'cake') {                                           // a pink iced birthday cake with a cherry and a striped candle that ducks a draught
    const cake = new THREE.Group(); cake.position.set(0, 0.17, 0.58); cake.rotation.x = 0.16; body.add(cake);
    const put = (to, f, box, c, n, more) => { const m = piece(f, box, c, clay(n, { lumps: 0.3, dents: 0, detail: 90, ...more })); to.add(m); return m; };
    put(cake, sd.cylinder(0, 0, 0, 0.27, 0.024, 0.018), [-0.34, -0.08, -0.34, 0.34, 0.08, 0.34], 0x5f9ea0, 471, { detail: 80 });
    put(cake, sd.cylinder(0, 0.1, 0, 0.205, 0.08, 0.025), [-0.28, -0.02, -0.28, 0.28, 0.22, 0.28], 0xe8b56c, 472, { paint: (x, y) => (Math.abs(y - 0.1) < 0.024 ? 0xc23a4c : 0xe8b56c) });
    const drops = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + 0.35, x = Math.sin(a) * 0.205, z = Math.cos(a) * 0.205; return sd.capsule([x, 0.17, z], [x, 0.11 - 0.025 * Math.sin(i * 2.1), z], 0.028, 0.024); });
    put(cake, op.blend(0.02, sd.cylinder(0, 0.175, 0, 0.22, 0.026, 0.02), ...drops), [-0.29, 0.03, -0.29, 0.29, 0.25, 0.29], who.thing, 473, { detail: 100 });
    put(cake, sd.sphere(0, 0, 0, 0.044), [-0.08, -0.08, -0.08, 0.08, 0.08, 0.08], 0xfbeeda, 474, { detail: 100 }).position.set(0.11, 0.21, 0.07);
    put(cake, sd.sphere(0, 0, 0, 0.036), [-0.07, -0.07, -0.07, 0.07, 0.07, 0.07], 0xc93240, 475, { detail: 110, material: { hand: 1, boil: 0, shine: 0.7 } }).position.set(0.11, 0.252, 0.07);
    const stick = put(cake, sd.cylinder(0, 0.075, 0, 0.034, 0.08, 0.012), [-0.08, -0.04, -0.08, 0.08, 0.2, 0.08], 0xfaf1e2, 476, { detail: 150, paint: (x, y, z) => ((((Math.atan2(z, x) / (Math.PI * 2) + y * 9) % 1 + 1) % 1) < 0.5 ? 0x6fb7d6 : 0xfaf1e2) });
    stick.position.set(-0.02, 0.19, 0);
    put(cake, sd.capsule([0, 0.15, 0], [0.004, 0.19, 0], 0.011, 0.011), [-0.05, 0.11, -0.05, 0.05, 0.23, 0.05], 0x3a2c28, 477, { detail: 150 }).position.set(-0.02, 0.19, 0);
    cakeFlame = new THREE.Group(); cakeFlame.position.set(-0.02, 0.375, 0); cake.add(cakeFlame);
    const lick = (rad, h, c, n, z, glowEm = 0.45) => { const m = put(cakeFlame, sd.drop(0, 0, 0, rad, 0.008, h), [-0.1, -0.06, -0.1, 0.1, h + 0.08, 0.1], c, n, { lumps: 0.2, detail: 130 }); m.position.set(0, 0.038, z); m.material.emissive.set(c); m.material.emissiveIntensity = glowEm; };
    lick(0.044, 0.125, 0xff7a1c, 478, 0, 0.45); lick(0.028, 0.072, 0xffe066, 479, 0.028, 0.65);
    cakeGlow = new THREE.PointLight(0xffa440, 0.9, 1.0, 1.6); cakeGlow.position.set(-0.02, 0.47, 0.14); cake.add(cakeGlow);
  }

  const tiles = [];
  if (does === 'spell') {                                          // four letters, two of them the wrong way round until somebody says so
    body.scale.setScalar(0.92);
    [...'SIZE'].forEach((c, i) => {
      const g = new THREE.Group(); scene.add(g);
      g.add(piece(sd.box(0, 0, 0, 0.143, 0.16, 0.055, 0.035), [-0.24, -0.26, -0.14, 0.24, 0.26, 0.14], who.thing, clay(251 + i, { lumps: 0.4, dents: 1 })));
      const w = kit.text(c, [0xdf3b2c, 0x2f8fdc, 0x55a63a, 0xf08a24][i], { size: 0.17, weight: 0.12, seed: 255 + i, wobble: 0.5 }), b = new THREE.Box3().setFromObject(w), mid = b.getCenter(new THREE.Vector3()); w.position.set(-mid.x, -mid.y, 0.07); g.add(w); tiles.push(g);
    });
  }
  if (lump) {                                                      // so that people know whose place this is
    const sign = new THREE.Group(); sign.position.set(0.02, 0.23, 0.56); sign.rotation.set(-0.14, 0, 0.03); scene.add(sign);
    sign.add(piece(sd.box(0, 0, 0, 0.52, 0.185, 0.035, 0.03), [-0.62, -0.28, -0.1, 0.62, 0.28, 0.1], 0xfff1d8, clay(231, { lumps: 0.5, dents: 2 })));
    const word = kit.text('YOU?', 0xdf3b2c, { size: 0.235, weight: 0.105, seed: 232 }); word.position.set(0, -0.12, 0.06); sign.add(word);
  }

  return {
    laugh(on) { if (laugh) { laugh.visible = on && !yawning; grin.visible = !on && !yawning; } },
    update(t) {
      const f = Math.round(t * 12) % LOOP; let s = 1 + 0.018 * wave(f, 2), shut = 1, look = [0, 0], y = 0, lean = 0;
      if (does === 'wave') { right.rotation.z = -0.12 + 0.34 * wave(f, 4); left.rotation.z = 0.06 * wave(f, 2); lean = 0.035 * wave(f, 2, 0.1); if (f === 20 || f === 21) shut = 0.12; }
      if (does === 'umbrella') {
        lean = 0.045 * wave(f, 1); shade.rotation.z = -0.04 * wave(f, 1, -0.1); look = [0.25 * wave(f, 1), f > 9 && f < 24 ? 0.35 : 0]; if (f === 7 || f === 28) shut = 0.12;
        for (const { d, x, by, z } of drops) { const q = (f / 12 + by) % 1; d.position.set(x, 1.9 - 1.9 * q, z); kit.squash(d, q > 0.92 ? 0.5 : 1); }
      }
      if (does === 'cheer') {                                           // two hops, then a proud sway
        const q = f % 9; if (f < 18) { y = [0, 0, 0.07, 0.13, 0.15, 0.12, 0.05, 0, 0][q]; s = [0.95, 0.88, 1.08, 1.03, 1, 1.03, 1.07, 0.86, 0.97][q]; } else lean = 0.05 * Math.sin((f - 18) / 18 * Math.PI * 4);
        if (f === 22 || f === 31) shut = 0.12;
      }
      if (off) {                                                        // off, a flicker, then on, and pleased about it
        const on = f === 9 || f > 11; lit.visible = on; off.visible = !on; look = f < 30 ? [0.45, 0.2] : [0, 0]; if (f === 10 || f === 32) shut = 0.12;
        s = { 12: 0.9, 13: 1.08, 14: 1.04 }[f] ?? s; y = { 13: 0.05, 14: 0.04 }[f] ?? 0; lean = f < 12 ? -0.03 : 0.03 * wave(f - 12, 3);
      }
      if (seat) {                                                       // sat on, up, and sat on again
        const flat = { 13: 0.62, 14: 0.8, 15: 1.02, 16: 1.12, 17: 1.04, 18: 1, 19: 0.98, 20: 0.8, 21: 0.42, 22: 0.46, 23: 0.54 }[f] ?? 0.52, up = { 13: 0.05, 14: 0.14, 15: 0.19, 16: 0.21, 17: 0.21, 18: 0.17, 19: 0.09 }[f] ?? 0;
        s = { 11: 0.93, 12: 0.86, 13: 1.1, 14: 1.06, 18: 1.04, 19: 1.07, 20: 0.95, 21: 0.78, 22: 0.92, 23: 1.05 }[f] ?? 1; y = 0.6 * flat - 0.06 + up;
        if (f === 4 || f === 21) shut = 0.12; look = f > 23 && f < 33 ? [0.45, 0] : [0, 0]; kit.squash(seat, flat);
        for (const e of seatEyes) { e.scale.y = (f === 21 || f === 30 ? 0.12 : 1) / flat; e.scale.x = Math.sqrt(flat); e.rotation.set(f > 12 && f < 20 ? 0 : -0.45, 0, 0); }
      }
      if (glass) {                                                      // a look left, a look right, nothing there
        look = f < 12 ? [-0.5, -0.1] : f < 24 ? [0.5, -0.1] : [0, 0.1]; lean = f < 12 ? -0.05 : f < 24 ? 0.05 : 0; if (f === 12 || f === 24 || f === 30) shut = 0.12;
      }
      if (keys) {                                                       // Home, End, Home, End
        const q = f % 18, side = f % 36 < 18 ? 0 : 1, down = { 7: 0.5, 8: 1, 9: 1, 10: 0.5 }[q] ?? 0, lift = { 2: 0.3, 3: 0.6, 4: 0.8, 5: 0.8, 6: 0.4 }[q] ?? 0, hand = [left, right];
        hand.forEach((a, i) => { const d = i ? 1 : -1; a.rotation.z = d * (i === side ? 0.7 * lift - 0.85 * down : 0.1); });
        caps.forEach((g, i) => kit.squash(g, i === side ? 1 - 0.3 * down : 1)); lean = (side ? -1 : 1) * (0.06 * down - 0.03 * lift); look = [(side ? 0.45 : -0.45), -0.3]; if (f === 15 || f === 33) shut = 0.12;
      }
      if (ticks.length) {                                               // one, two, three, all there
        const n = [6, 12, 18]; ticks.forEach((m, i) => { m.visible = f >= n[i] && f < 34; m.scale.setScalar(f === n[i] ? 1.35 : 1); });
        look = f < 20 ? [0, -0.5] : [0, 0]; if (f === 5 || f === 33) shut = 0.12;
        s = { 20: 0.9, 21: 1.08, 22: 1.05, 23: 1.02, 24: 1.05, 25: 0.88, 26: 0.96, 27: 1.03 }[f] ?? (n.includes(f) ? 0.96 : 1); y = { 21: 0.06, 22: 0.12, 23: 0.13, 24: 0.07 }[f] ?? 0;
      }
      if (isle) {                                                       // it floats, and they watch it
        isle.position.y = -0.06 + 0.022 * wave(f, 1); isle.rotation.z = 0.07 * wave(f, 1, 0.25); lean = 0.035 * wave(f, 2); look = f > 7 && f < 21 ? [0.12, 0.42] : [0, 0]; if (f === 7 || f === 21) shut = 0.12;
      }
      if (does === 'mute') {
        for (const { m, s: side, by } of notes) { const q = (f / LOOP + by) % 1, near = q < 0.5 ? q * 2 : 1 - (q - 0.5) * 0.7; m.position.set(side * (0.79 - 0.14 * near) - 0.03, 0.68 + (q < 0.5 ? 0.12 * Math.sin(q * Math.PI * 4) : -1.1 * (q - 0.5) - 1.2 * (q - 0.5) ** 2), 0.1); m.rotation.z = q < 0.5 ? 0.15 * Math.sin(q * 25) : -side * (q - 0.5) * 2.6; m.scale.setScalar(Math.min(1, q * 9, (1 - q) * 9) || 0.001); }
        lean = 0.05 * wave(f, 2); look = f > 9 && f < 16 ? [-0.45, 0] : f > 27 && f < 34 ? [0.45, 0] : [0, 0]; if (f === 9 || f === 27) shut = 0.12;
      }
      if (film) {                                                       // on, on, back, back: one picture at a time, with a stop after each
        const step = [0, -1, 0, 1][Math.floor(f / 9)], from = [1, 0, -1, 0][Math.floor(f / 9)], q = f % 9, k = [0.3, 0.8, 1.08][q] ?? 1, at = from + (step - from) * k;
        film.position.x = at * 0.215; lean = -at * 0.04; look = [Math.sign(step - from) * (q < 4 ? 0.4 : 0.1), -0.4]; s = [0.97, 1.02, 1.01][q] ?? 1; if (f === 15 || f === 33) shut = 0.12;
      }
      if (flames.length) {                                              // a splutter, up in three poses, a wobble in the air, down again
        const up = { 5: 0.02, 6: 0.2, 7: 0.42, 8: 0.56, 9: 0.6, 28: 0.44, 29: 0.3, 30: 0.16, 31: 0.05 }[f] ?? (f > 9 && f < 28 ? 0.54 + 0.035 * wave(f, 4) : 0), power = f === 2 ? 0.35 : f > 4 && f < 10 ? 1.3 : f > 9 && f < 28 ? 0.85 : f > 27 && f < 32 ? 0.55 : 0;
        flames.forEach((g, i) => { g.visible = power > 0; g.scale.set(0.9 + 0.12 * ((f + i) % 2), Math.max(0.01, power * [1, 0.78, 1.1][(f + i) % 3]), 0.95); });
        y = up + 0.02; lean = f > 7 && f < 29 ? 0.07 * wave(f, 2) : 0; s = { 2: 0.97, 3: 0.92, 4: 0.86, 5: 0.9, 6: 1.12, 7: 1.09, 8: 1.05, 31: 1.04, 32: 0.86, 33: 0.95, 34: 1.03 }[f] ?? 1;
        right.rotation.z = f < 5 || f > 31 ? -2.35 : { 5: -1.6, 6: -0.5, 30: -0.8, 31: -1.7 }[f] ?? 0.1 * wave(f, 3); look = f > 4 && f < 14 ? [0.1, 0.45] : f > 27 ? [0, -0.4] : [0, 0]; if (f === 17 || f === 32) shut = 0.12;
      }
      if (dabs.length) {                                                // one, two, three, up to eight, each colour in turn
        const n = Math.floor(f / 4); dabs.forEach((m, i) => m.scale.setScalar(i === n && f < 32 ? [1.2, 1.5, 1.4, 1.15][f % 4] : 1)); look = f < 32 ? [0.3 * dabs[n].position.x / 0.26, -0.45] : [0, 0]; lean = 0.03 * wave(f, 2); if (f === 32) shut = 0.12;
      }
      if (tassel) {                                                     // one line after another, and there is a cat
        chalk.forEach((m, i) => { m.visible = f >= 4 + i * 3 && f < 34; }); look = f < 18 ? [f % 6 < 3 ? -0.15 : 0.15, -0.5] : [0, 0]; if (f === 18 || f === 33) shut = 0.12;
        s = { 19: 0.9, 20: 1.07, 21: 1.04, 22: 1.02, 23: 0.9, 24: 1.03 }[f] ?? s; y = { 20: 0.07, 21: 0.1, 22: 0.06 }[f] ?? 0; lean = 0.03 * wave(f, 2); tassel.rotation.z = 0.35 * wave(f, 2, -0.12) + ({ 20: -0.2, 21: 0.4, 22: 0.7, 23: 0.3 }[f] ?? 0);
      }
      if (dino) {                                                       // it looks round, stamps twice, and they look up at it
        const hop = { 14: 0.05, 15: 0.08, 16: 0.03, 19: 0.05, 20: 0.08, 21: 0.03 }[f] ?? 0, tall = { 13: 0.88, 17: 0.86, 18: 0.92, 22: 0.86, 23: 1.04 }[f] ?? 1; dino.position.y = 1.12 + hop; dino.scale.set(1.12 / Math.sqrt(tall), 1.12 * tall, 1.12 / Math.sqrt(tall));
        neck.rotation.z = 0.1 * wave(f, 2); neck.rotation.y = f > 25 && f < 34 ? 0.7 : -0.15; dino.rotation.z = 0.03 * wave(f, 2, 0.2); look = f > 11 && f < 25 ? [-0.05, 0.5] : [0, 0]; if (f === 11 || f === 25) shut = 0.12; lean = 0.03 * wave(f, 1); right.rotation.z = 0.05 * wave(f, 2);
      }
      if (gape) {                                                       // one long yawn, and a slow blink after it
        const open = { 4: 0.3, 5: 0.55, 6: 0.8, 21: 0.75, 22: 0.45 }[f] ?? (f > 6 && f < 21 ? 1 + 0.05 * wave(f, 3) : 0); yawning = open > 0; gape.visible = yawning; gape.scale.set(0.75 + 0.25 * open, Math.max(0.01, open), 1); grin.visible = !yawning;
        shut = f > 5 && f < 22 ? 0.1 : f === 5 || f === 22 || (f > 28 && f < 32) ? 0.5 : 0.85; s = 1 + 0.07 * Math.min(1, open) + 0.012 * wave(f, 1); lean = 0.05 * wave(f, 1); look = [0, f > 22 ? -0.25 : 0];
      }
      if (lid) {                                                        // open, everything out for a look, Esc, shut
        const open = { 14: 0.8, 15: 0.35, 16: -0.03, 17: 0.06, 32: 0.3, 33: 0.75, 34: 1.08 }[f] ?? (f > 17 && f < 32 ? 0 : 1), out = Math.max(0, open); lid.rotation.x = -1.4 * open; inside.position.y = 0.1 * out; kept.forEach((g, i) => { g.visible = out > 0.2; g.position.y = (i === 2 ? 0.08 : 0.14) * out + 0.015 * wave(f, 3, i / 3) * out; });
        look = f < 13 ? [0.25 * wave(f, 1), -0.5] : f < 18 ? [0, -0.4] : [0, 0]; if (f === 16 || f === 27) shut = 0.12; s = { 14: 1.04, 15: 0.94, 16: 0.88, 17: 0.97, 18: 1.04 }[f] ?? s; lean = f > 18 && f < 31 ? 0.05 * wave(f - 18, 3) : 0;
      }
      if (ball) {                                                       // four beats, and the leaves go along
        const b = f % 9; s = [0.93, 0.97, 1.02, 1.04, 1.03, 1.01, 1, 0.99, 0.97][b]; lean = 0.09 * wave(f, 2); shut = f > 8 && f < 25 ? 0.12 : 1; look = [0.2 * wave(f, 2), 0]; ball.rotation.y = 0.05 * wave(f, 2, -0.1); left.rotation.z = -0.25 - 0.25 * wave(f, 4); right.rotation.z = 0.25 + 0.25 * wave(f, 4);
        for (const { m, s: side, by } of notes) { const q = (f / LOOP + by) % 1; m.position.set(side * (0.74 + 0.1 * Math.sin(q * 9)) - 0.03, 0.72 + 0.75 * q, 0.12); m.rotation.z = 0.25 * Math.sin(q * 14); m.scale.setScalar(Math.min(1, q * 9, (1 - q) * 6) || 0.001); }
      }
      if (bounce) {                                                     // up, down, on the head, four times over
        const q = f % 9, up = [0, 0.2, 0.36, 0.45, 0.48, 0.44, 0.33, 0.17, 0.03][q], tall = [0.76, 1.12, 1.05, 1, 0.98, 1, 1.05, 1.1, 1.06][q]; s = [0.9, 1.04, 1.03, 1, 1, 1, 0.99, 0.99, 0.97][q];
        kit.squash(bounce, tall); bounce.position.set(0, 1.17 * s + 0.23 * tall + up, 0.03); bounce.rotation.z = -f / LOOP * Math.PI * 4; left.rotation.z = -0.35 + 0.2 * wave(f, 4); right.rotation.z = 0.35 - 0.2 * wave(f, 4);
        look = [0, q > 0 && q < 8 ? 0.45 : 0.2]; if (f === 9 || f === 27) shut = 0.12;
      }
      if (bird) {                                                       // drawn line by line, then out of the picture and onto the head
        drawn.forEach((m, i) => { m.visible = f >= 1 + i * 2; });
        const q = f < 9 ? 0 : { 9: 0.15, 10: 0.35, 11: 0.6, 12: 0.85 }[f] ?? (f < 33 ? 1 : { 33: 0.65, 34: 0.3, 35: 0.1 }[f]);
        bird.visible = f >= 9 && f < 35; const k = Math.sin(q * Math.PI);
        bird.position.set(0.02 * q, 0.55 + 0.57 * q + 0.35 * k + ({ 22: 0.07, 23: 0.1, 24: 0.05 }[f] ?? 0), 0.62 - 0.55 * q); bird.scale.setScalar(0.55 + 0.6 * q); bird.rotation.set(0, -0.25 + (f > 16 && f < 21 ? -0.5 : f > 26 && f < 31 ? 0.45 : 0), f > 18 && f < 21 ? 0.14 : 0);
        look = f < 9 ? [0, -0.5] : f < 16 ? [0, 0.3] : f < 33 ? [0, 0.45] : [0, 0]; if (f === 16 || f === 29) shut = 0.12; s = { 13: 0.9, 14: 1.06, 15: 1.03 }[f] ?? s; lean = f > 15 && f < 33 ? 0.035 * wave(f, 2) : 0;
      }
      if (bubble) {                                                     // a tap, the tooltip pops up, names a key
        const q = f % 12, n = Math.floor(f / 12); words.forEach((m, i) => { m.visible = i === n; });
        const k = q === 0 ? 0.82 : q === 1 ? 1.12 : q === 2 ? 0.97 : 1; bubble.scale.setScalar(k); bubble.position.y = 1.5 + 0.015 * wave(f, 3) + (q === 1 ? 0.04 : 0);
        left.rotation.z = -0.03 * wave(f, 3); right.rotation.z = 0.03 * wave(f, 3); lean = 0.04 * wave(f, 1.5); look = q < 4 ? [0, 0.45] : [0, 0]; if (f === 8 || f === 30) shut = 0.12; s = q === 1 ? 1.03 : q === 0 ? 0.96 : s;
      }
      if (buoy) {                                                       // bobbing as if afloat, the card turns from help to version
        const n = f < 18 ? 0 : 1; answers.forEach((m, i) => { m.visible = i === n; });
        buoy.rotation.z = 0.07 * wave(f, 3); buoy.rotation.x = 0.04 * wave(f, 3, 9); buoy.position.y = 0.34 + 0.025 * wave(f, 3, 4);
        asks.scale.x = { 16: 0.55, 17: 0.12, 18: 0.55, 34: 0.55, 35: 0.12, 0: 0.55 }[f] ?? 1; asks.rotation.z = -0.08 + 0.05 * wave(f, 3); lean = 0.05 * wave(f, 3); if (f === 9 || f === 27) shut = 0.12; look = [0.3, 0.2];
      }
      if (man) {                                                        // a little hop for every turn of the snow
        flakes.forEach(({ m, x, by, z }) => { const q = (by + 1 - f / 36) % 1; m.position.set(x + 0.04 * wave(f, 3, by * 9), 0.05 + 1.5 * q, z); });
        man.rotation.z = 0.08 * wave(f, 2); lean = 0.04 * wave(f, 2); look = f > 8 && f < 20 ? [0, -0.5] : [0, 0]; if (f === 15 || f === 30) shut = 0.12; s = f === 22 ? 0.94 : f === 23 ? 1.04 : s;
      }
      if (disk) {                                                       // held, pushed up with a little hop, and the tick says kept
        tick.visible = f < 22 || f >= 31; const k = { 31: 0.5, 32: 1.35, 33: 0.95 }[f] ?? 1; tick.scale.setScalar(k);
        const q = { 27: -0.03, 28: -0.04, 29: 0.05, 30: 0.09, 31: 0.07, 32: 0.03 }[f] ?? 0; disk.position.y = 0.34 + q; disk.rotation.z = 0.06 * wave(f, 3); lean = 0.04 * wave(f, 2);
        look = f >= 22 && f < 35 ? [0, -0.5] : [0, 0]; if (f === 16 || f === 2) shut = 0.12; s = f === 28 ? 0.95 : f === 30 ? 1.04 : s;
      }
      if (back) {                                                       // wound back one whole turn, twice a loop
        const q = f % 18, turn = { 8: -0.08, 9: -0.1, 10: 0.12, 11: 0.36, 12: 0.64, 13: 0.86, 14: 1.04, 15: 1.01 }[q] ?? 0; back.rotation.z = turn * Math.PI * 2 + (q < 8 ? 0.06 * wave(f, 4) : 0);
        back.position.y = 1.56 + (q >= 10 && q < 14 ? 0.06 : 0); lean = 0.04 * wave(f, 2); look = q < 8 ? [0, 0] : [0, 0.5]; if (f === 5 || f === 23) shut = 0.12; s = q === 9 ? 0.96 : q === 11 ? 1.04 : s;
        left.rotation.z = q >= 9 && q < 14 ? -0.06 : 0; right.rotation.z = -left.rotation.z;
      }
      if (whale) {                                                      // it rocks as if swimming, and blows twice a loop
        const q = f % 18, up = { 9: 0.55, 10: 1.1, 11: 1, 12: 1.04, 13: 0.95, 14: 0.7 }[q] ?? 0;
        spray.forEach(({ m, x, y }) => { m.visible = up > 0; m.position.set(0.04 + (x - 0.04) * up, 0.14 + (y - 0.14) * up, 0); });
        whale.rotation.z = 0.09 * wave(f, 3); whale.position.y = 1.37 + 0.02 * wave(f, 3, 9); lean = 0.05 * wave(f, 2); look = q >= 8 && q < 15 ? [0, 0.6] : [0, 0]; if (f === 5 || f === 23) shut = 0.12; s = q === 9 ? 0.95 : q === 10 ? 1.04 : s;
      }
      if (octo) {                                                       // the octopus sways and waves its arms
        octo.rotation.z = 0.07 * wave(f, 2); tentacles.forEach(({ arm, side, i }) => { arm.rotation.z = side * 0.14 * wave(f, 3, i * 5); });
        lean = -0.04 * wave(f, 2); look = f < 18 ? [0, 0.5] : [0, 0]; if (f === 11 || f === 29) shut = 0.12; s = 1 + 0.02 * wave(f, 4);
      }
      if (owl) {                                                        // the owl tilts its head, blinks, and flaps its wings
        const flap = f % 18 < 9 ? 0.28 + 0.24 * Math.abs(wave(f, 6)) : 0.12 + 0.05 * wave(f, 2);
        owlWings.forEach(({ wing, side }) => { wing.rotation.z = side * flap; });
        owl.rotation.z = 0.08 * wave(f, 2); owl.position.y = 1.15 + 0.02 * wave(f, 4);
        const owlShut = f === 14 || f === 15 || f === 32 ? 0.14 : 1; owlEyes.forEach((e) => { e.scale.y = owlShut; });
        lean = -0.035 * wave(f, 2); look = f < 18 ? [0, 0.5] : [0, 0]; if (f === 9 || f === 27) shut = 0.12; s = 1 + 0.02 * wave(f, 4);
      }
      if (does === 'shiver') {                                          // trembles, eyes half shut, then lets its breath out
        const cold = f % 18 < 12; lean = cold ? (f % 2 ? 0.035 : -0.035) : 0; s = cold ? 0.94 : ({ 12: 1.03, 13: 1.05, 14: 1.02 }[f % 18] ?? 1); if (cold) shut = 0.55; look = [0, cold ? -0.3 : 0.2];
      }
      if (does === 'dive') {                                            // floats, and breathes out bubbles
        bubbles.forEach(({ m, x, by }) => { const q = (f / 18 + by) % 1; m.position.set(x + 0.05 * wave(f, 4, by * 9), 1.52 + 0.55 * q, 0.12); m.scale.setScalar(0.6 + 0.7 * q); });
        lean = 0.06 * wave(f, 2); left.rotation.z = -0.12 * wave(f, 2); right.rotation.z = 0.12 * wave(f, 2, 9); look = f < 18 ? [-0.3, 0] : [0.3, 0]; if (f === 11 || f === 29) shut = 0.12; s = 1 + 0.025 * wave(f, 2);
      }
      if (board) {                                                      // the waves roll by and it rides them
        waves.forEach(({ m, x, y }, i) => { m.position.y = y + 0.035 * wave(f, 4, i * 18); m.position.x = x + (i ? -0.08 : 0.08) * wave(f, 2, i * 9); });
        lean = 0.07 * wave(f, 2); board.rotation.z = -0.14 + 0.04 * wave(f, 4); left.rotation.z = -0.14 * wave(f, 2); look = f % 18 < 9 ? [0.3, 0] : [0, 0]; if (f === 7 || f === 25) shut = 0.12; s = 1 + 0.03 * wave(f, 4);
      }
      if (coin) {                                                       // a flip, and it is worth something else
        const q = f % 9, n = Math.floor(f / 9), turn = { 6: 0.35, 7: 1, 8: -1.1 }[q] ?? (q === 0 ? -0.35 : 0); coin.rotation.set(-0.12, turn, 0); coin.position.y = 0.38 + ({ 6: 0.04, 7: 0.1, 8: 0.12, 0: 0.05 }[q] ?? 0); signs.forEach((m, i) => { m.visible = i === (q === 8 ? (n + 1) % 4 : n); });
        look = q > 4 || q === 0 ? [0, -0.5] : [0, 0]; if (f === 5 || f === 23) shut = 0.12; s = { 1: 0.96, 2: 1.03, 7: 1.03, 8: 1.04 }[q] ?? s; lean = 0.035 * wave(f, 2);
      }
      if (card) {                                                       // a waddle, and hello, one half after the other
        lean = 0.075 * wave(f, 3); y = 0.03 * Math.abs(wave(f, 3)); hello.forEach((m, i) => { const at = f - 1 - i * 3; m.visible = at >= 0 && f < 34; m.scale.setScalar(at === 0 ? 0.6 : at === 1 ? 1.2 : 1); });
        const up = { 14: 0.03, 15: 0.07, 16: 0.09, 27: 0.06, 28: 0.03 }[f] ?? (f > 16 && f < 27 ? 0.09 + 0.012 * wave(f, 6) : 0); card.position.y = 0.36 + up; left.rotation.x = right.rotation.x = -up * 2; look = f > 3 && f < 14 ? [0, -0.5] : [0, 0]; if (f === 14 || f === 29) shut = 0.12;
      }
      if (kite) {                                                       // a tug, off the ground, and softly down again
        const up = { 6: 0.03, 7: 0.09, 8: 0.16, 9: 0.21, 24: 0.2, 25: 0.15, 26: 0.1, 27: 0.05, 28: 0.02 }[f] ?? (f > 9 && f < 24 ? 0.23 + 0.02 * wave(f, 3) : 0), air = f > 6 && f < 28;
        y = up; s = { 4: 1.03, 5: 1.07, 6: 1.1, 7: 1.08, 28: 0.98, 29: 0.88, 30: 0.95, 31: 1.03 }[f] ?? s; lean = air ? 0.06 * wave(f, 2) : 0; kite.rotation.z = -0.07 * wave(f, 2, -0.12) - lean; kite.position.y = 0.93 + ({ 4: 0.03, 5: 0.05, 6: 0.04 }[f] ?? 0);
        left.rotation.z = air ? -0.55 - 0.25 * wave(f, 4) : 0; look = f > 3 && f < 13 ? [0.4, 0.4] : air ? [0, -0.4] : [0, 0]; if (f === 13 || f === 29) shut = 0.12;
      }
      if (broom) {                                                      // three strokes, a line gone with each, and all clear
        const q = f % 8, a = f < 24 ? [0.3, 0.45, 0.4, 0, -0.55, -0.75, -0.6, -0.1][q] : 0.12; broom.rotation.z = a; broom.position.y = 0.56 + (f < 24 && (q < 2 || q === 7) ? 0.07 : 0); right.rotation.y = f < 24 ? 0.12 * a : 0;
        dust.forEach(({ m, x, z }, i) => { const w = f - i * 8 - 3, gone = w > 5 && f < 33, u = Math.max(0, w) / 5; m.visible = !gone; const fly = w > 0 && !gone && f < 33; m.position.set(fly ? x - 0.5 * u : x, 0.05 + (fly ? 0.75 * u - 0.45 * u * u : 0), z); m.rotation.z = fly ? u * 4 : [0.08, -0.12, 0.1][i]; m.scale.setScalar(f > 32 ? [0.5, 1.15, 1][f - 33] : fly ? 1 - 0.55 * u : 1); });
        look = f < 24 ? [-0.25 + 0.2 * Math.sign(a), -0.45] : f > 32 ? [-0.2, -0.45] : [0, 0]; lean = f < 24 ? 0.07 * a : 0.03 * wave(f, 3); if (f === 24 || f === 32) shut = 0.12;
        s = { 25: 0.9, 26: 1.07, 27: 1.04, 28: 1.02, 29: 0.93 }[f] ?? s; y = { 26: 0.06, 27: 0.09, 28: 0.05 }[f] ?? 0;
      }
      if (fire) {                                                       // a draught nearly has it, then it stands up again
        const tall = { 13: 0.9, 14: 0.75, 15: 0.62, 16: 0.55, 17: 0.62, 18: 0.56, 19: 0.7, 20: 1.25, 21: 1.18 }[f] ?? 1 + 0.09 * [0, 1, -0.6, 0.5, -1, 0.3][f % 6], bend = { 13: -0.4, 14: -0.75, 15: -0.95, 16: -0.8, 17: -0.95, 18: -0.6, 19: -0.2 }[f] ?? 0.09 * wave(f, 5);
        fire.scale.set(Math.min(1, 0.25 + 0.75 * tall), tall, 1); fire.rotation.z = bend; glow.intensity = 0.75 * tall;
        look = f < 10 || f > 31 ? [0, 0] : [0.5, 0.05]; if (f === 10 || f === 31) shut = 0.12; lean = f > 12 && f < 19 ? -0.05 : 0.03 * wave(f, 2);
        s = { 19: 0.92, 20: 1.07, 21: 1.04, 22: 1.02, 23: 0.94 }[f] ?? s; y = { 20: 0.05, 21: 0.07, 22: 0.03 }[f] ?? 0;
      }
      if (cakeFlame) {                                                  // candle flickers, ducks from a passing draught, and pops back
        const draught = f > 13 && f < 22 ? Math.sin(((f - 13) / 8) * Math.PI) : 0;
        const tall = 1 + 0.12 * wave(f, 6) - 0.38 * draught;
        cakeFlame.scale.set(1 / Math.sqrt(Math.max(0.4, tall)), Math.max(0.4, tall), 1);
        cakeFlame.rotation.z = -0.09 * wave(f, 5) - 0.65 * draught;
        cakeGlow.intensity = 0.9 * Math.max(0.4, tall);
        look = f > 12 && f < 24 ? [0.1, -0.42] : [0, -0.25]; if (f === 13 || f === 28) shut = 0.12;
        lean = -0.04 * draught + 0.03 * wave(f, 2);
        s = { 21: 0.94, 22: 1.05, 23: 1.03 }[f] ?? s; y = { 22: 0.04, 23: 0.06 }[f] ?? 0;
      }
      if (tiles.length) {                                               // SZIE, a puzzled look, a swap, SIZE
        const q = f < 14 ? 0 : { 14: 0.15, 15: 0.4, 16: 0.65, 17: 0.9 }[f] ?? (f < 34 ? 1 : { 34: 0.65, 35: 0.25 }[f]), k = Math.sin(q * Math.PI), X = (i) => (i - 1.5) * 0.325;
        tiles.forEach((g, i) => { const swap = i === 1 || i === 2, x = swap ? X(3 - i) + (X(i) - X(3 - i)) * q : X(i); g.position.set(x, 0.17 + (i === 1 ? 0.36 : i === 2 ? 0.05 : 0) * k + ({ 20: 0.06, 21: 0.08, 22: 0.03 }[f] ?? 0), 0.56 + (i === 2 ? 0.13 * k : 0)); g.rotation.set(-0.1, 0, swap ? (i === 1 ? 0.35 : -0.15) * k : 0); });
        look = f < 14 ? [f < 7 ? -0.2 : 0.2, -0.5] : f < 19 ? [0, -0.3] : [0, 0]; lean = f < 14 ? (f < 7 ? -0.05 : 0.05) : 0; s = { 19: 0.9, 20: 1.07, 21: 1.05, 22: 1.02, 23: 0.92 }[f] ?? s; y = { 20: 0.06, 21: 0.09, 22: 0.05 }[f] ?? 0; if (f === 7 || f === 18) shut = 0.12;
      }
      if (does === 'peek') {                                          // asleep, one look round, a hopeful bounce, asleep again
        shut = f < 7 || f > 32 ? 0.1 : f === 7 || f === 32 ? 0.5 : f === 19 ? 0.1 : 1;
        look = f < 14 ? [-0.5, 0.1] : f < 19 ? [0.5, 0.1] : [0, 0.15];
        s = { 8: 1.05, 22: 0.86, 23: 1.12, 24: 1.08, 25: 1.04, 26: 0.84, 27: 1.05, 28: 0.98 }[f] ?? s; y = { 23: 0.09, 24: 0.14, 25: 0.08 }[f] ?? 0;
      }
      if (orb) {                                                        // rolls itself up into a ball of clay, hops, and is a mole again
        orb.visible = f > 19 && f < 29; body.visible = !orb.visible;
        s = { 17: 1.06, 18: 0.82, 19: 0.6, 20: 0.84, 21: 1.06, 22: 0.9, 23: 1.1, 24: 1.04, 25: 1.08, 26: 0.84, 27: 1.04, 28: 0.8, 29: 0.66, 30: 1.16, 31: 1.08, 32: 0.94, 33: 1.02 }[f] ?? s;
        y = { 23: 0.14, 24: 0.22, 25: 0.13, 30: 0.06 }[f] ?? 0; lean = { 23: -0.15, 25: 0.15 }[f] ?? 0;
        look = f < 9 ? [0, -0.5] : f < 17 ? [0.35, 0.1] : [0, 0]; if (f === 8 || f === 18 || f === 19 || f === 29) shut = 0.12;
      }
      all.position.y = y; all.rotation.z = lean; kit.squash(all, s);
      for (const e of eyes) { e.scale.y = shut; e.rotation.set(-look[1], look[0], 0); }
      if (glass) eyes[1].scale.set(1.55, 1.55 * shut, 1.1);
    },
  };
}

// WHO=<login> makes one of them, on its own. Without it, everybody is in the picture.
export function build(ctx) {
  const { kit, scene, camera, aspect } = ctx, login = process.env.WHO;
  if (!login) return everybody(ctx);
  const { does } = PEOPLE[login];
  kit.frame(camera, aspect, { target: [{ umbrella: 0.1, light: 0.16, candle: 0.1, sweep: -0.06, balloon: 0.12 }[does] ?? 0, { mole: 0.76, surf: 0.9, octopus: 0.96, owl: 1.0, dive: 0.98, whale: 0.96, undo: 1.02, save: 0.8, help: 0.8, snow: 0.86, cake: 0.72, model: 0.96, tip: 1.02, balloon: 1.13, ball: 1.12, sit: 0.78, spell: 0.7, cabbage: 0.75, box: 0.76, sweep: 0.78, coin: 0.82, penguin: 0.72 }[does] ?? 0.91, 0], dir: [0, 0.12, 1], width: 1.96, height: does === 'balloon' ? 2.44 : does === 'ball' ? 2.4 : does === 'model' ? 2.15 : does === 'tip' || does === 'undo' || does === 'whale' || does === 'dive' || does === 'surf' || does === 'octopus' || does === 'owl' ? 2.3 : 2.0, fov: 16 });
  return creature(ctx, login, scene);
}

const HOP = [[0, 0.86], [0.14, 1.1], [0.27, 1.05], [0.31, 1], [0.23, 1.02], [0.08, 1.08], [0, 0.82], [0, 0.96]];      // up and down, how high and how stretched
function everybody({ THREE, kit, scene, camera, aspect }) {
  const { sd, piece } = kit, { rows, at, wide, high } = photo(), back = (rows.length - 1) * DEEP, live = [], a = wide / 2, c = back / 2 + 0.85;
  // The hill climbs towards the back and falls away at the sides.
  const hill = (x, z) => 0.2 + CLIMB * Math.min(rows.length - 0.8, -z / DEEP) * (z > 0 ? 0.5 : 1) - 0.18 * (x / a) ** 2;
  const smax = (p, q, k) => { const h = Math.max(k - Math.abs(p - q), 0) / k; return Math.max(p, q) + h * h * k / 4; };
  scene.add(piece((x, y, z) => smax(smax((y - hill(x, z)) * 0.85, (Math.hypot(x / a, (z + back / 2) / c) - 1) * c * 0.7, 0.3), -y - 0.3, 0.12), [-a - 0.1, -0.45, -back / 2 - c - 0.1, a + 0.1, hill(0, -99) + 0.2, -back / 2 + c + 0.1], 0xc9e09c, { seed: 300, lumps: 0.5, dents: 3, detail: 24, floor: null, material: { hand: 1, boil: 0 } }));
  let k = 0;
  rows.forEach((row, i) => {
    row.forEach(([login], n) => {
      const g = new THREE.Group(), near = Math.sin(k * 2.4), px = at[i][n], pz = -back + i * DEEP + near * 0.08;
      g.position.set(px, hill(px, pz) - 0.07, pz); g.rotation.set(0, -px / a * 0.3, -px / a * 0.05 + near * 0.03); g.scale.setScalar(1 + 0.05 * Math.sin(k * 1.7)); scene.add(g);
      live.push({ one: creature({ THREE, kit }, login, g), by: SNAP[PEOPLE[login].does], g, y: g.position.y, size: g.scale.x, go: Math.round((px / wide + 0.5) * 24) + (rows.length - 1 - i) * 2 - 6 }); k++;
    });
  });
  kit.frame(camera, aspect, { target: [0, high / 2 - 0.75, -back / 2], dir: [0, 0.3, 1], width: wide + 0.1, height: high, fov: 14 });
  const party = [0xdf3b2c, 0xf7c52b, 0x2f8fdc, 0xf0709c, 0x55a63a, 0x9a5bd0, 0xf08a24];
  const bits = Array.from({ length: Math.round(wide * 5) }, (_, i) => {
    const m = piece(i % 3 ? sd.box(0, 0, 0, 0.055, 0.03, 0.014, 0.012) : sd.sphere(0, 0, 0, 0.034), [-0.1, -0.08, -0.06, 0.1, 0.08, 0.06], party[i % party.length], { seed: 400 + i, lumps: 0.2, dents: 0, detail: 60, floor: null, material: { boil: 0 } }); scene.add(m);
    return { m, x: ((i * 0.618) % 1 - 0.5) * wide * 0.96, z: -back - 0.3 + ((i * 0.37) % 1) * 0.3, by: (i * 0.755) % 1 };
  });
  return {
    update(t) {
      const f = Math.round(t * 12) % LOOP;
      for (const { one, by, g, y, size, go } of live) {                 // everybody does their own thing, and a cheer runs through the crowd
        one.update(t + by / 12); const q = (f - go + LOOP * 2) % LOOP, [up, tall] = HOP[q] ?? [0, 1]; one.laugh?.(q < 27);
        g.position.y = y + up; g.scale.set(size / Math.sqrt(tall), size * tall, size / Math.sqrt(tall));
      }
      for (const { m, x, z, by } of bits) {                             // confetti comes down behind them, so it never covers a face
        const q = (f / LOOP + by) % 1; m.position.set(x + 0.07 * Math.sin((q * 2 + by) * Math.PI * 2), high - 0.85 - q * 2.2, z); m.rotation.set(q * 12.566 + by * 6, by * 9, q * 6.283); m.scale.setScalar(Math.min(1, q * 12, (1 - q) * 8) || 0.001);
      }
    },
  };
}
