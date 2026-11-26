/** GeoSeeker data locations and packaged seed locations. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureDir } from './util.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));

/** Package root (works from a linked profile install and from the checkout). */
export const packageDir = path.resolve(HERE, '..', '..');

/** Packaged Python seeds. */
export const seedDir = path.join(packageDir, 'builtin');

/** Default DSH home, matching the runtime's own convention. */
export function dshHome() {
  return process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
}

/**
 * Resolve the writable GeoSeeker root.
 * @param {{ dataDir?: string }} [config]
 */
export function dataRoot(config = {}) {
  return path.resolve(config.dataDir || process.env.GEOSEEKER_DATA_DIR || path.join(dshHome(), 'geoseeker'));
}

/**
 * Ensure and return every directory GeoSeeker owns.
 * @param {{ dataDir?: string }} [config]
 */
export function ensureLayout(config = {}) {
  const root = dataRoot(config);
  const layout = {
    root,
    nodes: path.join(root, 'nodes'),
    cases: path.join(root, 'cases'),
    assets: path.join(root, 'assets'),
    runner: path.join(root, 'runner.py'),
    common: path.join(root, 'common.py'),
  };
  for (const dir of [layout.root, layout.nodes, layout.cases, layout.assets]) ensureDir(dir);
  return layout;
}

/** Whether a path is a readable file. */
export function isFile(file) {
  try {
    return fs.statSync(file).isFile();
  } catch {
    return false;
  }
}

/** Read the first line of a file, used for version markers. */
export function firstLine(file) {
  try {
    return fs.readFileSync(file, 'utf8').split(/\r?\n/, 1)[0];
  } catch {
    return '';
  }
}
