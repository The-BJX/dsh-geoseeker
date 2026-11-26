#!/usr/bin/env python3
"""GeoSeeker node runner.

Two modes:
  runner.py --registry <nodes_dir>   import every node and dump MANIFESTs
  runner.py --run <nodes_dir>        read one JSON job from stdin and run its node

The runner is the only component that executes node code. It prints one
sentinel-prefixed JSON line; node ``print`` output is left on stdout before it
and is treated as a log.
"""

from __future__ import annotations

import importlib.util
import json
import os
import sys
import traceback

SENTINEL = "__GEOSEEKER_RESULT__"
sys.dont_write_bytecode = True


def emit(payload: dict) -> None:
    sys.stdout.write(SENTINEL + " " + json.dumps(payload, ensure_ascii=False, default=str) + "\n")
    sys.stdout.flush()


def node_files(nodes_dir: str):
    for name in sorted(os.listdir(nodes_dir)):
        if not name.endswith(".py"):
            continue
        stem = name[:-3]
        if stem in {"common", "runner"} or stem.startswith("_"):
            continue
        yield stem, os.path.join(nodes_dir, name)


def load_module(stem: str, file: str):
    spec = importlib.util.spec_from_file_location(f"geoseeker_node_{stem}", file)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"cannot load {file}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def registry(nodes_dir: str) -> None:
    nodes = []
    errors = []
    for stem, file in node_files(nodes_dir):
        try:
            module = load_module(stem, file)
            manifest = getattr(module, "MANIFEST", None)
            if not isinstance(manifest, dict):
                raise RuntimeError("node does not define a MANIFEST dict")
            nodes.append({"stem": stem, "manifest": manifest})
        except Exception as error:  # noqa: BLE001 - one bad node must not hide the rest
            errors.append({
                "stem": stem,
                "file": file,
                "error": f"{type(error).__name__}: {error}",
                "traceback": traceback.format_exc(limit=8),
            })
    emit({"ok": True, "nodes": nodes, "errors": errors})


def run(nodes_dir: str) -> None:
    payload = json.load(sys.stdin)
    stem = str(payload.get("nodeType") or payload.get("nodeId") or "")
    file = os.path.join(nodes_dir, f"{stem}.py")
    if not os.path.isfile(file):
        emit({"ok": False, "error": {"kind": "missing_node", "message": f"node script not found: {file}"}})
        return
    try:
        module = load_module(stem, file)
        compute = getattr(module, "compute", None)
        if not callable(compute):
            raise RuntimeError("node does not define compute(inputs, params, context)")
        result = compute(
            payload.get("inputs") or {},
            payload.get("params") or {},
            payload.get("context") or {},
        )
        if result is None:
            result = {}
        if not isinstance(result, dict):
            raise RuntimeError("compute() must return a dict of output ports")
        emit({"ok": True, "outputs": result})
    except Exception as error:  # noqa: BLE001 - user code carries the message
        try:
            from common import NodeError  # type: ignore
        except Exception:  # noqa: BLE001
            NodeError = ()  # type: ignore
        is_node_error = bool(NodeError) and isinstance(error, NodeError)
        emit({
            "ok": False,
            "error": {
                "kind": "node" if is_node_error else "unexpected",
                "type": type(error).__name__,
                "message": str(error),
                "traceback": "" if is_node_error else traceback.format_exc(limit=12),
            },
        })


def main() -> int:
    if len(sys.argv) < 3:
        emit({"ok": False, "error": {"kind": "usage", "message": "runner.py --registry|--run <nodes_dir>"}})
        return 2
    mode, nodes_dir = sys.argv[1], sys.argv[2]
    nodes_dir = os.path.abspath(nodes_dir)
    sys.path.insert(0, nodes_dir)
    if mode == "--registry":
        registry(nodes_dir)
    elif mode == "--run":
        run(nodes_dir)
    else:
        emit({"ok": False, "error": {"kind": "usage", "message": f"unknown mode {mode}"}})
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
