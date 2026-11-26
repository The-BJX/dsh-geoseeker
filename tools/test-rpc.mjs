import { NodeRegistry } from '../src/host/registry.js';
import { CaseStore } from '../src/host/store.js';
import { ensureLayout } from '../src/host/paths.js';
import { createGeoseekerRpc } from '../src/host/rpc.js';
import { registerTools } from '../src/host/tools.js';

const config = { dataDir: new URL('../.test-data', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') };
const registry = new NodeRegistry(config);
await registry.reload();
const layout = ensureLayout(config);
const store = new CaseStore(layout, registry);
store.ensureDemo();
const rpc = createGeoseekerRpc({ registry, store, layout, config });
const boot = await rpc('bootstrap', {});
console.log('bootstrap cases', boot.value.cases.map(c => c.id));
const loaded = await rpc('load', { id: 'demo-eiffel' });
console.log('load', loaded.ok, loaded.value.graph.nodes.length);
const run = await rpc('run', { id: 'demo-eiffel' });
console.log('run', run.ok, run.value.run.ok, run.value.run.answers);
const docs = await rpc('docs', { topic: 'overview' });
console.log('docs chars', docs.value.markdown.length);

const defs = [];
registerTools({ tools: { register: def => { defs.push(def); return () => {}; } } }, { registry, store, layout, config });
console.log('tools', defs.map(def => def.name));
const edit = defs.find(def => def.name === 'geoseeker_edit');
const created = await edit.execute({ case: 'demo-eiffel', operations: [
  { op: 'add_node', type: 'constant', params: { valueType: 'Number', value: 12 }, id: 'constant_test' },
] }, {});
console.log('edit', created);
const read = defs.find(def => def.name === 'geoseeker_case').execute({ action: 'read', id: 'demo-eiffel' }, {});
console.log('read chars', (await read).length);
