// The npm package: what it ships, that every entry point loads, and that the hand-written types name exactly
// what the modules export.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
globalThis.self = globalThis;

// Every entry, with the scenes' pattern spelled out. doodle.js has more to export and an entry of its own.
const entries = () => Object.entries(pkg.exports).flatMap(([sub, target]) => (!sub.includes('*') ? [[sub, target]] : fs.readdirSync(path.join(root, 'skills/claymation/assets/scenes')).filter((f) => f !== 'doodle.js')
  .map((f) => [sub.replace('*.js', f), { ...target, default: target.default.replace('*.js', f) }])));

test('every export points at a file that is in the package, with types beside it', () => {
  // A list of packages up to npm 11, and an object with a package under each name from npm 12 on.
  const [pack] = Object.values(JSON.parse(execSync('npm pack --dry-run --json --ignore-scripts', { cwd: root, encoding: 'utf8' }))), packed = pack.files.map((f) => f.path);
  for (const [sub, target] of entries()) {
    if (sub === './package.json') continue;
    for (const file of [target.default, target.types]) {
      assert.ok(fs.existsSync(path.join(root, file)), `${sub} -> ${file} exists`);
      assert.ok(packed.includes(file.replace(/^\.\//, '')), `${file} is in the tarball`);
    }
  }
  assert.ok(packed.includes(pkg.bin.claymation), 'the render command ships');
  assert.ok(!packed.some((f) => f.startsWith('gallery/') || f.startsWith('tests/') || f.startsWith('site/') || f.includes('node_modules')), 'nothing heavy rides along');
  const firstLine = fs.readFileSync(path.join(root, pkg.bin.claymation), 'utf8').split('\n')[0];
  assert.equal(firstLine, '#!/usr/bin/env node');
});

test('the README in English is the only one npm can pick for the package page', () => {
  // npm shows the first README.* it comes across in the root, whatever its language: translations live in docs/readme/.
  assert.deepEqual(fs.readdirSync(root).filter((f) => /^readme(\.|$)/i.test(f)), ['README.md']);
});

// The value names a .d.ts declares: export function/const/class, and names re-exported from a sibling file.
function declared(file, seen = new Set()) {
  const src = fs.readFileSync(file, 'utf8'), names = new Set();
  for (const m of src.matchAll(/^export declare (?:function|const|class) (\w+)/gm)) names.add(m[1]);
  for (const m of src.matchAll(/^export \{([^}]+)\} from '\.\/([\w.]+)\.js'/gm)) for (const n of m[1].split(',')) names.add(n.trim());
  for (const m of src.matchAll(/^export \* from '\.\/([\w.]+)\.js'/gm)) {
    const f = path.join(path.dirname(file), `${m[1]}.d.ts`);
    if (!seen.has(f)) { seen.add(f); for (const n of declared(f, seen)) names.add(n); }
  }
  return names;
}

test('each entry point loads by its package name, and its types declare exactly what it exports', async () => {
  for (const [sub, target] of entries()) {
    if (sub === './package.json') continue;
    const name = sub === '.' ? 'claymation' : `claymation/${sub.slice(2)}`;
    const mod = await import(pathToFileURL(path.join(root, target.default)).href);
    // Self-reference by name works too, the way a project that installed the package imports it.
    assert.equal(await import(name), mod, `${name} resolves to ${target.default}`);
    const runtime = new Set(Object.keys(mod));
    const types = declared(path.join(root, target.types));
    assert.deepEqual([...runtime].filter((n) => !types.has(n)).sort(), [], `${name}: exported but not typed`);
    assert.deepEqual([...types].filter((n) => !runtime.has(n)).sort(), [], `${name}: typed but not exported`);
  }
});

test('three is a peer, from the release the command line renders with onwards', () => {
  const skillPkg = JSON.parse(fs.readFileSync(path.join(root, 'skills/claymation/package.json'), 'utf8'));
  assert.equal(pkg.peerDependencies.three, `>=${skillPkg.dependencies.three}`);
  assert.equal(pkg.optionalDependencies.gl, skillPkg.dependencies.gl);
});

test('a release has one number everywhere, and its own heading in the changelog', () => {
  const read = (f) => fs.readFileSync(path.join(root, f), 'utf8'), at = (f, find) => read(f).match(find)?.[1];
  assert.equal(JSON.parse(read('.claude-plugin/plugin.json')).version, pkg.version);
  assert.equal(at('site/webpage.js', /VERSION = '([^']+)'/), pkg.version); assert.equal(at('README.md', /npm\/claymation@([^/]+)\//), pkg.version);
  const heads = [...read('CHANGELOG.md').matchAll(/^## (.+)$/gm)].map((m) => m[1]).filter((h) => h !== 'Unreleased');
  assert.ok(heads[0].startsWith(`${pkg.version} (`), `the newest heading is ${heads[0]}`);
  for (const part of read('CHANGELOG.md').split(/^## /m).slice(1)) { const subs = part.match(/^### .+$/gm) ?? []; assert.equal(new Set(subs).size, subs.length, `two releases run together under ${part.split('\n')[0]}`); }
});

test('every scene says at its top what it is, and SKILL.md names none that does not ship', () => {
  const dir = path.join(root, 'skills/claymation/assets/scenes'), files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
  for (const f of files) assert.match(fs.readFileSync(path.join(dir, f), 'utf8'), /^\/\/ .{30,}/, `${f} begins with a line that says what it is`);
  const row = fs.readFileSync(path.join(root, 'skills/claymation/SKILL.md'), 'utf8').split('\n').find((l) => l.startsWith('| `assets/scenes/` |'));
  assert.ok(row, 'SKILL.md has a row for assets/scenes/');
  for (const [, f] of row.matchAll(/`([\w-]+\.js)`/g)) assert.ok(files.includes(f), `${f} ships`);
});
