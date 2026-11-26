/** Live Python node registry for GeoSeeker. */
import fs from 'node:fs';
import path from 'node:path';
import { builtinNodeNames, seedRuntime } from './seed.js';
import { resolvePython, runPythonJson } from './python.js';
import { builtinTypeMap, BUILTIN_TYPES } from './types.js';
import { dynamicTypeRecords, normalizeManifest, publicNodes, validatePortTypes } from './manifest.js';
import { errorMessage, nowIso } from './util.js';

/**
 * A registry snapshot: nodes, dynamic types, runtime status, and diagnostics.
 * `reload()` re-scans the writable node directory; the Python runner is the
 * only code that imports node modules, so a syntax error is reported instead
 * of taking down the plugin.
 */
export class NodeRegistry {
  /** @param {{ dataDir?: string, pythonPath?: string, runTimeoutMs?: number, seedBuiltins?: boolean }} config */
  constructor(config = {}) {
    this.config = config;
    this.nodes = [];
    this.types = new Map(BUILTIN_TYPES.map(type => [type.id, type]));
    this.errors = [];
    this.python = undefined;
    this.loadedAt = undefined;
    this.seedInfo = undefined;
  }

  /** Re-scan the node directory and rebuild the snapshot. */
  async reload() {
    this.seedInfo = seedRuntime(this.config);
    this.python = resolvePython(this.config);
    const layout = this.seedInfo.layout;
    this.nodes = [];
    this.types = builtinTypeMap();
    this.errors = [...(this.seedInfo.error ? [this.seedInfo.error] : [])];

    if (this.python.error) {
      this.errors.push(this.python.error);
      this.loadedAt = nowIso();
      return this.snapshot();
    }

    let files = [];
    try {
      files = fs.readdirSync(layout.nodes).filter(name => name.endsWith('.py')).sort();
    } catch (error) {
      this.errors.push(`cannot list node directory: ${errorMessage(error)}`);
    }
    const builtins = builtinNodeNames();
    const parsed = [];
    for (const name of files) {
      const file = path.join(layout.nodes, name);
      let mtime = 0;
      try { mtime = fs.statSync(file).mtimeMs; } catch { /* handled by runner */ }
      const stem = name.slice(0, -3);
      parsed.push({ file, name, stem, mtime, builtin: builtins.has(stem) });
    }

    const response = await runPythonJson({
      python: this.python.command,
      script: layout.runner,
      args: ['--registry', layout.nodes],
      payload: { mode: 'registry' },
      cwd: layout.root,
      timeoutMs: Math.max(15000, Number(this.config.runTimeoutMs) || 20000),
    });

    if (response.result === undefined) {
      const detail = response.timedOut ? 'registry scan timed out'
        : response.error ? response.error
          : (response.stderr.trim() || `exit code ${response.code}`);
      this.errors.push(`Python registry scan failed: ${detail.slice(0, 2000)}`);
      this.loadedAt = nowIso();
      return this.snapshot();
    }
    const raw = response.result;
    if (raw.ok !== true) {
      this.errors.push(`Python registry scan failed: ${raw.error?.message ?? 'unknown error'}`);
      if (raw.error?.traceback) this.errors.push(String(raw.error.traceback).slice(0, 4000));
      this.loadedAt = nowIso();
      return this.snapshot();
    }

    const byStem = new Map(parsed.map(entry => [entry.stem, entry]));
    const pendingTypes = [];
    for (const item of raw.nodes ?? []) {
      const meta = byStem.get(item.stem) ?? { file: path.join(layout.nodes, `${item.stem}.py`), source: 'custom', mtime: 0 };
      const source = meta.builtin ? 'builtin' : 'custom';
      const normalized = normalizeManifest(item.manifest, { file: meta.file, source, mtime: meta.mtime });
      this.errors.push(...normalized.errors);
      if (normalized.node) {
        this.nodes.push(normalized.node);
        pendingTypes.push(...dynamicTypeRecords(normalized.types, normalized.node.id));
      }
    }
    for (const error of raw.errors ?? []) {
      this.errors.push(`${path.basename(String(error.file ?? 'node.py'))}: ${String(error.error ?? 'load error').slice(0, 2000)}`);
    }

    // Dynamic types may only be declared once, and never shadow a built-in.
    const seenTypes = new Set();
    for (const record of pendingTypes) {
      if (seenTypes.has(record.id)) {
        this.errors.push(`type "${record.id}" declared more than once (last by ${record.declaredBy})`);
        continue;
      }
      seenTypes.add(record.id);
      if (this.types.has(record.id)) {
        this.errors.push(`type "${record.id}" would shadow a built-in type`);
        continue;
      }
      this.types.set(record.id, record);
    }

    // Node ids and port types are checked against the completed catalogue.
    const seenNodes = new Set();
    this.nodes = this.nodes.filter(node => {
      if (seenNodes.has(node.id)) {
        this.errors.push(`duplicate node id "${node.id}"`);
        return false;
      }
      seenNodes.add(node.id);
      return true;
    });
    this.errors.push(...validatePortTypes(this.nodes, this.types));

    const categoryOrder = new Map(['input', 'camera', 'geometry', 'solver', 'output', 'utility'].map((value, index) => [value, index]));
    this.nodes.sort((a, b) => (categoryOrder.get(a.category) - categoryOrder.get(b.category))
      || a.title.en.localeCompare(b.title.en));
    this.loadedAt = nowIso();
    return this.snapshot();
  }

  /** Find a node definition by id. */
  node(id) {
    return this.nodes.find(node => node.id === id);
  }

  /** Serializable snapshot for the panel and tools. */
  snapshot() {
    return {
      nodes: publicNodes(this.nodes, this.types),
      types: [...this.types.values()],
      errors: [...new Set(this.errors)],
      python: this.python?.error ? { available: false, error: this.python.error } : {
        available: true,
        command: this.python?.command,
        version: this.python?.version,
      },
      loadedAt: this.loadedAt,
      nodeDir: this.seedInfo?.layout.nodes,
      actions: this.seedInfo?.actions ?? [],
    };
  }

  /** Read one node's Python source. */
  source(id) {
    const node = this.node(id);
    if (!node) return undefined;
    return fs.readFileSync(node.file, 'utf8');
  }
}
