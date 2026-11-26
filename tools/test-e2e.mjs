import { NodeRegistry } from '../src/host/registry.js';
import { CaseStore } from '../src/host/store.js';
import { ensureLayout } from '../src/host/paths.js';
import { createGeoseekerRpc } from '../src/host/rpc.js';
import fs from 'node:fs';
import path from 'node:path';

const config = { dataDir: new URL('../.test-data', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') };
const registry = new NodeRegistry(config);
await registry.reload();
const layout = ensureLayout(config);
const store = new CaseStore(layout, registry);
const rpc = createGeoseekerRpc({ registry, store, layout, config });

const imagePath = path.join(layout.assets, 'e2e', 'frame.png');
fs.mkdirSync(path.dirname(imagePath), { recursive: true });
if (!fs.existsSync(imagePath)) {
  // A 1x1 PNG is enough: the intrinsics node uses explicit width/fx overrides.
  fs.writeFileSync(imagePath, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAFgwJ/lK3Q6wAAAABJRU5ErkJggg==', 'base64'));
}

const R = 6371008.8;
const rad = d => d * Math.PI / 180;
const deg = r => r * 180 / Math.PI;
function destination(start, bearingDeg, distance) {
  const p1 = rad(start.lat), l1 = rad(start.lon), brg = rad(bearingDeg), d = distance / R;
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(brg));
  const l2 = l1 + Math.atan2(Math.sin(brg) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
  return { lat: deg(p2), lon: ((deg(l2) + 540) % 360) - 180 };
}
const camera = { lat: 48.85, lon: 2.35 };
const yaw = 30;
const markerU = [0.18, 0.36, 0.62, 0.82];
const distances = [800, 1100, 900, 1200];
const landmarks = markerU.map((u, index) => {
  const theta = deg(Math.atan((u * 1000 - 500) / 800));
  return { bearing: yaw + theta, point: destination(camera, yaw + theta, distances[index]), u, theta };
});
console.log(landmarks.map(item => ({ ...item, point: { lat: +item.point.lat.toFixed(6), lon: +item.point.lon.toFixed(6) } })));

const existing = store.load('e2e-test');
if (existing) store.remove('e2e-test');
const graph = store.create('E2E resection test');
graph.id = 'e2e-test';
graph.nodes = [{ id: 'pic', type: 'picture', x: 40, y: 80, params: { path: imagePath, label: 'synthetic' } }];
graph.edges = [];
for (let index = 0; index < 4; index += 1) {
  const f = `f${index}`; const m = `m${index}`; const c = `c${index}`;
  graph.nodes.push({ id: f, type: 'frame_point', x: 330, y: 60 + index * 150, params: { u: landmarks[index].u, v: 0.5, label: `L${index + 1}` } });
  graph.nodes.push({ id: m, type: 'map_point', x: 40, y: 300 + index * 120, params: { lat: landmarks[index].point.lat, lon: landmarks[index].point.lon, alt: 35, label: `L${index + 1}` } });
  graph.nodes.push({ id: c, type: 'control_point', x: 650, y: 60 + index * 150, params: { name: `L${index + 1}` } });
  graph.edges.push({ id: `e_pic_${f}`, from: { node: 'pic', port: 'picture' }, to: { node: f, port: 'picture' } });
  graph.edges.push({ id: `e_${f}_${c}`, from: { node: f, port: 'point' }, to: { node: c, port: 'frame' } });
  graph.edges.push({ id: `e_${m}_${c}`, from: { node: m, port: 'point' }, to: { node: c, port: 'world' } });
}
graph.nodes.push({ id: 'k', type: 'intrinsics', x: 330, y: 700, params: { mode: 'manual', fx: 800, fy: 800, cx: 500, cy: 300, width: 1000, height: 600, fovDeg: 60 } });
graph.edges.push({ id: 'e_pic_k', from: { node: 'pic', port: 'picture' }, to: { node: 'k', port: 'picture' } });
graph.nodes.push({ id: 'r', type: 'resect', x: 940, y: 250, params: { useKnownYaw: false, knownYawDeg: 0, altitude: 35 } });
graph.edges.push({ id: 'e_k_r', from: { node: 'k', port: 'K' }, to: { node: 'r', port: 'K' } });
for (let index = 0; index < 4; index += 1) {
  graph.edges.push({ id: `e_c${index}_r`, from: { node: `c${index}`, port: 'control' }, to: { node: 'r', port: 'controls' } });
}
graph.nodes.push({ id: 'a', type: 'answer', x: 1240, y: 260, params: { label: 'E2E', notes: 'synthetic' } });
graph.edges.push({ id: 'e_r_a', from: { node: 'r', port: 'position' }, to: { node: 'a', port: 'point' } });
const saved = store.save(graph, { baseRev: null });
console.log('saved', saved.ok, saved.errors ?? '', saved.graph?.rev);

const result = await rpc('run', { id: 'e2e-test' });
if (!result.ok) console.log(result);
else {
  console.log('run ok', result.value.run.ok, 'duration', result.value.run.durationMs);
  console.log('answers', result.value.run.answers);
  const states = result.value.run.nodeStates;
  const r = states.find(state => state.id === 'r');
  console.log('resect', JSON.stringify(r.outputs?.pose ?? r, null, 2));
  console.log('errors', result.value.run.errors);
}
