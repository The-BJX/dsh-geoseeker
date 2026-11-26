/** Render every built-in node inspector view to catch runtime UI errors. */
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { NodeRegistry } from '../src/host/registry.js';
import { ensureLayout } from '../src/host/paths.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outfile = path.join(root, 'tools', '.inspector-test.cjs');
await build({
  entryPoints: [path.join(root, 'tools', 'inspector-entry.tsx')],
  bundle: true,
  format: 'cjs',
  platform: 'node',
  target: 'es2020',
  jsx: 'transform',
  jsxFactory: 'React.createElement',
  jsxFragment: 'React.Fragment',
  external: ['react'],
  banner: { js: 'const React = require("react");' },
  outfile,
  logLevel: 'silent',
});

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://127.0.0.1:56075/', pretendToBeVisual: true });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
globalThis.localStorage = dom.window.localStorage;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.Element = dom.window.Element;
globalThis.Node = dom.window.Node;
globalThis.getComputedStyle = dom.window.getComputedStyle;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.ResizeObserver = class { observe() {} disconnect() {} };
globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
dom.window.ResizeObserver = globalThis.ResizeObserver;

const React = (await import('react')).default;
const { createRoot } = await import('react-dom/client');
const { act } = await import('react');
const { Inspector } = await import(pathToFileURL(outfile).href);
const { translate } = await import(pathToFileURL(path.join(root, 'src/client/i18n.ts')).href).catch(() => ({ translate: (k) => k }));

const config = { dataDir: path.join(root, '.test-data') };
const registry = new NodeRegistry(config);
await registry.reload();
ensureLayout(config);
const snapshot = registry.snapshot();
const types = snapshot.types;
const defs = new Map(snapshot.nodes.map(node => [node.id, node]));
const nodes = snapshot.nodes.map((def, index) => ({
  id: `n_${def.id}`, type: def.id, x: 80, y: 80 + index * 40,
  params: Object.fromEntries(def.params.filter(param => param.default !== undefined).map(param => [param.name, param.default])),
}));
const pictureNode = nodes.find(node => node.type === 'picture');
if (pictureNode) pictureNode.params.path = 'test.png';
const graph = {
  id: 'inspect', title: 'Inspect', rev: 1, view: { x: 0, y: 0, zoom: 1 }, nodes,
  edges: [
    { id: 'picture_point', from: { node: 'n_picture', port: 'picture' }, to: { node: 'n_frame_point', port: 'picture' } },
    { id: 'picture_line', from: { node: 'n_picture', port: 'picture' }, to: { node: 'n_frame_line', port: 'picture' } },
  ],
  lastRun: null,
};
const api = {
  assetData: async () => ({
    dataUrl: 'data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22200%22%3E%3Crect width=%22400%22 height=%22200%22 fill=%22%23334%22/%3E%3C/svg%3E',
    mediaType: 'image/svg+xml', path: 'test.png', bytes: 100,
  }),
};
const t = (key) => key;
const results = [];
for (const node of nodes) {
  const def = defs.get(node.type);
  const host = document.createElement('div');
  document.body.appendChild(host);
  const rootReact = createRoot(host);
  let failure = '';
  const run = def.id === 'answer'
    ? { nodeStates: [{ id: node.id, status: 'ok', outputs: { answer: { lat: 48.8584, lon: 2.2945, alt: 35, label: 'Eiffel Tower' } } }] }
    : def.id === 'show'
      ? { nodeStates: [{ id: node.id, status: 'ok', outputs: {
        value: { pictureId: 'p', p1: { u: 0.2, v: 0.3 }, p2: { u: 0.8, v: 0.7 } },
        picture: { id: 'p', path: 'test.png', width: 400, height: 200, mediaType: 'image/png' },
      } }] }
      : null;
  try {
    await act(async () => {
      rootReact.render(React.createElement(Inspector, {
        graph, node, def, defs, types, run, api, caseId: 'inspect', t, locale: 'en',
        maxUploadBytes: 25 * 1024 * 1024, onParams() {}, onTitle() {}, onDelete() {}, onAddAnswer() {}, onRun() {},
      }));
      await new Promise(resolve => setTimeout(resolve, 30));
    });
    const text = host.textContent || '';
    const zoomable = def.id === 'answer'
      ? Boolean(host.querySelector('button[aria-label="map.zoomIn"]'))
        && Boolean(host.querySelector('button[aria-label="map.zoomOut"]'))
        && Boolean(host.querySelector('button[aria-label="map.recenter"]'))
      : undefined;
    const showPreview = def.id === 'show' ? Boolean(host.querySelector('.gs-show-image')) : undefined;
    results.push({ id: def.id, chars: text.length, ok: text.length > 0, zoomable, showPreview });
  } catch (error) {
    failure = error?.stack ?? String(error);
    results.push({ id: def.id, ok: false, failure });
  }
  await act(async () => { rootReact.unmount(); });
  host.remove();
}
console.table(results);
if (results.some(result => !result.ok)) process.exitCode = 1;
const answer = results.find(result => result.id === 'answer');
if (answer && answer.zoomable !== true) {
  console.error('answer map is missing its zoom/recenter controls');
  process.exitCode = 1;
}
const show = results.find(result => result.id === 'show');
if (show && show.showPreview !== true) {
  console.error('show preview did not render the picture overlay');
  process.exitCode = 1;
}
fs.rmSync(outfile, { force: true });
