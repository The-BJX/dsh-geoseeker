/** Verify zoomed image point mapping and full-screen control in jsdom. */
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const outfile = path.join(root, 'tools', '.zoom-test.cjs');
await build({
  entryPoints: [path.join(root, 'tools', 'zoom-entry.tsx')],
  bundle: true, format: 'cjs', platform: 'node', target: 'es2020',
  jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment',
  external: ['react'], banner: { js: 'const React = require("react");' }, outfile, logLevel: 'silent',
});
const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'http://x/', pretendToBeVisual: true });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.HTMLImageElement = dom.window.HTMLImageElement;
globalThis.Element = dom.window.Element;
globalThis.Node = dom.window.Node;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.ResizeObserver = class { constructor(callback) { this.callback = callback; } observe() { this.callback([]); } disconnect() {} };
globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

const originalRect = dom.window.HTMLElement.prototype.getBoundingClientRect;
dom.window.HTMLElement.prototype.getBoundingClientRect = function () {
  if (this.classList?.contains('gs-zoom-stage')) {
    return { left: 0, top: 0, right: 500, bottom: 300, width: 500, height: 300, x: 0, y: 0 };
  }
  if (this.tagName === 'IMG' && this.parentElement?.classList?.contains('gs-zoom-content')) {
    const parent = this.parentElement;
    const left = Number.parseFloat(parent.style.left) || 0;
    const top = Number.parseFloat(parent.style.top) || 0;
    const width = Number.parseFloat(parent.style.width) || 1;
    const height = Number.parseFloat(parent.style.height) || 1;
    return { left, top, right: left + width, bottom: top + height, width, height, x: left, y: top };
  }
  return originalRect.call(this);
};

const React = (await import('react')).default;
const { createRoot } = await import('react-dom/client');
const { act } = await import('react');
const { ZoomableImagePicker } = await import(pathToFileURL(outfile).href);
const t = (key) => key;
const values = [];
const host = document.getElementById('root');
const reactRoot = createRoot(host);
function App() {
  const [point, setPoint] = React.useState({ u: 0.5, v: 0.5 });
  values.push(point);
  return React.createElement(ZoomableImagePicker, {
    mode: 'point', src: 'data:image/svg+xml,<svg/>', u: point.u, v: point.v,
    onChange: (next) => setPoint(current => ({ ...current, ...next })),
    t,
  });
}
await act(async () => { reactRoot.render(React.createElement(App)); });
const images = [...host.querySelectorAll('img')];
const hidden = images[0];
Object.defineProperty(hidden, 'naturalWidth', { value: 400, configurable: true });
Object.defineProperty(hidden, 'naturalHeight', { value: 200, configurable: true });
await act(async () => { hidden.dispatchEvent(new dom.window.Event('load', { bubbles: true })); });
const stage = host.querySelector('.gs-zoom-stage');
const click = async (x, y) => {
  await act(async () => {
    stage.dispatchEvent(new dom.window.MouseEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, button: 0 }));
    stage.dispatchEvent(new dom.window.MouseEvent('pointerup', { bubbles: true, clientX: x, clientY: y, button: 0 }));
  });
};
await click(250, 150);
console.log('center click', values.at(-1));
await click(0, 25);
console.log('top-left click', values.at(-1));
await click(500, 275);
console.log('bottom-right click', values.at(-1));
const zoomIn = [...host.querySelectorAll('button')].find(button => button.getAttribute('aria-label') === 'image.zoomIn');
await act(async () => { zoomIn.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })); });
console.log('zoom level', host.querySelector('.gs-zoom-level')?.textContent);
await click(250, 150);
console.log('center after zoom', values.at(-1));
const full = [...host.querySelectorAll('button')].find(button => button.getAttribute('aria-label') === 'image.fullscreen');
await act(async () => { full.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })); });
console.log('fullscreen modal', Boolean(host.querySelector('.gs-modal-fullscreen')));
const ok = Math.abs(values.at(-1).u - 0.5) < 1e-6 && Boolean(host.querySelector('.gs-modal-fullscreen'));
console.log('ok', ok);
await act(async () => { reactRoot.unmount(); });
fs.rmSync(outfile, { force: true });
if (!ok) process.exitCode = 1;
