/** Render the panel in jsdom with a mocked Host connection to catch runtime UI errors. */
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outfile = path.join(root, 'tools', '.panel-test.cjs');
await build({
  entryPoints: [path.join(root, 'tools', 'panel-entry.tsx')],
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

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://127.0.0.1:56075/',
  pretendToBeVisual: true,
});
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
const { GeoSeekerPanel } = await import(pathToFileURL(outfile).href);

const nodes = [
  {
    id: 'map_point', title: { en: 'Ground point on map', zh: 'Map point' }, description: { en: 'Pick a location.', zh: 'Pick a location.' },
    category: 'input', version: 1, inputs: [],
    outputs: [{ name: 'point', type: 'WorldPos2', required: false, multi: false, label: { en: 'Point', zh: 'Point' }, description: { en: '', zh: '' } }],
    params: [
      { name: 'lat', type: 'number', required: true, default: 48.8584, min: -90, max: 90, step: 0.000001, label: { en: 'Latitude', zh: 'Latitude' }, description: { en: 'Latitude', zh: 'Latitude' } },
      { name: 'lon', type: 'number', required: true, default: 2.2945, min: -180, max: 180, step: 0.000001, label: { en: 'Longitude', zh: 'Longitude' }, description: { en: 'Longitude', zh: 'Longitude' } },
      { name: 'alt', type: 'number', required: false, default: 0, label: { en: 'Altitude', zh: 'Altitude' }, description: { en: '', zh: '' } },
      { name: 'label', type: 'string', required: false, default: '', label: { en: 'Label', zh: 'Label' }, description: { en: '', zh: '' } },
    ],
    ui: { view: 'map_point', params: [] }, docs: { en: 'Map point docs', zh: 'Map point docs' }, hidden: false, source: 'builtin', file: 'map_point.py', mtime: 0,
  },
  {
    id: 'answer', title: { en: 'Answer', zh: 'Answer' }, description: { en: 'Mark the answer.', zh: 'Mark the answer.' },
    category: 'output', version: 1,
    inputs: [{ name: 'point', type: 'WorldPos2', required: true, multi: false, label: { en: 'Point', zh: 'Point' }, description: { en: '', zh: '' } }],
    outputs: [{ name: 'answer', type: 'Answer', required: false, multi: false, label: { en: 'Answer', zh: 'Answer' }, description: { en: '', zh: '' } }],
    params: [{ name: 'label', type: 'string', default: '', label: { en: 'Label', zh: 'Label' }, description: { en: '', zh: '' } }],
    ui: { view: 'answer', params: [] }, docs: { en: 'Answer docs', zh: 'Answer docs' }, hidden: false, source: 'builtin', file: 'answer.py', mtime: 0,
  },
];
const types = [
  { id: 'WorldPos2', label: { en: 'World position', zh: 'World position' }, description: { en: '', zh: '' }, color: '#3fb950' },
  { id: 'Answer', label: { en: 'Answer', zh: 'Answer' }, description: { en: '', zh: '' }, color: '#3fb950' },
];
const graph = {
  version: 1, id: 'demo-eiffel', title: 'Demo Eiffel Tower sun', createdAt: '', updatedAt: '', rev: 1,
  view: { x: 40, y: 40, zoom: 1 },
  nodes: [{ id: 'place', type: 'map_point', x: 80, y: 80, params: { lat: 48.8584, lon: 2.2945, alt: 35, label: 'Eiffel Tower' } }],
  edges: [], lastRun: null,
};
const bootstrap = {
  version: '0.1.0',
  nodes: {
    nodes, types, errors: [], python: { available: true, command: 'python', version: '3.12.0' },
    loadedAt: new Date().toISOString(), nodeDir: 'C:/tmp/nodes', actions: [],
  },
  cases: [{ id: 'demo-eiffel', title: graph.title, updatedAt: '', rev: 1, nodeCount: 1, answers: 0 }],
  config: { dataRoot: 'C:/tmp', nodeDir: 'C:/tmp/nodes', python: 'python', maxUploadBytes: 25 * 1024 * 1024 },
};
let savedGraph = graph;
const calls = [];
const connection = {
  rpc: {
    async call(_channel, _endpoint, payload) {
      calls.push(payload.method);
      if (payload.method === 'bootstrap') return { ok: true, value: bootstrap };
      if (payload.method === 'load') return { ok: true, value: { graph: savedGraph } };
      if (payload.method === 'save') {
        savedGraph = { ...payload.args.case, rev: (payload.args.case.rev ?? 0) + 1 };
        return { ok: true, value: { graph: savedGraph, warnings: [], cases: bootstrap.cases } };
      }
      if (payload.method === 'run') {
        return {
          ok: true,
          value: {
            run: {
              at: new Date().toISOString(), ok: true, partial: false, durationMs: 42,
              nodeStates: [], answers: [], errors: [], warnings: [],
            },
            graph: savedGraph,
          },
        };
      }
      if (payload.method === 'docs') return { ok: true, value: { markdown: '# Docs\n\nHello.', title: 'Docs' } };
      return { ok: true, value: {} };
    },
  },
};
const dictionary = {
  'panel.label': 'GeoSeeker', 'app.name': 'GeoSeeker', 'app.tagline': 'Locate the camera from a picture',
};
const ctx = {
  get: name => name === 'connection' ? connection : undefined,
  locale: {
    getSnapshot: () => ({ active: 'en', locales: [], revision: 1 }),
    subscribe: () => () => {},
    bind: () => key => dictionary[key] ?? key,
    register: () => () => {},
  },
};

const rootElement = document.getElementById('root');
const reactRoot = createRoot(rootElement);
await act(async () => {
  reactRoot.render(React.createElement(GeoSeekerPanel, { ctx }));
  await new Promise(resolve => setTimeout(resolve, 100));
});
const text = rootElement.textContent ?? '';
console.log('initial calls', calls);
console.log('has brand', text.includes('GeoSeeker'), 'has case', text.includes('Demo Eiffel Tower sun'), 'has palette', text.includes('Ground point on map'));

// Add a node from the palette; the debounced save must follow.
const paletteButton = [...rootElement.querySelectorAll('button.gs-palette-item')].find(button => (button.textContent || '').includes('Ground point on map'));
if (!paletteButton) throw new Error('palette button not found');
await act(async () => {
  paletteButton.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
  await new Promise(resolve => setTimeout(resolve, 900));
});
console.log('after add calls', calls, 'nodes', savedGraph.nodes.length, 'save count', calls.filter(name => name === 'save').length);

// Run from the header.
const runButton = [...rootElement.querySelectorAll('button')].find(button => (button.textContent || '').includes('Run graph'));
if (!runButton) throw new Error('run button not found');
await act(async () => {
  runButton.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
  await new Promise(resolve => setTimeout(resolve, 80));
});
console.log('after run calls', calls, 'notice', (rootElement.textContent || '').includes('Run completed'));

// Docs.
const docsButton = [...rootElement.querySelectorAll('button')].find(button => button.getAttribute('aria-label') === 'Docs' || button.getAttribute('title') === 'Docs');
if (docsButton) {
  await act(async () => {
    docsButton.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 60));
  });
  console.log('docs open', Boolean(rootElement.querySelector('.gs-modal-backdrop')), 'docs call', calls.includes('docs'));
}

await act(async () => { reactRoot.unmount(); });
fs.rmSync(outfile, { force: true });
