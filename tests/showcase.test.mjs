// The showcase page: every clip has its files, every prompt is the sentence the scene was really made from, and the
// committed pages match what site/showcase/build.mjs makes from scenes.mjs.
// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { SCENES } from '../site/showcase/scenes.mjs';

const repo = path.resolve(import.meta.dirname, '..');
const dir = path.join(repo, 'site/showcase');
const firstLine = (p) => fs.readFileSync(path.join(repo, p), 'utf8').split('\n')[0];

test('every scene has a unique id that works in a link, and its media files', () => {
  const ids = new Set();
  for (const s of SCENES) {
    assert.match(s.id, /^[a-z0-9-]+$/, s.id);
    assert.ok(!ids.has(s.id), `${s.id} is used once`); ids.add(s.id);
    assert.ok(['example', 'eval'].includes(s.from), `${s.id}: from is example or eval`);
    assert.ok(fs.existsSync(path.join(dir, 'media', `${s.media}.jpg`)), `${s.id}: ${s.media}.jpg`);
    if (!s.still) assert.ok(fs.existsSync(path.join(dir, 'media', `${s.media}.mp4`)), `${s.id}: ${s.media}.mp4`);
    assert.ok(fs.existsSync(path.join(repo, s.file)), `${s.id}: ${s.file}`);
    if (s.from === 'eval') assert.ok(s.how && fs.existsSync(path.join(repo, s.eval)), `${s.id}: says how it was made and links the eval`);
  }
});

test('the prompts are the real ones', () => {
  const evalPrompts = fs.readdirSync(path.join(repo, 'evals/scenes')).filter((f) => f.endsWith('.js'))
    .map((f) => firstLine(`evals/scenes/${f}`));
  for (const s of SCENES) {
    if (s.from === 'example') assert.ok(firstLine(s.file).includes(s.prompt), `${s.id}: the first line of ${s.file}`);
    else assert.ok(evalPrompts.some((l) => l.includes(`"${s.prompt}"`)), `${s.id}: one of the eval prompts in evals/scenes`);
  }
});

test('the committed pages are up to date (npm run showcase rebuilds them)', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'showcase-'));
  execFileSync(process.execPath, [path.join(dir, 'build.mjs'), tmp], { env: { ...process.env, GITHUB_REPOSITORY: 'fournarin/claymation' } });
  for (const p of ['index.html', ...SCENES.map((s) => `${s.id}/index.html`)]) {
    assert.equal(fs.readFileSync(path.join(tmp, p), 'utf8'), fs.readFileSync(path.join(dir, p), 'utf8'), `${p} matches a fresh build`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
});
