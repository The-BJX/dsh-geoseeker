/** Durable case storage under the GeoSeeker data root. */
import fs from 'node:fs';
import path from 'node:path';
import { createGraph, normalizeGraph, validateGraph } from './graph.js';
import { ensureDir, isRecord, nowIso, randomId, readJson, shortHash, slugify, writeJson } from './util.js';

const CASE_ID = /^[a-z0-9][a-z0-9._-]{0,63}$/;

/** A small, dependency-free case library. */
export class CaseStore {
  /**
   * @param {object} layout - directories from ensureLayout()
   * @param {import('./registry.js').NodeRegistry} registry
   */
  constructor(layout, registry) {
    this.layout = layout;
    this.registry = registry;
  }

  /** Path of one case document. */
  file(id) {
    if (!CASE_ID.test(String(id ?? ''))) throw new Error(`invalid case id "${id}"`);
    return path.join(this.layout.cases, `${id}.json`);
  }

  /** List cases, newest first, tolerating one corrupt document. */
  list() {
    const items = [];
    let names = [];
    try {
      names = fs.readdirSync(this.layout.cases).filter(name => name.endsWith('.json'));
    } catch {
      names = [];
    }
    for (const name of names) {
      try {
        const graph = readJson(path.join(this.layout.cases, name));
        if (!isRecord(graph)) continue;
        items.push({
          id: String(graph.id ?? name.slice(0, -5)),
          title: String(graph.title ?? 'Untitled case'),
          updatedAt: String(graph.updatedAt ?? ''),
          rev: Number.isInteger(graph.rev) ? graph.rev : 0,
          nodeCount: Array.isArray(graph.nodes) ? graph.nodes.length : 0,
          answers: Array.isArray(graph.lastRun?.answers) ? graph.lastRun.answers.length : 0,
        });
      } catch {
        items.push({ id: name.slice(0, -5), title: `${name} (unreadable)`, updatedAt: '', rev: 0, nodeCount: 0, answers: 0 });
      }
    }
    items.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
    return items;
  }

  /** Load one case, or undefined. */
  load(id) {
    const file = this.file(id);
    const raw = readJson(file);
    if (raw === undefined) return undefined;
    const graph = normalizeGraph(raw, id);
    graph.id = id;
    return graph;
  }

  /** Save one graph, optionally guarded by the revision the editor started from. */
  save(raw, { baseRev, keepRun = true } = {}) {
    const id = String(raw?.id ?? '');
    const file = this.file(id);
    const current = readJson(file);
    if (baseRev !== undefined && baseRev !== null && current && Number(current.rev ?? 0) !== Number(baseRev)) {
      return { conflict: true, current: normalizeGraph(current, id) };
    }
    const graph = normalizeGraph(raw, id);
    graph.id = id;
    graph.title = String(raw?.title ?? 'Untitled case').slice(0, 120) || 'Untitled case';
    graph.createdAt = current?.createdAt ?? graph.createdAt;
    graph.updatedAt = nowIso();
    graph.rev = (Number.isInteger(current?.rev) ? current.rev : 0) + 1;
    graph.lastRun = keepRun && current?.lastRun ? current.lastRun : (isRecord(raw?.lastRun) ? raw.lastRun : null);
    const checked = validateGraph(graph, this.registry);
    if (!checked.ok) return { ok: false, errors: checked.errors, warnings: checked.warnings };
    writeJson(file, graph);
    return { ok: true, graph, warnings: checked.warnings };
  }

  /** Create an empty case with a unique slug. */
  create(title) {
    const base = slugify(title || 'case');
    let id = base;
    let counter = 2;
    while (fs.existsSync(this.file(id))) {
      id = `${base}-${counter}`.slice(0, 64);
      counter += 1;
    }
    const graph = createGraph(String(title || 'Untitled case').slice(0, 120), id);
    const result = this.save(graph, { baseRev: null });
    if (!result.ok) throw new Error(`cannot create case: ${result.errors?.join('; ')}`);
    return result.graph;
  }

  /** Rename a case's display title without changing its id. */
  rename(id, title) {
    const graph = this.load(id);
    if (!graph) return undefined;
    graph.title = String(title ?? '').slice(0, 120) || graph.title;
    const result = this.save(graph, { baseRev: graph.rev });
    return result.ok ? result.graph : result;
  }

  /** Delete one case document; returns whether a file was removed. */
  remove(id) {
    const file = this.file(id);
    if (!fs.existsSync(file)) return false;
    fs.unlinkSync(file);
    return true;
  }

  /** Persist a run report without advancing the editor revision. */
  saveRun(id, lastRun) {
    const file = this.file(id);
    const current = readJson(file);
    if (!current) return undefined;
    current.lastRun = lastRun;
    current.updatedAt = nowIso();
    writeJson(file, current);
    return current;
  }

  /** Seed a small, runnable solar demo when the library is empty. */
  ensureDemo() {
    if (this.list().length > 0) return undefined;
    if (fs.existsSync(path.join(this.layout.root, '.no-demo'))) return undefined;
    const graph = createGraph('Demo · Eiffel Tower sun', 'demo-eiffel');
    graph.view = { x: 60, y: 80, zoom: 1 };
    graph.nodes = [
      {
        id: 'place', type: 'map_point', x: 70, y: 90,
        params: { lat: 48.8584, lon: 2.2945, alt: 35, label: 'Eiffel Tower' },
      },
      {
        id: 'when', type: 'time', x: 70, y: 280,
        params: { iso: '2025-06-21T12:00:00+02:00', tzOffsetMinutes: 120 },
      },
      {
        id: 'sun', type: 'sun_position', x: 430, y: 180, params: {},
      },
      {
        id: 'answer', type: 'answer', x: 760, y: 180,
        params: { label: 'Eiffel Tower', notes: 'Demo: connect a resected position here.' },
      },
    ];
    graph.edges = [
      { id: 'e_place_sun', from: { node: 'place', port: 'point' }, to: { node: 'sun', port: 'place' } },
      { id: 'e_time_sun', from: { node: 'when', port: 'time' }, to: { node: 'sun', port: 'time' } },
      { id: 'e_place_answer', from: { node: 'place', port: 'point' }, to: { node: 'answer', port: 'point' } },
    ];
    const result = this.save(graph, { baseRev: null });
    return result.ok ? result.graph : undefined;
  }

  /**
   * Resolve a picture file behind an asset request.
   * A node may name a path directly (Picture/upload), or expose a generated
   * Picture in its latest run (for example Rotate picture to level).
   */
  picturePath(caseId, nodeId) {
    const graph = this.load(caseId);
    if (!graph) return undefined;
    const node = graph.nodes.find(item => item.id === nodeId);
    if (!node) return undefined;
    const candidates = [];
    if (typeof node.params?.path === 'string' && node.params.path.length > 0) {
      candidates.push(node.params.path);
    }
    const state = graph.lastRun?.nodeStates?.find(item => item.id === nodeId);
    const generated = state?.outputs?.picture;
    if (generated && typeof generated.path === 'string' && generated.path.length > 0) {
      candidates.push(generated.path);
    }
    for (const candidate of candidates) {
      const resolved = path.resolve(this.layout.root, candidate);
      if (fs.existsSync(resolved)) return resolved;
    }
    return undefined;
  }

  /** Copy an uploaded image into this case's asset directory. */
  saveUpload(caseId, data, extension) {
    const dir = ensureDir(path.join(this.layout.assets, caseId));
    const base = randomId('img');
    const file = path.join(dir, `${base}.${extension}`);
    fs.writeFileSync(file, data);
    return file;
  }

  /** Stable asset identity for a path. */
  assetId(file, size) {
    return shortHash(`${file}:${size}`);
  }
}
