// Builds site/playground/vendor/codemirror.js, the code editor the playground uses, from pinned npm packages.
// The bundle is committed so the playground works from any static server (and on Pages) with no build step.
// Run it again only to update CodeMirror:   node scripts/editor.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const PACKAGES = {
  codemirror: '6.0.2',
  '@codemirror/commands': '6.11.2',
  '@codemirror/lang-javascript': '6.2.5',
  '@codemirror/language': '6.13.1',
  '@codemirror/lint': '6.9.8',
  '@codemirror/state': '6.7.6',
  '@codemirror/view': '6.44.3',
  '@lezer/highlight': '1.2.5',
  esbuild: '0.28.2',
};

const out = path.resolve(import.meta.dirname, '..', 'site', 'playground', 'vendor', 'codemirror.js');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cm-'));
fs.writeFileSync(path.join(tmp, 'package.json'), JSON.stringify({ private: true, dependencies: PACKAGES }));
console.log('installing into', tmp);
execFileSync('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: tmp, stdio: 'inherit' });

fs.writeFileSync(path.join(tmp, 'entry.js'), `
export { EditorView, basicSetup } from 'codemirror';
export { keymap } from '@codemirror/view';
export { EditorState, Compartment } from '@codemirror/state';
export { indentWithTab } from '@codemirror/commands';
export { javascript } from '@codemirror/lang-javascript';
export { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
export { setDiagnostics, lintGutter } from '@codemirror/lint';
export { tags } from '@lezer/highlight';
`);

const esbuild = await import(path.join(tmp, 'node_modules', 'esbuild', 'lib', 'main.js'));
const versions = Object.entries(PACKAGES).filter(([n]) => n !== 'esbuild').map(([n, v]) => `${n}@${v}`).join(', ');
await esbuild.build({
  entryPoints: [path.join(tmp, 'entry.js')], bundle: true, format: 'esm', minify: true, target: 'es2020',
  outfile: out, legalComments: 'none',
  banner: { js: `// CodeMirror 6 (MIT, https://codemirror.net), bundled by scripts/editor.mjs: ${versions}` },
});
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`wrote ${path.relative(process.cwd(), out)} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
