/** Authenticated GeoSeeker RPC channel used by the panel and the tools' shared store. */
import fs from 'node:fs';
import path from 'node:path';
import { evaluateGraph } from './graph.js';
import { errorMessage, isRecord, nowIso } from './util.js';
import { AUTHORING, OVERVIEW, SECURITY, catalogDoc, nodeDoc, typesDoc } from './docs.js';

const VERSION = '0.1.0';

function ok(value) {
  return { ok: true, value };
}

function fail(code, message, details = {}) {
  return { ok: false, error: { code, message, details } };
}

function mimeOf(file) {
  const ext = path.extname(file).toLowerCase();
  return {
    '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
    '.webp': 'image/webp', '.gif': 'image/gif', '.bmp': 'image/bmp',
    '.tif': 'image/tiff', '.tiff': 'image/tiff',
  }[ext] ?? 'application/octet-stream';
}

function parseDataUrl(dataUrl, limit) {
  if (typeof dataUrl !== 'string') return { error: 'dataUrl must be a string' };
  const match = /^data:(image\/(?:png|jpeg|jpg|webp|gif|bmp|tiff));base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUrl);
  if (!match) return { error: 'Only base64 PNG, JPEG, WebP, GIF, BMP, or TIFF data URLs are accepted' };
  const mediaType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
  if (buffer.length === 0) return { error: 'The uploaded image is empty' };
  if (buffer.length > limit) return { error: `The image is larger than ${Math.round(limit / 1024 / 1024)} MB` };
  const extension = {
    'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp',
    'image/gif': 'gif', 'image/bmp': 'bmp', 'image/tiff': 'tiff',
  }[mediaType];
  return { buffer, mediaType, extension };
}

/**
 * Build the `/geoseeker` RPC handler.
 * @param {{ registry: import('./registry.js').NodeRegistry, store: import('./store.js').CaseStore, layout: object, config: object }} services
 */
export function createGeoseekerRpc(services) {
  const { registry, store, layout, config } = services;
  const maxUpload = Math.max(1024, Number(config.maxUploadBytes) || 25 * 1024 * 1024);

  const methods = {
    async ping() {
      return ok({ version: VERSION, at: nowIso() });
    },

    async bootstrap() {
      return ok({
        version: VERSION,
        nodes: registry.snapshot(),
        cases: store.list(),
        config: {
          dataRoot: layout.root,
          nodeDir: layout.nodes,
          python: registry.python?.command ?? null,
          maxUploadBytes: maxUpload,
        },
      });
    },

    async load(payload) {
      const id = String(payload?.id ?? '');
      const graph = store.load(id);
      if (!graph) return fail('geoseeker/not-found', `No case "${id}"`, { id });
      return ok({ graph });
    },

    async create(payload) {
      const title = String(payload?.title ?? '').trim() || 'Untitled case';
      const graph = store.create(title);
      return ok({ graph, cases: store.list() });
    },

    async save(payload) {
      if (!isRecord(payload?.case)) return fail('geoseeker/invalid', 'save needs a case object');
      const result = store.save(payload.case, { baseRev: payload.baseRev });
      if (result.conflict) return ok({ conflict: true, graph: result.current });
      if (!result.ok) return fail('geoseeker/invalid-graph', 'The graph is not valid', { errors: result.errors });
      return ok({ graph: result.graph, warnings: result.warnings, cases: store.list() });
    },

    async remove(payload) {
      const id = String(payload?.id ?? '');
      if (!store.remove(id)) return fail('geoseeker/not-found', `No case "${id}"`, { id });
      return ok({ removed: id, cases: store.list() });
    },

    async rename(payload) {
      const id = String(payload?.id ?? '');
      const result = store.rename(id, payload?.title);
      if (!result) return fail('geoseeker/not-found', `No case "${id}"`, { id });
      if (result.ok === false) return fail('geoseeker/invalid', 'Cannot rename', { errors: result.errors });
      return ok({ graph: result, cases: store.list() });
    },

    async run(payload, signal) {
      const id = String(payload?.id ?? '');
      const graph = store.load(id);
      if (!graph) return fail('geoseeker/not-found', `No case "${id}"`, { id });
      const result = await evaluateGraph(graph, registry, {
        signal,
        timeoutMs: Number(config.runTimeoutMs) || 20000,
        python: registry.python,
        layout,
      });
      const lastRun = {
        at: nowIso(),
        ok: result.ok,
        partial: result.partial === true,
        aborted: result.aborted === true,
        durationMs: result.durationMs,
        nodeStates: result.nodeStates,
        answers: result.answers,
        errors: result.errors,
        warnings: result.warnings,
      };
      store.saveRun(id, lastRun);
      return ok({ run: lastRun, graph: store.load(id) });
    },

    async uploadImage(payload) {
      const caseId = String(payload?.caseId ?? '');
      if (!store.load(caseId)) return fail('geoseeker/not-found', `No case "${caseId}"`, { caseId });
      const parsed = parseDataUrl(payload?.dataUrl, maxUpload);
      if (parsed.error) return fail('geoseeker/invalid-image', parsed.error);
      const file = store.saveUpload(caseId, parsed.buffer, parsed.extension);
      return ok({
        path: file,
        name: String(payload?.name ?? path.basename(file)).slice(0, 200),
        mediaType: parsed.mediaType,
        bytes: parsed.buffer.length,
      });
    },

    async assetData(payload) {
      const caseId = String(payload?.caseId ?? '');
      const nodeId = String(payload?.nodeId ?? '');
      const file = store.picturePath(caseId, nodeId);
      if (!file) return fail('geoseeker/not-found', 'No readable picture for this node', { caseId, nodeId });
      let stat;
      try { stat = fs.statSync(file); } catch { return fail('geoseeker/not-found', 'The image file disappeared', { file }); }
      if (stat.size > 50 * 1024 * 1024) return fail('geoseeker/too-large', 'The image is larger than 50 MB', { file });
      const bytes = fs.readFileSync(file);
      return ok({
        dataUrl: `data:${mimeOf(file)};base64,${bytes.toString('base64')}`,
        mediaType: mimeOf(file),
        path: file,
        bytes: stat.size,
      });
    },

    async reloadNodes() {
      await registry.reload();
      return ok({ nodes: registry.snapshot(), cases: store.list() });
    },

    async docs(payload) {
      const topic = String(payload?.topic ?? 'overview');
      const nodeId = payload?.node === undefined ? undefined : String(payload.node);
      if (nodeId) {
        const node = registry.node(nodeId);
        if (!node) return fail('geoseeker/not-found', `No node type "${nodeId}"`, { nodeId });
        return ok({ markdown: nodeDoc(node), title: node.title.en });
      }
      if (topic === 'types') return ok({ markdown: typesDoc([...registry.types.values()]), title: 'Value types' });
      if (topic === 'authoring') return ok({ markdown: AUTHORING, title: 'Writing a node' });
      if (topic === 'security') return ok({ markdown: SECURITY, title: 'Execution model' });
      if (topic === 'catalog') return ok({ markdown: catalogDoc(registry.nodes), title: 'Node catalogue' });
      return ok({ markdown: OVERVIEW, title: 'GeoSeeker' });
    },

    async nodeSource(payload) {
      const id = String(payload?.id ?? '');
      try {
        const source = registry.source(id);
        if (source === undefined) return fail('geoseeker/not-found', `No node type "${id}"`, { id });
        return ok({ source, file: registry.node(id)?.file });
      } catch (error) {
        return fail('geoseeker/read-failed', errorMessage(error));
      }
    },
  };

  return async (endpoint, payload, signal, _peer) => {
    const method = methods[endpoint];
    if (!method) return fail('geoseeker/unknown-endpoint', `Unknown endpoint "${endpoint}"`);
    try {
      return await method(payload ?? {}, signal);
    } catch (error) {
      return fail('geoseeker/internal', errorMessage(error));
    }
  };
}
