/** Build the single-file browser bundle the DSH module loader expects. */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const outfile = path.join(root, 'tools', '.client.cjs');

await build({
  entryPoints: [path.join(root, 'src', 'client', 'index.tsx')],
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: 'es2020',
  jsx: 'transform',
  jsxFactory: 'React.createElement',
  jsxFragment: 'React.Fragment',
  external: ['react'],
  loader: { '.css': 'text' },
  banner: { js: 'const React = require("react");' },
  outfile,
  logLevel: 'info',
});

const code = fs.readFileSync(outfile, 'utf8');
const wrapped = `window.__ModuleLoader__.load({
  id: ${JSON.stringify(pkg.name)},
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
${code}
    return module.exports;
  }
});
`;
fs.writeFileSync(path.join(root, 'client.js'), wrapped, 'utf8');
fs.rmSync(outfile, { force: true });
console.log(`wrote client.js (${wrapped.length} bytes)`);
