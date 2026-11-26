/** Small filesystem and identifier helpers shared by the GeoSeeker Host half. */
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/** Create a directory recursively when absent. */
export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

/** Read and parse one JSON file; returns undefined when it does not exist. */
export function readJson(file, fallback = undefined) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    if (error && error.code === 'ENOENT') return fallback;
    throw error;
  }
}

/** Write one JSON document with a replace-in-place rename. */
export function writeJson(file, value) {
  ensureDir(path.dirname(file));
  const tmp = `${file}.${process.pid}.${randomBytes(3).toString('hex')}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, file);
}

/** Write UTF-8 text with a replace-in-place rename. */
export function writeText(file, text) {
  ensureDir(path.dirname(file));
  const tmp = `${file}.${process.pid}.${randomBytes(3).toString('hex')}.tmp`;
  fs.writeFileSync(tmp, text, 'utf8');
  fs.renameSync(tmp, file);
}

/** Copy a seed file only when the target is absent. */
export function copyIfMissing(source, target) {
  if (fs.existsSync(target)) return false;
  ensureDir(path.dirname(target));
  fs.copyFileSync(source, target);
  return true;
}

/** Copy a packaged runtime file, replacing an older copy. */
export function copyAlways(source, target) {
  ensureDir(path.dirname(target));
  fs.copyFileSync(source, target);
}

/** Stable short hash for content identities. */
export function shortHash(text) {
  return createHash('sha1').update(text).digest('hex').slice(0, 12);
}

/** Current ISO timestamp. */
export function nowIso() {
  return new Date().toISOString();
}

/** A random GeoSeeker node/edge id. */
export function randomId(prefix) {
  return `${prefix}_${randomBytes(4).toString('hex')}`;
}

/** Coerce a display title into a safe case id. */
export function slugify(value) {
  const ascii = String(value ?? '')
    .normalize('NFKD')
    .replace(/[^\p{ASCII}]/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return ascii || `case-${randomBytes(3).toString('hex')}`;
}

/** Whether a value is a JSON object (not an array). */
export function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Return a safe message from an unknown thrown value. */
export function errorMessage(error) {
  if (error instanceof Error) return error.message;
  return String(error);
}

/** Clamp a finite number into a range. */
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
