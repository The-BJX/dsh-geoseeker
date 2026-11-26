import { NodeRegistry } from '../src/host/registry.js';
import { CaseStore } from '../src/host/store.js';
import { ensureLayout } from '../src/host/paths.js';
import { evaluateGraph } from '../src/host/graph.js';

const config = { dataDir: new URL('../.test-data', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') };
const registry = new NodeRegistry(config);
const snapshot = await registry.reload();
console.log('python', snapshot.python);
console.log('nodes', snapshot.nodes.map(node => `${node.id}:${node.ui.view}`).join(', '));
console.log('types', snapshot.types.length);
if (snapshot.errors.length) console.log('errors', snapshot.errors);
const layout = ensureLayout(config);
const store = new CaseStore(layout, registry);
const demo = store.ensureDemo() ?? store.load('demo-eiffel');
console.log('demo', demo?.id, demo?.nodes.length, demo?.edges.length);
if (demo) {
  const result = await evaluateGraph(demo, registry, { timeoutMs: 20000, python: registry.python, layout });
  console.log('run', JSON.stringify(result, null, 2).slice(0, 4000));
}
