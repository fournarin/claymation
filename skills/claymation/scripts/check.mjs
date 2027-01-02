// check.mjs: what can be measured about a scene, so that looking is left for what cannot. render.mjs --check runs it.
//
// It poses the scene through its loop and looks for the faults that first renders nearly always have: something hangs
// in the air, feet slide, two things pass through each other, the subject is small, cut off, out of focus or turned
// away, the frame is empty at the bottom, the loop jumps, and so on. Each finding says where it is, how big it is and
// what usually fixes it. FIX is almost always a fault. LOOK may be meant: a balloon does hang in the air.

import * as THREE from 'three';

const CELL = 0.05;
const f2 = (v) => v.toFixed(2), pct = (v) => `${Math.round(v * 100)}%`, where = (p) => `(${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)})`;

// The separate lumps one mesh is made of, as a lump number for each vertex. Clones share the answer.
const lumpsOf = new WeakMap();
function lumps(geo) {
  const n = geo.attributes.position.count; let got = lumpsOf.get(geo); if (got) return got;
  const up = new Int32Array(n).map((_, i) => i), top = (i) => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; };
  const idx = geo.index?.array, pos = geo.attributes.position, seen = new Map();
  if (!idx || n < 3000) for (let i = 0; i < n; i++) { const k = `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`; if (seen.has(k)) up[top(i)] = top(seen.get(k)); else seen.set(k, i); }   // three's own shapes have seams
  const tri = (a, b, c) => { up[top(a)] = top(b); up[top(b)] = top(c); };
  if (idx) for (let i = 0; i < idx.length; i += 3) tri(idx[i], idx[i + 1], idx[i + 2]); else for (let i = 0; i + 2 < n; i += 3) tri(i, i + 1, i + 2);
  const ids = new Map(), of = new Int32Array(n), size = [];
  for (let i = 0; i < n; i++) { const t = top(i); if (!ids.has(t)) { ids.set(t, ids.size); size.push(0); } size[of[i] = ids.get(t)]++; }
  got = { of, count: ids.size, size }; lumpsOf.set(geo, got); return got;
}

export function checkStage({ stage, renderer, gl, fps, seconds, buildSeconds = 0 }) {
  const { scene, camera, meta, live, set } = stage, baseLens = meta.lens === false ? null : { focus: 0.45, band: 0.16, blur: 2.5, ...(meta.lens || {}) }, out = [], marks = [];
  // The name of a finding stays the same when its sentence changes: programs read it in the --json of render.mjs.
  const say = (name, level, what, fix, mark) => { const f = { name, level, what, fix }; out.push(f); if (mark) marks.push({ ...mark, f }); };
  const loop = meta.loop !== false, total = Math.max(1, Math.round(seconds * fps)), POSES = Math.min(8, total), at = Array.from({ length: POSES }, (_, i) => Math.floor((i * total) / POSES) / fps);

  // The things in the scene: a figure, a group of pieces that belong together, or a loose piece.
  const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const inSet = (o) => { for (; o; o = o.parent) if (o === set.root) return true; return false; };
  const solid = (o) => o.isMesh && !o.isInstancedMesh && o.geometry?.attributes?.position && !(Array.isArray(o.material) ? o.material[0] : o.material)?.transparent && !o.material?.isMeshBasicMaterial && (o.material?.blending ?? THREE.NormalBlending) === THREE.NormalBlending;
  const things = [], still = new THREE.Matrix4();
  const gather = (o) => {
    if (o === set.root || o.isLight || o.isCamera || o.userData.fx) return;      // a splash or a heart hangs in the air by design
    let any = false; o.traverse((m) => { any ||= m.isMesh; }); if (!any) return;
    o.updateMatrix();
    // A figure that sits on or rides in something is looked at on its own.
    if (o !== scene && !o.isMesh && !o.userData.figure) { let who = false; o.traverse((m) => { who ||= m.userData.figure; }); if (who) { for (const c of o.children) gather(c); return; } }
    const plain = o !== scene && !o.isMesh && !o.userData.figure && o.matrix.equals(still);
    // A group that only gathers others (a world, a row of houses) is taken apart; a group with a face is one thing.
    const has = (c, test) => { let y = false; c.traverse((m) => { if (m !== c || c !== o) y ||= test(m); }); return y; };
    const parts = o.children.filter((c) => !c.isMesh && !c.isLight && has(c, (m) => m.isMesh && !m.userData.eye)).length;
    if (o === scene || (!o.isMesh && !o.userData.figure && !o.children.some((c) => c.isMesh)) || (plain && (has(o, (m) => m.userData.figure) || parts >= 3))) { for (const c of o.children) gather(c); return; }
    things.push({ root: o, meshes: [], name: '' });
  };
  stage.pose(at[0]); scene.updateMatrixWorld(true); gather(scene);
  const colourName = (m) => { const c = m?.material?.color; if (!c) return ''; if (m.material.vertexColors && c.getHex() === 0xffffff) { const a = m.geometry.attributes.color; if (a) { const q = new THREE.Color(); let n = 0; for (let i = 0; i < a.count; i += Math.max(1, a.count >> 6)) { q.r += a.getX(i); q.g += a.getY(i); q.b += a.getZ(i); n++; } q.r /= n; q.g /= n; q.b /= n; if (n) return '#' + q.getHexString(); } } return '#' + c.getHexString(); };
  for (const T of things) { T.root.traverse((m) => { if (m.isMesh) T.meshes.push(m); }); const big = T.meshes.reduce((a, b) => (b.geometry.attributes.position?.count ?? 0) > (a?.geometry.attributes.position?.count ?? 0) ? b : a, null); T.name = `${T.root.name || (T.root.isMesh ? 'piece' : 'group')} ${colourName(big)}`.trim(); }

  // ---- what each pixel shows, pose by pose -----------------------------------------------------------------------
  const IW = 320, IH = Math.max(40, Math.round(IW / camera.aspect)), rt = new THREE.WebGLRenderTarget(IW, IH), ids = [], px = new Uint8Array(IW * IH * 4);
  const flat = new Map(), flatOf = (id, m) => { const side = m?.side ?? THREE.FrontSide, k = `${id}|${side}`; if (!flat.has(k)) { const q = new THREE.MeshBasicMaterial({ side, toneMapped: false, fog: false }); q.color.setRGB(((id >> 8) & 255) / 255, (id & 255) / 255, 0, THREE.LinearSRGBColorSpace); flat.set(k, q); } return flat.get(k); };
  const idOf = new Map(); things.forEach((T, i) => T.meshes.forEach((m) => idOf.set(m, i + 1)));
  const EYE = 250 * 256;
  const look = () => {
    const was = [], bg = scene.background, fog = scene.fog, auto = renderer.shadowMap.enabled;
    scene.background = null; scene.fog = null; renderer.shadowMap.enabled = false;
    scene.traverse((o) => { if (o.isMesh) { was.push([o, o.material, o.onBeforeRender]); o.material = flatOf(o.userData.eye ? EYE + (idOf.get(o) ?? 0) : idOf.get(o) ?? 0, Array.isArray(o.material) ? o.material[0] : o.material); } });
    const see = []; for (const [o, m] of was) if (!solid({ ...o, isMesh: true, geometry: o.geometry, material: m })) { see.push([o, o.visible]); o.visible = false; }
    const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(); renderer.setClearColor(0x0000ff, 1); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt, 0, 0, IW, IH, px); renderer.setRenderTarget(null); renderer.setClearColor(cc, ca);
    for (const [o, v] of see) o.visible = v; for (const [o, m] of was) o.material = m;
    scene.background = bg; scene.fog = fog; renderer.shadowMap.enabled = auto;
    const map = new Uint16Array(IW * IH), eye = new Uint8Array(IW * IH); let past = 0;
    for (let i = 0; i < IW * IH; i++) { let hi = px[i * 4]; if (px[i * 4 + 2] > 128) past++; if (hi >= 250) { eye[i] = 1; hi -= 250; } map[(IH - 1 - Math.floor(i / IW)) * IW + (i % IW)] = hi * 256 + px[i * 4 + 1]; }
    const eyes = new Uint8Array(IW * IH); for (let i = 0; i < IW * IH; i++) eyes[(IH - 1 - Math.floor(i / IW)) * IW + (i % IW)] = eye[i];
    return { map, eyes, past: past / (IW * IH) };
  };

  // ---- where the clay is, pose by pose ---------------------------------------------------------------------------
  const v = new THREE.Vector3(), nrm = new THREE.Vector3(), nm = new THREE.Matrix3();
  const meshes = things.flatMap((T, t) => T.meshes.filter(solid).map((m) => ({ m, t })));
  const key = (x, y, z) => (Math.floor(x / CELL) + 2048) * 16777216 + (Math.floor(y / CELL) + 2048) * 4096 + (Math.floor(z / CELL) + 2048);
  // The film is played once, forwards, as the renderer does: a game or a simulation would come out different a second
  // time. What is needed again later is kept, and put back by back(i).
  const paper = set.backdrop?.material, kept = [], copies = new Map(), copyOf = (a) => { const c = copies.get(a); if (c && c.version === a.version) return c.data; const data = a.array.slice(); copies.set(a, { version: a.version, data }); return data; };
  const keep = () => { const all = []; scene.traverse((o) => { const g = o.geometry, a = g?.attributes; all.push([o, o.visible, o.position.clone(), o.quaternion.clone(), o.scale.clone(), o.matrix.clone(), g, ['position', 'normal'].flatMap((k) => a?.[k]?.array && !a[k].isInterleavedBufferAttribute ? [[a[k], copyOf(a[k])]] : [])]); }); kept.push({ all, at: camera.position.clone(), turn: camera.quaternion.clone(), fov: camera.fov, lens: camera.userData.lens, paper: paper?.emissive && [paper.emissive.clone(), paper.emissiveIntensity] }); };
  const back = (i) => {
    const k = kept[i]; if (!k) return;
    for (const [o, vis, p, q, s, m, g, arrays] of k.all) {
      o.visible = vis; o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); o.matrix.copy(m); if (g) o.geometry = g; let moved = false;
      for (const [a, data] of arrays) if (now.get(a) !== data) { a.array.set(data); a.needsUpdate = true; now.set(a, data); moved = true; }
      if (moved) { g.computeBoundingSphere(); g.boundingBox = null; }
    }
    if (k.paper) { paper.emissive.copy(k.paper[0]); paper.emissiveIntensity = k.paper[1]; }
    camera.position.copy(k.at); camera.quaternion.copy(k.turn); camera.fov = k.fov; camera.userData.lens = k.lens; camera.updateProjectionMatrix(); scene.updateMatrixWorld(true); camera.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true;
  }, now = new Map();
  const hasFloor = set.backdrop?.visible !== false, FLOOR = 0.06;
  const loose = new Map(), near = new Map(), centre = things.map(() => []), feet = things.map(() => []), frames = [];
  const contactAt = new Set([0, Math.floor(POSES / 3), Math.floor((2 * POSES) / 3)]);
  let level = null; const lows = [], sheets = new Map();
  const frustum = new THREE.Frustum(), seer = new THREE.Matrix4(); const aim = () => { camera.updateMatrixWorld(); frustum.setFromProjectionMatrix(seer.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); };
  const onScreen = (box) => { const c = box.getCenter(new THREE.Vector3()).applyMatrix4(seer), a = box.getSize(new THREE.Vector3()).length(); return frustum.intersectsBox(box) && Math.abs(c.x) < 1.05 && Math.abs(c.y) < 1.05 && c.z < 1 ? [c.x, c.y, a] : null; };
  // For the movement: every frame of a short film. Of a long one pairs of neighbours, spread over the whole of it, and
  // both ends, where the loop closes.
  const want = new Set(); if (total <= 96) for (let i = 0; i < total; i++) want.add(i); else { for (let i = 0; i < 45; i++) { const f = Math.floor((i * (total - 1)) / 45); want.add(f); want.add(f + 1); } for (const f of [1, 2, total - 3, total - 2, total - 1]) want.add(f); }
  const places = new Map(), ends = [], mid = Math.floor(POSES / 2), IN = at.map((t) => Math.round(t * fps)), col = new Uint8Array(IW * IH * 4);          // ends: what is in the picture at either end of the loop
  const probe = things.map((T) => { const ms = T.meshes.filter((m) => solid(m)); const list = []; for (const m of ms) { const n = m.geometry.attributes.position.count, s = Math.max(1, Math.floor(n / (T.root.userData.figure ? 900 : 60))); for (let j = 0; j < n; j += s) list.push([m, j]); } return list.slice(0, 9000); });
  const where1 = (k) => { const l = probe[k], a = new Float32Array(l.length * 3); for (let i = 0; i < l.length; i++) { const [m, j] = l[i]; v.fromBufferAttribute(m.geometry.attributes.position, j).applyMatrix4(m.matrixWorld); if (!shown(m)) v.set(NaN, NaN, NaN); a[i * 3] = v.x; a[i * 3 + 1] = v.y; a[i * 3 + 2] = v.z; } return a; };
  for (const f of [...new Set([...want, ...IN])].sort((a, b) => a - b)) {
    if (f) stage.pose(f / fps); scene.updateMatrixWorld(true); camera.updateMatrixWorld();
    if (want.has(f)) places.set(f, things.map((_, k) => where1(k)));
    if (f === 0 || f === total - 1) aim(); if (f === 0 || f === total - 1) ends.push(things.map((T) => { const b = new THREE.Box3(); for (const m of T.meshes) if (shown(m)) b.union(new THREE.Box3().setFromObject(m)); return !b.isEmpty() && onScreen(b) && b.getSize(new THREE.Vector3()).length() > 0.12; }));
    const i = IN.indexOf(f); if (i < 0) continue;
    measure(at[i], i); keep();
    if (i === mid) { const rt2 = new THREE.WebGLRenderTarget(IW, IH); renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(rt2); renderer.clear(); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt2, 0, 0, IW, IH, col); renderer.setRenderTarget(null); rt2.dispose(); }
  }
  back(0); aim();
  function measure(t, i) {
    frames.push({ t, lens: baseLens && { ...baseLens, ...camera.userData.lens }, ...look() });
    things.forEach((T, k) => { const b = new THREE.Box3(); let any = false; for (const m of T.meshes) if (shown(m)) { const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); b.expandByPoint(v.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld)); any = true; } centre[k][i] = any ? b.getCenter(new THREE.Vector3()) : null; });
    if (!contactAt.has(i)) return;
    // Every lump of clay goes into small cells; lumps in the same cell or the next touch each other.
    const cells = new Map(), lump = [], up = [], top = (q) => { while (up[q] !== q) { up[q] = up[up[q]]; q = up[q]; } return q; };
    for (const { m, t: thing } of meshes) {
      if (!shown(m)) continue;
      const g = m.geometry, p = g.attributes.position, L = lumps(g), base = lump.length;
      for (let q = 0; q < L.count; q++) { up.push(lump.length); lump.push({ m, thing, q, low: Infinity, box: new THREE.Box3(), n: L.size[q], flatN: 0, upN: 0, under: 0, nv: 0, ns: new THREE.Vector3(), vs: new THREE.Vector3(), c: 0 }); }
      const n = g.attributes.normal, skip = Math.max(1, Math.floor(p.count / 40000)); nm.getNormalMatrix(m.matrixWorld);      // a finer mesh than that has corners closer than a cell
      for (let j = 0; j < p.count; j += skip) {
        v.fromBufferAttribute(p, j).applyMatrix4(m.matrixWorld); const l = base + L.of[j], k = key(v.x, v.y, v.z); let c = cells.get(k);
        if (!c) cells.set(k, c = [l]); else if (c[c.length - 1] !== l && !c.includes(l)) c.push(l);
        const o = lump[l]; if (v.y < o.low) { o.low = v.y; o.lx = v.x; o.lz = v.z; } o.box.expandByPoint(v);
        if (n && (skip > 1 || (j & 3) === 0)) { nrm.fromBufferAttribute(n, j).applyMatrix3(nm); o.nv += nrm.dot(v); o.ns.add(nrm); o.vs.add(v); o.c++; if (nrm.y > 0.85 * nrm.length()) { o.upN++; if (Math.abs(v.y) < 0.014) { o.flatN++; if (v.y < 0.002) o.under++; } } }
      }
      // Big triangles (a plane, a box) leave gaps between their corners: fill them in.
      const idx = g.index, tris = (idx ? idx.count : p.count) / 3, a = new THREE.Vector3(), b = new THREE.Vector3(), c3 = new THREE.Vector3();
      if (tris < 60000) for (let q = 0; q < tris; q++) {
        const [i0, i1, i2] = [0, 1, 2].map((e) => idx ? idx.getX(q * 3 + e) : q * 3 + e);
        a.fromBufferAttribute(p, i0).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(p, i1).applyMatrix4(m.matrixWorld); c3.fromBufferAttribute(p, i2).applyMatrix4(m.matrixWorld);
        const e = Math.max(a.distanceTo(b), b.distanceTo(c3), c3.distanceTo(a)); if (e < CELL * 1.5) continue;
        const s = Math.min(160, Math.ceil(e / CELL)), l = base + L.of[i0];
        for (let x = 0; x <= s; x++) for (let y = 0; y <= s - x; y++) { const k = key(a.x + ((b.x - a.x) * x + (c3.x - a.x) * y) / s, a.y + ((b.y - a.y) * x + (c3.y - a.y) * y) / s, a.z + ((b.z - a.z) * x + (c3.z - a.z) * y) / s); const c = cells.get(k); if (!c) cells.set(k, [l]); else if (!c.includes(l)) c.push(l); }
      }
    }
    for (const [k, c] of cells) { for (let q = 1; q < c.length; q++) up[top(c[q])] = top(c[0]); for (const d of [1, 4096, 16777216, 4097, 4095, 16777217, 16777215, 16781312, 16773120]) { const e = cells.get(k + d); if (e) { const x = top(c[0]), y = top(e[0]); if (x !== y) up[x] = y; } } }
    // What stands on the floor, or hangs together with the widest thing there is, is held up.
    const held = new Set(); let wide = null, W = 0;
    lump.forEach((o, l) => { const w = (o.box.max.x - o.box.min.x) * (o.box.max.z - o.box.min.z); if (w > W) { W = w; wide = l; } if (hasFloor && o.low < FLOOR) held.add(top(l)); }); if (wide != null && !hasFloor) held.add(top(wide));
    lump.forEach((o, l) => { const id = `${o.m.uuid}:${o.q}`; const e = near.get(id) ?? near.set(id, { o, air: 0, seen: 0 }).get(id); e.seen++; if (!held.has(top(l))) e.air++; });
    if (i === 0) level = lump;
    lows.push(things.map((_, k) => lump.reduce((best, o) => o.thing === k && (!best || o.low < best.low) ? { low: o.low, lx: o.lx, lz: o.lz } : best, null)));
  }
  for (const e of near.values()) { if (!e.air || e.air < e.seen) continue; const T = loose.get(e.o.thing) ?? loose.set(e.o.thing, { box: new THREE.Box3(), lumps: 0, all: 0 }).get(e.o.thing); if (!onScreen(e.o.box) || (e.o.c && e.o.nv < e.o.ns.dot(e.o.vs) / e.o.c)) continue; T.lumps++;       // one that faces inwards is a hollow nobody sees
    T.box.union(e.o.box); }
  for (const e of near.values()) { const T = loose.get(e.o.thing); if (T) T.all++; }
  const air = [...loose].filter(([, T]) => T.lumps).sort((a, b) => b[1].box.getSize(new THREE.Vector3()).length() - a[1].box.getSize(new THREE.Vector3()).length());
  const kinds = new Map(); for (const e of air) { const k = things[e[0]].name; if (kinds.has(k)) kinds.get(k).more++; else kinds.set(k, { e, more: 0 }); }
  for (const { e: [t, T], more } of [...kinds.values()].slice(0, 6)) {
    const part = T.lumps < T.all, c = T.box.getCenter(new THREE.Vector3()), size = T.box.getSize(new THREE.Vector3()), moves = Math.max(0, ...centre[t].map((p) => p && centre[t][0] ? p.distanceTo(centre[t][0]) : 0)) > 0.15;
    if (!part && things[t].root.name === 'cloud') continue;
    say('floating-piece', part && !moves ? 'FIX' : 'LOOK', part ? `${T.lumps} loose ${T.lumps > 1 ? 'bits' : 'bit'} of ${things[t].name} touch nothing, about ${f2(size.length())} across near ${where(c)}` : `${things[t].name} hangs in the air near ${where(c)}, its lowest point at y ${f2(T.box.min.y)}${more ? `, and ${more} more like it` : ''}`,
      part ? 'press the part into its neighbour; a thin part that broke into crumbs needs a bigger radius or more detail' : 'lower it until it presses in, unless it flies, floats or hangs on purpose', { box: T.box, i: 0 });
  }
  if (kinds.size > 6) say('more-floating-pieces', 'LOOK', `and ${kinds.size - 6} more kinds of thing that touch nothing`, 'see above');
  if (hasFloor && level) { const done = new Set(); for (const o of level) { const s = o.box.getSize(new THREE.Vector3()); if (o.upN > 30 && o.flatN / o.upN > 0.25 && o.under > o.flatN * 0.04 && o.under < o.flatN * 0.96 && Math.max(s.x, s.z) > 0.6 && !done.has(o.thing)) { done.add(o.thing); say('level-with-floor', 'FIX', `${things[o.thing].name} lies level with the floor, so the floor shows through it in flecks`, 'raise its top to y 0.03 or more', { box: o.box, i: 0 }); } } }

  const ground = things.map((_, k) => k).filter((k) => { const s = new THREE.Box3().setFromObject(things[k].root).getSize(new THREE.Vector3()); return s.y < 0.35 * Math.max(s.x, s.z) && Math.min(s.x, s.z) > 2.4 && !things[k].meshes.some((m) => m.userData.eye); });      // a lawn, a table, a pond: not the subject
  // A boat a little above its lake, a crate a little above its lawn: too near to hang on purpose.
  {
    for (const k of ground) { const grid = new Map(); for (const m of things[k].meshes) { if (!solid(m) || !shown(m)) continue; const p = m.geometry.attributes.position; for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j).applyMatrix4(m.matrixWorld); const q = `${Math.round(v.x / 0.15)},${Math.round(v.z / 0.15)}`; if (!(grid.get(q) >= v.y)) grid.set(q, v.y); } } sheets.set(k, grid); }
    const boxes = things.map((T) => new THREE.Box3().setFromObject(T.root)), solids = things.map((T) => { const b = new THREE.Box3(), o = new THREE.Box3(); for (const m of T.meshes) if (shown(m)) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b.union(o.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)); } return b; }), under = (k, l) => { let y = hasFloor ? 0 : -Infinity; for (const [g, grid] of sheets) if (g !== k) y = Math.max(y, grid.get(`${Math.round(l.lx / 0.15)},${Math.round(l.lz / 0.15)}`) ?? -Infinity); return y; };
    things.forEach((T, k) => {
      if (ground.includes(k) || ['cloud', 'sun', 'moon'].includes(T.root.name)) return; const size = boxes[k].getSize(new THREE.Vector3()).length(); if (size < 0.3) return;
      const gaps = lows.map((L) => L[k] && L[k].low - under(k, L[k])); if (gaps.some((g) => g == null || !(g > 0.025 && g < 0.3))) return;
      const l = lows[0][k], carried = things.some((_, j) => j !== k && !ground.includes(j) && solids[j].min.y < l.low && solids[j].max.y > l.low - 0.03 && l.lx > solids[j].min.x && l.lx < solids[j].max.x && l.lz > solids[j].min.z && l.lz < solids[j].max.z);
      if (!carried) say('hovering', 'FIX', `${T.name} hovers ${f2(Math.min(...gaps))} above what is under it, near ${where(boxes[k].getCenter(new THREE.Vector3()))}`, 'lower it until it presses in; a boat sits with its hull a third under the water', { box: boxes[k], i: 0 });
    });
  }

  // ---- the subject -----------------------------------------------------------------------------------------------
  const area = things.map((_, k) => frames.map((f) => { let n = 0; for (const q of f.map) if (q === k + 1) n++; return n / f.map.length; })), mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const want1 = [live.subject].flat().filter(Boolean).map((o) => o.group ?? o), asked = things.map((_, k) => k).filter((k) => want1.some((o) => things[k].root === o || things[k].meshes.some((m) => { for (let p = m; p; p = p.parent) if (p === o) return true; return false; })));
  const eyed = things.map((T, k) => k).filter((k) => things[k].meshes.some((m) => m.userData.eye) && mean(area[k]) > 0.002);
  const travel = (k) => { const c = centre[k].filter(Boolean).map((p) => p.clone().project(camera)); return c.length ? Math.max(...c.map((p) => Math.hypot(p.x - c[0].x, p.y - c[0].y))) : 0; };
  const big = things.map((_, k) => k).filter((k) => mean(area[k]) > 0.004 && mean(area[k]) < 0.6 && !ground.includes(k)).sort((a, b) => mean(area[b]) * (1 + 3 * Math.min(1, travel(b))) - mean(area[a]) * (1 + 3 * Math.min(1, travel(a))));
  const subject = asked.length ? asked : eyed.length ? eyed.sort((a, b) => mean(area[b]) - mean(area[a])).filter((k, i, a) => mean(area[k]) > 0.4 * mean(area[a[0]])) : big.slice(0, 1);
  if (subject.length) {
    const who = subject.map((k) => things[k].name).join(' and '), rows = frames.map((f) => {
      let x0 = IW, x1 = -1, y0 = IH, y1 = -1, eyes = 0, ex = 0, ey = 0;
      for (let y = 0, q = 0; y < IH; y++) for (let x = 0; x < IW; x++, q++) if (subject.includes(f.map[q] - 1)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (f.eyes[q]) { eyes++; ex += x; ey += y; } }
      return x1 < 0 ? null : { x0: x0 / IW, x1: (x1 + 1) / IW, y0: y0 / IH, y1: (y1 + 1) / IH, eyes, ey: eyes ? ey / eyes / IH : null, ex: eyes ? ex / eyes / IW : null, t: f.t, lens: f.lens };
    }), on = rows.filter(Boolean);
    if (!on.length) say('subject-never-seen', 'FIX', `the subject (${who}) is never in the frame`, 'check kit.frame: target is the middle of what must be seen');
    else {
      const size = Math.max(...on.map((r) => Math.max(r.y1 - r.y0, (r.x1 - r.x0) * 0.8)));
      say('subject', 'INFO', `subject: ${who}, ${pct(size)} of the frame at its largest${asked.length ? '' : ' (return { subject } from build() if that is wrong)'}`);
      if (size < 0.34) say('subject-small', 'FIX', `the subject is small: it fills ${pct(size)} of the frame at most`, 'make width and height in kit.frame smaller, about ' + `${Math.round(100 * size / 0.55)}% of what they are`, rows[0] && { rect: [rows[0].x0, rows[0].y0, rows[0].x1, rows[0].y1] });
      const edgeOf = (r) => r.y0 <= 0.004 ? 'top' : r.y1 >= 0.998 && r.y0 > 0.02 ? 'bottom' : r.x0 <= 0.004 && r.x1 < 0.98 ? 'left' : r.x1 >= 0.996 && r.x0 > 0.02 ? 'right' : null, cut = on.filter(edgeOf); if (cut.length > POSES * 0.4 && size < 0.98) say('subject-cut', 'LOOK', `the ${edgeOf(cut[0])} edge cuts the subject in ${cut.length} of ${POSES} poses (t ${cut.slice(0, 3).map((r) => f2(r.t)).join(', ')})`, 'widen the window in kit.frame a little, or move its target');
      { const off = on.filter(({ lens, ...r }) => { if (!lens || !(lens.blur > 0)) return false; const y = 1 - (r.ey ?? r.y0 + (r.y1 - r.y0) * 0.4); return Math.abs(y - lens.focus) > lens.band + 0.08; }); if (off.length > POSES / 3) { const lens = off[0].lens, ys = off.map((r) => 1 - (r.ey ?? r.y0 + (r.y1 - r.y0) * 0.4)); say('out-of-focus', 'FIX', `the ${off[0].ey != null ? 'eyes are' : 'subject is'} out of focus in ${off.length} of ${POSES} poses: at height ${f2(Math.min(...ys))} to ${f2(Math.max(...ys))}, and the sharp band is ${f2(lens.focus - lens.band)} to ${f2(lens.focus + lens.band)}`, `lens: { focus: ${f2((Math.min(...ys) + Math.max(...ys)) / 2)}, band: ${f2(Math.max(0.2, (Math.max(...ys) - Math.min(...ys)) / 2 + 0.12))} }`); } }
      // What the apps lay over a 9:16 film: tabs on top, buttons on the right, name and caption below.
      if (camera.aspect < 0.6) {
        const covered = on.map((r) => { const x = r.ex ?? (r.x0 + r.x1) / 2, y = r.ey ?? r.y0 + (r.y1 - r.y0) * 0.4; return y < 0.15 ? 'the tabs at the top' : y > 0.65 ? 'the caption at the bottom' : x > (y > 0.44 ? 0.78 : 0.86) ? 'the buttons on the right' : x < 0.06 ? 'the left edge' : null; }), hid = covered.filter(Boolean);
        if (hid.length > on.length * 0.25) say('under-app-buttons', 'FIX', `on Reels, Shorts and TikTok ${hid[0]} would cover the ${on[0].ey != null ? 'face' : 'subject'} in ${hid.length} of ${on.length} poses`, 'kit.frame(camera, a, { ..., safe: true }) keeps the window clear of them; fill what is left with set');
      }
      const faced = subject.some((k) => things[k].meshes.some((m) => m.userData.eye)); if (faced) { const seen = on.filter((r) => r.eyes > 0).length; if (seen < on.length * 0.6) say('eyes-hidden', 'FIX', `the eyes are seen in only ${seen} of ${on.length} poses`, 'turn the character three-quarters to the camera, and make a look away a short beat'); }
      if (loop) { const go = Math.max(...subject.map(travel)), pose = Math.max(...on.map((r) => Math.abs(r.y1 - r.y0 - (on[0].y1 - on[0].y0)) + Math.abs(r.x1 - r.x0 - (on[0].x1 - on[0].x0)))); if (go < 0.02 && pose < 0.02 && seconds > 1) say('hardly-moves', 'LOOK', 'the subject hardly moves in this loop', 'give it one clear action with a wind-up and a settle, and hold the poses in between; skip this for a still'); }
    }
  }

  // ---- the frame -------------------------------------------------------------------------------------------------
  const bare = (x0, x1, y0, y1) => mean(frames.map((f) => { let n = 0, all = 0; for (let y = Math.floor(y0 * IH); y < y1 * IH; y++) for (let x = Math.floor(x0 * IW); x < x1 * IW; x++) { all++; if (f.map[y * IW + x] === 0) n++; } return n / all; }));
  const whole = bare(0, 1, 0, 1), tall = camera.aspect < 0.6;      // below 0.65 of a reel lies the caption: plain ground is right there
  if (ground.length) for (const f of frames) for (let q = 0; q < f.map.length; q++) if (ground.includes(f.map[q] - 1)) f.map[q] = 0;       // a lawn or a table is a floor too
  const low = tall ? bare(0, 1, 0.5, 0.66) : bare(0, 1, 0.78, 1), sides = [['left', bare(0, 0.2, 0.2, 1)], ['right', bare(0.8, 1, 0.2, 1)]];
  say('bare-set', 'INFO', `bare floor and backdrop: ${pct(whole)} of the frame, ${pct(low)} of its bottom fifth`);
  if (low > 0.93) say('empty-bottom', 'FIX', tall ? 'just above the caption the frame is empty floor' : 'the bottom fifth of the frame is empty floor', 'lower the target or narrow the window in kit.frame, or stand something small and close in a bottom corner');
  if (whole > 0.8) say('mostly-bare-set', 'FIX', `${pct(whole)} of the frame is bare set`, 'build a place: something behind the subject, paler and softer, and something near in front (see "Depth" in references/set-light-lens.md)');
  else for (const [n, s] of sides) if (s > 0.97 && whole > 0.5) say('empty-side', 'LOOK', `the ${n} side of the frame is empty`, 'put part of the set there, or turn the action that way');

  // ---- movement, frame by frame ----------------------------------------------------------------------------------
  const step = things.map(() => []), slid = things.map(() => ({ n: 0, worst: 0, t: 0, down: 0 })), run = [...places.keys()].sort((a, b) => a - b); if (loop) run.push(total);
  for (let q = 1; q < run.length; q++) {
    const i = run[q], last = i === total; if (i !== run[q - 1] + 1) continue;
    const before = places.get(i - 1), after = places.get(last ? 0 : i);
    const d = things.map((_, k) => { const a = before[k], b = after[k]; let s = 0, n = 0, gx = 0, gz = 0, g = 0; for (let j = 0; j < a.length; j += 3) { const dx = b[j] - a[j], dy = b[j + 1] - a[j + 1], dz = b[j + 2] - a[j + 2]; if (Number.isNaN(dx + dy)) continue; s += Math.hypot(dx, dy, dz); n++; if (a[j + 1] < 0.03 && b[j + 1] < 0.03 && Math.abs(dy) < 0.006) { gx += dx; gz += dz; g++; } } return { move: n ? s / n : 0, g, gx: g ? gx / g : 0, gz: g ? gz / g : 0, gone: !n }; });
    // A set that rolls by under a walker on the spot carries the planted feet along with it.
    const belts = d.filter((e, k) => !things[k].root.userData.figure && e.move > 0.01).map((e) => [e.gx, e.gz]);
    d.forEach((e, k) => { step[k].push(e.gone ? null : e.move); if (!things[k].root.userData.figure || last || e.g < 3) return; const s = slid[k], own = Math.hypot(e.gx, e.gz), rel = Math.min(own, ...belts.map(([x, z]) => Math.hypot(e.gx - x, e.gz - z))); s.down++; if (rel > 0.012) { s.n++; if (rel > s.worst) { s.worst = rel; s.t = i / fps; } } });
  }
  slid.forEach((s, k) => { if (s.n >= 3 && s.n > s.down * 0.2) say('sliding-feet', 'FIX', `${things[k].name}: the feet slide on the floor in ${s.n} frames, by up to ${f2(s.worst)} a frame (t ${f2(s.t)})`, 'drive the walk by distance: walkAlong(kit.path(...), d), or move the group by the same d that goes into walk(d)'); });
  const edge = frames.reduce((a, b) => (b.past > a.past ? b : a));
  if (hasFloor && edge.past > 0.002) say('past-backdrop', 'FIX', `the picture runs past the end of the backdrop: ${Math.max(1, Math.round(edge.past * 100))}% of it is empty at t ${f2(edge.t)}`, 'a larger set: { size }, or a tighter or higher camera');
  if (loop) { let worst = null; step.forEach((s, k) => { const wrap = s[s.length - 1], inner = s.slice(0, -1).filter((x) => x != null); if (wrap == null || !inner.length || !ends[0]?.[k] || !ends[1]?.[k]) return; const top2 = Math.max(...inner); if (wrap > 0.03 && wrap > top2 * 1.7 && (!worst || wrap > worst.wrap)) worst = { wrap, top2, k }; }); if (worst) say('loop-jump', 'FIX', `the loop jumps: ${things[worst.k].name} moves ${f2(worst.wrap)} from the last frame to the first, and ${f2(worst.top2)} at most between any others`, 'every cycle must fit a whole number of times into meta.seconds; hide a prop that returns to its start while it is out of sight; a story that is not a loop takes meta.loop: false'); }

  // ---- things that pass through each other -----------------------------------------------------------------------
  const moving = things.map((_, k) => k).filter((k) => step[k].some((s) => s > 0.015) && mean(area[k]) > 0.0008 && !ground.includes(k)).slice(0, 10), hits = new Map();
  if (moving.length) for (const [i, t] of at.entries()) {
    back(i);
    const boxes = things.map((T) => new THREE.Box3().setFromObject(T.root));
    for (const a of moving) for (let b = 0; b < things.length; b++) {
      if (a === b || ground.includes(b) || (moving.includes(b) && b < a) || !boxes[a].intersectsBox(boxes[b])) continue;
      const cut = boxes[a].clone().intersect(boxes[b]), grid = new Map(), C = 0.06; let inside = 0, tried = 0;
      for (const m of things[b].meshes) { if (!solid(m) || !shown(m)) continue; const p = m.geometry.attributes.position, n = m.geometry.attributes.normal; if (!n) continue; nm.getNormalMatrix(m.matrixWorld); const s = Math.max(1, Math.floor(p.count / 20000)); for (let j = 0; j < p.count; j += s) { v.fromBufferAttribute(p, j).applyMatrix4(m.matrixWorld); if (!cut.containsPoint(v)) continue; nrm.fromBufferAttribute(n, j).applyMatrix3(nm).normalize(); const k = `${Math.floor(v.x / C)},${Math.floor(v.y / C)},${Math.floor(v.z / C)}`; if (!grid.has(k)) grid.set(k, [v.x, v.y, v.z, nrm.x, nrm.y, nrm.z]); } }
      if (!grid.size) continue;
      const pts = where1(a); for (let j = 0; j < pts.length; j += 3) { const x = pts[j], y = pts[j + 1], z = pts[j + 2]; if (!(x >= cut.min.x && x <= cut.max.x && y >= cut.min.y && y <= cut.max.y && z >= cut.min.z && z <= cut.max.z)) continue; let best = Infinity, deep = 0; for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) for (let l = -1; l <= 1; l++) { const g = grid.get(`${Math.floor(x / C) + i},${Math.floor(y / C) + k},${Math.floor(z / C) + l}`); if (g) { const d = Math.hypot(x - g[0], y - g[1], z - g[2]); if (d < best) { best = d; deep = (x - g[0]) * g[3] + (y - g[1]) * g[4] + (z - g[2]) * g[5]; } } } tried++; if (best < 0.1 && deep < -0.035) inside++; }
      if (inside > Math.max(3, pts.length / 3 * 0.02)) { const k = `${a}|${b}`, h = hits.get(k) ?? hits.set(k, { a, b, t: [], n: 0 }).get(k); h.t.push(t); h.n = Math.max(h.n, inside); }
    }
  }
  for (const h of [...hits.values()].sort((x, y) => y.n - x.n).slice(0, 4)) if (h.t.length < POSES * 0.7 && centre[h.a].some((p, i) => p && centre[h.b][i] && centre[h.a][0] && centre[h.b][0] && p.clone().sub(centre[h.b][i]).distanceTo(centre[h.a][0].clone().sub(centre[h.b][0])) > 0.35)) say('pieces-collide', 'FIX', `${things[h.a].name} goes through ${things[h.b].name} at t ${h.t.slice(0, 4).map(f2).join(', ')}`, 'give the two paths more room, or time them apart');

  // ---- light and colour, and the budget --------------------------------------------------------------------------
  if (subject.length) {
    const map = frames[mid].map, sum = [[0, 0, 0, 0], [0, 0, 0, 0]], mine = [], tone = (c) => { const e = c / 255 * (renderer.toneMappingExposure ?? 1); return Math.sqrt(Math.min(1, e / (1 + e * 0.35))); };
    const isS = (x, y) => x >= 0 && y >= 0 && x < IW && y < IH && subject.includes(map[y * IW + x] - 1); let bright = 0;
    for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) { const q = ((IH - 1 - y) * IW + x) * 4, c = [tone(col[q]), tone(col[q + 1]), tone(col[q + 2])]; bright += 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; const s = isS(x, y); let edge = false; if (!s) for (const d of [3, 7]) edge ||= isS(x + d, y) || isS(x - d, y) || isS(x, y + d) || isS(x, y - d); if (s || edge) { const o = sum[s ? 0 : 1]; o[0] += c[0]; o[1] += c[1]; o[2] += c[2]; o[3]++; if (s) mine.push(c); } }
    bright /= IW * IH; const b = sum[1].slice(0, 3).map((c) => c / Math.max(1, sum[1][3])), apart = mine.reduce((n, c) => n + Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]), 0) / Math.max(1, mine.length);       // pixel by pixel: the mean of a red coat and blue trousers says nothing
    say('contrast', 'INFO', `subject against what is behind it: ${f2(apart)} apart in colour (under 0.12 blends in); picture brightness ${f2(bright)}`);
    if (apart < 0.12 && sum[1][3] > 50) say('blends-in', apart < 0.08 ? 'FIX' : 'LOOK', 'the subject blends into what is behind it', 'make the backdrop paler and quieter, or the subject a different hue; a warm subject stands out on a cool ground');
    if (bright < 0.16 && !['night', 'candle', 'underwater'].includes(meta.light)) say('dark', 'LOOK', 'the picture is dark', 'try the studio or morning light, or a paler backdrop');
  }
  let tris = 0, draws = 0; scene.traverse((o) => { if (o.isMesh && shown(o)) { draws++; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position?.count ?? 0) / 3; } });
  say('build-cost', 'INFO', `build ${buildSeconds.toFixed(1)} s, ${draws} pieces, ${(tris / 1e6).toFixed(2)} M triangles`);
  if (buildSeconds > 8 || tris > 2.5e6) say('heavy', 'LOOK', 'heavy for a phone or a web page', 'run --stats: it names the pieces that cost most');

  rt.dispose(); for (const m of flat.values()) m.dispose();
  back(0);
  // Where to look, as boxes on the picture (parts of its width and height).
  for (const k of marks) { if (k.rect) { k.f.box = k.rect; continue; } if (!k.box) continue; let x0 = 1, x1 = -1, y0 = 1, y1 = -1; for (let q = 0; q < 8; q++) { v.set(q & 1 ? k.box.max.x : k.box.min.x, q & 2 ? k.box.max.y : k.box.min.y, q & 4 ? k.box.max.z : k.box.min.z).project(camera); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } k.f.box = [(x0 + 1) / 2, (1 - y1) / 2, (x1 + 1) / 2, (1 - y0) / 2].map((c) => Math.min(0.995, Math.max(0.002, c))); }
  return { findings: out };
}
