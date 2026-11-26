/** Model-facing GeoSeeker tools: inspect nodes, edit a case, run it, and grow the library. */
import fs from 'node:fs';
import path from 'node:path';
import { evaluateGraph, makeNode, validateGraph } from './graph.js';
import { errorMessage, isRecord, nowIso, randomId, writeText } from './util.js';
import { AUTHORING, OVERVIEW, SECURITY, catalogDoc, nodeDoc, typesDoc } from './docs.js';

const NODE_ID = /^[a-z][a-z0-9_]{1,63}$/;
const NODE_REF = /^[A-Za-z0-9_-]{1,64}$/;

function asText(value) {
  return typeof value === 'string' ? value : JSON.stringify(value, null, 2);
}

/** Build a raw ToolDefinition without a build-time dependency on the tools package. */
function tool({ name, description, parameters, timeoutMs, execute }) {
  const required = Object.entries(parameters)
    .filter(([, schema]) => schema.required === true)
    .map(([key]) => key);
  const properties = {};
  for (const [key, schema] of Object.entries(parameters)) {
    const { required: _required, ...rest } = schema;
    properties[key] = rest;
  }
  return {
    name,
    description,
    parameters: { type: 'object', properties, required, additionalProperties: false },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: String(value) }],
    },
    ...(timeoutMs ? { timeoutMs } : {}),
    async execute(args) {
      return String(await execute(args));
    },
  };
}

function caseOrDefault(store, requested) {
  if (requested) return store.load(String(requested));
  const cases = store.list();
  if (cases.length === 0) return undefined;
  return store.load(cases[0].id);
}

function summarizeGraph(graph) {
  const nodes = graph.nodes.map(node => {
    const def = node.type;
    return { id: node.id, type: def, x: node.x, y: node.y, params: node.params };
  });
  return {
    id: graph.id,
    title: graph.title,
    rev: graph.rev,
    updatedAt: graph.updatedAt,
    nodes,
    edges: graph.edges,
    lastRun: graph.lastRun ? {
      at: graph.lastRun.at,
      ok: graph.lastRun.ok,
      partial: graph.lastRun.partial,
      answers: graph.lastRun.answers,
    } : null,
  };
}

function applyOperations(graph, registry, operations) {
  const working = JSON.parse(JSON.stringify(graph));
  const created = [];
  for (const rawOp of operations) {
    if (!isRecord(rawOp)) throw new Error('every operation must be an object');
    const op = String(rawOp.op ?? '');
    if (op === 'add_node') {
      const def = registry.node(String(rawOp.type ?? ''));
      if (!def) throw new Error(`unknown node type "${rawOp.type}"`);
      const id = rawOp.id === undefined ? randomId('n') : String(rawOp.id);
      if (!NODE_REF.test(id)) throw new Error(`invalid node id "${id}"`);
      if (working.nodes.some(node => node.id === id)) throw new Error(`node "${id}" already exists`);
      const position = {
        x: Number.isFinite(rawOp.x) ? rawOp.x : 100 + (working.nodes.length % 4) * 260,
        y: Number.isFinite(rawOp.y) ? rawOp.y : 120 + Math.floor(working.nodes.length / 4) * 180,
      };
      const node = makeNode(def, position, isRecord(rawOp.params) ? rawOp.params : {});
      node.id = id;
      if (typeof rawOp.title === 'string' && rawOp.title) node.title = rawOp.title;
      working.nodes.push(node);
      created.push({ op: 'add_node', id, type: node.type });
    } else if (op === 'update_node') {
      const node = working.nodes.find(item => item.id === String(rawOp.id ?? ''));
      if (!node) throw new Error(`unknown node "${rawOp.id}"`);
      if (isRecord(rawOp.params)) node.params = { ...(node.params ?? {}), ...rawOp.params };
      if (Number.isFinite(rawOp.x)) node.x = rawOp.x;
      if (Number.isFinite(rawOp.y)) node.y = rawOp.y;
      if (typeof rawOp.title === 'string') node.title = rawOp.title;
      created.push({ op: 'update_node', id: node.id });
    } else if (op === 'remove_node') {
      const id = String(rawOp.id ?? '');
      const before = working.nodes.length;
      working.nodes = working.nodes.filter(node => node.id !== id);
      if (working.nodes.length === before) throw new Error(`unknown node "${id}"`);
      working.edges = working.edges.filter(edge => edge.from.node !== id && edge.to.node !== id);
      created.push({ op: 'remove_node', id });
    } else if (op === 'connect') {
      const from = rawOp.from;
      const to = rawOp.to;
      if (!isRecord(from) || !isRecord(to)) throw new Error('connect needs from and to objects');
      const fromNode = working.nodes.find(node => node.id === String(from.node));
      const toNode = working.nodes.find(node => node.id === String(to.node));
      if (!fromNode) throw new Error(`unknown from node "${from.node}"`);
      if (!toNode) throw new Error(`unknown to node "${to.node}"`);
      const fromDef = registry.node(fromNode.type);
      const toDef = registry.node(toNode.type);
      if (!fromDef || !toDef) throw new Error('edge endpoints have unknown node types');
      const output = fromDef.outputs.find(port => port.name === from.port);
      const input = toDef.inputs.find(port => port.name === to.port);
      if (!output) throw new Error(`unknown output "${from.node}.${from.port}"`);
      if (!input) throw new Error(`unknown input "${to.node}.${to.port}"`);
      const occupied = working.edges.filter(edge => edge.to.node === to.node && edge.to.port === to.port);
      if (!input.multi && occupied.length > 0) throw new Error(`input "${to.node}.${to.port}" already has an edge; disconnect it first`);
      const id = rawOp.id === undefined ? randomId('e') : String(rawOp.id);
      if (working.edges.some(edge => edge.id === id)) throw new Error(`edge "${id}" already exists`);
      working.edges.push({
        id,
        from: { node: fromNode.id, port: output.name },
        to: { node: toNode.id, port: input.name },
      });
      created.push({ op: 'connect', id, from: `${fromNode.id}.${output.name}`, to: `${toNode.id}.${input.name}` });
    } else if (op === 'disconnect') {
      let removed = 0;
      if (rawOp.id !== undefined) {
        removed = working.edges.filter(edge => edge.id === String(rawOp.id)).length;
        working.edges = working.edges.filter(edge => edge.id !== String(rawOp.id));
      } else if (isRecord(rawOp.from) && isRecord(rawOp.to)) {
        const before = working.edges.length;
        working.edges = working.edges.filter(edge =>
          !(edge.from.node === rawOp.from.node && edge.from.port === rawOp.from.port
            && edge.to.node === rawOp.to.node && edge.to.port === rawOp.to.port));
        removed = before - working.edges.length;
      } else {
        throw new Error('disconnect needs an id or from/to');
      }
      if (removed === 0) throw new Error('no matching edge');
      created.push({ op: 'disconnect', removed });
    } else if (op === 'move_node') {
      const node = working.nodes.find(item => item.id === String(rawOp.id ?? ''));
      if (!node) throw new Error(`unknown node "${rawOp.id}"`);
      if (!Number.isFinite(rawOp.x) || !Number.isFinite(rawOp.y)) throw new Error('move_node needs numeric x and y');
      node.x = rawOp.x;
      node.y = rawOp.y;
      created.push({ op: 'move_node', id: node.id });
    } else if (op === 'set_title') {
      if (typeof rawOp.title !== 'string' || !rawOp.title.trim()) throw new Error('set_title needs a title');
      working.title = rawOp.title.trim().slice(0, 120);
      created.push({ op: 'set_title' });
    } else {
      throw new Error(`unknown operation "${op}"`);
    }
  }
  return { graph: working, created };
}

function formatRun(graph, run, includeOutputs) {
  const lines = [];
  lines.push(`# Run · ${graph.title} (${graph.id})`);
  lines.push('');
  lines.push(`Status: ${run.ok ? 'ok' : run.partial ? 'partial' : 'failed'}${run.aborted ? ' (cancelled)' : ''}`);
  lines.push(`Duration: ${run.durationMs} ms`);
  const states = Array.isArray(run.nodeStates) ? run.nodeStates : [];
  const okCount = states.filter(state => state.status === 'ok').length;
  const errorCount = states.filter(state => state.status === 'error').length;
  const blockedCount = states.filter(state => state.status === 'blocked').length;
  lines.push(`Nodes: ${okCount} ok, ${errorCount} error, ${blockedCount} blocked`);
  if (Array.isArray(run.answers) && run.answers.length > 0) {
    lines.push('', '## Answers');
    for (const answer of run.answers) {
      const label = answer.label ? ` — ${answer.label}` : '';
      const alt = typeof answer.alt === 'number' ? `, ${answer.alt} m` : '';
      lines.push(`- ${answer.lat.toFixed(6)}, ${answer.lon.toFixed(6)}${alt}${label}  (node ${answer.nodeId})`);
    }
  }
  const interesting = states.filter(state => state.status === 'ok' && state.outputs && (
    'sun' in state.outputs || 'pose' in state.outputs || 'position' in state.outputs
    || 'bearing' in state.outputs || 'end' in state.outputs));
  if (interesting.length > 0) {
    lines.push('', '## Computed');
    for (const state of interesting) {
      const outputs = state.outputs;
      if (outputs.sun) {
        lines.push(`- sun · ${state.id}: azimuth ${outputs.sun.azimuthDeg?.toFixed(2)}°, altitude ${outputs.sun.altitudeDeg?.toFixed(2)}°, shadow ${outputs.sun.shadowAzimuthDeg?.toFixed(2)}°`);
      }
      if (outputs.pose) {
        lines.push(`- resect · ${state.id}: ${outputs.pose.position?.lat?.toFixed(6)}, ${outputs.pose.position?.lon?.toFixed(6)}; yaw ${outputs.pose.yawDeg?.toFixed(2)}°; RMS ${outputs.pose.rmsDeg?.toFixed(3)}° / ${outputs.pose.rmsM?.toFixed(1)} m`);
      }
      if (outputs.bearing) {
        lines.push(`- bearing · ${state.id}: ${outputs.bearing.deg?.toFixed(2)}° (${outputs.bearing.rangeM?.toFixed(1)} m)`);
      }
      if (outputs.end) {
        lines.push(`- destination · ${state.id}: ${outputs.end.lat?.toFixed(6)}, ${outputs.end.lon?.toFixed(6)}`);
      }
    }
  }
  if (Array.isArray(run.errors) && run.errors.length > 0) {
    lines.push('', '## Errors');
    for (const error of run.errors) {
      lines.push(`- ${error.nodeId ?? 'graph'}: ${String(error.message).split(/\r?\n/).slice(0, 6).join(' ')}`);
    }
  }
  if (Array.isArray(run.warnings) && run.warnings.length > 0) {
    lines.push('', '## Warnings');
    for (const warning of run.warnings) lines.push(`- ${warning}`);
  }
  if (includeOutputs) {
    const full = states.map(state => ({ id: state.id, status: state.status, outputs: state.outputs, error: state.error }));
    const text = JSON.stringify(full, null, 2);
    lines.push('', '## Full outputs', '', '```json', text.length > 30000 ? `${text.slice(0, 30000)}\n… truncated` : text, '```');
  }
  return lines.join('\n');
}

/**
 * Register the GeoSeeker tools on `ctx.tools`.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {{ registry: import('./registry.js').NodeRegistry, store: import('./store.js').CaseStore, layout: object, config: object }} services
 */
export function registerTools(ctx, services) {
  const { registry, store, layout, config } = services;

  ctx.tools.register(tool({
    name: 'geoseeker_nodes',
    description: 'List GeoSeeker node types with their ports, parameters, and UI views. Use geoseeker_docs to read the authoring guide before writing a custom Python node.',
    parameters: {
      query: { type: 'string', description: 'Optional case-insensitive filter over id, title, and description.' },
    },
    timeoutMs: 30000,
    async execute(args) {
      const query = String(args.query ?? '').trim().toLowerCase();
      const nodes = registry.nodes.filter(node => !query
        || `${node.id} ${node.title.en} ${node.title.zh} ${node.description.en}`.toLowerCase().includes(query));
      const lines = ['# GeoSeeker nodes', ''];
      for (const node of nodes) {
        lines.push(`## \`${node.id}\` — ${node.title.en}`, '', node.description.en, '');
        lines.push(`Inputs: ${node.inputs.map(port => `${port.name}: ${port.type}${port.multi ? '[]' : ''}${port.required ? '' : '?'}`).join(', ') || '—'}`);
        lines.push(`Outputs: ${node.outputs.map(port => `${port.name}: ${port.type}`).join(', ') || '—'}`);
        lines.push(`Params: ${node.params.map(param => `${param.name}: ${param.type}${param.default !== undefined ? ` = ${JSON.stringify(param.default)}` : ''}`).join(', ') || '—'}`);
        lines.push(`UI: ${node.ui.view}${node.source === 'custom' ? ' (custom)' : ''}`, '');
      }
      if (registry.errors.length > 0) {
        lines.push('## Registry diagnostics', '');
        for (const error of registry.errors) lines.push(`- ${error}`);
      }
      lines.push(`Node directory: \`${layout.nodes}\``);
      return lines.join('\n');
    },
  }));

  ctx.tools.register(tool({
    name: 'geoseeker_case',
    description: 'List, read, create, rename, or delete GeoSeeker cases. A case is one node graph plus its saved run.',
    parameters: {
      action: { type: 'string', enum: ['list', 'read', 'create', 'rename', 'delete'], required: true, description: 'The case operation.' },
      id: { type: 'string', description: 'Case id for read, rename, or delete.' },
      title: { type: 'string', description: 'Title for create or rename.' },
    },
    timeoutMs: 30000,
    async execute(args) {
      const action = String(args.action);
      if (action === 'list') {
        const cases = store.list();
        if (cases.length === 0) return 'No GeoSeeker cases yet. Create one with action "create".';
        return ['# GeoSeeker cases', '', ...cases.map(item => `- \`${item.id}\` — ${item.title} (rev ${item.rev}, ${item.nodeCount} nodes, ${item.answers} answers)`)].join('\n');
      }
      if (action === 'create') {
        const graph = store.create(String(args.title ?? 'Untitled case'));
        return `Created case \`${graph.id}\` (${graph.title}). Add nodes with geoseeker_edit.`;
      }
      const id = String(args.id ?? '');
      if (!id) return 'This action needs a case id.';
      if (action === 'read') {
        const graph = store.load(id);
        if (!graph) return `No case "${id}".`;
        const text = JSON.stringify(summarizeGraph(graph), null, 2);
        return `${text.length > 30000 ? `${text.slice(0, 30000)}\n… truncated` : text}\n\nUse geoseeker_run to compute it.`;
      }
      if (action === 'rename') {
        const result = store.rename(id, args.title);
        if (!result) return `No case "${id}".`;
        if (result.ok === false) return `Rename failed: ${result.errors?.join('; ')}`;
        return `Renamed \`${id}\` to "${result.title}".`;
      }
      if (action === 'delete') {
        return store.remove(id) ? `Deleted case \`${id}\`.` : `No case "${id}".`;
      }
      return `Unknown action "${action}".`;
    },
  }));

  ctx.tools.register(tool({
    name: 'geoseeker_edit',
    description: 'Edit a GeoSeeker case atomically: add/update/remove nodes, connect ports, disconnect edges, move nodes, or retitle the graph. Save fails if any operation is invalid, so a batch either applies completely or not at all.',
    parameters: {
      case: { type: 'string', description: 'Case id. Omit to use the most recently updated case.' },
      operations: {
        type: 'array',
        required: true,
        description: 'Ordered operations, for example [{"op":"add_node","type":"map_point","params":{"lat":48.8584,"lon":2.2945}},{"op":"connect","from":{"node":"n_1","port":"point"},"to":{"node":"n_2","port":"place"}}].',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            op: { type: 'string', enum: ['add_node', 'update_node', 'remove_node', 'connect', 'disconnect', 'move_node', 'set_title'] },
            id: { type: 'string' },
            type: { type: 'string' },
            title: { type: 'string' },
            x: { type: 'number' },
            y: { type: 'number' },
            params: { type: 'object', additionalProperties: true },
            from: { type: 'object', additionalProperties: true },
            to: { type: 'object', additionalProperties: true },
          },
          required: ['op'],
        },
      },
    },
    timeoutMs: 30000,
    async execute(args) {
      const graph = caseOrDefault(store, args.case);
      if (!graph) return 'No case found. Create one with geoseeker_case action "create".';
      if (!Array.isArray(args.operations) || args.operations.length === 0) return 'operations must be a non-empty array.';
      let result;
      try {
        result = applyOperations(graph, registry, args.operations);
      } catch (error) {
        return `Edit rejected: ${errorMessage(error)}`;
      }
      const check = validateGraph(result.graph, registry);
      if (!check.ok) {
        return ['Edit rejected by graph validation:', ...check.errors.map(error => `- ${error}`)].join('\n');
      }
      const saved = store.save(result.graph, { baseRev: graph.rev });
      if (saved.conflict) return 'Edit rejected: the case changed while this batch was prepared. Read it again.';
      if (!saved.ok) return ['Edit rejected:', ...(saved.errors ?? []).map(error => `- ${error}`)].join('\n');
      const lines = [`Applied ${result.created.length} operation(s) to \`${graph.id}\` (rev ${saved.graph.rev}).`];
      for (const change of result.created) lines.push(`- ${JSON.stringify(change)}`);
      if (check.warnings.length > 0) {
        lines.push('', 'Still unconnected:');
        for (const warning of check.warnings) lines.push(`- ${warning}`);
      }
      return lines.join('\n');
    },
  }));

  ctx.tools.register(tool({
    name: 'geoseeker_run',
    description: 'Run one GeoSeeker case graph through its Python nodes. Returns node statuses, answers, and solver diagnostics. A node script runs local Python with the user\'s privileges.',
    parameters: {
      case: { type: 'string', description: 'Case id. Omit to use the most recently updated case.' },
      includeOutputs: { type: 'boolean', description: 'Include the full per-node output JSON (bounded).' },
    },
    timeoutMs: 120000,
    async execute(args, exec) {
      const graph = caseOrDefault(store, args.case);
      if (!graph) return 'No case found. Create one with geoseeker_case action "create".';
      const run = await evaluateGraph(graph, registry, {
        signal: exec?.signal,
        timeoutMs: Number(config.runTimeoutMs) || 20000,
        python: registry.python,
        layout,
      });
      const lastRun = {
        at: nowIso(),
        ok: run.ok,
        partial: run.partial === true,
        aborted: run.aborted === true,
        durationMs: run.durationMs,
        nodeStates: run.nodeStates,
        answers: run.answers,
        errors: run.errors,
        warnings: run.warnings,
      };
      store.saveRun(graph.id, lastRun);
      return formatRun(graph, lastRun, args.includeOutputs === true);
    },
  }));

  ctx.tools.register(tool({
    name: 'geoseeker_node_write',
    description: 'Read, create, replace, or delete a Python node script in the GeoSeeker node library. Writing validates the manifest immediately and rolls back on a new syntax or manifest error. Node code executes locally when a graph runs.',
    parameters: {
      action: { type: 'string', enum: ['read', 'write', 'delete'], required: true, description: 'Operation.' },
      id: { type: 'string', required: true, description: 'snake_case node id; the script is saved as <id>.py.' },
      source: { type: 'string', description: 'Complete Python source for write.' },
      overwrite: { type: 'boolean', description: 'Replace an existing custom node. Without it, writing over an existing file is refused.' },
    },
    timeoutMs: 60000,
    async execute(args) {
      const id = String(args.id);
      if (!NODE_ID.test(id)) return 'Node id must be lowercase snake_case (2–64 characters).';
      const file = path.join(layout.nodes, `${id}.py`);
      const node = registry.node(id);
      if (args.action === 'read') {
        try {
          return fs.readFileSync(file, 'utf8');
        } catch {
          return `No node script at ${file}.`;
        }
      }
      if (args.action === 'delete') {
        if (!node) return `No node "${id}".`;
        if (node.source === 'builtin') return `"${id}" is a built-in node; edit it or create a different custom node.`;
        fs.unlinkSync(file);
        await registry.reload();
        return `Deleted custom node "${id}".`;
      }
      if (args.action !== 'write') return `Unknown action "${args.action}".`;
      const source = String(args.source ?? '');
      if (source.length < 20) return 'source is missing or too short.';
      if (source.length > 256 * 1024) return 'source is larger than 256 KiB.';
      if (fs.existsSync(file) && args.overwrite !== true) {
        return `"${id}" already exists. Pass overwrite: true to replace it, or read it first.`;
      }
      const previous = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : undefined;
      const previousErrors = new Set(registry.errors);
      writeText(file, source.endsWith('\n') ? source : `${source}\n`);
      await registry.reload();
      const newErrors = registry.errors.filter(error => !previousErrors.has(error));
      const relevant = newErrors.filter(error => error.includes(`${id}.py`) || error.includes(`"${id}"`) || error.startsWith(`${id}:`));
      if (relevant.length > 0) {
        if (previous === undefined) fs.unlinkSync(file);
        else writeText(file, previous);
        await registry.reload();
        return ['Write rejected; the previous library was restored:', ...relevant.map(error => `- ${error}`)].join('\n');
      }
      const saved = registry.node(id);
      if (!saved) return `Wrote ${file}, but the registry did not load node "${id}".`;
      return `Saved node "${id}" (${saved.title.en}). Inputs: ${saved.inputs.map(port => port.name).join(', ') || '—'}; outputs: ${saved.outputs.map(port => port.name).join(', ') || '—'}.`;
    },
  }));

  ctx.tools.register(tool({
    name: 'geoseeker_docs',
    description: 'Read GeoSeeker documentation: architecture, value types, node authoring, the complete node catalogue, the execution model, or one node reference.',
    parameters: {
      topic: { type: 'string', enum: ['overview', 'types', 'authoring', 'catalog', 'security'], description: 'Document to read; defaults to overview.' },
      node: { type: 'string', description: 'Read one node reference instead of a topic.' },
    },
    timeoutMs: 30000,
    async execute(args) {
      if (args.node) {
        const node = registry.node(String(args.node));
        return node ? nodeDoc(node) : `No node type "${args.node}".`;
      }
      switch (args.topic) {
        case 'types': return typesDoc([...registry.types.values()]);
        case 'authoring': return AUTHORING;
        case 'catalog': return catalogDoc(registry.nodes);
        case 'security': return SECURITY;
        default: return OVERVIEW;
      }
    },
  }));
}
