// Not shipped: compiled by `npm run types` to check the declarations against real use.
import * as THREE from 'three';
import { createStage, text, logo, piece, sd, op, claySet, Clock, hop, squash, toGLB, toOBJ, mountStage, GLYPH_CHARS } from 'claymation';
import type { SceneModule, SceneContext, SceneSequenceModule } from 'claymation';
import { clayLens } from 'claymation/post';
import { textShape } from 'claymation/text';
import { drawing, COLORS } from 'claymation/doodle';
import { doodle, alive, isClosed, fitting, spelling, STICKERS } from 'claymation';
import { clay, sea } from 'claymation/kit';

export const scene: SceneModule = {
  meta: { seconds: 2, light: 'golden', set: { backdrop: 0xe9cdb4 }, lens: { focus: 0.5 } },
  build({ kit, scene, camera, aspect }: SceneContext) {
    kit.frame(camera, aspect, { target: [0, 0.5, 0], width: 4, height: 2.4 });
    const word = kit.text('HI', [0xd8453b, 0xf2b33d], { style: 'puffy', size: 0.6 });
    const ball = kit.piece(kit.sd.sphere(0, 0.3, 0, 0.3), [-0.4, 0, -0.4, 0.4, 0.7, 0.4], 0x5aa9e6, { seed: 2 });
    scene.add(word, ball);
    return { update(t: number) { const h = kit.hop(t, 1, 0.3); ball.position.y = h.y; kit.squash(ball, h.s); } };
  },
};

export const sequence: SceneSequenceModule = {
  meta: { fps: 12, loop: false },
  buildShared({ scene: root }) { root.add(new THREE.Group()); return { ready: true }; },
  shots: [{
    frames: 12,
    stateful: true,
    light: 'studio',
    build({ scene: root, stageScene, shared }) {
      root.add(new THREE.Group());
      stageScene.background = null;
      return { update(t: number, frame: number) { void [t, frame, shared]; } };
    },
  }],
};

export async function use(renderer: THREE.WebGLRenderer) {
  const stage = await createStage(scene, { renderer, width: 640, height: 360, overrides: { fastClay: true } });
  stage.shoot(0.5);
  const glb: ArrayBuffer = await toGLB(stage.scene, { stage, scale: 0.05, shapes: true });
  const { obj, mtl } = toOBJ(stage.scene, { set: false });
  const own = new THREE.Scene();
  const ocean = sea({ gpu: true, material: { fast: true } }); ocean.pose(1); own.add(ocean.mesh);
  claySet(own, { light: 'night', floor: 0x8a6a4a });
  own.add(piece(op.blend(0.1, sd.sphere(0, 0.4, 0, 0.3), sd.capsule([0, 0.4, 0], [0.5, 0.2, 0], 0.1)), [-0.4, 0, -0.4, 0.7, 0.8, 0.4], 0xf29e4c));
  own.add(text('OK', 0xffffff), logo('M0 0 H10 V10 H0 Z', 0x6fb35a, { size: 0.5, depth: 0.1 }));
  const lens = clayLens(renderer, own, stage.camera, { blur: 2 });
  lens.render(new Clock({ fps: 12 }).frame);
  const letters: number = textShape(GLYPH_CHARS.slice(0, 5)).letters.length;
  const page = await mountStage({ scene, canvas: document.createElement('canvas') });
  page.pause(); page.dispose(); stage.dispose();
  squash(own, hop(0.2).s);
  return [glb.byteLength, obj.length, mtl.length, letters, page.quality()];
}

export function tallAndCost(camera: THREE.PerspectiveCamera, kit: SceneContext['kit']) {
  kit.frame(camera, 9 / 16, { target: [0, 0.4, 0], width: 6, height: 3, tallDir: [0, 0.8, 1], tallTarget: [0, 0.2, 0.3], tallWidth: 2.6, tallHeight: 4 });
  const cone = kit.sd.cone(0, 0, 0, 0.3, 0, 0.6, 0.05), drop = kit.sd.drop(0, 0, 0, 0.1, 0.02, 0.2);
  const g = kit.sculpt(kit.op.noise(kit.op.union(cone, drop), 12, 0.01, 2), [-0.4, 0, -0.4, 0.4, 0.7, 0.4]);
  const ms: number | undefined = kit.sculptCost(g)?.ms;
  return ms;
}

export const halo = (kit: SceneContext['kit']) => kit.glow(0xffaa55, { strength: 0.4, edge: 3, vertexColors: false });

export function drawn() {
  const line: [number, number][] = [[0, 0], [0.4, 1], [0.9, 0.1], [0, 0]];
  const d = doodle([{ points: line, color: COLORS.sky }], { seed: 3 });
  d.pull([[0.2, 0.5], [-0.6, 0.9]], true); d.pose({ squash: 0.8, look: [0.5, 0], mouth: 'oh' });
  d.stick({ sticker: 'glasses', ...fitting(d, 'glasses') }); spelling(d, ['M', 'n1']).map((p) => p.at);
  const worn = (Object.keys(STICKERS) as (keyof typeof STICKERS)[]).filter((name) => STICKERS[name].how === 'wear'); d.stick({ sticker: worn[0], ...fitting(d, worn[0]) });
  const life = alive(d, { seed: 3 }); life.play('hop'); life.step();
  return [clay(0xffffff, { hand: 1, rest: true }), isClosed(line), d.height, d.undo(), drawing({ who: [{ seed: 1, ops: [{ stroke: line, color: 'plum' }] }] }).build] as const;
}
