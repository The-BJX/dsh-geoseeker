/** End-to-end test for FrameLine → VanishPoint → Intrinsics from corner. */
import { NodeRegistry } from '../src/host/registry.js';
import { ensureLayout } from '../src/host/paths.js';
import { evaluateGraph } from '../src/host/graph.js';
import fs from 'node:fs';
import path from 'node:path';

const config = { dataDir: new URL('../.test-data', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') };
const registry = new NodeRegistry(config);
await registry.reload();
const layout = ensureLayout(config);
const imagePath = path.join(layout.assets, 'corner', 'frame.png');
fs.mkdirSync(path.dirname(imagePath), { recursive: true });
if (!fs.existsSync(imagePath)) {
  fs.writeFileSync(imagePath, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAFgwJ/lK3Q6wAAAABJRU5ErkJggg==', 'base64'));
}
if (!registry.node('frame_line') || !registry.node('corner_intrinsics')) throw new Error(`new nodes missing: ${registry.errors.join('; ')}`);

const W = 1000, H = 600;
const truth = { f: 800, cx: 500, cy: 300 };
const radians = value => value * Math.PI / 180;
const rotation = (() => {
  const rx = [[1, 0, 0], [0, Math.cos(radians(12)), -Math.sin(radians(12))], [0, Math.sin(radians(12)), Math.cos(radians(12))]];
  const ry = [[Math.cos(radians(25)), 0, Math.sin(radians(25))], [0, 1, 0], [-Math.sin(radians(25)), 0, Math.cos(radians(25))]];
  return rx.map((row, i) => row.map((_, j) => rx[i].reduce((sum, value, k) => sum + value * ry[k][j], 0)));
})();
const vps = {};
for (const [index, axis] of ['x', 'y', 'z'].entries()) {
  const c = rotation.map(row => row[index]);
  vps[axis] = [truth.f * c[0] / c[2] + truth.cx, truth.f * c[1] / c[2] + truth.cy];
}
const intersections = (P, V) => {
  const dx = V[0] - P[0], dy = V[1] - P[1];
  const hits = [];
  if (Math.abs(dx) > 1e-12) {
    for (const x of [0, W]) {
      const t = (x - P[0]) / dx; const y = P[1] + t * dy;
      if (y >= -1e-6 && y <= H + 1e-6) hits.push([t, [x, y]]);
    }
  }
  if (Math.abs(dy) > 1e-12) {
    for (const y of [0, H]) {
      const t = (y - P[1]) / dy; const x = P[0] + t * dx;
      if (x >= -1e-6 && x <= W + 1e-6) hits.push([t, [x, y]]);
    }
  }
  hits.sort((a, b) => a[0] - b[0]);
  const points = [];
  for (const [, point] of hits) {
    if (!points.length || Math.abs(point[0] - points[points.length - 1][0]) + Math.abs(point[1] - points[points.length - 1][1]) > 1e-6) points.push(point);
  }
  return points.slice(0, 2);
};
const lineFor = (vp, p) => {
  const [first, second] = intersections(p, vp);
  return {
    u1: first[0] / W, v1: first[1] / H,
    u2: second[0] / W, v2: second[1] / H,
  };
};

const nodes = [{ id: 'pic', type: 'picture', x: 20, y: 20, params: { path: imagePath, label: 'corner' } }];
const edges = [];
for (const axis of ['x', 'y', 'z']) {
  for (let pair = 0; pair < 2; pair += 1) {
    const id = `${axis}${pair}`;
    const p = pair === 0 ? [W * 0.35, H * 0.45] : [W * 0.6, H * 0.55];
    nodes.push({ id, type: 'frame_line', x: 250, y: 60 + nodes.length * 30, params: lineFor(vps[axis], p) });
    edges.push({ id: `pic_${id}`, from: { node: 'pic', port: 'picture' }, to: { node: id, port: 'picture' } });
  }
}
for (const axis of ['x', 'y', 'z']) {
  nodes.push({ id: `v${axis}`, type: 'parallel_to_vanish', x: 450, y: 80 + nodes.length * 30 });
  for (const pair of [0, 1]) {
    edges.push({ id: `${axis}${pair}_v${axis}`, from: { node: `${axis}${pair}`, port: 'line' }, to: { node: `v${axis}`, port: 'lines' } });
  }
}
nodes.push({
  id: 'K', type: 'corner_intrinsics', x: 700, y: 120,
  params: { principalPoint: 'center', fovGuessDeg: 60, width: W, height: H },
});
edges.push({ id: 'pic_K', from: { node: 'pic', port: 'picture' }, to: { node: 'K', port: 'picture' } });
for (const axis of ['x', 'y', 'z']) {
  edges.push({ id: `v${axis}_K`, from: { node: `v${axis}`, port: 'vanish' }, to: { node: 'K', port: `${axis}Vanish` } });
}
const graph = { version: 1, id: 'corner-test', title: 'Corner test', view: { x: 0, y: 0, zoom: 1 }, nodes, edges, lastRun: null };
async function run(mode) {
  graph.nodes.find(node => node.id === 'K').params.principalPoint = mode;
  const result = await evaluateGraph(graph, registry, { timeoutMs: 20000, python: registry.python, layout });
  const state = result.nodeStates.find(item => item.id === 'K');
  console.log(mode, 'run', result.ok, 'errors', result.errors);
  console.log(mode, 'K', state?.outputs?.K);
  console.log(mode, 'angles', state?.outputs?.diagnostics?.anglesDeg, 'rms', state?.outputs?.diagnostics?.rmsDeg, 'warnings', state?.outputs?.diagnostics?.warnings);
  return { result, state };
}
const center = await run('center');
const free = await run('free');
for (const [mode, { result, state }] of [['center', center], ['free', free]]) {
  const K = state?.outputs?.K;
  const close = result.ok && K && Math.abs(K.fx - 800) < 1 && Math.abs(K.cx - 500) < 0.71 && Math.abs(K.cy - 300) < 0.71;
  console.log(mode, 'close', Boolean(close));
  if (!close) process.exitCode = 1;
}
