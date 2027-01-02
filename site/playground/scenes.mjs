// What the playground's picker offers. A new file in skills/claymation/assets/scenes shows up by itself, under its own
// name (ice-cream.js is "Ice cream"), so adding a scene means adding one file. Only the order of the first ones, from
// the easiest to read, and names that say more than the file's are written down here. site/build.mjs fills the picker.
import fs from 'node:fs';
import path from 'node:path';

const FIRST = { ball: 'A bouncing ball', bunny: 'A hopping bunny', flower: 'A flower that opens', rain: 'A rain cloud', rocket: 'A little rocket', campfire: 'A campfire', 'birthday-cake': 'A birthday cake', jellyfish: 'A jellyfish', 'relay-rover': 'A moon relay rover', 'little-train': 'A little train', starter: 'Bird and mushroom', 'lily-pond': 'Lily pond', breakfast: 'Breakfast', 'balloon-hill': 'Balloon island', 'snail-log': 'Snail on a log', 'ice-cream': 'An ice cream cone', 'snow-globe': 'A snow globe' };
const LAST = { 'clay-letters': 'Clay letters', doodle: 'A drawing that comes alive' };
const NOT_HERE = ['giraffe', 'kite', 'pie'];      // ship with the skill, and are not in the picker so far

const named = (f) => (f[0].toUpperCase() + f.slice(1)).replaceAll('-', ' ');
export function scenes(dir = path.join(import.meta.dirname, '../../skills/claymation/assets/scenes')) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)).sort();
  const fresh = files.filter((f) => !Object.hasOwn(FIRST, f) && !Object.hasOwn(LAST, f) && !NOT_HERE.includes(f));
  return [...Object.entries(FIRST), ...fresh.map((f) => [f, named(f)]), ...Object.entries(LAST)];
}
export const fillPicker = (html, list = scenes()) => html.replace(/^( *)<!-- scenes -->$/m, (_, pad) => list.map(([file, name]) => `${pad}<option value="${file}">${name}</option>`).join('\n'));
