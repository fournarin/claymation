// clayexport.js: take a clay scene out of three.js, into Blender, a game engine, an AR viewer or a slicer.
//
//   const glb = await toGLB(stage.scene, { stage });            // ArrayBuffer: the models, the shot, and the loop
//   const { obj, mtl } = toOBJ(stage.scene);                    // text: one posed frame, colours baked in
//
// What comes along: every sculpted piece with its lumps, dents and baked shadow (vertex colours), its colour and
// how matte or waxy it is (glTF PBR, with sheen and clearcoat), the camera the scene is framed with, and the
// scene's motion as stop-motion keyframes (STEP interpolation, so it plays on twos in any glTF viewer).
// What stays behind: the parts drawn by the clay shader (finger marks, prints and the boil), the lens, kit.weather and
// the set, unless you ask for the set. Motion is sampled from the scene's own update(), so anything it moves by
// position, rotation, scale or visibility exports. Clay that bends its own points (kit.doodle, kit.sea) exports one
// pose, or every pose with { shapes: true }. A scene that rebuilds geometry each frame exports one pose either way.
//
// Works in the browser and in Node (scripts/render.mjs --glb, --obj). Pinned to three 0.162.0 like the kit.

import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

// The exporter packs its binary through FileReader, which Node does not have. A minimal one for Blobs.
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class {
    readAsArrayBuffer(blob) { blob.arrayBuffer().then((b) => { this.result = b; this.onloadend?.(); }); }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((b) => {
        this.result = `data:${blob.type || 'application/octet-stream'};base64,${Buffer.from(b).toString('base64')}`;
        this.onloadend?.();
      });
    }
  };
}

// Weather is one instanced mesh: few programs can open a file with one, and none would make it fall.
const stays = (n) => n.isLight || n.isCamera || n.userData.weather;

// The objects that make up the scene itself: everything but the set (backdrop and lights) unless set is true.
// Returns the top-level objects to export and every node under them.
function gather(scene, { set = false } = {}) {
  const roots = [], nodes = [];
  const skip = (o) => o.isLight || o.isCamera || (!set && o.name === 'claySet');
  for (const o of scene.children) {
    if (skip(o)) continue;
    roots.push(o);
    o.traverse((n) => { if (!stays(n)) nodes.push(n); });
  }
  return { roots, nodes };
}

// Clay bent in a vertex shader (kit.doodle with gpu) holds its resting shape in its arrays: bend it on the processor
// first, so the file gets what was drawn.
function bakeAll(nodes) { for (const n of nodes) n.userData.clayBake?.(); }

// Sample the scene's motion: pose it at every stop-motion frame and keep a key wherever a node moved, turned,
// scaled, or showed and hid (as scale 0, since glTF has no visibility). Returns a THREE.AnimationClip with
// discrete (STEP) tracks, or null when nothing moves.
//   pose(t)   puts the scene at time t (stage.pose)
export function sampleMotion(nodes, pose, { seconds, fps = 12, loop = true, name = 'loop' } = {}) {
  const frames = Math.max(1, Math.round(seconds * fps));
  const rec = nodes.map(() => ({ p: [], q: [], s: [], v: [] }));
  for (let f = 0; f < frames; f++) {
    pose(f / fps);
    nodes.forEach((n, i) => {
      const r = rec[i];
      r.p.push(...n.position.toArray()); r.q.push(...n.quaternion.toArray()); r.s.push(...n.scale.toArray()); r.v.push(n.visible);
    });
  }
  const times = Array.from({ length: frames }, (_, f) => f / fps);
  // A loop ends where it began: one more key at the end, equal to the first, so the clip lasts the full loop.
  if (loop) times.push(frames / fps);
  const tracks = [];
  const changes = (arr, w) => { for (let f = 1; f < frames; f++) for (let k = 0; k < w; k++) if (Math.abs(arr[f * w + k] - arr[k]) > 1e-6) return true; return false; };
  const close = (arr, w) => (loop ? arr.concat(arr.slice(0, w)) : arr);
  nodes.forEach((n, i) => {
    const r = rec[i], hides = r.v.some((v) => v !== r.v[0]);
    if (changes(r.p, 3)) tracks.push(new THREE.VectorKeyframeTrack(`${n.uuid}.position`, times, close(r.p, 3), THREE.InterpolateDiscrete));
    if (changes(r.q, 4)) tracks.push(new THREE.QuaternionKeyframeTrack(`${n.uuid}.quaternion`, times, close(r.q, 4), THREE.InterpolateDiscrete));
    if (hides || changes(r.s, 3)) {
      const s = r.s.slice();
      r.v.forEach((v, f) => { if (!v) s[f * 3] = s[f * 3 + 1] = s[f * 3 + 2] = 0; });
      tracks.push(new THREE.VectorKeyframeTrack(`${n.uuid}.scale`, times, close(s, 3), THREE.InterpolateDiscrete));
    }
    n.userData.exportShows = r.v.some(Boolean);
  });
  return tracks.length ? new THREE.AnimationClip(name, loop ? frames / fps : (frames - 1) / fps, tracks) : null;
}

// Clay that bends its own points moves no node, so its frames are told apart by the points themselves. look() goes
// after each pose of the loop and keeps a copy of every shape a geometry takes that it has not had before; a frame
// that looks like an earlier one only notes which. A mesh that nothing bends costs the copy of its first frame, let
// go before the file is written.
//   targets()   with the scene in the pose the file rests in: the other shapes as glTF morph targets (how far each
//               point is from that pose), for the geometries that have any
const SAME = 1e-5;                                           // closer than this is the same shape: 0.5 microns on a real set
const alike = (a, b) => { for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > SAME) return false; return true; };
const shown = (n) => { for (; n; n = n.parent) if (!n.visible) return false; return true; };
function watchShapes(nodes) {
  const all = new Map();                                     // geometry -> { nodes, shapes, keys: the shape at each frame }
  const plain = (a) => !a || (a.array instanceof Float32Array && a.itemSize === 3 && !a.isInterleavedBufferAttribute);
  for (const n of nodes) {
    const g = n.isMesh && !n.isSkinnedMesh && !n.isInstancedMesh && n.geometry;
    if (!g || !g.attributes.position || g.morphAttributes.position || !plain(g.attributes.position) || !plain(g.attributes.normal)) continue;
    if (!all.has(g)) all.set(g, { nodes: [], shapes: [], keys: [] });
    all.get(g).nodes.push(n);
  }
  let frame = 0;
  const read = (g) => ({ position: g.attributes.position.array, normal: g.attributes.normal?.array });
  const look = () => {
    bakeAll(nodes);
    for (const [g, one] of all) {
      const now = read(g), first = one.shapes[0];
      // Morph targets are for one set of points. New clay in the old one's place has others, so it stays at one pose.
      if (one.nodes.some((n) => n.geometry !== g) || (first && first.position.length !== now.position.length)) { all.delete(g); continue; }
      one.keys[frame] = -1;                                  // what nobody sees may keep any shape
      if (!one.nodes.some(shown)) continue;
      const last = one.keys[frame - 1] ?? -1;
      let k = last >= 0 && alike(one.shapes[last].position, now.position) ? last : one.shapes.findIndex((s) => alike(s.position, now.position));
      if (k < 0) k = one.shapes.push({ position: now.position.slice(), normal: now.normal?.slice() }) - 1;
      one.keys[frame] = k;
    }
    frame++;
  };
  const targets = () => {
    const out = [];
    for (const [g, { nodes: of, shapes, keys }] of all) {
      const rest = read(g); if (of.some((n) => n.geometry !== g) || (shapes[0] && shapes[0].position.length !== rest.position.length)) continue;
      const morph = { position: [] }, at = []; if (rest.normal) morph.normal = [];
      shapes.forEach((s, i) => {
        if (alike(s.position, rest.position)) { at[i] = -1; return; }          // the resting shape needs no target
        at[i] = morph.position.length;
        for (const k of Object.keys(morph)) { const a = s[k], b = rest[k]; for (let j = 0; j < a.length; j++) a[j] -= b[j]; morph[k].push(new THREE.BufferAttribute(a, 3)); }
      });
      if (morph.position.length) out.push({ geometry: g, nodes: of, morph, count: morph.position.length, keys: keys.map((k) => (k < 0 ? -1 : at[k])) });
    }
    all.clear();
    return out;
  };
  return { look, targets };
}

// The keys that show each shape in its frames: one target all the way in, the others out.
function shapeTracks(bent, { fps, loop }) {
  return bent.flatMap(({ nodes, count, keys }) => {
    const order = loop ? [...keys, keys[0]] : keys, values = new Float32Array(order.length * count);
    order.forEach((k, f) => { if (k >= 0) values[f * count + k] = 1; });
    return nodes.map((n) => new THREE.NumberKeyframeTrack(`${n.uuid}.morphTargetInfluences`, order.map((_, f) => f / fps), values, THREE.InterpolateDiscrete));
  });
}

// Export the scene as binary glTF (.glb). Returns an ArrayBuffer.
//   stage    a stage from createStage(): exports its camera and samples its motion over the loop
//   at       pose the scene at this time and export it still (no motion), instead of sampling the loop
//   animate  false to skip the motion even with a stage
//   shapes   true to export every shape of clay that bends its own points (a doodle that squashes and waves, a sea) as
//            morph targets, so it moves in the file too. Meshes that keep their shape are left as they are. Each new
//            shape adds 24 bytes a point, so the file of a detailed creature grows many times over: off by default
//   set      true to include the backdrop (lights never come along: glTF lights do not match the set's)
//   scale    world units to metres. The kit's units are about 5 cm on a real set, so 0.05 gives a true-size
//            miniature in an AR viewer; 1 (the default) keeps the numbers as they are in the scene file
//   camera   a camera to include, if not the stage's
export async function toGLB(scene, { stage = null, at = null, animate = true, shapes = false, set = false, scale = 1, camera = stage?.camera ?? null, name = 'clay' } = {}) {
  const { roots, nodes } = gather(scene, { set });
  let clip = null, bent = [];
  const { seconds, fps = 12, loop = true } = stage?.meta ?? {}, moves = stage && at == null && animate, watch = moves && shapes ? watchShapes(nodes) : null;
  if (moves) {
    clip = sampleMotion(nodes, (t) => { stage.pose(t); watch?.look(); }, { seconds, fps, loop, name: 'loop' });
  }
  if (stage) stage.pose(at ?? stage.meta.still ?? 0);
  bakeAll(nodes);
  if (watch) {
    const frames = Math.max(1, Math.round(seconds * fps));
    bent = watch.targets();
    if (bent.length) (clip ??= new THREE.AnimationClip('loop', loop ? frames / fps : (frames - 1) / fps, [])).tracks.push(...shapeTracks(bent, { fps, loop }));
  }
  const was = new Map(nodes.map((n) => [n, n.visible]));
  const extras = [], swapped = [], inputs = [], morphed = [], kept = new Map(), order = scene.children.slice(), top = new THREE.Group();
  let cam = null;
  // Everything from here changes the scene for the file, and finally puts it back, also when a step throws.
  try {
    // A piece hidden in the first frame but shown later must still be in the file; its scale keys hide it.
    for (const n of nodes) if (clip && n.userData.exportShows) n.visible = true;
    for (const n of nodes) delete n.userData.exportShows;
    // Lights, cameras and weather inside the pieces stay out of the file.
    for (const o of roots) o.traverse((n) => { if (stays(n) && n.visible) { extras.push(n); n.visible = false; } });
    // glTF vertex colours must lie in 0..1. A few pieces brighten themselves with colours above 1: clamp a copy.
    for (const n of nodes) {
      const col = n.isMesh && n.geometry.attributes.color;
      if (!col || swapped.some(([g]) => g === n.geometry)) continue;
      if (col.array.some((x) => x > 1 || x < 0)) {
        const copy = col.clone(); for (let i = 0; i < copy.array.length; i++) copy.array[i] = Math.min(1, Math.max(0, copy.array[i]));
        swapped.push([n.geometry, col]); n.geometry.setAttribute('color', copy);
      }
    }
    for (const { geometry: g, nodes: of, morph, count } of bent) {
      morphed.push([g, { morphAttributes: g.morphAttributes, morphTargetsRelative: g.morphTargetsRelative }]);
      Object.assign(g, { morphAttributes: morph, morphTargetsRelative: true });
      for (const n of of) { morphed.push([n, { morphTargetInfluences: n.morphTargetInfluences }]); n.morphTargetInfluences = new Array(count).fill(0); }
    }
    // What a creature bent in the shader reads (its shape at rest, the limb each point goes with) means nothing to
    // another program, and the arrays already hold the bent shape.
    for (const n of nodes) {
      const g = n.isMesh && n.geometry; if (!g) continue;
      for (const k of Object.keys(g.attributes)) if (k.startsWith('clay')) { inputs.push([g, k, g.attributes[k]]); g.deleteAttribute(k); }
    }
    // userData is a scene's own working state (a game keeps its whole board there) and the clay's shader
    // settings: none of it means anything to another program, and the exporter would write all of it out.
    for (const n of nodes) {
      kept.set(n, n.userData); n.userData = {};
      for (const m of [n.material].flat()) {
        if (!m || kept.has(m)) continue;
        kept.set(m, m.userData); m.userData = {};
        if (!m.name && m.color) m.name = 'clay #' + m.color.getHexString();   // something to find it by in Blender
      }
    }
    top.name = name; top.scale.setScalar(scale);
    for (const o of roots) top.add(o);                 // moved under one root for the export, put back after
    if (camera) { cam = camera.clone(); cam.name = 'camera'; top.add(cam); }
    return await new GLTFExporter().parseAsync(top, { binary: true, trs: true, onlyVisible: true, animations: clip ? [clip] : [] });
  } finally {
    if (cam) top.remove(cam);
    for (const o of roots) scene.add(o);
    scene.children.splice(0, scene.children.length, ...order);
    for (const [n, v] of was) n.visible = v;
    for (const n of extras) n.visible = true;
    for (const [g, col] of swapped) g.setAttribute('color', col);
    for (const [g, k, a] of inputs) g.setAttribute(k, a);
    for (const [o, had] of morphed) for (const [k, v] of Object.entries(had)) { if (v === undefined) delete o[k]; else o[k] = v; }
    for (const [o, u] of kept) o.userData = u;
  }
}

// Export one posed frame as Wavefront OBJ, with a material file. Returns { obj, mtl } as text. Each piece's
// colour is baked into its vertices together with its baked shadow, so viewers and slicers that read vertex
// colours show it as rendered; the .mtl carries the flat colour for those that do not.
export function toOBJ(scene, { set = false, scale = 1, name = 'clay' } = {}) {
  scene.updateMatrixWorld(true);
  const { roots, nodes } = gather(scene, { set });
  bakeAll(nodes);
  const lines = [`# ${name}: exported from claymation (three.js ${THREE.REVISION}). Units: scene units x ${scale}.`, `mtllib ${name}.mtl`];
  // Flatten small batches so the individual strings for a large mesh can be collected early.
  const chunks = [];
  function line(text) {
    lines.push(text);
    if (lines.length === 4096) { chunks.push(lines.join('\n')); lines.length = 0; }
  }
  const rgb = c => `${c.r.toFixed(4)} ${c.g.toFixed(4)} ${c.b.toFixed(4)}`;
  const vertex = new THREE.Color();
  const mtl = [`# ${name}: flat colours of the clay pieces`];
  const mats = new Map();
  const v = new THREE.Vector3(), nrm = new THREE.Vector3(), c = new THREE.Color(), nm = new THREE.Matrix3();
  let base = 1, nbase = 1, count = 0;
  const visible = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  for (const root of roots) root.traverse((o) => {
    if (!o.isMesh || stays(o) || !visible(o) || Array.isArray(o.material)) return;
    const g = o.geometry, pos = g.attributes.position, nor = g.attributes.normal, col = g.attributes.color;
    if (!pos) return;
    const m = o.material, color = m.color ?? new THREE.Color(1, 1, 1);
    if (!mats.has(m)) {
      const id = `clay_${mats.size}`;
      mats.set(m, id);
      const s = color.clone().convertLinearToSRGB();
      const rough = m.roughness ?? 0.8;
      mtl.push('', `newmtl ${id}`, `Kd ${rgb(s)}`, 'Ka 0 0 0', 'Ks 0.04 0.04 0.04', `Ns ${Math.round((1 - rough) * 200)}`, 'd 1', 'illum 2');
    }
    const mw = o.matrixWorld; nm.getNormalMatrix(mw);
    line(`o ${(o.name || o.parent?.name || 'piece').replace(/\s+/g, '_')}_${count++}`); line(`usemtl ${mats.get(m)}`);
    const flip = mw.determinant() < 0;      // a mirrored piece (scale.x = -1) turns its faces inside out
    const flat = col && m.vertexColors ? null : rgb(c.copy(color).convertLinearToSRGB());
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(mw).multiplyScalar(scale);
      const colour = flat ?? rgb(c.copy(color).multiply(vertex.fromBufferAttribute(col, i)).convertLinearToSRGB());
      line(`v ${v.x.toFixed(5)} ${v.y.toFixed(5)} ${v.z.toFixed(5)} ${colour}`);
    }
    if (nor) for (let i = 0; i < nor.count; i++) { nrm.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); line(`vn ${nrm.x.toFixed(4)} ${nrm.y.toFixed(4)} ${nrm.z.toFixed(4)}`); }
    const idx = g.index?.array, length = idx ? idx.length : pos.count;
    const f = (a) => (nor ? `${a + base}//${a + nbase}` : `${a + base}`);
    for (let t = 0; t + 2 < length; t += 3) {
      const a = idx ? idx[t] : t, b = idx ? idx[t + 1] : t + 1, d = idx ? idx[t + 2] : t + 2;
      line(`f ${f(a)} ${f(flip ? d : b)} ${f(flip ? b : d)}`);
    }
    base += pos.count; if (nor) nbase += nor.count;
  });
  if (lines.length) chunks.push(lines.join('\n'));
  return { obj: chunks.join('\n') + '\n', mtl: mtl.join('\n') + '\n' };
}
