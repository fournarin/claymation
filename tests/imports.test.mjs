// A test that hands import() a path of its own works on Linux and macOS, and fails on Windows, where C:\ is no address.
// This says so on every machine, in a second, before the Windows run is half an hour in.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const bare = /\bimport\(\s*(?:(?:path\.)?(?:join|resolve)\(|(?:\w+\.)?resolve\(|createRequire\(|`\$\{)/;

test('the tests import files by their address, which Windows needs', () => {
  for (const line of ["import(path.join(out, 'a.js'))", "import(join(out, 'a.js'))", "import(require.resolve('three'))", 'import(`${out}/a.js`)', "import(\n  path.join(out, 'a.js')\n)"]) assert.match(line, bare);
  for (const line of ["import(pathToFileURL(path.join(out, 'a.js')).href)", "import('../site/a.js')", 'import(name)']) assert.doesNotMatch(line, bare);
  const found = fs.readdirSync(import.meta.dirname).filter((f) => f.endsWith('.mjs') && f !== path.basename(import.meta.filename))
    .flatMap((f) => { const text = fs.readFileSync(path.join(import.meta.dirname, f), 'utf8'); return [...text.matchAll(new RegExp(bare, 'g'))].map((m) => `tests/${f}:${text.slice(0, m.index).split('\n').length}`); });
  assert.deepEqual(found, [], 'wrap the path: import(pathToFileURL(file).href)');
});
