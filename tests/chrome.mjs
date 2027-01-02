// Drives a real page in a real headless Chrome over the DevTools protocol, with no packages to install. Used by the
// browser tests, which skip themselves where no Chrome is found (CHROME=path to point at one).
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import http from 'node:http'; import { spawn } from 'node:child_process';
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', woff2: 'font/woff2', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4', json: 'application/json', svg: 'image/svg+xml', glb: 'model/gltf-binary' };
export function serve(dir, { delay = 0, fail = () => false } = {}) {
  const hits = [];
  const server = http.createServer(async (q, r) => {
    const url = decodeURIComponent(q.url.split('?')[0]); hits.push(url); let f = path.join(dir, url); if (url.endsWith('/')) f += 'index.html';
    if (server.fail(url)) { r.writeHead(503); return r.end(); }
    if (server.delay) await wait(server.delay);
    await server.hold?.(url);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': types[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(0);
  server.delay = delay; server.fail = fail; server.hits = hits;
  const close = server.close.bind(server); server.close = (...a) => { server.closeAllConnections?.(); return close(...a); };
  return new Promise((ok) => server.once('listening', () => ok(server)));
}
export const findChrome = () => [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find((f) => f && fs.existsSync(f));
// picture: the browser asked for this address as an image. A tab knows that from the request itself; without it, the
// ending of the address has to do.
export function browserLogError({ level, text, url = '' }, picture = /\.(?:jpe?g|png|gif|webp|avif)(?:[?#]|$)/i.test(url)) {
  if (level !== 'error') return null;
  // The machine has run out, which Windows runners do now and then. A page that needed the file fails its test without this.
  if (text === 'Failed to load resource: net::ERR_NO_BUFFER_SPACE') return null;
  // Showcase pictures live on other people's sites; one that is down or taken away does not mean our page failed.
  // The tests serve our own files from this machine, so anything else is somebody else's.
  const elsewhere = /^https?:\/\/(?!(?:127\.0\.0\.1|localhost|\[::1\])(?:[:/]|$))/.test(url);
  if (elsewhere && picture && text.startsWith('Failed to load resource:')) return null;
  return ['log', `${text} ${url}`];
}
export async function launch({ chrome = findChrome(), extra = [] } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-chrome-'));
  // WebGL with no graphics chip, through SwiftShader. CHROME_FLAGS adds what a particular build needs (a bare headless
  // shell wants --no-zygote --in-process-gpu).
  const own = (process.env.CHROME_FLAGS || '').split(' ').filter(Boolean);
  const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-first-run', '--no-default-browser-check', '--mute-audio', '--autoplay-policy=no-user-gesture-required', ...own, ...extra, 'about:blank'], { stdio: 'ignore' });
  const close = () => { proc.kill('SIGKILL'); setTimeout(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }), 500).unref?.(); };
  // Chrome picks a free port and writes it in its folder. A busy machine can take a good while to get there. One that never
  // does is closed again: left running, it would keep this process, and the whole test run, waiting for it.
  let port, ver; for (const t0 = Date.now(); !ver && Date.now() - t0 < 60000;) {
    await wait(100); try { port = Number(fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]); } catch { continue; }
    ver = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(5000) }).then((r) => r.json()).catch(() => null);
  }
  if (!ver) { close(); throw new Error('Chrome did not start'); }
  // On a busy machine a new tab now and then never answers, while the next one does. Only the opening is tried again.
  const open = async () => { for (let left = 2; ; left--) try { return await openTab(port); } catch (err) { if (!left) throw err; } };
  return { port, close, open };
}
async function openTab(port) {
  const t = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT', signal: AbortSignal.timeout(30000) }).then((r) => r.json());
  const ws = new WebSocket(t.webSocketDebuggerUrl), shut = () => { ws.close(); return fetch(`http://127.0.0.1:${port}/json/close/${t.id}`, { signal: AbortSignal.timeout(5000) }).catch(() => {}); };
  await new Promise((r, no) => { ws.onopen = r; ws.onerror = no; setTimeout(() => no(new Error('the tab did not answer')), 30000).unref?.(); }).catch(async (err) => { await shut(); throw err; });
  let id = 0; const pend = new Map(), on = {}, logs = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { const p = pend.get(d.id); if (!p) return; pend.delete(d.id); d.error ? p[1](new Error(`${d.error.message}`)) : p[0](d.result); } else (on[d.method] || []).forEach((f) => f(d.params)); };
  // Every call gives up after a minute, so that a page that hangs fails its test instead of holding the run open.
  const send = (method, params = {}, ms = 60000) => new Promise((a, b) => { const n = ++id, timer = setTimeout(() => { pend.delete(n); b(new Error(`${method} got no answer`)); }, ms); timer.unref?.(); pend.set(n, [(v) => { clearTimeout(timer); a(v); }, (e) => { clearTimeout(timer); b(e); }]); ws.send(JSON.stringify({ id: n, method, params })); });
  const listen = (m, f) => (on[m] ||= []).push(f);
  await Promise.all(['Page.enable', 'Runtime.enable', 'Log.enable', 'Network.enable'].map((m) => send(m, {}, 30000))).catch(async (err) => { await shut(); throw err; });
  listen('Runtime.exceptionThrown', (p) => logs.push(['exception', p.exceptionDetails.exception?.description ?? p.exceptionDetails.text]));
  listen('Runtime.consoleAPICalled', (p) => { if (['error', 'warning', 'assert'].includes(p.type)) logs.push([p.type, p.args.map((a) => a.value ?? a.description ?? '').join(' ')]); });
  const pictures = new Set(); listen('Network.requestWillBeSent', (p) => { if (p.type === 'Image') pictures.add(p.requestId); });
  listen('Log.entryAdded', (p) => { const error = browserLogError(p.entry, pictures.has(p.entry.networkRequestId) || undefined); if (error) logs.push(error); });
  const tab = {
    send, listen, logs, ws, target: t,
    async go(url, { init } = {}) { if (init) await send('Page.addScriptToEvaluateOnNewDocument', { source: init }); const done = new Promise((r) => { listen('Page.loadEventFired', r); setTimeout(r, 30000).unref(); }); await send('Page.navigate', { url }); await done; },      // unref, or every test file stays open for these 30 seconds after its last test
    async js(expr, awaitPromise = true) { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; },
    // A question that gets no answer in ten seconds is asked once more, and the first answer counts.
    ask: (expr) => new Promise((ok) => { const ask = () => tab.js(expr).then(ok, () => ok(false)), later = setTimeout(ask, 10000); ask().then(() => clearTimeout(later)); }),
    async until(expr, ms = 30000, step = 100) { const t0 = Date.now(); for (;;) { const v = await tab.ask(expr); if (v) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await wait(step); } },
    async size(width, height, { mobile = false, scale = 1 } = {}) { await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile }); if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); },
    cpu: (rate) => send('Emulation.setCPUThrottlingRate', { rate }),
    net: (o) => send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1, ...o }),
    media: (features) => send('Emulation.setEmulatedMedia', { features }),
    async shot(file, clip) { const r = await send('Page.captureScreenshot', { format: file.endsWith('.jpg') ? 'jpeg' : 'png', quality: 80, ...(clip && { clip: { ...clip, scale: 1 } }) }); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); },
    async mouse(type, x, y, buttons = 1) { await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : buttons, clickCount: 1, pointerType: 'mouse' }); },
    async stroke(points, { gap = 12 } = {}) { const [x0, y0] = points[0]; await tab.mouse('mouseMoved', x0, y0, 0); await tab.mouse('mousePressed', x0, y0); for (const [x, y] of points.slice(1)) { await tab.mouse('mouseMoved', x, y); if (gap) await wait(gap); } const [x1, y1] = points.at(-1); await tab.mouse('mouseReleased', x1, y1); },
    async touch(points, { gap = 12 } = {}) { const tp = ([x, y]) => [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 0.5 }]; await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(points[0]) }); for (const p of points.slice(1)) { await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(p) }); if (gap) await wait(gap); } await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); },
    async click(sel) { const box = await tab.js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width > 0 && getComputedStyle(e).visibility !== 'hidden'] })()`); if (!box || !box[2]) throw new Error(`cannot click ${sel}`); await tab.mouse('mouseMoved', box[0], box[1], 0); await tab.mouse('mousePressed', box[0], box[1]); await tab.mouse('mouseReleased', box[0], box[1]); },
    close: shut,
  };
  return tab;
}
// For t.go(url, { init: undrawn }): the page runs as always and its shaders are compiled, but nothing is drawn until
// t.js('undrawn = false'). With no graphics chip a frame of clay can take seconds, and every click and every step of a
// stroke waits for one.
export const undrawn = `window.undrawn = true; for (const { prototype: gl } of [WebGLRenderingContext, WebGL2RenderingContext]) for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) { const draw = gl[k]; if (draw) gl[k] = function (...a) { if (!window.undrawn) draw.apply(this, a); }; }`;
export const circle = (cx, cy, r, n = 36, turns = 1.06) => Array.from({ length: n }, (_, i) => { const a = (i / (n - 1)) * Math.PI * 2 * turns; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
