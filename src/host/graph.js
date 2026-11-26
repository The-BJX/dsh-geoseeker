/** GeoSeeker graph model: validation, topological evaluation, and parameter defaults. */
import path from 'node:path';
import { isRecord, nowIso, randomId } from './util.js';
import { isAssignable, validateValue } from './types.js';
import { runPythonJson } from './python.js';

const NODE_ID = /^[A-Za-z0-9_-]{1,64}$/;

/** A fresh empty graph document. */
export function createGraph(title, id) {
  const at = nowIso();
  return {
    version: 1,
    id,
    title,
    createdAt: at,
    updatedAt: at,
    rev: 0,
    view: { x: 40, y: 40, zoom: 1 },
    nodes: [],
    edges: [],
    lastRun: null,
  };
}

/** Clone JSON-safe data. */
function clone(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

/** Validate graph shape and port compatibility. */
export function validateGraph(graph, registry) {
  const errors = [];
  const warnings = [];
  if (!isRecord(graph)) return { ok: false, errors: ['graph must be an object'], warnings };
  if (!Array.isArray(graph.nodes)) errors.push('graph.nodes must be an array');
  if (!Array.isArray(graph.edges)) errors.push('graph.edges must be an array');
  if (errors.length > 0) return { ok: false, errors, warnings };

  const nodeMap = new Map();
  for (const node of graph.nodes) {
    if (!isRecord(node) || !NODE_ID.test(String(node.id ?? ''))) {
      errors.push(`invalid node id ${JSON.stringify(node?.id)}`);
      continue;
    }
    if (nodeMap.has(node.id)) errors.push(`duplicate node id "${node.id}"`);
    nodeMap.set(node.id, node);
    const def = registry.node(String(node.type ?? ''));
    if (!def) errors.push(`node "${node.id}" has unknown type "${node.type}"`);
    if (node.params !== undefined && !isRecord(node.params)) errors.push(`node "${node.id}" params must be an object`);
  }

  const edgeIds = new Set();
  const incoming = new Map();
  for (const edge of graph.edges) {
    if (!isRecord(edge) || typeof edge.id !== 'string' || edge.id.length === 0) {
      errors.push('every edge needs a string id');
      continue;
    }
    if (edgeIds.has(edge.id)) errors.push(`duplicate edge id "${edge.id}"`);
    edgeIds.add(edge.id);
    const from = edge.from;
    const to = edge.to;
    if (!isRecord(from) || !isRecord(to)) {
      errors.push(`edge "${edge.id}" needs from/to objects`);
      continue;
    }
    const fromNode = nodeMap.get(String(from.node));
    const toNode = nodeMap.get(String(to.node));
    if (!fromNode) errors.push(`edge "${edge.id}" starts at unknown node "${from.node}"`);
    if (!toNode) errors.push(`edge "${edge.id}" ends at unknown node "${to.node}"`);
    if (!fromNode || !toNode) continue;
    const fromDef = registry.node(String(fromNode.type));
    const toDef = registry.node(String(toNode.type));
    if (!fromDef || !toDef) continue;
    const output = fromDef.outputs.find(port => port.name === from.port);
    const input = toDef.inputs.find(port => port.name === to.port);
    if (!output) errors.push(`edge "${edge.id}" uses unknown output "${from.node}.${from.port}"`);
    if (!input) errors.push(`edge "${edge.id}" uses unknown input "${to.node}.${to.port}"`);
    if (!output || !input) continue;
    if (!isAssignable(output.type, input.type, registry.types)) {
      errors.push(`edge "${edge.id}" type mismatch: ${output.type} 鈫?${input.type} (${from.node}.${from.port} 鈫?${to.node}.${to.port})`);
    }
    const key = `${to.node}\u0000${to.port}`;
    const list = incoming.get(key) ?? [];
    list.push(edge);
    incoming.set(key, list);
    if (!input.multi && list.length > 1) {
      errors.push(`input "${to.node}.${to.port}" accepts one edge but has ${list.length}`);
    }
  }

  // Missing required inputs are warnings: an incomplete draft is still saveable.
  for (const node of graph.nodes) {
    const def = registry.node(String(node.type));
    if (!def) continue;
    for (const input of def.inputs) {
      const count = incoming.get(`${node.id}\u0000${input.name}`)?.length ?? 0;
      if (count === 0 && input.required) {
        warnings.push(`${def.title.en}: input "${input.label.en}" is not connected`);
      }
    }
  }

  if (errors.length === 0) {
    const cycle = findCycle(graph);
    if (cycle) errors.push(`graph contains a cycle: ${cycle.join(' 鈫?')}`);
  }
  return { ok: errors.length === 0, errors, warnings };
}

/** Return one cycle path, or undefined for a DAG. */
function findCycle(graph) {
  const out = new Map();
  for (const edge of graph.edges) {
    const list = out.get(edge.from.node) ?? [];
    list.push(edge.to.node);
    out.set(edge.from.node, list);
  }
  const state = new Map();
  const stack = [];
  const visit = id => {
    const mark = state.get(id);
    if (mark === 1) {
      const start = stack.indexOf(id);
      return [...stack.slice(start), id];
    }
    if (mark === 2) return undefined;
    state.set(id, 1);
    stack.push(id);
    for (const next of out.get(id) ?? []) {
      const cycle = visit(next);
      if (cycle) return cycle;
    }
    stack.pop();
    state.set(id, 2);
    return undefined;
  };
  for (const node of graph.nodes) {
    const cycle = visit(node.id);
    if (cycle) return cycle;
  }
  return undefined;
}

/** Kahn topological order, or undefined when a cycle slipped past validation. */
function topoOrder(graph) {
  const indegree = new Map(graph.nodes.map(node => [node.id, 0]));
  const out = new Map(graph.nodes.map(node => [node.id, []]));
  for (const edge of graph.edges) {
    indegree.set(edge.to.node, (indegree.get(edge.to.node) ?? 0) + 1);
    out.get(edge.from.node)?.push(edge.to.node);
  }
  const queue = [...indegree.entries()].filter(([, count]) => count === 0).map(([id]) => id);
  const order = [];
  while (queue.length > 0) {
    const id = queue.shift();
    order.push(id);
    for (const next of out.get(id) ?? []) {
      indegree.set(next, indegree.get(next) - 1);
      if (indegree.get(next) === 0) queue.push(next);
    }
  }
  return order.length === graph.nodes.length ? order : undefined;
}

/**
 * Resolve one node's effective parameter object.
 * @returns {{ params: Record<string, unknown>, errors: string[] }}
 */
export function effectiveParams(def, stored = {}) {
  const params = {};
  const errors = [];
  for (const param of def.params) {
    let value = stored[param.name];
    if (value === undefined) value = clone(param.default);
    if (value === undefined) {
      if (param.required) errors.push(`parameter "${param.label.en}" is required`);
      continue;
    }
    if (value === null && !param.required) {
      params[param.name] = null;
      continue;
    }
    if (param.type === 'number' || param.type === 'integer') {
      const number = typeof value === 'number' ? value : Number(value);
      if (!Number.isFinite(number)) {
        errors.push(`parameter "${param.label.en}" must be a number`);
        continue;
      }
      if (param.type === 'integer' && !Number.isInteger(number)) {
        errors.push(`parameter "${param.label.en}" must be an integer`);
        continue;
      }
      if (param.min !== undefined && number < param.min) errors.push(`parameter "${param.label.en}" is below ${param.min}`);
      if (param.max !== undefined && number > param.max) errors.push(`parameter "${param.label.en}" is above ${param.max}`);
      params[param.name] = number;
    } else if (param.type === 'boolean') {
      if (typeof value !== 'boolean') {
        errors.push(`parameter "${param.label.en}" must be a boolean`);
        continue;
      }
      params[param.name] = value;
    } else if (param.type === 'enum') {
      if (!param.options?.includes(String(value))) {
        errors.push(`parameter "${param.label.en}" must be one of ${param.options?.join(', ')}`);
        continue;
      }
      params[param.name] = String(value);
    } else if (param.type === 'json') {
      if (typeof value === 'string') {
        try { params[param.name] = JSON.parse(value); } catch { errors.push(`parameter "${param.label.en}" is not valid JSON`); }
      } else {
        params[param.name] = value;
      }
    } else {
      params[param.name] = String(value);
    }
  }
  return { params, errors };
}

/** Compact human-readable Python failure. */
function failureText(response) {
  if (response.aborted) return 'cancelled';
  if (response.timedOut) return 'timed out';
  if (response.parseError) return `invalid runner output (${response.parseError})`;
  if (response.result?.error) {
    const error = response.result.error;
    return [error.message ?? 'node failed', error.traceback ? `\n${String(error.traceback).split(/\r?\n/).slice(-8).join('\n')}` : ''].join('');
  }
  if (response.error) return response.error;
  const stderr = response.stderr.trim();
  return stderr ? stderr.split(/\r?\n/).slice(-12).join('\n') : `Python exited with code ${response.code}`;
}

/**
 * Evaluate one graph in topological order.
 * @param {object} graph
 * @param {import('./registry.js').NodeRegistry} registry
 * @param {{ signal?: AbortSignal, timeoutMs?: number, python?: { command: string }, layout?: object }} options
 */
export async function evaluateGraph(graph, registry, options = {}) {
  const started = Date.now();
  const check = validateGraph(graph, registry);
  if (!check.ok) {
    return {
      ok: false,
      errors: check.errors,
      warnings: check.warnings,
      nodeStates: [],
      answers: [],
      durationMs: Date.now() - started,
    };
  }
  const order = topoOrder(graph);
  if (!order) {
    return { ok: false, errors: ['graph contains a cycle'], nodeStates: [], answers: [], durationMs: Date.now() - started };
  }
  const nodeMap = new Map(graph.nodes.map(node => [node.id, node]));
  const edgesByTarget = new Map();
  for (const edge of graph.edges) {
    const key = `${edge.to.node}\u0000${edge.to.port}`;
    const list = edgesByTarget.get(key) ?? [];
    list.push(edge);
    edgesByTarget.set(key, list);
  }
  const states = new Map();
  const outputs = new Map();
  const errors = [];
  const python = options.python ?? registry.python;
  const layout = options.layout ?? registry.seedInfo?.layout;
  const timeoutMs = Math.max(1000, Number(options.timeoutMs) || Number(registry.config?.runTimeoutMs) || 20000);

  const fail = (nodeId, message) => {
    states.set(nodeId, { id: nodeId, status: 'error', error: message, ms: 0 });
    errors.push({ nodeId, message });
  };

  for (const nodeId of order) {
    if (options.signal?.aborted) {
      return {
        ok: false, aborted: true, errors: [...errors, { nodeId: null, message: 'cancelled' }],
        nodeStates: [...states.values()], answers: collectAnswers(graph, states, outputs, registry),
        durationMs: Date.now() - started,
      };
    }
    const node = nodeMap.get(nodeId);
    const def = registry.node(String(node.type));
    if (!def) {
      fail(nodeId, `unknown node type "${node.type}"`);
      continue;
    }
    const inputs = {};
    let blocked;
    for (const port of def.inputs) {
      const incoming = edgesByTarget.get(`${node.id}\u0000${port.name}`) ?? [];
      if (incoming.length === 0) {
        if (port.required) {
          blocked = `missing input "${port.label.en}"`;
          break;
        }
        inputs[port.name] = port.multi ? [] : null;
        continue;
      }
      const values = [];
      for (const edge of incoming) {
        const upstream = states.get(edge.from.node);
        if (!upstream || upstream.status !== 'ok') {
          blocked = `upstream "${nodeMap.get(edge.from.node)?.type ?? edge.from.node}" did not produce a value`;
          break;
        }
        const upstreamOutputs = outputs.get(edge.from.node) ?? {};
        if (!(edge.from.port in upstreamOutputs)) {
          blocked = `upstream output "${edge.from.port}" is missing`;
          break;
        }
        const value = upstreamOutputs[edge.from.port];
        const violation = validateValue(port.type, value, registry.types);
        if (violation) {
          blocked = `input "${port.label.en}" ${violation}`;
          break;
        }
        values.push(value);
      }
      if (blocked) break;
      inputs[port.name] = port.multi ? values : values[0];
    }
    if (blocked) {
      states.set(nodeId, { id: nodeId, status: 'blocked', error: blocked, ms: 0 });
      continue;
    }
    const paramsResult = effectiveParams(def, isRecord(node.params) ? node.params : {});
    if (paramsResult.errors.length > 0) {
      fail(nodeId, paramsResult.errors.join('; '));
      continue;
    }
    if (python?.error || !python?.command) {
      fail(nodeId, python?.error ?? 'Python is unavailable');
      continue;
    }
    const nodeStarted = Date.now();
    const response = await runPythonJson({
      python: python.command,
      script: layout.runner,
      args: ['--run', layout.nodes],
      payload: {
        mode: 'run',
        nodeId: node.id,
        nodeType: node.type,
        inputs,
        params: paramsResult.params,
        context: {
          caseId: graph.id,
          caseTitle: graph.title,
          dataRoot: layout.root,
          assetsDir: layout.assets,
          nodeId: node.id,
          nowIso: nowIso(),
        },
      },
      cwd: layout.root,
      timeoutMs,
      signal: options.signal,
    });
    if (response.aborted) {
      states.set(nodeId, { id: nodeId, status: 'blocked', error: 'cancelled', ms: Date.now() - nodeStarted });
      return {
        ok: false, aborted: true, errors: [...errors, { nodeId, message: 'cancelled' }],
        nodeStates: [...states.values()], answers: collectAnswers(graph, states, outputs, registry),
        durationMs: Date.now() - started,
      };
    }
    if (response.result?.ok !== true) {
      fail(nodeId, failureText(response));
      continue;
    }
    const values = response.result.outputs;
    if (!isRecord(values)) {
      fail(nodeId, 'node returned no outputs object');
      continue;
    }
    let outputError;
    for (const port of def.outputs) {
      if (!(port.name in values)) {
        if (port.optional === true) continue;
        outputError = `missing output "${port.label.en}"`;
        break;
      }
      // Outputs of a dynamic type or Any are the node's own contract.
      const violation = validateValue(port.type, values[port.name], registry.types);
      if (violation) {
        outputError = `output "${port.label.en}" ${violation}`;
        break;
      }
    }
    if (outputError) {
      fail(nodeId, outputError);
      continue;
    }
    outputs.set(nodeId, values);
    states.set(nodeId, {
      id: nodeId,
      status: 'ok',
      outputs: values,
      ms: Date.now() - nodeStarted,
      logs: Array.isArray(response.result.logs) ? response.result.logs.slice(0, 50) : undefined,
    });
  }

  const nodeStates = [...states.values()];
  const failed = nodeStates.some(state => state.status !== 'ok');
  return {
    ok: !failed,
    partial: failed && nodeStates.some(state => state.status === 'ok'),
    errors,
    warnings: check.warnings,
    nodeStates,
    answers: collectAnswers(graph, states, outputs, registry),
    durationMs: Date.now() - started,
  };
}

/** Extract proposed answer positions from Answer nodes and the Resect position. */
function collectAnswers(graph, states, outputs, registry) {
  const answers = [];
  for (const node of graph.nodes) {
    const state = states.get(node.id);
    if (state?.status !== 'ok') continue;
    const def = registry?.node?.(node.type);
    const isAnswerNode = node.type === 'answer' || def?.outputs?.some(port => port.type === 'Answer');
    const isResection = node.type === 'resect';
    if (!isAnswerNode && !isResection) continue;
    const values = outputs.get(node.id) ?? {};
    for (const [port, value] of Object.entries(values)) {
      if (!isRecord(value)) continue;
      if (isResection && port !== 'position') continue;
      if (typeof value.lat === 'number' && typeof value.lon === 'number') {
        answers.push({
          nodeId: node.id,
          type: node.type,
          port,
          lat: value.lat,
          lon: value.lon,
          alt: typeof value.alt === 'number' ? value.alt : undefined,
          label: value.label ?? (node.type === 'answer' ? 'Answer' : undefined),
        });
      }
    }
  }
  return answers;
}

/** Return a fresh node object with defaults from its manifest. */
export function makeNode(def, position, params = {}) {
  const defaults = {};
  for (const param of def.params) {
    if (param.default !== undefined) defaults[param.name] = clone(param.default);
  }
  return {
    id: randomId('n'),
    type: def.id,
    x: Math.round(position?.x ?? 120),
    y: Math.round(position?.y ?? 120),
    params: { ...defaults, ...params },
  };
}

/** Normalize an incoming client graph without trusting its structure. */
export function normalizeGraph(raw, fallbackId) {
  const graph = createGraph(String(raw?.title ?? 'Untitled case'), String(raw?.id ?? fallbackId));
  graph.createdAt = typeof raw?.createdAt === 'string' ? raw.createdAt : graph.createdAt;
  graph.updatedAt = typeof raw?.updatedAt === 'string' ? raw.updatedAt : graph.updatedAt;
  graph.rev = Number.isInteger(raw?.rev) ? raw.rev : 0;
  graph.view = isRecord(raw?.view) ? {
    x: Number.isFinite(raw.view.x) ? raw.view.x : 40,
    y: Number.isFinite(raw.view.y) ? raw.view.y : 40,
    zoom: Number.isFinite(raw.view.zoom) ? Math.min(2.5, Math.max(0.25, raw.view.zoom)) : 1,
  } : graph.view;
  graph.nodes = Array.isArray(raw?.nodes) ? raw.nodes.filter(isRecord).map(node => ({
    id: String(node.id ?? ''),
    type: String(node.type ?? ''),
    x: Number.isFinite(node.x) ? node.x : 120,
    y: Number.isFinite(node.y) ? node.y : 120,
    params: isRecord(node.params) ? node.params : {},
    ...(typeof node.title === 'string' && node.title ? { title: node.title } : {}),
  })) : [];
  graph.edges = Array.isArray(raw?.edges) ? raw.edges.filter(isRecord).map(edge => ({
    id: String(edge.id ?? `e_${Math.random().toString(16).slice(2, 10)}`),
    from: { node: String(edge.from?.node ?? ''), port: String(edge.from?.port ?? '') },
    to: { node: String(edge.to?.node ?? ''), port: String(edge.to?.port ?? '') },
  })) : [];
  graph.lastRun = isRecord(raw?.lastRun) ? raw.lastRun : null;
  return graph;
}

/** Resolve a case asset directory path safely. */
export function caseAssetDir(layout, caseId) {
  return path.join(layout.assets, caseId);
}
