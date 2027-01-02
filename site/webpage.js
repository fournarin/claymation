// A whole web page that plays a scene: what "Copy for a web page" puts on the clipboard, here and in the playground.
const VERSION = '1.10.0', kit = `https://cdn.jsdelivr.net/npm/claymation@${VERSION}/skills/claymation/assets/`, three = 'https://cdn.jsdelivr.net/npm/three@0.162.0/';

// imports and body are lines of module code; scene is the expression that goes to mountStage.
export const webPage = ({ imports = '', body = '', scene, shape = '16 / 9', paper = '#efe2cb' }) => `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<script type="importmap">{ "imports": {
  "three": "${three}build/three.module.min.js",
  "three/addons/": "${three}examples/jsm/",
  "claymation/mount": "${kit}stage/stage.js",
  "claymation/doodle": "${kit}scenes/doodle.js",
  "claymation/scenes/": "${kit}scenes/",
  "claymation/lib/": "${kit}lib/"
} }</script>
<canvas id="clay" style="display: block; width: 100%; aspect-ratio: ${shape}; background: ${paper}"></canvas>
<script type="module">
import { mountStage } from 'claymation/mount';
${imports}${imports && '\n'}
${body}${body && '\n\n'}await mountStage({ scene: ${scene}, canvas: document.querySelector('#clay') });
</script>
`;

// A scene file as it is written, inside such a page: its imports go to the top and nothing is exported.
export function sceneToPage(code, paper) {
  const imports = [], body = code.replace(/^import\s[^;]*?from\s*(['"])(.*?)\1;?[ \t]*\n?/gm, (all, q, from) => {
    imports.push(all.trim().replace(from, from.replace(/^\.\.\/lib\//, 'claymation/lib/').replace(/^\.\//, 'claymation/scenes/'))); return '';
  }).replace(/^export\s+(?=(async\s+)?(const|let|var|function|class)\b)/gm, '').replace(/<\/script/gi, '<\\/script').trim();
  return webPage({ imports: imports.join('\n'), body, scene: /^\s*(const|let|var)\s+(meta\b|\{[^}]*\bmeta\b)/m.test(body) ? '{ meta, build }' : '{ build }', paper });
}
