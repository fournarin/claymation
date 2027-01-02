// claycaptions.js: what is said in a clay film, to be read with the sound off. render.mjs puts it in the MP4, WebP and GIF.
//
//   return { update, captions: [[0.4, 'Who took my pie?'], [3.2, 'Not me.', { length: 1 }]] };
//   return { update, captions: { font: 'Georgia', at: [[0.4, 'Who took my pie?'], [3.2, 'Not me.', { color: 0xffd84a }]] } };      // with a look of its own
//
// captions(said, film) says which lines are up, and from when to when. subtitles(captions, film) writes them as the file that ffmpeg draws from,
// and srt(captions) as the one that goes next to the film.
// ffmpeg does the lettering because Node has no fonts: it finds one for every script, joins up Arabic and stacks Hindi.

const words = new Intl.Segmenter('en', { granularity: 'word' }), scripts = (...names) => names.map((n) => `\\p{Script=${n}}`).join('');
const EAST = scripts('Han', 'Hiragana', 'Katakana'), SOUTH = scripts('Thai', 'Lao', 'Khmer', 'Myanmar'), SQUARE = `${EAST}${scripts('Hangul')}\\u3000-\\u303f\\uff01-\\uff60`;
// These put no space between two words, so a line may end after any of them.
const UNSPACED = new RegExp(`^[${EAST}${SOUTH}]`, 'u');
// ffmpeg makes a font as high as its tallest marks, so that the letters of these scripts come out a quarter smaller than Latin ones, and Burmese ones
// almost by half. They are written larger.
const SMALL = new RegExp(`[${SQUARE}${SOUTH}${scripts('Devanagari', 'Bengali', 'Gurmukhi', 'Gujarati', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Sinhala')}\\u0964]+`, 'gu');
// How much room a text takes, in Latin letters. A mark above or below its letter takes none, and a Chinese character that of 1.8.
const WIDE = new RegExp(`[${SQUARE}]|\\p{Emoji_Presentation}`, 'u'), letters = (text) => [...text].reduce((n, c) => n + (/[\p{Mn}\p{Me}\p{Cf}]/u.test(c) ? 0 : WIDE.test(c) ? 1.8 : 1), 0);

// Arial is on every Mac and Windows, and elsewhere ffmpeg takes what comes nearest.
const LOOK = { font: 'Arial', size: 1, color: 0xffffff, edge: 0x1d1a20, top: false };
const colour = (c) => /^[\da-f]{6}$/i.exec(typeof c === 'number' ? c.toString(16).padStart(6, '0') : String(c).replace('#', ''))?.[0];

// Where the lines stand, in pixels. In a 9:16 film that is the bottom of the window that `safe: true` of kit.frame keeps clear of the apps' buttons.
export function place({ width, height }) {
  const tall = width / height < 0.65, size = Math.min(width, height) / 15, [left, right, bottom, top] = tall ? [0.111, 0.178, 0.35, 0.15] : [0.1, 0.1, 0.07, 0.07];
  const room = width * (1 - left - right);
  return { size, room, left: width * left, right: width * right, bottom: height * bottom + size / 6, top: height * top, fits: (4 * room) / size };      // size / 6: for the tail of a g
}

// One line, or the two that come out most alike. It is good to end the first at a full stop or a comma, or at a space in Thai, where that ends a
// sentence. It is bad to begin the second with hiragana, which is mostly the middle of a Japanese word.
function split(text, most) {
  const own = text.trim().split(/\s*\n\s*/); if (own.length > 1 || letters(text) <= most) return own;
  let best = [Infinity, own];
  for (const { index } of words.segment(own[0])) {
    const before = own[0].slice(0, index), a = before.trim(), b = own[0].slice(index), space = before.endsWith(' '), unspaced = UNSPACED.test(b);
    if (!a || !(space || (unspaced && !/[\p{Ps}\p{Pi}]$/u.test(a)))) continue;      // not after an opening bracket
    const cost = Math.max(letters(a), letters(b)) + (/\p{P}$/u.test(a) || (space && unspaced) ? 0 : /^\p{Script=Hiragana}/u.test(b) ? 10 : 5);
    if (cost < best[0]) best = [cost, [a, b]];
  }
  return best[1];
}

// `film` is { width, height, seconds, every }: the picture starts again after `every` seconds, and its captions with it.
export function captions(said, film) {
  const { at: list, ...all } = Array.isArray(said) ? { at: said } : said;
  if (!Array.isArray(list) || !list.every((c) => Number.isFinite(c?.[0]) && c[0] >= 0 && typeof c[1] === 'string' && c[1].trim())) throw new Error("captions: it is a list of [seconds, words], such as [[0.4, 'Who took my pie?']], or { font: 'Georgia', at: [...] } with that list in it");
  const { seconds, every = 0 } = film, { fits: usual } = place(film), lap = every > 0 ? Math.min(every, seconds) : seconds;
  const once = list.filter(([t]) => t < lap).sort((a, b) => a[0] - b[0]).map(([from, text, o = {}], i, next) => {
    const { length = 0.8 + 0.06 * letters(text), ...look } = { ...LOOK, ...all, ...o }, bad = Object.keys(look).find((k) => !(k in LOOK)), odd = ['color', 'edge'].find((k) => !colour(look[k]));
    if (bad) throw new Error(`captions: there is no option "${bad}". There are length, ${Object.keys(LOOK).join(', ')}`);
    if (odd) throw new Error(`captions: ${odd} is ${JSON.stringify(look[odd])}. Write a colour as 0xffd84a or '#ffd84a'`);
    if (!/^[^,\n]+$/.test(look.font ?? '')) throw new Error(`captions: font is the name of one font, such as 'Georgia', and not "${look.font}"`);
    if (!(look.size > 0 && look.size <= 4)) throw new Error(`captions: size is ${look.size}. 1 is the usual, 1.2 a fifth larger, and 4 the largest: two lines of it still fit in the picture`);
    const fits = Math.floor(usual / look.size), lines = split(text, fits / 2), to = Math.min(from + length, next[i + 1]?.[0] ?? lap, lap);
    if (typeof length !== 'number') throw new Error(`captions: the length of "${text}" has to be a number of seconds`);
    if (lines.length > 2 || letters(text) > fits) throw new Error(`captions: "${text}" does not fit in two lines. They hold about ${fits} letters in a film of this shape, or ${Math.floor(fits / 1.8)} Chinese, Japanese or Korean ones: make two captions of it`);
    if (!(to > from)) throw new Error(`captions: "${text}" is up for no time at all. Give it a length above 0, and the next one a later start`);
    return { from, to, lines, look };
  });
  return Array.from({ length: Math.ceil(seconds / lap) }, (_, i) => once.map((c) => ({ ...c, from: c.from + i * lap, to: Math.min(c.to + i * lap, seconds) }))).flat().filter((c) => c.from < seconds);
}

const clock = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);      // 00:00:03.200

// A player takes <b> for bold and leaves out what it does not know, and SubRip has no way to say otherwise. The character after the < is one that nobody sees.
export const srt = (list) => list.map(({ from, to, lines }, i) => `${i + 1}\n${[from, to].map((t) => clock(t).replace('.', ',')).join(' --> ')}\n${lines.join('\n').replace(/<(?=[^<>]*>)/g, '<\u2060')}\n\n`).join('');

// `scale` is below 1 when a line would leave its place at full size: render.mjs measures that, and all the letters are made smaller.
export function subtitles(list, film, scale = 1) {
  const { size, left, right, bottom, top } = place(film), px = (look) => look.size * size * scale, at = (s) => clock(s).slice(0, -1);
  const bgr = (c) => `&H00${colour(c).replace(/(..)(..)(..)/, '$3$2$1')}`;
  // A { or a \ in the words would be read as an order, and the word joiner (U+2060) parts the \ from what follows.
  const plain = (line, px) => line.replace(/\\/g, '\\\u2060').replace(/[{}]/g, '\\$&').replace(/\s+/g, ' ').replace(SMALL, (run) => `{\\fs${px * (/\p{Script=Myanmar}/u.test(run) ? 1.7 : 1.3)}}${run}{\\fs${px}}`);
  // Without `YCbCr Matrix: None` ffmpeg 9 takes the colours for those of an old TV, and white comes out grey.
  return `[Script Info]
ScriptType: v4.00+
YCbCr Matrix: None
PlayResX: ${film.width}
PlayResY: ${film.height}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, Bold, BorderStyle, Outline, Alignment, MarginL, MarginR, MarginV, Encoding
${list.map(({ look }, i) => `Style: ${i},${look.font},${px(look)},${bgr(look.color)},${bgr(look.edge)},-1,1,${px(look) / 12},${look.top ? 8 : 2},${Math.round(left)},${Math.round(right)},${Math.round(look.top ? top : bottom)},-1`).join('\n')}

[Events]
Format: Start, End, Style, Text
${list.map(({ from, to, lines, look }, i) => `Dialogue: ${at(from)},${at(to)},${i},${lines.map((l) => plain(l, px(look))).join('\\N')}`).join('\n')}
`;
}
