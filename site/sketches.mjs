// The drawings for "Draw one for me", one file each in site/draw/sketches, so that two people who add one never touch
// the same line. site/build.mjs puts them together as draw/sketches.js, so the page still asks for one file.
//
// A drawing is made the way a hand makes it: a few loose lines in a 100 by 100 box, y down, feet at 97. The first line
// is the body. Nothing here is a tracing of somebody's character.
import fs from 'node:fs';
import path from 'node:path';

const files = fs.readdirSync(path.join(import.meta.dirname, 'draw/sketches')).filter((f) => f.endsWith('.js')).sort();
export const SKETCHES = await Promise.all(files.map(async (f) => (await import(`./draw/sketches/${f}`)).default));
export const sketchModule = () => `export const SKETCHES = [\n${SKETCHES.map((s) => `  ${JSON.stringify(s)},\n`).join('')}];\n`;
