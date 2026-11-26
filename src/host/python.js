/** Python interpreter discovery and bounded child-process execution. */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { dshHome } from './paths.js';
import { errorMessage } from './util.js';

/** Candidate interpreters, most specific first. */
function candidates(config = {}) {
  const list = [];
  if (config.pythonPath) list.push(config.pythonPath);
  if (process.env.GEOSEEKER_PYTHON) list.push(process.env.GEOSEEKER_PYTHON);
  list.push(path.join(dshHome(), 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'python.exe'));
  list.push(path.join(dshHome(), 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'bin', 'python3'));
  list.push('python');
  list.push('python3');
  list.push('py');
  return [...new Set(list.filter(Boolean))];
}

/** Probe one candidate without a shell. */
function probe(command) {
  const code = 'import sys; print(".".join(map(str, sys.version_info[:3])))';
  const args = command === 'py' ? ['-3', '-c', code] : ['-c', code];
  try {
    const result = spawnSync(command, args, {
      encoding: 'utf8',
      timeout: 8000,
      windowsHide: true,
      env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
    });
    if (result.status !== 0) return undefined;
    const version = String(result.stdout).trim();
    const major = Number.parseInt(version.split('.')[0], 10);
    if (!Number.isFinite(major) || major < 3) return undefined;
    return { command, version };
  } catch {
    return undefined;
  }
}

let cached;

/**
 * Resolve a usable Python 3 interpreter once per plugin activation.
 * @param {{ pythonPath?: string }} [config]
 * @param {boolean} [force]
 */
export function resolvePython(config = {}, force = false) {
  if (cached !== undefined && !force && !config.pythonPath) return cached;
  for (const command of candidates(config)) {
    if (command.includes(path.sep) && !fs.existsSync(command)) continue;
    const hit = probe(command);
    if (hit !== undefined) {
      cached = hit;
      return hit;
    }
  }
  cached = { error: `No Python 3 interpreter found. Tried: ${candidates(config).join(', ')}` };
  return cached;
}

/** Clear the cached interpreter (tests or a config change). */
export function resetPythonCache() {
  cached = undefined;
}

/**
 * Run one Python script with a JSON stdin payload and parse the sentinel result.
 * @param {object} options
 * @param {string} options.python
 * @param {string} options.script
 * @param {string[]} options.args
 * @param {unknown} options.payload
 * @param {string} options.cwd
 * @param {number} options.timeoutMs
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<{result?: any, stdout: string, stderr: string, code: number | null, timedOut?: boolean, aborted?: boolean, error?: string}>}
 */
export function runPythonJson(options) {
  const { python, script, args, payload, cwd, timeoutMs, signal } = options;
  return new Promise(resolve => {
    let child;
    try {
      child = spawn(python, [script, ...args], {
        cwd,
        windowsHide: true,
        env: {
          ...process.env,
          PYTHONIOENCODING: 'utf-8',
          PYTHONUNBUFFERED: '1',
          PYTHONDONTWRITEBYTECODE: '1',
        },
        stdio: ['pipe', 'pipe', 'pipe'],
      });
    } catch (error) {
      resolve({ stdout: '', stderr: '', code: null, error: errorMessage(error) });
      return;
    }
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let aborted = false;
    let settled = false;
    const cap = 8 * 1024 * 1024;
    const finish = extra => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', onAbort);
      const resultLine = stdout.split(/\r?\n/).reverse().find(line => line.startsWith('__GEOSEEKER_RESULT__ '));
      let result;
      let parseError;
      if (resultLine) {
        try {
          result = JSON.parse(resultLine.slice('__GEOSEEKER_RESULT__ '.length));
        } catch (error) {
          parseError = errorMessage(error);
        }
      }
      resolve({ result, stdout, stderr, code: child?.exitCode ?? null, timedOut, aborted, parseError, ...extra });
    };
    const onAbort = () => {
      aborted = true;
      try { child.kill(); } catch { /* already gone */ }
      finish({ aborted: true });
    };
    const timer = setTimeout(() => {
      timedOut = true;
      try { child.kill(); } catch { /* already gone */ }
      finish({ timedOut: true });
    }, Math.max(1000, timeoutMs));
    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', chunk => {
      stdout += chunk;
      if (stdout.length > cap) {
        stdout = stdout.slice(-cap);
        try { child.kill(); } catch { /* ignore */ }
      }
    });
    child.stderr.on('data', chunk => {
      stderr += chunk;
      if (stderr.length > cap) stderr = stderr.slice(-cap);
    });
    child.on('error', error => finish({ error: errorMessage(error) }));
    child.on('close', code => finish({ code }));
    try {
      child.stdin.end(JSON.stringify(payload));
    } catch (error) {
      finish({ error: errorMessage(error) });
    }
  });
}
