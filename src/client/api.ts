/** Client-side wrapper over the authenticated `/geoseeker` Connection RPC channel. */
import type { Bootstrap, GeoGraph, RegistrySnapshot, RunReport } from './types';

export class RpcError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'RpcError';
    this.code = code;
  }
}

export interface GeoApi {
  call<T = unknown>(method: string, args?: unknown, signal?: AbortSignal): Promise<T>;
  bootstrap(): Promise<Bootstrap>;
  load(id: string): Promise<{ graph: GeoGraph }>;
  create(title: string): Promise<{ graph: GeoGraph; cases: unknown[] }>;
  save(graph: GeoGraph, baseRev: number): Promise<
    | { conflict: true; graph: GeoGraph }
    | { graph: GeoGraph; warnings: string[]; cases: unknown[] }
  >;
  remove(id: string): Promise<{ removed: string }>;
  rename(id: string, title: string): Promise<{ graph: GeoGraph }>;
  run(id: string, signal?: AbortSignal): Promise<{ run: RunReport; graph: GeoGraph }>;
  uploadImage(caseId: string, name: string, dataUrl: string): Promise<{ path: string; name: string; mediaType: string; bytes: number }>;
  assetData(caseId: string, nodeId: string): Promise<{ dataUrl: string; mediaType: string; path: string; bytes: number }>;
  reloadNodes(): Promise<{ nodes: RegistrySnapshot; cases: unknown[] }>;
  docs(topic: string, node?: string): Promise<{ markdown: string; title: string }>;
  nodeSource(id: string): Promise<{ source: string; file: string }>;
}

export function createApi(ctx: any): GeoApi {
  const connection = ctx.get('connection');
  if (!connection?.rpc?.call) {
    throw new RpcError('geoseeker/no-connection', 'GeoSeeker cannot reach its Host channel.');
  }
  const call = async (method: string, args?: unknown, signal?: AbortSignal) => {
    const result = await connection.rpc.call('/api', 'geoseeker', { method, args: args ?? null }, signal);
    if (!result || result.ok !== true) {
      const error = result?.error ?? {};
      throw new RpcError(error.code ?? 'geoseeker/rpc', error.message ?? `GeoSeeker RPC ${method} failed`);
    }
    return result.value;
  };
  return {
    call,
    bootstrap: () => call('bootstrap'),
    load: (id: string) => call('load', { id }),
    create: (title: string) => call('create', { title }),
    save: (graph: GeoGraph, baseRev: number) => call('save', { case: graph, baseRev }),
    remove: (id: string) => call('remove', { id }),
    rename: (id: string, title: string) => call('rename', { id, title }),
    run: (id: string, signal?: AbortSignal) => call('run', { id }, signal),
    uploadImage: (caseId: string, name: string, dataUrl: string) => call('uploadImage', { caseId, name, dataUrl }),
    assetData: (caseId: string, nodeId: string) => call('assetData', { caseId, nodeId }),
    reloadNodes: () => call('reloadNodes'),
    docs: (topic: string, node?: string) => call('docs', { topic, node }),
    nodeSource: (id: string) => call('nodeSource', { id }),
  };
}

const assetCache = new Map<string, Promise<{ dataUrl: string; mediaType: string; path: string; bytes: number }>>();

/** Fetch (and cache) the bytes of a Picture node's image. */
export function loadAsset(api: GeoApi, caseId: string, nodeId: string, version = 0) {
  const key = `${caseId}:${nodeId}:${version}`;
  const cached = assetCache.get(key);
  if (cached) return cached;
  const request = api.assetData(caseId, nodeId).catch(error => {
    assetCache.delete(key);
    throw error;
  });
  assetCache.set(key, request);
  return request;
}

/** Drop cached bytes for one case (after a new upload). */
export function invalidateAsset(caseId: string, nodeId: string) {
  for (const key of [...assetCache.keys()]) {
    if (key.startsWith(`${caseId}:${nodeId}:`)) assetCache.delete(key);
  }
}
