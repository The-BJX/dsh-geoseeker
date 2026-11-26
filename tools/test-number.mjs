import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const out = path.join(root, 'tools', '.num-test.cjs');
await build({
  entryPoints: [path.join(root, 'tools', 'num-entry.tsx')],
  bundle: true, format: 'cjs', platform: 'node', target: 'es2020',
  jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment',
  external: ['react'], banner: { js: 'const React = require("react");' }, outfile: out, logLevel: 'silent',
});
const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'http://x/' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const React = (await import('react')).default;
const { createRoot } = await import('react-dom/client');
const { act } = await import('react');
const { DraftNumberInput } = await import(pathToFileURL(out).href);
const host = document.getElementById('root');
const reactRoot = createRoot(host);
function App() {
  const [value, setValue] = React.useState(10);
  globalThis.__value = value;
  return React.createElement(DraftNumberInput, { value, onChange: setValue, min: -180, max: 180 });
}
await act(async () => { reactRoot.render(React.createElement(App)); });
const input = host.querySelector('input');
const setValue = async value => {
  await act(async () => {
    const setter = Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, value);
    input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  });
};
await setValue('-');
console.log('minus draft:', JSON.stringify(input.value), globalThis.__value);
await setValue('-12');
console.log('minus twelve:', JSON.stringify(input.value), globalThis.__value);
await setValue('-12.5');
console.log('minus twelve point five:', JSON.stringify(input.value), globalThis.__value);
await act(async () => { reactRoot.unmount(); });
