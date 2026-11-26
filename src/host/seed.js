/** Materialize the packaged Python runtime and built-in node seeds. */
import fs from 'node:fs';
import path from 'node:path';
import { copyAlways, copyIfMissing } from './util.js';
import { ensureLayout, packageDir, seedDir } from './paths.js';

/** Names shipped by this package, used to mark built-in nodes. */
export function builtinNodeNames() {
  const dir = path.join(seedDir, 'nodes');
  try {
    return new Set(fs.readdirSync(dir).filter(name => name.endsWith('.py')).map(name => name.slice(0, -3)));
  } catch {
    return new Set();
  }
}

/**
 * Copy the runner/common helpers and seed every missing built-in node.
 * Existing node files are never overwritten: the workspace node library is
 * the user's editable source of truth.
 * @param {{ dataDir?: string, seedBuiltins?: boolean }} config
 */
export function seedRuntime(config = {}) {
  const layout = ensureLayout(config);
  const actions = [];
  const runner = path.join(seedDir, 'runner.py');
  const common = path.join(seedDir, 'common.py');
  if (!fs.existsSync(runner) || !fs.existsSync(common)) {
    return { layout, actions, error: `Packaged Python runtime is missing under ${seedDir}` };
  }
  copyAlways(runner, layout.runner);
  copyAlways(common, layout.common);
  actions.push('runner.py', 'common.py');
  if (config.seedBuiltins !== false) {
    const sourceDir = path.join(seedDir, 'nodes');
    let names = [];
    try {
      names = fs.readdirSync(sourceDir).filter(name => name.endsWith('.py'));
    } catch {
      names = [];
    }
    for (const name of names) {
      if (copyIfMissing(path.join(sourceDir, name), path.join(layout.nodes, name))) {
        actions.push(`nodes/${name}`);
      }
    }
  }
  return { layout, actions, packageDir };
}
