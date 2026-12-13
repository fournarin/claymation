// The npm package: what it ships, that every entry point loads, and that the hand-written types name exactly
// what the modules export.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
globalThis.self = globalThis;

test('every export points at a file that is in the package, with types beside it', () => {
  const packed = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: root, encoding: 'utf8' }))[0].files.map((f) => f.path);
  for (const [sub, target] of Object.entries(pkg.exports)) {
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
  for (const [sub, target] of Object.entries(pkg.exports)) {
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

test('three is a peer pinned to the release the kit is written for', () => {
  const skillPkg = JSON.parse(fs.readFileSync(path.join(root, 'skills/claymation/package.json'), 'utf8'));
  assert.equal(pkg.peerDependencies.three, `~${skillPkg.dependencies.three}`);
  assert.equal(pkg.optionalDependencies.gl, skillPkg.dependencies.gl);
});
