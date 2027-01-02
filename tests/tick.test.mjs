import test from 'node:test';
import assert from 'node:assert/strict';
import { tick, named } from '../scripts/tick.mjs';

const body = [
  '- [ ] [Deutsch](https://github.com/o/r/blob/main/docs/readme/README.de.md)',
  '- [ ] [Français](https://github.com/o/r/blob/main/docs/readme/README.fr.md)',
  '- [ ] something with no file',
].join('\n');

test('a merged pull request ticks only the lines that link a file it changed', () => {
  const after = tick(body, ['docs/readme/README.fr.md']).split('\n');
  assert.deepEqual(after.map((l) => l.slice(0, 5)), ['- [ ]', '- [x]', '- [ ]']);
});

test('an issue closed as completed gets every box ticked', () => {
  assert.equal(tick(body).includes('- [ ]'), false);
});

test('the issues a description names', () => {
  assert.deepEqual(named('Part of #399. Closes #12, see #399 and other/repo#5'), [399, 12]);
});
