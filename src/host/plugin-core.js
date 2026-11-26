/** GeoSeeker Host half: node registry, case library, authenticated route, and agent tools. */
import { NodeRegistry } from './registry.js';
import { CaseStore } from './store.js';
import { createGeoseekerRpc } from './rpc.js';
import { registerTools } from './tools.js';
import { ensureLayout } from './paths.js';

export const name = 'geoseeker';

/** Host services GeoSeeker needs; the shared API transport and model tools. */
export const inject = ['tools', 'connection'];

function rpcFailure(message) {
  return { ok: false, error: { code: 'geoseeker/rpc-envelope', message, details: {} } };
}

/**
 * Activate GeoSeeker.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {{ dataDir?: string, pythonPath?: string, runTimeoutMs?: number, seedBuiltins?: boolean, maxUploadBytes?: number }} [config]
 */
export async function apply(ctx, config = {}) {
  const registry = new NodeRegistry(config);
  await registry.reload();
  const layout = ensureLayout(config);
  const store = new CaseStore(layout, registry);
  try {
    store.ensureDemo();
  } catch {
    // A demo is a convenience; a broken node library must not prevent activation.
  }

  const handler = createGeoseekerRpc({ registry, store, layout, config });
  // One exact route below the authenticated /api bridge. The browser uses the
  // normal Connection RPC caller, so the request/response envelopes stay the
  // same as every other Host call while no second channel interceptor or web
  // route is needed.
  const disposeRoute = await ctx.connection.fetch.register({
    path: '/api/geoseeker',
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: async request => {
      let envelope;
      try {
        envelope = await request.json();
      } catch {
        return new Response(JSON.stringify(rpcFailure('invalid JSON request')), {
          status: 200,
          headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
        });
      }
      const rpcId = typeof envelope?.rpcId === 'string' ? envelope.rpcId : 'invalid-request';
      let result;
      if (envelope?.type !== 'client-request' || envelope?.method !== 'geoseeker') {
        result = rpcFailure('expected a geoseeker RPC request');
      } else {
        const payload = envelope.payload ?? {};
        const method = typeof payload.method === 'string' ? payload.method : '';
        try {
          result = await handler(method, payload.args, request.signal, ctx.connection.browserPeer);
        } catch (error) {
          result = rpcFailure(error instanceof Error ? error.message : String(error));
        }
      }
      return new Response(JSON.stringify({ type: 'server-response', rpcId, result }), {
        status: 200,
        headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
      });
    },
  });
  ctx.effect(() => () => {
    void disposeRoute();
  }, 'geoseeker: api route');

  registerTools(ctx, { registry, store, layout, config });
}
