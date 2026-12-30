// Exercise the real models before and after the handoff, the well and the ending.
import * as T from 'three';
import { strict as assert } from 'node:assert';
import { brushExample } from '../src/paint.js';

// Record the drawing surfaces without requiring a GPU or a browser.
globalThis.document = {
  createElement(type) {
    assert.equal(type, 'canvas');
    const noop = () => {};
    const gradient = () => ({ addColorStop: noop });
    const canvas = {};
    const ctx = new Proxy({ canvas, createLinearGradient: gradient, createRadialGradient: gradient }, {
      get: (target, key) => target[key] ?? noop
    });
    canvas.getContext = () => ctx;
    return canvas;
  }
};
const { details } = await import('../src/objects.js');
const { frameSpeaker } = await import('../src/nocturne.js');
const valley = { height: () => 0, colliders: [], pigment: new T.Texture(), riverX: () => 26 };
const scene = new T.Scene();
const update = details(scene, valley, new T.Texture());
const state = { world: 1, x: -3, z: 17, art: [] };
const camera = new T.PerspectiveCamera(55, 1.77, .05, 580);
const get = name => {
  const part = scene.getObjectByName(name);
  assert.ok(part, name);
  return part;
};
function talk(t, site, line, last = false, reduced = false) {
  assert.ok(frameSpeaker(camera, valley, site, state, line));
  update(t, state, -1, camera, { site, voice: 'Vincent', line, last }, reduced);
  scene.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
}
const position = part => part.getWorldPosition(new T.Vector3());

assert.equal(frameSpeaker(camera, valley, 'bridge'), false);
talk(0, 'vincent', 0);
const brush = get('Vincent’s brush');
const resting = position(brush);
assert.ok(brush.visible);
talk(.2, 'vincent', 3, true);
talk(1, 'vincent', 3, true);
assert.ok(position(brush).distanceTo(resting) > .15);
state.vincent = true;
talk(1.1, 'vincent', 3, true);
assert.equal(brush.visible, false);

const bucket = get('Vattenhinken');
talk(2, 'woman', 0);
const start = bucket.position.y;
state.well = true;
talk(2.1, 'woman', 0);
talk(3, 'woman', 0);
const middle = bucket.position.y;
talk(4, 'woman', 0);
const top = bucket.position.y;
assert.ok(start < middle && middle < top && top - start > .9);
state.well = false;
talk(5, 'woman', 0);
assert.equal(bucket.position.y, start);
state.well = true;
talk(5.1, 'woman', 0, false, true);
assert.ok(Math.abs(bucket.position.y - top) < .001);

state.star = true;
talk(6, 'boy', 0);
const pencil = get('The pencil');
const drawing = get('Hans egen sol');
const sheet = get('Vincent visar morgonen');
const ledge = get('Penseln på fönsterbrädan');
assert.ok(pencil.visible && drawing.visible && !sheet.visible && !ledge.visible);
const flower = get('Blomman i dammen');
state.linked = true;
state.art.push({ tag: 'pond' });
update(6.1, state, 0, camera);
const bud = flower.scale.x;
update(6.2, state, 1, camera);
assert.ok(flower.scale.x > bud);
state.art = [];
update(6.3, state, -1, camera);
assert.equal(flower.scale.x, bud);
let previous;
for (const [vision, ink] of [['flower', 4], ['water', 2]]) {
  const knots = brushExample('dawn', 1000, 600, ink).map(line => line.map(([x, ...rest]) => [x / .6, ...rest]));
  state.art = [{ tag: 'dawn', vision, knots }];
  state.dawn = true;
  talk(7, 'boy', 1, false, true);
  assert.ok(!pencil.visible && !drawing.visible && sheet.visible && !ledge.visible);
  const texture = sheet.children.find(child => child.material.map)?.material.map;
  assert.ok(texture?.isCanvasTexture);
  assert.notEqual(texture, previous);
  previous = texture;
}
state.finished = true;
talk(8, 'boy', 1);
assert.ok(ledge.visible && sheet.visible);
state.finished = state.dawn = false;
state.art = [];
talk(9, 'boy', 0);
assert.ok(pencil.visible && drawing.visible && !sheet.visible && !ledge.visible);

for (const [width, height] of [[390, 844], [844, 390], [1280, 720], [900, 600], [768, 640], [568, 320]]) {
  camera.aspect = width / height;
  camera.fov = camera.aspect < .9 ? 68 : camera.aspect > 2 ? 57 : 55;
  camera.updateProjectionMatrix();
  for (const [site, name, y] of [['vincent', 'Vincent', 1.6], ['boy', 'Vincent as a child', 1.44], ['woman', 'The woman by the well', 1.48]]) {
    talk(10, site, 0, false, true);
    const head = (site === 'woman' ? new T.Vector3(-4.2, valley.height(-4.2, -11), -11) : position(get(name))).add(new T.Vector3(0, y, 0)).project(camera);
    assert.ok(Math.abs(head.x) < 1 && Math.abs(head.y) < 1 && Math.abs(head.z) < 1, name);
    assert.ok(Math.abs(head.x) < .5 && head.y > -.05, name + ' above the words');
  }
}
scene.traverse(object => {
  assert.ok(object.matrixWorld.elements.every(Number.isFinite));
  for (const attribute of Object.values(object.geometry?.attributes ?? {})) {
    assert.ok(attribute.array.every(Number.isFinite), object.name);
  }
});
delete globalThis.document;
console.log('Nocturne: brush, well, dawn sketches, restored state and six dialogue aspect ratios passed.');
