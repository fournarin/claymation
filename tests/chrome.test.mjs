import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { serve, browserLogError } from './chrome.mjs';

test('browser logs ignore failed remote pictures but keep local and script errors', () => {
  const text = 'Failed to load resource: net::ERR_SOCKET_NOT_CONNECTED';
  assert.equal(browserLogError({ level: 'error', text, url: 'https://raw.githubusercontent.com/Harshit17x/Slop-Drift/main/src/assets/maps/previews/clay.jpg' }), null);
  assert.equal(browserLogError({ level: 'error', text, url: 'https://pbs.twimg.com/preview.png' }), null);
  assert.deepEqual(browserLogError({ level: 'error', text, url: 'http://127.0.0.1:3000/draw/film.js' }), ['log', `${text} http://127.0.0.1:3000/draw/film.js`]);
  assert.deepEqual(browserLogError({ level: 'error', text: 'Script failed', url: 'https://raw.githubusercontent.com/example/app.js' }), ['log', 'Script failed https://raw.githubusercontent.com/example/app.js']);
  // Any other site, not only the ones we know of.
  assert.equal(browserLogError({ level: 'error', text, url: 'https://jjavedapr216.github.io/kite-fighting/pictures/share.jpg' }), null);
  assert.equal(browserLogError({ level: 'error', text: 'Failed to load resource: the server responded with a status of 404 ()', url: 'https://example.org/gone.PNG?v=2' }), null);
  // An address that does not end like a picture is one when the browser asked for it as an image.
  const thumb = 'https://pbs.twimg.com/amplify_video_thumb/1/img/abc';
  assert.equal(browserLogError({ level: 'error', text, url: thumb }, true), null);
  assert.deepEqual(browserLogError({ level: 'error', text, url: thumb }), ['log', `${text} ${thumb}`]);
  // A machine without network buffers left is not the page's doing.
  assert.equal(browserLogError({ level: 'error', text: 'Failed to load resource: net::ERR_NO_BUFFER_SPACE', url: 'http://127.0.0.1:3000/stage/stage.js' }), null);
  // Our own missing picture is still an error, and so is a script that did not load, wherever it lives.
  for (const url of ['http://127.0.0.1:3000/made/media/clayhack.jpg', 'http://localhost:3000/made/media/clayhack.jpg']) assert.deepEqual(browserLogError({ level: 'error', text, url }, true), ['log', `${text} ${url}`]);
  assert.deepEqual(browserLogError({ level: 'error', text, url: 'https://example.org/three.module.js' }), ['log', `${text} https://example.org/three.module.js`]);
  assert.deepEqual(browserLogError({ level: 'error', text: 'Uncaught SyntaxError: Unexpected token', url: 'https://example.org/picture.jpg' }, true), ['log', 'Uncaught SyntaxError: Unexpected token https://example.org/picture.jpg']);
});

test('the browser test server serves index.html for a directory URL', async t => {
  const server = await serve(path.join(import.meta.dirname, '../skills/claymation'));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + server.address().port + '/assets/games/pad-hop/';
  const page = await fetch(url);
  assert.equal(page.status, 200);
  assert.equal(await page.text(), await (await fetch(url + 'index.html')).text());
});
