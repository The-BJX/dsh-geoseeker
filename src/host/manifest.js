/** Manifest normalization and validation for Python-authored GeoSeeker nodes. */
import path from 'node:path';
import { isRecord } from './util.js';
import { builtinTypeMap, isAssignable } from './types.js';

/** Categories shown in the node palette. */
export const CATEGORIES = ['input', 'camera', 'geometry', 'solver', 'output', 'utility'];

/** UI views the client can render richly. */
export const UI_VIEWS = [
  'form', 'constant', 'picture', 'frame_point', 'frame_line', 'map_point', 'intrinsics',
  'corner_intrinsics', 'time', 'sun', 'control', 'resect', 'answer', 'bearing', 'destination',
];

const ID_PATTERN = /^[a-z][a-z0-9_]{1,63}$/;
const PORT_PATTERN = /^[A-Za-z][A-Za-z0-9_]{0,31}$/;
const PARAM_PATTERN = /^[a-z][a-zA-Z0-9_]{0,31}$/;
const PARAM_TYPES = new Set(['number', 'integer', 'string', 'boolean', 'enum', 'json']);

/** Normalize a localized field to `{ en, zh }`. */
export function localized(value, fallback = '') {
  if (typeof value === 'string') return { en: value, zh: value };
  if (isRecord(value)) {
    return {
      en: typeof value.en === 'string' ? value.en : (typeof value.zh === 'string' ? value.zh : fallback),
      zh: typeof value.zh === 'string' ? value.zh : (typeof value.en === 'string' ? value.en : fallback),
    };
  }
  return { en: fallback, zh: fallback };
}

function portList(raw, kind, errors, nodeId) {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) {
    errors.push(`${nodeId}: "${kind}" must be an array`);
    return [];
  }
  const seen = new Set();
  return raw.map((port, index) => {
    if (!isRecord(port)) {
      errors.push(`${nodeId}: ${kind}[${index}] must be an object`);
      return undefined;
    }
    const name = String(port.name ?? '');
    if (!PORT_PATTERN.test(name)) errors.push(`${nodeId}: invalid ${kind} name ${JSON.stringify(name)}`);
    if (seen.has(name)) errors.push(`${nodeId}: duplicate ${kind} name "${name}"`);
    seen.add(name);
    if (typeof port.type !== 'string' || port.type.length === 0) {
      errors.push(`${nodeId}: ${kind} "${name}" needs a type`);
    }
    return {
      name,
      type: String(port.type ?? ''),
      required: kind === 'inputs' ? port.required !== false : false,
      optional: kind === 'outputs' ? port.optional === true : false,
      multi: kind === 'inputs' ? port.multi === true : false,
      label: localized(port.label ?? port.title, name),
      description: localized(port.description),
    };
  }).filter(Boolean);
}

function paramList(raw, errors, nodeId) {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) {
    errors.push(`${nodeId}: "params" must be an array`);
    return [];
  }
  const seen = new Set();
  return raw.map((param, index) => {
    if (!isRecord(param)) {
      errors.push(`${nodeId}: params[${index}] must be an object`);
      return undefined;
    }
    const name = String(param.name ?? '');
    if (!PARAM_PATTERN.test(name)) errors.push(`${nodeId}: invalid param name ${JSON.stringify(name)}`);
    if (seen.has(name)) errors.push(`${nodeId}: duplicate param "${name}"`);
    seen.add(name);
    const type = String(param.type ?? 'string');
    if (!PARAM_TYPES.has(type)) errors.push(`${nodeId}: param "${name}" has unsupported type "${type}"`);
    if (type === 'enum' && (!Array.isArray(param.options) || param.options.length === 0)) {
      errors.push(`${nodeId}: enum param "${name}" needs non-empty options`);
    }
    return {
      name,
      type,
      required: param.required === true,
      default: param.default,
      label: localized(param.label ?? param.title, name),
      description: localized(param.description),
      min: typeof param.min === 'number' ? param.min : undefined,
      max: typeof param.max === 'number' ? param.max : undefined,
      step: typeof param.step === 'number' ? param.step : undefined,
      options: Array.isArray(param.options) ? param.options.map(String) : undefined,
      widget: typeof param.widget === 'string' ? param.widget : undefined,
      placeholder: typeof param.placeholder === 'string' ? param.placeholder : undefined,
    };
  }).filter(Boolean);
}

/**
 * Normalize and partially validate one node manifest.
 * Port types are checked later, after every manifest's dynamic types are known.
 * @param {unknown} raw
 * @param {{ file: string, source: 'builtin'|'custom', mtime?: number }} meta
 * @returns {{ node?: object, errors: string[], types?: Record<string, unknown> }}
 */
export function normalizeManifest(raw, meta) {
  const errors = [];
  if (!isRecord(raw)) return { errors: [`${meta.file}: MANIFEST must be a dict`] };
  const id = String(raw.id ?? path.basename(meta.file, '.py'));
  if (!ID_PATTERN.test(id)) errors.push(`${meta.file}: invalid node id "${id}"`);
  const category = CATEGORIES.includes(raw.category) ? raw.category : 'utility';
  if (raw.category !== undefined && !CATEGORIES.includes(raw.category)) {
    errors.push(`${id}: unknown category "${raw.category}"`);
  }
  const ui = isRecord(raw.ui) ? raw.ui : {};
  const view = typeof ui.view === 'string' && UI_VIEWS.includes(ui.view) ? ui.view : 'form';
  if (ui.view !== undefined && !UI_VIEWS.includes(ui.view)) errors.push(`${id}: unknown ui.view "${ui.view}"`);
  const node = {
    id,
    title: localized(raw.title ?? raw.name, id),
    description: localized(raw.description),
    category,
    version: Number.isFinite(raw.version) ? raw.version : 1,
    inputs: portList(raw.inputs, 'inputs', errors, id),
    outputs: portList(raw.outputs, 'outputs', errors, id),
    params: paramList(raw.params, errors, id),
    ui: {
      view,
      params: Array.isArray(ui.params) ? ui.params.map(String) : [],
      imagePort: typeof ui.imagePort === 'string' ? ui.imagePort : undefined,
      outputPort: typeof ui.outputPort === 'string' ? ui.outputPort : undefined,
    },
    docs: localized(raw.docs),
    hidden: raw.hidden === true,
    source: meta.source,
    file: meta.file,
    mtime: meta.mtime ?? 0,
  };
  if (node.inputs.length === 0 && node.outputs.length === 0) {
    errors.push(`${id}: a node needs at least one input or output`);
  }
  const types = isRecord(raw.types) ? raw.types : {};
  return { node, errors, types };
}

/**
 * Validate ports against the complete type catalogue.
 * @param {object[]} nodes
 * @param {Map<string, object>} typeMap
 * @returns {string[]}
 */
export function validatePortTypes(nodes, typeMap) {
  const errors = [];
  for (const node of nodes) {
    for (const input of node.inputs) {
      if (!typeMap.has(input.type)) errors.push(`${node.id}: input "${input.name}" uses unknown type "${input.type}"`);
    }
    for (const output of node.outputs) {
      if (!typeMap.has(output.type)) errors.push(`${node.id}: output "${output.name}" uses unknown type "${output.type}"`);
    }
  }
  return errors;
}

/**
 * Build the palette-visible node list, with dynamic type metadata attached.
 * @param {object[]} nodes
 * @param {Map<string, object>} typeMap
 */
export function publicNodes(nodes, typeMap) {
  return nodes.map(node => ({
    ...node,
    inputs: node.inputs.map(port => ({ ...port, compatible: compatibleTypes(port.type, typeMap) })),
    outputs: node.outputs,
  }));
}

function compatibleTypes(target, typeMap) {
  const ids = [];
  for (const [id, type] of typeMap) {
    if (isAssignable(id, target, typeMap)) ids.push(id);
  }
  return ids;
}

/** Convert a dynamic types dict into catalogue records. */
export function dynamicTypeRecords(rawTypes, nodeId) {
  const out = [];
  for (const [id, value] of Object.entries(rawTypes ?? {})) {
    if (!/^[A-Z][A-Za-z0-9]{1,63}$/.test(id)) continue;
    const record = isRecord(value) ? value : {};
    out.push({
      id,
      label: localized(record.label ?? record.title, id),
      description: localized(record.description),
      color: typeof record.color === 'string' ? record.color : '#8b93a7',
      schema: isRecord(record.schema) ? record.schema : {},
      dynamic: true,
      declaredBy: nodeId,
    });
  }
  return out;
}
