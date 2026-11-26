window.__ModuleLoader__.load({
  id: "@local/dsh-geoseeker",
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
const React = require("react");
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/client/styles.css
var styles_default = `/* GeoSeeker panel. All colors come from host theme tokens. */
.gs-root {
  --gs-gap: 12px;
  --gs-radius: 10px;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  font-size: 13px;
  line-height: 1.45;
  letter-spacing: 0.01em;
}

.gs-root * { box-sizing: border-box; }
.gs-root button, .gs-root input, .gs-root select, .gs-root textarea { font: inherit; color: inherit; }
.gs-root h1, .gs-root h2, .gs-root h3, .gs-root h4, .gs-root p { margin: 0; }
.gs-root a { color: var(--dsw-alias-link); text-decoration: none; }
.gs-root a:hover { text-decoration: underline; }
.gs-muted { color: var(--dsw-alias-label-tertiary); }
.gs-pad { padding: 8px 10px; }
.gs-hint { color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.5; }

/* Header ------------------------------------------------------------------ */
.gs-header {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 58px;
  padding: 8px 16px;
  padding-top: calc(8px + var(--dsh-frame-top-clearance, 0px));
  border-bottom: 0.5px solid var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-base);
  flex-wrap: wrap;
}
.gs-brand { display: flex; align-items: center; gap: 10px; min-width: 178px; }
.gs-brand-mark {
  width: 32px; height: 32px; border-radius: 10px;
  display: grid; place-items: center;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent);
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, transparent);
}
.gs-brand h1 { font-size: 14px; font-weight: 650; letter-spacing: 0.02em; }
.gs-brand span { display: block; font-size: 11px; color: var(--dsw-alias-label-tertiary); }
.gs-case-bar { display: flex; align-items: center; gap: 4px; min-width: 0; flex: 1; }
.gs-case-label { font-size: 11px; color: var(--dsw-alias-label-tertiary); text-transform: uppercase; letter-spacing: 0.08em; }
.gs-case-bar select {
  min-width: 140px; max-width: 340px;
  height: 30px; border-radius: 8px; padding: 0 8px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  outline: none;
}
.gs-case-bar select:focus-visible { box-shadow: 0 0 0 2px var(--dsw-focus-ring-color); }
.gs-header-actions { display: flex; align-items: center; gap: 6px; margin-left: auto; }
.gs-save-badge { display: inline-flex; align-items: center; gap: 4px; color: var(--dsw-alias-label-tertiary); font-size: 11px; margin-right: 2px; }
.gs-save-badge.is-error { color: var(--dsw-alias-state-error-primary); }
.gs-save-badge.is-dirty { color: var(--dsw-alias-state-warn-primary); }
.gs-save-badge.is-saved { color: var(--dsw-alias-state-success-primary); }

/* Banners ----------------------------------------------------------------- */
.gs-banner {
  display: flex; align-items: center; gap: 8px;
  padding: 6px 16px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-layer-1);
  border-bottom: 0.5px solid var(--dsw-alias-border-l3);
}
.gs-banner.is-error { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-base)); }
.gs-banner.is-warn { color: var(--dsw-alias-state-warn-primary); }
.gs-banner span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gs-banner-close { margin-left: auto; border: 0; background: transparent; padding: 2px; cursor: pointer; color: inherit; opacity: .7; }
.gs-banner-close:hover { opacity: 1; }

/* Workspace --------------------------------------------------------------- */
.gs-workspace {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 224px minmax(0, 1fr) 342px;
}
.gs-palette {
  display: flex; flex-direction: column; min-height: 0;
  border-right: 0.5px solid var(--dsw-alias-border-l3);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 55%, var(--dsw-alias-bg-base));
}
.gs-palette-head { display: flex; align-items: center; justify-content: space-between; padding: 12px 12px 8px; }
.gs-palette-head h2 { font-size: 12px; text-transform: uppercase; letter-spacing: .08em; color: var(--dsw-alias-label-secondary); }
.gs-search {
  display: flex; align-items: center; gap: 6px;
  margin: 0 10px 8px; padding: 0 8px; height: 30px;
  border-radius: 8px; border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-tertiary);
}
.gs-search input { flex: 1; min-width: 0; border: 0; background: transparent; outline: none; font-size: 12px; }
.gs-palette-list { flex: 1; overflow: auto; padding: 0 8px 12px; min-height: 0; }
.gs-palette-group { padding: 8px 0 2px; }
.gs-palette-group h3 { font-size: 10px; text-transform: uppercase; letter-spacing: .1em; color: var(--dsw-alias-label-tertiary); padding: 0 4px 4px; }
.gs-palette-item {
  display: flex; align-items: center; gap: 8px; width: 100%;
  padding: 7px 8px; margin: 2px 0;
  border: 0.5px solid transparent; border-radius: 8px;
  background: transparent; text-align: left; cursor: pointer;
}
.gs-palette-item:hover { background: var(--dsw-alias-interactive-bg-hover); border-color: var(--dsw-alias-border-l3); }
.gs-palette-item > span:nth-child(2) { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.gs-palette-item strong { font-size: 12px; font-weight: 550; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gs-palette-item small { font-size: 10px; color: var(--dsw-alias-label-tertiary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gs-palette-item svg { color: var(--dsw-alias-label-tertiary); opacity: 0; }
.gs-palette-item:hover svg { opacity: 1; }
.gs-palette-hint { padding: 8px 12px 10px; font-size: 11px; color: var(--dsw-alias-label-tertiary); border-top: 0.5px solid var(--dsw-alias-border-l3); }

/* Canvas ------------------------------------------------------------------ */
.gs-canvas-wrap { position: relative; min-width: 0; min-height: 0; overflow: hidden; }
.gs-canvas {
  position: relative; height: 100%; width: 100%;
  overflow: hidden; cursor: grab; touch-action: none;
  background: var(--dsw-alias-bg-base);
}
.gs-canvas:active { cursor: grabbing; }
.gs-canvas-bg {
  position: absolute; inset: 0; pointer-events: none;
  background-image:
    linear-gradient(to right, color-mix(in srgb, var(--dsw-alias-border-l3) 55%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in srgb, var(--dsw-alias-border-l3) 55%, transparent) 1px, transparent 1px);
  background-size: 24px 24px;
  opacity: .55;
  mask-image: radial-gradient(ellipse at center, black 35%, transparent 95%);
}
.gs-world { position: absolute; top: 0; left: 0; width: 6000px; height: 4000px; transform-origin: 0 0; }
.gs-edges { position: absolute; top: 0; left: 0; overflow: visible; pointer-events: none; }
.gs-edge { fill: none; stroke: var(--dsw-alias-label-tertiary); stroke-width: 1.5; opacity: .65; pointer-events: none; }
.gs-edge.is-hover { stroke: var(--dsw-alias-brand-primary); stroke-width: 2.2; opacity: 1; }
.gs-edge.is-selected { stroke: var(--dsw-alias-state-error-primary); stroke-width: 2.4; opacity: 1; }
.gs-edge.is-temp { stroke: var(--dsw-alias-brand-primary); stroke-dasharray: 5 4; opacity: .9; }
.gs-edge-hit { fill: none; stroke: transparent; stroke-width: 14; pointer-events: stroke; cursor: pointer; }
.gs-edge-group:hover .gs-edge { stroke: var(--dsw-alias-state-error-primary); opacity: 1; }
.gs-canvas-tools { position: absolute; top: 10px; right: 10px; display: flex; gap: 4px; z-index: 5; }

.gs-node {
  position: absolute; display: flex; flex-direction: column;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 8px 22px -14px rgba(0,0,0,.55), 0 1px 0 color-mix(in srgb, white 4%, transparent) inset;
  user-select: none;
  transition: border-color .12s ease, box-shadow .12s ease;
}
.gs-node.is-selected { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, transparent), 0 10px 24px -14px rgba(0,0,0,.6); }
.gs-node.is-error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 70%, var(--dsw-alias-border-l2)); }
.gs-node.is-blocked { border-style: dashed; }
.gs-node-head { display: flex; align-items: center; gap: 7px; height: 34px; padding: 0 10px; cursor: grab; border-bottom: 0.5px solid var(--dsw-alias-border-l3); }
.gs-node-head:active { cursor: grabbing; }
.gs-node-dot { width: 8px; height: 8px; border-radius: 50%; flex: none; background: var(--dsw-alias-label-tertiary); }
.gs-cat-input { background: #7dcfff; }
.gs-cat-camera { background: #f7768e; }
.gs-cat-geometry { background: #e0af68; }
.gs-cat-display { background: #56d4dd; }
.gs-cat-solver { background: #bb9af7; }
.gs-cat-output { background: #3fb950; }
.gs-cat-utility { background: #8b93a7; }
.gs-node-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 600; }
.gs-node-status { width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-label-tertiary); opacity: .4; flex: none; }
.gs-status-ok { background: var(--dsw-alias-state-success-primary); opacity: 1; }
.gs-status-error { background: var(--dsw-alias-state-error-primary); opacity: 1; }
.gs-status-blocked { background: var(--dsw-alias-state-warn-primary); opacity: 1; }
.gs-node-rows { padding: 2px 10px; }
.gs-node-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; height: 21px; font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.gs-port-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 48%; }
.gs-port-label.is-missing { color: var(--dsw-alias-state-warn-primary); }
.gs-port-out { text-align: right; margin-left: auto; }
.gs-node-foot { display: flex; gap: 8px; padding: 3px 10px 8px; font-size: 10px; color: var(--dsw-alias-label-tertiary); overflow: hidden; white-space: nowrap; }
.gs-node-foot span { overflow: hidden; text-overflow: ellipsis; }
.gs-port {
  position: absolute; width: 11px; height: 11px; margin-top: -5.5px;
  border-radius: 50%; border: 1.5px solid var(--dsw-alias-label-tertiary);
  background: var(--dsw-alias-bg-base); padding: 0; cursor: crosshair;
  transition: transform .1s ease, border-color .1s ease, background .1s ease;
}
.gs-port:hover { transform: scale(1.35); border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-brand-primary); }
.gs-port-in { left: -5.5px; }
.gs-port-out-port { right: -5.5px; }
.gs-port.is-multi { border-radius: 3px; }
.gs-canvas-empty {
  position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%);
  width: min(420px, 80%); text-align: center; pointer-events: none;
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  color: var(--dsw-alias-label-secondary);
}
.gs-canvas-empty-mark { width: 56px; height: 56px; border-radius: 18px; display: grid; place-items: center; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-brand-primary); border: 0.5px solid var(--dsw-alias-border-l3); }
.gs-canvas-empty h3 { font-size: 15px; font-weight: 600; }
.gs-canvas-empty p { font-size: 12px; color: var(--dsw-alias-label-tertiary); line-height: 1.6; }

/* Buttons and fields ------------------------------------------------------ */
.gs-button {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  height: 30px; padding: 0 11px; border-radius: 8px;
  border: 0.5px solid transparent; cursor: pointer; white-space: nowrap;
  transition: background .12s ease, border-color .12s ease, color .12s ease, opacity .12s ease;
}
.gs-button:disabled { opacity: .5; cursor: default; }
.gs-button-primary { background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.gs-button-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
.gs-button-subtle { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l3); color: var(--dsw-alias-label-primary); }
.gs-button-subtle:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.gs-button-ghost { background: transparent; color: var(--dsw-alias-label-secondary); }
.gs-button-ghost:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.gs-button-danger { background: var(--dsw-alias-state-error-primary); color: #fff; }
.gs-button-danger-ghost { background: transparent; color: var(--dsw-alias-state-error-primary); }
.gs-button-danger-ghost:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); }
.gs-icon-button {
  width: 28px; height: 28px; display: grid; place-items: center;
  border-radius: 7px; border: 0.5px solid transparent; background: transparent;
  color: var(--dsw-alias-label-secondary); cursor: pointer; padding: 0;
}
.gs-icon-button:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.gs-icon-button:disabled { opacity: .45; cursor: default; }
.gs-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 10px; }
.gs-field-label { font-size: 11px; font-weight: 550; color: var(--dsw-alias-label-secondary); }
.gs-field-hint { font-size: 11px; color: var(--dsw-alias-label-tertiary); line-height: 1.5; }
.gs-field-control input[type="text"], .gs-field-control input[type="number"], .gs-field-control select, .gs-inline-field input, .gs-input-row input, .gs-json-field textarea {
  width: 100%; height: 30px; padding: 0 8px; border-radius: 7px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base); outline: none;
}
.gs-field-control input:focus, .gs-field-control select:focus, .gs-inline-field input:focus, .gs-input-row input:focus, .gs-json-field textarea:focus {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent);
}
.gs-json-field textarea { height: auto; min-height: 84px; padding: 7px 8px; resize: vertical; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11.5px; line-height: 1.5; }
.gs-field-error { color: var(--dsw-alias-state-error-primary); font-size: 11px; }
.gs-input-row { display: flex; gap: 6px; align-items: center; }
.gs-input-row input { flex: 1; min-width: 0; }
.gs-switch-row { display: flex; gap: 9px; align-items: flex-start; padding: 7px 0; cursor: pointer; }
.gs-switch-row input { margin-top: 2px; accent-color: var(--dsw-alias-brand-primary); }
.gs-switch-row span { display: flex; flex-direction: column; gap: 2px; }
.gs-switch-row strong { font-size: 12px; font-weight: 550; }
.gs-switch-row small { font-size: 11px; color: var(--dsw-alias-label-tertiary); }

/* Inspector --------------------------------------------------------------- */
.gs-inspector-wrap { min-height: 0; min-width: 0; border-left: 0.5px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-base); display: flex; flex-direction: column; }
.gs-inspector { display: flex; flex-direction: column; min-height: 0; height: 100%; }
.gs-inspector-head { display: flex; align-items: flex-start; gap: 8px; padding: 12px 14px 10px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); }
.gs-inspector-title { display: flex; gap: 8px; align-items: flex-start; min-width: 0; flex: 1; }
.gs-inspector-title .gs-node-dot { margin-top: 6px; }
.gs-inspector-title h2 { font-size: 13px; font-weight: 650; line-height: 1.3; word-break: break-word; }
.gs-inspector-title .gs-muted { font-size: 11px; }
.gs-inspector-actions { display: flex; gap: 2px; }
.gs-inspector-scroll { flex: 1; min-height: 0; overflow: auto; padding: 12px 14px 22px; }
.gs-node-description { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.6; margin-bottom: 12px; }
.gs-inspector-empty { padding: 48px 24px; text-align: center; color: var(--dsw-alias-label-tertiary); display: flex; flex-direction: column; align-items: center; gap: 8px; }
.gs-inspector-empty h3 { font-size: 14px; color: var(--dsw-alias-label-secondary); }
.gs-inspector-empty p { font-size: 12px; line-height: 1.6; max-width: 260px; }
.gs-empty-icon { width: 54px; height: 54px; border-radius: 18px; display: grid; place-items: center; background: var(--dsw-alias-bg-layer-2); border: 0.5px solid var(--dsw-alias-border-l3); }
.gs-section { border-top: 0.5px solid var(--dsw-alias-border-l3); padding: 12px 0; }
.gs-section:first-of-type { border-top: none; padding-top: 0; }
.gs-section-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.gs-section-head h3 { font-size: 10px; text-transform: uppercase; letter-spacing: .1em; color: var(--dsw-alias-label-tertiary); }
.gs-section-actions { display: flex; gap: 4px; }
.gs-param-list { display: flex; flex-direction: column; }
.gs-port-status { display: flex; flex-direction: column; gap: 6px; }
.gs-port-status-row { display: flex; align-items: center; gap: 7px; font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
.gs-port-status-row .gs-muted { font-size: 10.5px; }
.gs-port-status-row .gs-muted:last-child { margin-left: auto; text-align: right; }
.gs-conn-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-label-tertiary); opacity: .35; }
.gs-conn-dot.is-on { background: var(--dsw-alias-state-success-primary); opacity: 1; }
.gs-output-block { position: relative; }
.gs-output-actions { position: absolute; right: 4px; top: 4px; z-index: 2; }
.gs-code { margin: 0; padding: 10px; border-radius: 8px; background: var(--dsw-alias-markdown-code-block); border: 0.5px solid var(--dsw-alias-border-l3); overflow: auto; max-height: 280px; font-size: 10.5px; line-height: 1.55; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; }
.gs-error-box { display: flex; gap: 7px; align-items: flex-start; padding: 8px 10px; margin: 6px 0; border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent); color: var(--dsw-alias-state-error-primary); font-size: 11.5px; line-height: 1.5; white-space: pre-wrap; word-break: break-word; }
.gs-warn-text { color: var(--dsw-alias-state-warn-primary); font-size: 11.5px; margin-top: 5px; }
.gs-inline-empty { display: flex; gap: 9px; align-items: center; padding: 14px; border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-tertiary); font-size: 12px; }
.gs-meta-grid { display: flex; flex-wrap: wrap; gap: 4px 10px; color: var(--dsw-alias-label-tertiary); font-size: 11px; margin-top: 7px; }
.gs-chip-row { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 8px; }
.gs-chip { display: inline-flex; align-items: center; height: 21px; padding: 0 8px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); border: 0.5px solid var(--dsw-alias-border-l3); font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.gs-chip.is-warn { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 55%, var(--dsw-alias-border-l3)); color: var(--dsw-alias-state-warn-primary); }
.gs-result-card { padding: 11px 12px; border-radius: 9px; background: var(--dsw-alias-bg-layer-1); border: 0.5px solid var(--dsw-alias-border-l2); margin: 8px 0; }
.gs-result-label { font-size: 10px; text-transform: uppercase; letter-spacing: .09em; color: var(--dsw-alias-label-tertiary); }
.gs-result-coord { font-size: 17px; font-weight: 600; font-variant-numeric: tabular-nums; margin: 3px 0; }
.gs-result-card .gs-button { margin-top: 8px; }
.gs-link { font-size: 11.5px; }
.gs-big-number { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; min-width: 82px; padding: 10px 8px; border-radius: 9px; background: var(--dsw-alias-bg-layer-1); border: 0.5px solid var(--dsw-alias-border-l3); font-size: 18px; font-weight: 600; font-variant-numeric: tabular-nums; }
.gs-big-number small { font-size: 9px; text-transform: uppercase; letter-spacing: .1em; color: var(--dsw-alias-label-tertiary); font-weight: 500; }
.gs-sun-view { display: flex; gap: 8px; flex-wrap: wrap; }

/* Picture / frame picker -------------------------------------------------- */
.gs-picture-editor { display: flex; flex-direction: column; gap: 8px; }
.gs-picture-frame { border-radius: 9px; overflow: hidden; border: 0.5px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); min-height: 120px; display: flex; align-items: center; justify-content: center; }
.gs-picture-frame img { display: block; width: 100%; height: auto; max-height: 300px; object-fit: contain; }
.gs-picture-actions { display: flex; gap: 6px; }
.gs-image-empty { display: flex; flex-direction: column; align-items: center; gap: 7px; padding: 26px 16px; text-align: center; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; }
.gs-image-loading { display: flex; align-items: center; gap: 8px; padding: 26px; color: var(--dsw-alias-label-tertiary); font-size: 12px; }
.gs-image-picker { display: flex; flex-direction: column; gap: 7px; }
.gs-image-stage { position: relative; border-radius: 9px; overflow: hidden; background: var(--dsw-alias-bg-layer-2); cursor: crosshair; }
.gs-image-stage img { display: block; width: 100%; height: auto; user-select: none; }
.gs-image-crosshair { position: absolute; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%; border: 1.5px solid #fff; box-shadow: 0 0 0 1.5px rgba(0,0,0,.65); pointer-events: none; }
.gs-image-crosshair::before, .gs-image-crosshair::after { content: ''; position: absolute; background: #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.5); }
.gs-image-crosshair::before { left: 50%; top: -7px; width: 1px; height: 30px; }
.gs-image-crosshair::after { top: 50%; left: -7px; height: 1px; width: 30px; }
.gs-image-readout { display: flex; gap: 10px; font-family: ui-monospace, Consolas, monospace; font-size: 11px; color: var(--dsw-alias-label-tertiary); }

/* Line picker */
.gs-line-picker { display: flex; flex-direction: column; gap: 7px; }
.gs-line-toolbar { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.gs-line-mode { display: inline-flex; align-items: center; gap: 5px; height: 26px; padding: 0 8px; border-radius: 7px; border: 0.5px solid var(--dsw-alias-border-l2); background: transparent; color: var(--dsw-alias-label-secondary); font-size: 11px; cursor: pointer; }
.gs-line-mode.is-active { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); }
.gs-line-swatch { width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-label-tertiary); }
.gs-line-swatch.is-start { background: var(--dsw-alias-brand-primary); }
.gs-line-swatch.is-end { background: var(--dsw-alias-state-warn-primary); }
.gs-line-readout { margin-left: auto; font-family: ui-monospace, Consolas, monospace; font-size: 10px; color: var(--dsw-alias-label-tertiary); }
.gs-line-stage { cursor: crosshair; }
.gs-line-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.gs-line-svg line { stroke: var(--dsw-alias-brand-primary); stroke-width: 2; stroke-dasharray: 5 3; filter: drop-shadow(0 1px 1px rgba(0,0,0,.45)); }
.gs-line-endpoint { position: absolute; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; background: var(--dsw-alias-bg-base); border: 2px solid var(--dsw-alias-brand-primary); pointer-events: none; box-shadow: 0 0 0 1px rgba(0,0,0,.35); }
.gs-line-endpoint.is-end { border-color: var(--dsw-alias-state-warn-primary); }
.gs-line-endpoint.is-active { box-shadow: 0 0 0 3px var(--dsw-focus-ring-color); }

/* Zoomable point/line picker */
.gs-zoom { display: flex; flex-direction: column; gap: 7px; min-height: 0; }
.gs-zoom-toolbar { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.gs-zoom-spacer { flex: 1; }
.gs-zoom-level { min-width: 38px; text-align: center; font-size: 10px; color: var(--dsw-alias-label-tertiary); font-variant-numeric: tabular-nums; }
.gs-zoom-stage {
  position: relative; height: 310px; overflow: hidden;
  border-radius: 9px; border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  touch-action: none; user-select: none; cursor: crosshair;
}
.gs-zoom-stage.is-dragging { cursor: grabbing; }
.gs-zoom-stage.is-full { height: calc(90vh - 150px); min-height: 360px; }
.gs-zoom-content { position: absolute; }
.gs-zoom-content img { display: block; width: 100%; height: 100%; object-fit: fill; user-select: none; pointer-events: none; }
.gs-zoom-overlay { position: absolute; inset: 0; pointer-events: none; }
.gs-zoom-crosshair { position: absolute; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%; border: 1.5px solid #fff; box-shadow: 0 0 0 1.5px rgba(0,0,0,.65); }
.gs-zoom-crosshair::before, .gs-zoom-crosshair::after { content: ''; position: absolute; background: #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.5); }
.gs-zoom-crosshair::before { left: 50%; top: -7px; width: 1px; height: 30px; }
.gs-zoom-crosshair::after { top: 50%; left: -7px; height: 1px; width: 30px; }
.gs-zoom-line-svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.gs-zoom-line-svg line { stroke: var(--dsw-alias-brand-primary); stroke-width: 2; stroke-dasharray: 5 3; filter: drop-shadow(0 1px 1px rgba(0,0,0,.5)); }
.gs-zoom-endpoint { position: absolute; width: 13px; height: 13px; margin: -6.5px 0 0 -6.5px; border-radius: 50%; background: var(--dsw-alias-bg-base); border: 2px solid var(--dsw-alias-brand-primary); box-shadow: 0 0 0 1px rgba(0,0,0,.4); }
.gs-zoom-endpoint.is-end { border-color: var(--dsw-alias-state-warn-primary); }
.gs-zoom-endpoint.is-active { box-shadow: 0 0 0 3px var(--dsw-focus-ring-color); }
.gs-zoom-hidden-image { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; overflow: hidden; }
.gs-zoom-hidden-image img { width: 1px; height: 1px; }
.gs-zoom .gs-image-readout, .gs-zoom .gs-line-readout { font-family: ui-monospace, Consolas, monospace; font-size: 10px; color: var(--dsw-alias-label-tertiary); }
.gs-modal.gs-modal-fullscreen { width: min(1320px, 97vw); height: 93vh; max-height: 93vh; }
.gs-modal.gs-modal-fullscreen .gs-modal-body { padding: 8px; display: flex; flex-direction: column; min-height: 0; }
.gs-modal.gs-modal-fullscreen .gs-zoom { flex: 1; min-height: 0; }

/* Map --------------------------------------------------------------------- */
.gs-map { display: flex; flex-direction: column; gap: 7px; }
.gs-map-stage { position: relative; height: 300px; border-radius: 9px; overflow: hidden; background: var(--dsw-alias-bg-layer-2); cursor: crosshair; touch-action: none; user-select: none; }
.gs-map-stage.is-readonly { cursor: grab; }
.gs-map-stage.is-readonly:active { cursor: grabbing; }
.gs-map-tile { position: absolute; width: 256px; height: 256px; user-select: none; pointer-events: none; }
.gs-map-grid { position: absolute; inset: 0; pointer-events: none; background-image: linear-gradient(to right, rgba(0,0,0,.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,.04) 1px, transparent 1px); background-size: 64px 64px; }
.gs-map-marker { position: absolute; width: 18px; height: 18px; margin: -18px 0 0 -9px; pointer-events: none; filter: drop-shadow(0 2px 3px rgba(0,0,0,.45)); }
.gs-map-marker span { position: absolute; inset: 0; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); background: var(--dsw-alias-brand-primary); border: 1.5px solid #fff; }
.gs-map-marker::after { content: ''; position: absolute; left: 50%; top: 50%; width: 5px; height: 5px; margin: -3px 0 0 -3px; border-radius: 50%; background: #fff; }
.gs-map-zoom { position: absolute; top: 8px; right: 8px; display: flex; flex-direction: column; gap: 3px; background: var(--dsw-alias-bg-overlay); border-radius: 7px; padding: 2px; box-shadow: 0 4px 12px rgba(0,0,0,.2); }
.gs-map-attribution { position: absolute; right: 4px; bottom: 3px; padding: 1px 4px; border-radius: 3px; background: rgba(255,255,255,.82); color: #333; font-size: 9px; max-width: 65%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gs-map-attribution a { color: #333; }
.gs-map-source-row { display: flex; align-items: center; gap: 5px; }
.gs-map-source-label { display: flex; align-items: center; gap: 6px; flex: 1; min-width: 0; font-size: 11px; color: var(--dsw-alias-label-tertiary); }
.gs-map-source-label select { flex: 1; min-width: 0; height: 27px; border-radius: 6px; border: 0.5px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); padding: 0 6px; font-size: 11px; }
.gs-map-datum-note { margin: 0; font-size: 10px; }
.gs-map-offline { position: absolute; left: 8px; top: 8px; max-width: 240px; padding: 5px 7px; border-radius: 6px; background: rgba(0,0,0,.72); color: #fff; font-size: 10px; line-height: 1.4; }
.gs-map-controls { display: flex; gap: 8px; }
.gs-inline-field { display: flex; align-items: center; gap: 6px; flex: 1; min-width: 0; font-size: 11px; color: var(--dsw-alias-label-tertiary); }
.gs-inline-field input { flex: 1; min-width: 0; height: 27px; font-size: 11.5px; }

/* Show preview ------------------------------------------------------------ */
.gs-show { display: flex; flex-direction: column; gap: 8px; }
.gs-show-image { position: relative; overflow: hidden; border-radius: 8px; border: 0.5px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); }
.gs-show-image img { display: block; width: 100%; height: auto; }
.gs-show-overlay { position: absolute; inset: 0; pointer-events: none; }
.gs-show-svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.gs-show-line { stroke: var(--dsw-alias-brand-primary); stroke-width: 2; stroke-dasharray: 5 3; }
.gs-show-line.is-horizon { stroke: var(--dsw-alias-state-warn-primary); stroke-dasharray: 7 4; }
.gs-show-point { position: absolute; width: 11px; height: 11px; margin: -5.5px 0 0 -5.5px; border-radius: 50%; border: 2px solid var(--dsw-alias-brand-primary); background: var(--dsw-alias-bg-base); }
.gs-show-point.is-end { border-color: var(--dsw-alias-state-warn-primary); }
.gs-show-crosshair { position: absolute; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%; border: 1.5px solid #fff; box-shadow: 0 0 0 1.5px rgba(0,0,0,.65); }
.gs-show-crosshair.is-vanish { border-radius: 2px; border-color: var(--dsw-alias-state-warn-primary); }
.gs-show-infinity { position: absolute; left: 50%; top: 8px; transform: translateX(-50%); padding: 2px 6px; border-radius: 4px; background: rgba(0,0,0,.65); color: #fff; font-size: 10px; }
.gs-show .gs-code { max-height: 240px; }

/* Status ------------------------------------------------------------------ */
.gs-status { display: flex; align-items: center; gap: 14px; min-height: 28px; padding: 0 16px; border-top: 0.5px solid var(--dsw-alias-border-l3); font-size: 10.5px; color: var(--dsw-alias-label-tertiary); background: var(--dsw-alias-bg-base); }
.gs-status > span { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
.gs-status .is-ok { color: var(--dsw-alias-state-success-primary); }
.gs-status .is-error { color: var(--dsw-alias-state-error-primary); }
.gs-status .is-warn { color: var(--dsw-alias-state-warn-primary); }
.gs-status-spacer { flex: 1; }

/* Modal / docs ------------------------------------------------------------ */
.gs-modal-backdrop { position: fixed; inset: 0; z-index: 80; display: flex; align-items: center; justify-content: center; padding: 24px; background: rgba(8,10,14,.46); backdrop-filter: blur(2px); }
.gs-modal { width: min(560px, 96vw); max-height: min(760px, 88vh); display: flex; flex-direction: column; border-radius: 14px; border: 0.5px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-overlay); box-shadow: 0 24px 70px -20px rgba(0,0,0,.65); overflow: hidden; }
.gs-modal-wide { width: min(960px, 96vw); }
.gs-modal-head { display: flex; align-items: center; gap: 8px; padding: 12px 14px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); }
.gs-modal-head h2 { font-size: 14px; font-weight: 600; flex: 1; }
.gs-modal-body { padding: 14px; overflow: auto; min-height: 0; }
.gs-modal-foot { display: flex; justify-content: flex-end; gap: 7px; padding: 10px 14px; border-top: 0.5px solid var(--dsw-alias-border-l3); }
.gs-docs { display: flex; gap: 16px; min-height: 360px; }
.gs-docs-nav { width: 148px; flex: none; display: flex; flex-direction: column; gap: 2px; }
.gs-docs-tab { text-align: left; padding: 6px 8px; border-radius: 7px; border: 0; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 12px; }
.gs-docs-tab:hover { background: var(--dsw-alias-interactive-bg-hover); }
.gs-docs-tab.is-active { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-weight: 550; }
.gs-docs-body { flex: 1; min-width: 0; max-height: 62vh; overflow: auto; padding-right: 6px; }
.gs-docs-loading { display: flex; align-items: center; gap: 8px; color: var(--dsw-alias-label-tertiary); }
.gs-markdown { font-size: 12px; line-height: 1.65; color: var(--dsw-alias-label-secondary); }
.gs-markdown h2, .gs-markdown h3, .gs-markdown h4, .gs-markdown h5 { color: var(--dsw-alias-label-primary); margin: 16px 0 6px; font-weight: 650; }
.gs-markdown h2 { font-size: 17px; } .gs-markdown h3 { font-size: 14px; } .gs-markdown h4 { font-size: 12.5px; } .gs-markdown h5 { font-size: 12px; }
.gs-markdown p { margin: 6px 0; }
.gs-markdown ul, .gs-markdown ol { margin: 6px 0; padding-left: 20px; }
.gs-markdown li { margin: 3px 0; }
.gs-markdown code { padding: 1px 4px; border-radius: 4px; background: var(--dsw-alias-markdown-inline-code); color: var(--dsw-alias-label-primary); font-size: 10.5px; font-family: ui-monospace, Consolas, monospace; }
.gs-markdown pre.gs-code { margin: 8px 0; max-height: none; }
.gs-markdown pre.gs-code code { background: transparent; padding: 0; color: inherit; }
.gs-markdown strong { color: var(--dsw-alias-label-primary); }

.gs-spinner { display: inline-block; border-radius: 50%; border: 1.6px solid currentColor; border-right-color: transparent; animation: gs-spin .7s linear infinite; flex: none; }
.gs-spinner-label { display: inline-flex; align-items: center; gap: 6px; }
@keyframes gs-spin { to { transform: rotate(360deg); } }
.gs-loading { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; color: var(--dsw-alias-label-tertiary); text-align: center; padding: 40px; }
.gs-loading h2 { font-size: 16px; color: var(--dsw-alias-label-primary); }
.gs-loading p { font-size: 12px; max-width: 420px; }

@media (max-width: 1180px) {
  .gs-workspace { grid-template-columns: 196px minmax(0, 1fr) 304px; }
  .gs-brand { min-width: 140px; }
  .gs-brand span { display: none; }
}
@media (max-width: 860px) {
  .gs-workspace { grid-template-columns: 170px minmax(0, 1fr) 280px; }
  .gs-brand { min-width: 120px; }
  .gs-case-bar { flex-wrap: wrap; }
  .gs-case-bar select { min-width: 110px; max-width: 200px; }
}
@media (max-width: 720px) {
  .gs-workspace { grid-template-columns: 150px minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) 300px; }
  .gs-inspector-wrap { grid-column: 1 / -1; grid-row: 2; border-left: none; border-top: 0.5px solid var(--dsw-alias-border-l3); }
}
@media (prefers-reduced-motion: reduce) {
  .gs-spinner { animation-duration: 1.4s; }
}
`;

// src/client/api.ts
var RpcError = class extends Error {
  constructor(code, message) {
    super(message);
    __publicField(this, "code");
    this.name = "RpcError";
    this.code = code;
  }
};
function createApi(ctx) {
  const connection = ctx.get("connection");
  if (!connection?.rpc?.call) {
    throw new RpcError("geoseeker/no-connection", "GeoSeeker cannot reach its Host channel.");
  }
  const call = async (method, args, signal) => {
    const result = await connection.rpc.call("/api", "geoseeker", { method, args: args ?? null }, signal);
    if (!result || result.ok !== true) {
      const error = result?.error ?? {};
      throw new RpcError(error.code ?? "geoseeker/rpc", error.message ?? `GeoSeeker RPC ${method} failed`);
    }
    return result.value;
  };
  return {
    call,
    bootstrap: () => call("bootstrap"),
    load: (id) => call("load", { id }),
    create: (title) => call("create", { title }),
    save: (graph, baseRev) => call("save", { case: graph, baseRev }),
    remove: (id) => call("remove", { id }),
    rename: (id, title) => call("rename", { id, title }),
    run: (id, signal) => call("run", { id }, signal),
    uploadImage: (caseId, name, dataUrl) => call("uploadImage", { caseId, name, dataUrl }),
    assetData: (caseId, nodeId) => call("assetData", { caseId, nodeId }),
    reloadNodes: () => call("reloadNodes"),
    docs: (topic, node) => call("docs", { topic, node }),
    nodeSource: (id) => call("nodeSource", { id })
  };
}
var assetCache = /* @__PURE__ */ new Map();
function loadAsset(api, caseId, nodeId, version = 0) {
  const key = `${caseId}:${nodeId}:${version}`;
  const cached = assetCache.get(key);
  if (cached) return cached;
  const request = api.assetData(caseId, nodeId).catch((error) => {
    assetCache.delete(key);
    throw error;
  });
  assetCache.set(key, request);
  return request;
}
function invalidateAsset(caseId, nodeId) {
  for (const key of [...assetCache.keys()]) {
    if (key.startsWith(`${caseId}:${nodeId}:`)) assetCache.delete(key);
  }
}

// src/client/i18n.ts
var NS = "geoseeker";
var en = {
  "panel.label": "GeoSeeker",
  "app.name": "GeoSeeker",
  "app.tagline": "Locate the camera from a picture",
  "case.label": "Case",
  "case.new": "New case",
  "case.rename": "Rename case",
  "case.delete": "Delete case",
  "case.untitled": "Untitled case",
  "case.deleteConfirm": "Delete \u201C{title}\u201D? Its graph and saved run are removed. Uploaded images stay on disk.",
  "case.newPrompt": "Name this geolocation case",
  "toolbar.run": "Run graph",
  "toolbar.running": "Running\u2026",
  "toolbar.save": "Save",
  "toolbar.saved": "Saved",
  "toolbar.saving": "Saving\u2026",
  "toolbar.docs": "Docs",
  "toolbar.reload": "Reload nodes",
  "toolbar.refresh": "Refresh case",
  "palette.title": "Nodes",
  "palette.search": "Filter nodes\u2026",
  "palette.empty": "No node matches that filter.",
  "palette.hint": "Click to add. Connect an output port to an input port.",
  "cat.input": "Inputs",
  "cat.camera": "Camera",
  "cat.geometry": "Geometry",
  "cat.display": "Display",
  "show.hint": "Connect any output to Value to inspect it. Connect a Picture as the backdrop to draw frame-space values over the image.",
  "show.altitude": "Altitude",
  "show.atInfinity": "at infinity",
  "show.type.picture": "Picture",
  "show.type.world": "World position",
  "show.type.intrinsics": "Intrinsic matrix",
  "show.type.line": "Frame line",
  "show.type.horizon": "Horizon",
  "show.type.vanish": "Vanishing point",
  "show.type.frame": "Frame point",
  "show.type.array": "Array",
  "show.type.number": "Number",
  "show.type.boolean": "Boolean",
  "show.type.string": "Text",
  "show.type.json": "JSON",
  "show.type.empty": "Empty",
  "cat.solver": "Solvers",
  "cat.output": "Outputs",
  "cat.utility": "Utility",
  "canvas.empty.title": "Start a graph",
  "canvas.empty.body": "Add a Picture, a Ground point on map, and a Ground point on frame. Bind pairs with Control point pair, then connect several pairs into Resect camera.",
  "canvas.fit": "Fit graph",
  "inspector.empty.title": "Nothing selected",
  "inspector.empty.body": "Select a node to edit its parameters, inspect its outputs, or read its assumptions.",
  "inspector.node": "Node",
  "inspector.docs": "Reference",
  "inspector.outputs": "Last run",
  "inspector.noOutputs": "No result yet. Run the graph to see this node\u2019s outputs.",
  "inspector.deleteNode": "Delete node",
  "inspector.params": "Parameters",
  "inspector.noParams": "This node has no parameters.",
  "inspector.inputs": "Inputs",
  "inspector.missingInputs": "Unconnected inputs",
  "inspector.stale": "The graph changed since the last run.",
  "status.python": "Python",
  "status.nodes": "{count} node types",
  "status.links": "{count} links",
  "status.ready": "Ready",
  "status.error": "Error",
  "status.conflict": "The case changed elsewhere; reloaded the newer version.",
  "status.unsaved": "Unsaved changes",
  "status.savedAt": "Saved {time}",
  "status.offline": "Disconnected",
  "image.choose": "Choose image",
  "image.replace": "Replace image",
  "image.empty": "No image selected. Choose a JPEG, PNG, WebP, GIF, BMP, or TIFF.",
  "image.uploading": "Uploading\u2026",
  "image.tooLarge": "That image is larger than {mb} MB.",
  "image.invalid": "That file is not a supported image.",
  "image.zoomIn": "Zoom in",
  "image.zoomOut": "Zoom out",
  "image.fit": "Fit image",
  "image.fullscreen": "Full screen",
  "image.fullscreenTitle": "Pick precisely",
  "image.zoomHint": "Scroll or use the buttons to zoom, drag to pan, click to place.",
  "image.pickerLabel": "Image picker",
  "frame.hint": "Click the image to place the point. Pick the base of the landmark, not its roof. Use scroll/buttons and full screen for a precise pick.",
  "frame.noPicture": "Connect a Picture node to this frame point first.",
  "line.start": "Start point",
  "line.end": "End point",
  "line.hint": "Click the start and end of one 3D edge. For the corner, mark two parallel edges per direction. Use zoom and full screen for precision.",
  "line.noPicture": "Connect a Picture node to this frame line first.",
  "line.readout": "start {u1}, {v1} \xB7 end {u2}, {v2}",
  "corner.needLines": "Connect at least two parallel FrameLine nodes to each of the X, Y, and Z directions.",
  "corner.needInputs": "Each direction needs one VanishPoint, or at least two parallel FrameLine nodes.",
  "corner.status": "{vp} VP \xB7 {lines} lines",
  "corner.lines": "{count} lines",
  "corner.focal": "Focal length",
  "corner.principal": "Principal point",
  "corner.fov": "Horizontal FOV",
  "corner.rms": "Orthogonality RMS",
  "corner.angles": "Direction angles",
  "corner.warnings": "Warnings",
  "level.rotation": "Roll {deg}\xB0",
  "level.noK": "Connect K to also obtain the transformed K\u2032.",
  "map.hint": "Click the map to move the point, or type coordinates below.",
  "map.source": "Map source",
  "map.customSource": "Custom tiles\u2026",
  "map.settings": "Map source settings",
  "map.settingsTitle": "Map source",
  "map.customHint": "A custom XYZ tile template. Supports {z}, {x}, {y}, and {s}. Example: https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=YOUR_KEY. The URL, including any key, is stored in this browser\u2019s localStorage.",
  "map.customUrl": "Tile URL template",
  "map.datum": "Coordinate datum",
  "map.datumHint": "WGS84 for OSM/Esri/CARTO. GCJ-02 for Amap and most Chinese providers; GeoSeeker still stores WGS84.",
  "map.customAttribution": "Attribution",
  "map.maxZoom": "Maximum zoom",
  "map.invalidTemplate": "The URL template must contain {z}, {x}, and {y}.",
  "map.invalidZoom": "Maximum zoom must be between 1 and 22.",
  "map.gcjNote": "GCJ-02 base map; coordinates are converted to WGS84 for the graph.",
  "map.attribution": "\xA9 OpenStreetMap contributors",
  "map.offline": "Map tiles are unavailable; typed coordinates still work.",
  "map.lat": "Latitude",
  "map.lon": "Longitude",
  "map.zoomIn": "Zoom in",
  "map.zoomOut": "Zoom out",
  "map.recenter": "Center on answer",
  "time.now": "Now",
  "time.iso": "ISO 8601 time",
  "time.offset": "UTC offset (minutes)",
  "resect.controls": "{count} control points",
  "resect.result": "Resection result",
  "resect.createAnswer": "Use result as answer",
  "sun.azimuth": "azimuth",
  "sun.altitude": "altitude",
  "sun.shadow": "shadow",
  "resect.needControls": "Connect at least three Control point pairs (or two with a known heading).",
  "answer.position": "Proposed answer",
  "picture.meta": "Image metadata",
  "picture.dimensions": "{width} \xD7 {height} px",
  "picture.exif": "EXIF",
  "common.add": "Add",
  "common.cancel": "Cancel",
  "common.create": "Create",
  "common.delete": "Delete",
  "common.close": "Close",
  "common.copy": "Copy",
  "common.copied": "Copied",
  "common.retry": "Retry",
  "common.loading": "Loading\u2026",
  "common.none": "None",
  "common.unknown": "Unknown",
  "common.apply": "Apply",
  "common.dismiss": "Dismiss",
  "docs.title": "GeoSeeker documentation",
  "docs.overview": "Overview",
  "docs.authoring": "Writing a node",
  "docs.types": "Value types",
  "docs.catalog": "Node catalogue",
  "docs.security": "Execution model",
  "error.connection": "GeoSeeker cannot reach its Host channel. Reload the page or restart the Desktop app.",
  "error.docs": "Could not load the document.",
  "error.run": "The run failed: {message}",
  "notice.runOk": "Run completed in {ms} ms.",
  "notice.runFailed": "Run finished with {errors} error(s).",
  "notice.nodesReloaded": "Reloaded {count} node types.",
  "edge.type": "Those ports are incompatible: {from} \u2192 {to}.",
  "edge.occupied": "That input already has an edge. Remove it first, or use a multi-input port.",
  "empty.title": "GeoSeeker is loading",
  "empty.body": "Preparing the node library and case storage."
};
var zh = {
  "panel.label": "GeoSeeker",
  "app.name": "GeoSeeker",
  "app.tagline": "\u4ECE\u4E00\u5F20\u7167\u7247\u5B9A\u4F4D\u62CD\u6444\u70B9",
  "case.label": "\u6848\u4F8B",
  "case.new": "\u65B0\u5EFA\u6848\u4F8B",
  "case.rename": "\u91CD\u547D\u540D\u6848\u4F8B",
  "case.delete": "\u5220\u9664\u6848\u4F8B",
  "case.untitled": "\u672A\u547D\u540D\u6848\u4F8B",
  "case.deleteConfirm": "\u5220\u9664\u201C{title}\u201D\uFF1F\u5176\u8282\u70B9\u56FE\u4E0E\u8FD0\u884C\u7ED3\u679C\u4F1A\u88AB\u79FB\u9664\uFF0C\u5DF2\u4E0A\u4F20\u7684\u56FE\u7247\u4ECD\u4FDD\u7559\u5728\u78C1\u76D8\u4E0A\u3002",
  "case.newPrompt": "\u4E3A\u8FD9\u4E2A\u5730\u7406\u5B9A\u4F4D\u6848\u4F8B\u547D\u540D",
  "toolbar.run": "\u8FD0\u884C\u56FE",
  "toolbar.running": "\u8FD0\u884C\u4E2D\u2026",
  "toolbar.save": "\u4FDD\u5B58",
  "toolbar.saved": "\u5DF2\u4FDD\u5B58",
  "toolbar.saving": "\u4FDD\u5B58\u4E2D\u2026",
  "toolbar.docs": "\u6587\u6863",
  "toolbar.reload": "\u91CD\u8F7D\u8282\u70B9",
  "toolbar.refresh": "\u5237\u65B0\u6848\u4F8B",
  "palette.title": "\u8282\u70B9",
  "palette.search": "\u7B5B\u9009\u8282\u70B9\u2026",
  "palette.empty": "\u6CA1\u6709\u5339\u914D\u7684\u8282\u70B9\u3002",
  "palette.hint": "\u70B9\u51FB\u6DFB\u52A0\u3002\u628A\u8F93\u51FA\u7AEF\u53E3\u62D6\u5230\u8F93\u5165\u7AEF\u53E3\u5373\u53EF\u8FDE\u7EBF\u3002",
  "cat.input": "\u8F93\u5165",
  "cat.camera": "\u76F8\u673A",
  "cat.geometry": "\u51E0\u4F55",
  "cat.display": "\u663E\u793A",
  "show.hint": "\u628A\u4EFB\u610F\u8F93\u51FA\u8FDE\u63A5\u5230\u201C\u8981\u67E5\u770B\u7684\u503C\u201D\u5373\u53EF\u9884\u89C8\uFF1B\u8FDE\u63A5\u4E00\u5F20\u56FE\u7247\u4F5C\u4E3A\u80CC\u666F\uFF0C\u53EF\u5728\u56FE\u4E0A\u7ED8\u5236\u753B\u9762\u5750\u6807\u3001\u76F4\u7EBF\u3001\u5730\u5E73\u7EBF\u6216\u706D\u70B9\u3002",
  "show.altitude": "\u6D77\u62D4",
  "show.atInfinity": "\u5728\u65E0\u7A77\u8FDC",
  "show.type.picture": "\u56FE\u7247",
  "show.type.world": "\u4E16\u754C\u5750\u6807",
  "show.type.intrinsics": "\u5185\u53C2\u77E9\u9635",
  "show.type.line": "\u753B\u9762\u76F4\u7EBF",
  "show.type.horizon": "\u5730\u5E73\u7EBF",
  "show.type.vanish": "\u6D88\u5931\u70B9",
  "show.type.frame": "\u753B\u9762\u5750\u6807",
  "show.type.array": "\u6570\u7EC4",
  "show.type.number": "\u6570\u503C",
  "show.type.boolean": "\u5E03\u5C14\u503C",
  "show.type.string": "\u6587\u672C",
  "show.type.json": "JSON",
  "show.type.empty": "\u7A7A",
  "cat.solver": "\u89E3\u7B97",
  "cat.output": "\u8F93\u51FA",
  "cat.utility": "\u5DE5\u5177",
  "canvas.empty.title": "\u5F00\u59CB\u4E00\u5F20\u56FE",
  "canvas.empty.body": "\u6DFB\u52A0\u201C\u56FE\u7247\u201D\u201C\u5730\u56FE\u70B9\u201D\u201C\u753B\u9762\u70B9\u201D\uFF1B\u7528\u201C\u63A7\u5236\u70B9\u5BF9\u201D\u7ED1\u5B9A\u5BF9\u5E94\u5173\u7CFB\uFF0C\u518D\u628A\u591A\u4E2A\u63A7\u5236\u70B9\u63A5\u5165\u201C\u76F8\u673A\u4EA4\u4F1A\u201D\u3002",
  "canvas.fit": "\u9002\u5E94\u5168\u56FE",
  "inspector.empty.title": "\u672A\u9009\u62E9\u8282\u70B9",
  "inspector.empty.body": "\u9009\u62E9\u4E00\u4E2A\u8282\u70B9\u4EE5\u7F16\u8F91\u53C2\u6570\u3001\u67E5\u770B\u8F93\u51FA\u6216\u9605\u8BFB\u5176\u5047\u8BBE\u3002",
  "inspector.node": "\u8282\u70B9",
  "inspector.docs": "\u53C2\u8003",
  "inspector.outputs": "\u4E0A\u6B21\u8FD0\u884C",
  "inspector.noOutputs": "\u8FD8\u6CA1\u6709\u7ED3\u679C\u3002\u8FD0\u884C\u56FE\u540E\u53EF\u5728\u8FD9\u91CC\u67E5\u770B\u8BE5\u8282\u70B9\u7684\u8F93\u51FA\u3002",
  "inspector.deleteNode": "\u5220\u9664\u8282\u70B9",
  "inspector.params": "\u53C2\u6570",
  "inspector.noParams": "\u8BE5\u8282\u70B9\u6CA1\u6709\u53C2\u6570\u3002",
  "inspector.inputs": "\u8F93\u5165",
  "inspector.missingInputs": "\u672A\u8FDE\u63A5\u7684\u8F93\u5165",
  "inspector.stale": "\u56FE\u5728\u8FD0\u884C\u540E\u53D1\u751F\u4E86\u53D8\u5316\u3002",
  "status.python": "Python",
  "status.nodes": "{count} \u79CD\u8282\u70B9",
  "status.links": "{count} \u6761\u8FDE\u7EBF",
  "status.ready": "\u5C31\u7EEA",
  "status.error": "\u9519\u8BEF",
  "status.conflict": "\u6848\u4F8B\u5728\u522B\u5904\u88AB\u4FEE\u6539\uFF0C\u5DF2\u8F7D\u5165\u8F83\u65B0\u7684\u7248\u672C\u3002",
  "status.unsaved": "\u6709\u672A\u4FDD\u5B58\u4FEE\u6539",
  "status.savedAt": "\u5DF2\u4FDD\u5B58\u4E8E {time}",
  "status.offline": "\u8FDE\u63A5\u65AD\u5F00",
  "image.choose": "\u9009\u62E9\u56FE\u7247",
  "image.replace": "\u66F4\u6362\u56FE\u7247",
  "image.empty": "\u5C1A\u672A\u9009\u62E9\u56FE\u7247\u3002\u652F\u6301 JPEG\u3001PNG\u3001WebP\u3001GIF\u3001BMP\u3001TIFF\u3002",
  "image.uploading": "\u4E0A\u4F20\u4E2D\u2026",
  "image.tooLarge": "\u56FE\u7247\u8D85\u8FC7 {mb} MB\u3002",
  "image.invalid": "\u8BE5\u6587\u4EF6\u4E0D\u662F\u53D7\u652F\u6301\u7684\u56FE\u7247\u3002",
  "image.zoomIn": "\u653E\u5927",
  "image.zoomOut": "\u7F29\u5C0F",
  "image.fit": "\u9002\u5E94\u753B\u9762",
  "image.fullscreen": "\u5168\u5C4F\u9009\u70B9",
  "image.fullscreenTitle": "\u7CBE\u786E\u9009\u70B9",
  "image.zoomHint": "\u6EDA\u8F6E\u6216\u6309\u94AE\u7F29\u653E\uFF0C\u62D6\u52A8\u5E73\u79FB\uFF0C\u5355\u51FB\u843D\u70B9\u3002",
  "image.pickerLabel": "\u56FE\u7247\u9009\u70B9\u5668",
  "frame.hint": "\u70B9\u51FB\u56FE\u7247\u653E\u7F6E\u70B9\u4F4D\u3002\u8BF7\u53D6\u5730\u6807\u7684\u5E95\u90E8\uFF0C\u800C\u4E0D\u662F\u5C4B\u9876\u3002\u53EF\u7528\u6EDA\u8F6E/\u6309\u94AE\u7F29\u653E\u6216\u5168\u5C4F\u7CBE\u786E\u9009\u70B9\u3002",
  "frame.noPicture": "\u8BF7\u5148\u628A\u201C\u56FE\u7247\u201D\u8282\u70B9\u8FDE\u63A5\u5230\u8FD9\u4E2A\u753B\u9762\u70B9\u3002",
  "line.start": "\u8D77\u70B9",
  "line.end": "\u7EC8\u70B9",
  "line.hint": "\u70B9\u51FB\u4E00\u6761\u4E09\u7EF4\u76F4\u8FB9\u7684\u8D77\u70B9\u548C\u7EC8\u70B9\u3002\u5899\u89D2\u6807\u5B9A\u65F6\uFF0C\u6BCF\u4E2A\u65B9\u5411\u6807\u4E24\u6761\u5E73\u884C\u8FB9\u3002\u53EF\u7F29\u653E\u6216\u5168\u5C4F\u7CBE\u786E\u9009\u70B9\u3002",
  "line.noPicture": "\u8BF7\u5148\u628A\u201C\u56FE\u7247\u201D\u8282\u70B9\u8FDE\u63A5\u5230\u8FD9\u6761\u753B\u9762\u76F4\u7EBF\u3002",
  "line.readout": "\u8D77\u70B9 {u1}, {v1} \xB7 \u7EC8\u70B9 {u2}, {v2}",
  "corner.needLines": "X\u3001Y\u3001Z \u4E09\u4E2A\u65B9\u5411\u90FD\u9700\u8981\u81F3\u5C11\u8FDE\u63A5\u4E24\u6761\u5E73\u884C\u7684\u201C\u753B\u9762\u76F4\u7EBF\u201D\u3002",
  "corner.needInputs": "\u6BCF\u4E2A\u65B9\u5411\u9700\u8981\u4E00\u4E2A\u201C\u6D88\u5931\u70B9\u201D\uFF0C\u6216\u81F3\u5C11\u4E24\u6761\u5E73\u884C\u7684\u201C\u753B\u9762\u76F4\u7EBF\u201D\u3002",
  "corner.status": "{vp} \u706D\u70B9 \xB7 {lines} \u6761\u7EBF",
  "corner.lines": "{count} \u6761\u7EBF",
  "corner.focal": "\u7126\u8DDD",
  "corner.principal": "\u4E3B\u70B9",
  "corner.fov": "\u6C34\u5E73\u89C6\u573A\u89D2",
  "corner.rms": "\u6B63\u4EA4\u6B8B\u5DEE RMS",
  "corner.angles": "\u65B9\u5411\u5939\u89D2",
  "corner.warnings": "\u8B66\u544A",
  "level.rotation": "\u6EDA\u8F6C {deg}\xB0",
  "level.noK": "\u8FDE\u63A5 K \u53EF\u540C\u65F6\u83B7\u5F97\u53D8\u6362\u540E\u7684 K\u2032\u3002",
  "map.hint": "\u70B9\u51FB\u5730\u56FE\u79FB\u52A8\u70B9\u4F4D\uFF0C\u6216\u5728\u4E0B\u65B9\u76F4\u63A5\u8F93\u5165\u7ECF\u7EAC\u5EA6\u3002",
  "map.source": "\u5730\u56FE\u6E90",
  "map.customSource": "\u81EA\u5B9A\u4E49\u74E6\u7247\u2026",
  "map.settings": "\u5730\u56FE\u6E90\u8BBE\u7F6E",
  "map.settingsTitle": "\u5730\u56FE\u6E90",
  "map.customHint": "\u81EA\u5B9A\u4E49 XYZ \u74E6\u7247\u6A21\u677F\uFF0C\u652F\u6301 {z}\u3001{x}\u3001{y}\u3001{s}\u3002\u4F8B\u5982\uFF1Ahttps://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=YOUR_KEY\u3002URL\uFF08\u542B\u5BC6\u94A5\uFF09\u4F1A\u4FDD\u5B58\u5728\u672C\u6D4F\u89C8\u5668\u7684 localStorage \u4E2D\u3002",
  "map.customUrl": "\u74E6\u7247 URL \u6A21\u677F",
  "map.datum": "\u5750\u6807\u57FA\u51C6",
  "map.datumHint": "WGS84 \u7528\u4E8E OSM/Esri/CARTO\uFF1BGCJ-02 \u7528\u4E8E\u9AD8\u5FB7\u53CA\u591A\u6570\u56FD\u5185\u5730\u56FE\u3002GeoSeeker \u5185\u90E8\u4ECD\u5B58 WGS84\u3002",
  "map.customAttribution": "\u7248\u6743\u7F72\u540D",
  "map.maxZoom": "\u6700\u5927\u7F29\u653E\u7EA7\u522B",
  "map.invalidTemplate": "URL \u6A21\u677F\u5FC5\u987B\u5305\u542B {z}\u3001{x}\u3001{y}\u3002",
  "map.invalidZoom": "\u6700\u5927\u7F29\u653E\u5FC5\u987B\u5728 1 \u5230 22 \u4E4B\u95F4\u3002",
  "map.gcjNote": "GCJ-02 \u5E95\u56FE\uFF1B\u5199\u5165\u56FE\u7684\u5750\u6807\u4F1A\u81EA\u52A8\u8F6C\u6362\u4E3A WGS84\u3002",
  "map.attribution": "\xA9 OpenStreetMap \u8D21\u732E\u8005",
  "map.offline": "\u5730\u56FE\u74E6\u7247\u4E0D\u53EF\u7528\uFF1B\u4ECD\u53EF\u624B\u52A8\u8F93\u5165\u5750\u6807\u3002",
  "map.lat": "\u7EAC\u5EA6",
  "map.lon": "\u7ECF\u5EA6",
  "map.zoomIn": "\u653E\u5927",
  "map.zoomOut": "\u7F29\u5C0F",
  "map.recenter": "\u56DE\u5230\u7B54\u6848\u4F4D\u7F6E",
  "time.now": "\u5F53\u524D",
  "time.iso": "ISO 8601 \u65F6\u95F4",
  "time.offset": "UTC \u504F\u79FB\uFF08\u5206\u949F\uFF09",
  "resect.controls": "{count} \u4E2A\u63A7\u5236\u70B9",
  "resect.result": "\u4EA4\u4F1A\u7ED3\u679C",
  "resect.createAnswer": "\u628A\u7ED3\u679C\u8BBE\u4E3A\u7B54\u6848",
  "sun.azimuth": "\u65B9\u4F4D\u89D2",
  "sun.altitude": "\u9AD8\u5EA6\u89D2",
  "sun.shadow": "\u5F71\u5B50\u65B9\u5411",
  "resect.needControls": "\u81F3\u5C11\u8FDE\u63A5\u4E09\u4E2A\u63A7\u5236\u70B9\u5BF9\uFF08\u5DF2\u77E5\u671D\u5411\u65F6\u4E24\u4E2A\uFF09\u3002",
  "answer.position": "\u5EFA\u8BAE\u7B54\u6848",
  "picture.meta": "\u56FE\u7247\u5143\u6570\u636E",
  "picture.dimensions": "{width} \xD7 {height} \u50CF\u7D20",
  "picture.exif": "EXIF",
  "common.add": "\u6DFB\u52A0",
  "common.cancel": "\u53D6\u6D88",
  "common.create": "\u521B\u5EFA",
  "common.delete": "\u5220\u9664",
  "common.close": "\u5173\u95ED",
  "common.copy": "\u590D\u5236",
  "common.copied": "\u5DF2\u590D\u5236",
  "common.retry": "\u91CD\u8BD5",
  "common.loading": "\u52A0\u8F7D\u4E2D\u2026",
  "common.none": "\u65E0",
  "common.unknown": "\u672A\u77E5",
  "common.apply": "\u5E94\u7528",
  "common.dismiss": "\u5FFD\u7565",
  "docs.title": "GeoSeeker \u6587\u6863",
  "docs.overview": "\u603B\u89C8",
  "docs.authoring": "\u7F16\u5199\u8282\u70B9",
  "docs.types": "\u6570\u636E\u7C7B\u578B",
  "docs.catalog": "\u8282\u70B9\u76EE\u5F55",
  "docs.security": "\u6267\u884C\u6A21\u578B",
  "error.connection": "GeoSeeker \u65E0\u6CD5\u8FDE\u63A5 Host \u901A\u9053\u3002\u8BF7\u5237\u65B0\u9875\u9762\u6216\u91CD\u542F\u684C\u9762\u5E94\u7528\u3002",
  "error.docs": "\u6587\u6863\u52A0\u8F7D\u5931\u8D25\u3002",
  "error.run": "\u8FD0\u884C\u5931\u8D25\uFF1A{message}",
  "notice.runOk": "\u8FD0\u884C\u5B8C\u6210\uFF0C\u7528\u65F6 {ms} \u6BEB\u79D2\u3002",
  "notice.runFailed": "\u8FD0\u884C\u7ED3\u675F\uFF0C\u6709 {errors} \u4E2A\u9519\u8BEF\u3002",
  "notice.nodesReloaded": "\u5DF2\u91CD\u8F7D {count} \u79CD\u8282\u70B9\u3002",
  "edge.type": "\u7AEF\u53E3\u7C7B\u578B\u4E0D\u517C\u5BB9\uFF1A{from} \u2192 {to}\u3002",
  "edge.occupied": "\u8BE5\u8F93\u5165\u5DF2\u6709\u8FDE\u7EBF\u3002\u8BF7\u5148\u79FB\u9664\uFF0C\u6216\u4F7F\u7528\u591A\u8F93\u5165\u7AEF\u53E3\u3002",
  "empty.title": "GeoSeeker \u6B63\u5728\u52A0\u8F7D",
  "empty.body": "\u6B63\u5728\u51C6\u5907\u8282\u70B9\u5E93\u4E0E\u6848\u4F8B\u5B58\u50A8\u3002"
};
var DICTS = { en, zh };
function translate(locale, key, vars) {
  const dict = DICTS[locale] ?? en;
  let text = dict[key] ?? en[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.split(`{${name}}`).join(String(value));
    }
  }
  return text;
}
function pick(locale, field) {
  if (!field) return "";
  return (locale.startsWith("zh") ? field.zh : field.en) || field.en || field.zh || "";
}

// src/client/ui.tsx
var h = React.createElement;
function useLocale(ctx) {
  const [active, setActive] = React.useState(() => {
    try {
      return ctx.locale.getSnapshot().active;
    } catch {
      return "en";
    }
  });
  React.useEffect(() => {
    let alive = true;
    let unsubscribe;
    try {
      unsubscribe = ctx.locale.subscribe(() => {
        if (!alive) return;
        try {
          setActive(ctx.locale.getSnapshot().active);
        } catch {
        }
      });
    } catch {
    }
    return () => {
      alive = false;
      unsubscribe?.();
    };
  }, [ctx]);
  const t = (key, vars) => translate(active, key, vars);
  return { active, t };
}
function Spinner({ size = 14 }) {
  return h("span", { className: "gs-spinner", style: { width: size, height: size }, "aria-hidden": true });
}
var svg = (props, ...children) => h("svg", {
  viewBox: "0 0 24 24",
  width: props.size ?? 16,
  height: props.size ?? 16,
  className: props.className,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true
}, ...children);
var Icon = {
  Logo: (p) => svg(
    p,
    h("path", { d: "M12 21s6.5-5.2 6.5-11a6.5 6.5 0 1 0-13 0c0 5.8 6.5 11 6.5 11Z" }),
    h("circle", { cx: 12, cy: 10, r: 2.2 }),
    h("path", { d: "M3.5 4.5 5 6M20.5 4.5 19 6M12 2v2" })
  ),
  Play: (p) => svg(p, h("path", { d: "M8 5.5v13l10-6.5L8 5.5Z" })),
  Plus: (p) => svg(p, h("path", { d: "M12 5v14M5 12h14" })),
  Trash: (p) => svg(
    p,
    h("path", { d: "M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5" })
  ),
  Refresh: (p) => svg(
    p,
    h("path", { d: "M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" })
  ),
  Book: (p) => svg(
    p,
    h("path", { d: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z" }),
    h("path", { d: "M8 7h8M8 11h6" })
  ),
  Edit: (p) => svg(
    p,
    h("path", { d: "M4 20h4L19 9l-4-4L4 16v4Z" }),
    h("path", { d: "m13.5 6.5 4 4" })
  ),
  Search: (p) => svg(
    p,
    h("circle", { cx: 11, cy: 11, r: 6.5 }),
    h("path", { d: "m16 16 4.5 4.5" })
  ),
  X: (p) => svg(p, h("path", { d: "M6 6l12 12M18 6 6 18" })),
  Check: (p) => svg(p, h("path", { d: "m5 12 4.5 4.5L19 7" })),
  Alert: (p) => svg(
    p,
    h("path", { d: "M12 3 2.8 20h18.4L12 3Z" }),
    h("path", { d: "M12 9v5M12 17.2v.1" })
  ),
  Copy: (p) => svg(
    p,
    h("rect", { x: 9, y: 9, width: 11, height: 11, rx: 2 }),
    h("path", { d: "M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3" })
  ),
  Upload: (p) => svg(
    p,
    h("path", { d: "M12 16V4M7 9l5-5 5 5M4 16v3h16v-3" })
  ),
  MapPin: (p) => svg(
    p,
    h("path", { d: "M12 21s6.5-5.2 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.8 12 21 12 21Z" }),
    h("circle", { cx: 12, cy: 10, r: 2.2 })
  ),
  Image: (p) => svg(
    p,
    h("rect", { x: 3, y: 4, width: 18, height: 16, rx: 2 }),
    h("circle", { cx: 8.5, cy: 9, r: 1.3 }),
    h("path", { d: "m3 16 5-5 4 4 2.5-2.5L21 19" })
  ),
  Eye: (p) => svg(
    p,
    h("path", { d: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" }),
    h("circle", { cx: 12, cy: 12, r: 3 })
  ),
  Sun: (p) => svg(
    p,
    h("circle", { cx: 12, cy: 12, r: 4 }),
    h("path", { d: "M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" })
  ),
  Camera: (p) => svg(
    p,
    h("path", { d: "M4 7h3l1.5-2h7L17 7h3v12H4V7Z" }),
    h("circle", { cx: 12, cy: 13, r: 3.6 })
  ),
  Function: (p) => svg(
    p,
    h("path", { d: "M7 20c1.8 0 2.4-1.3 2.8-3l2.4-10c.4-1.7 1-3 2.8-3M6 10h8" })
  ),
  Compass: (p) => svg(
    p,
    h("circle", { cx: 12, cy: 12, r: 9 }),
    h("path", { d: "m15.5 8.5-2.1 4.9-4.9 2.1 2.1-4.9 4.9-2.1Z" })
  ),
  Link: (p) => svg(
    p,
    h("path", { d: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 1 0-5.7-5.7l-1.2 1.2" }),
    h("path", { d: "M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 1 0 5.7 5.7l1.2-1.2" })
  ),
  Fit: (p) => svg(
    p,
    h("path", { d: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" })
  ),
  ZoomIn: (p) => svg(
    p,
    h("circle", { cx: 11, cy: 11, r: 6.5 }),
    h("path", { d: "M11 8v6M8 11h6m2 5 4.5 4.5" })
  ),
  ZoomOut: (p) => svg(
    p,
    h("circle", { cx: 11, cy: 11, r: 6.5 }),
    h("path", { d: "M8 11h6m2 5 4.5 4.5" })
  ),
  Chevron: (p) => svg(p, h("path", { d: "m6 9 6 6 6-6" })),
  More: (p) => svg(p, h("path", { d: "M5 12h.01M12 12h.01M19 12h.01" })),
  Settings: (p) => svg(
    p,
    h("circle", { cx: 12, cy: 12, r: 3 }),
    h("path", { d: "M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" })
  ),
  Maximize: (p) => svg(
    p,
    h("path", { d: "M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" })
  ),
  Dot: (p) => svg(p, h("circle", { cx: 12, cy: 12, r: 4, fill: "currentColor", stroke: "none" }))
};
function Button({ children, onClick, variant = "ghost", disabled, title, type = "button", className = "", ariaLabel }) {
  return h("button", {
    type,
    className: `gs-button gs-button-${variant} ${className}`,
    onClick,
    disabled,
    title,
    "aria-label": ariaLabel
  }, children);
}
function IconButton({ label, onClick, children, disabled, variant = "ghost", className = "" }) {
  return h("button", {
    type: "button",
    className: `gs-icon-button gs-icon-button-${variant} ${className}`,
    onClick,
    disabled,
    title: label,
    "aria-label": label
  }, children);
}
function Modal({ title, children, footer, onClose, wide, fullscreen, closeLabel = "Close" }) {
  const contentRef = React.useRef(null);
  React.useEffect(() => {
    const previous = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const body = contentRef.current?.querySelector(".gs-modal-body");
    const focusTarget = body?.querySelector("input, textarea, select, button") ?? contentRef.current?.querySelector("button");
    focusTarget?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previous?.focus?.();
    };
  }, []);
  React.useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        onClose?.();
        return;
      }
      if (event.key !== "Tab") return;
      const focusables = contentRef.current?.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return h(
    "div",
    { className: "gs-modal-backdrop", onPointerDown: (event) => {
      if (event.target === event.currentTarget) onClose?.();
    } },
    h(
      "div",
      { ref: contentRef, className: `gs-modal${wide ? " gs-modal-wide" : ""}${fullscreen ? " gs-modal-fullscreen" : ""}`, role: "dialog", "aria-modal": true, "aria-label": title },
      h(
        "div",
        { className: "gs-modal-head" },
        h("h2", null, title),
        h(IconButton, { label: closeLabel, onClick: onClose }, h(Icon.X, { size: 16 }))
      ),
      h("div", { className: "gs-modal-body" }, children),
      footer ? h("div", { className: "gs-modal-foot" }, footer) : null
    )
  );
}
function Field({ label, hint, children, inline: inline2 }) {
  return h(
    "label",
    { className: `gs-field${inline2 ? " gs-field-inline" : ""}` },
    h("span", { className: "gs-field-label" }, label),
    h("span", { className: "gs-field-control" }, children),
    hint ? h("span", { className: "gs-field-hint" }, hint) : null
  );
}
function DraftNumberInput({ value, onChange, min, max, placeholder, disabled }) {
  const [text, setText] = React.useState(() => value === void 0 || value === null ? "" : String(value));
  const focused = React.useRef(false);
  React.useEffect(() => {
    if (!focused.current) setText(value === void 0 || value === null ? "" : String(value));
  }, [value]);
  const commit = (raw) => {
    const trimmed = raw.trim();
    if (trimmed === "" || trimmed === "-" || trimmed === "." || trimmed === "-.") return;
    const number = Number(trimmed);
    if (!Number.isFinite(number)) return;
    let next = number;
    if (typeof min === "number" && next < min) next = min;
    if (typeof max === "number" && next > max) next = max;
    onChange(next);
  };
  return h("input", {
    type: "text",
    inputMode: "decimal",
    value: text,
    placeholder,
    disabled,
    onFocus: () => {
      focused.current = true;
    },
    onBlur: () => {
      focused.current = false;
      const number = Number(text);
      if (text.trim() === "" || !Number.isFinite(number)) {
        setText(value === void 0 || value === null ? "" : String(value));
        return;
      }
      let next = number;
      if (typeof min === "number" && next < min) next = min;
      if (typeof max === "number" && next > max) next = max;
      setText(String(next));
      onChange(next);
    },
    onChange: (event) => {
      const raw = event.target.value;
      setText(raw);
      if (/^-?\d*(?:\.\d*)?(?:[eE][-+]?\d*)?$/.test(raw)) commit(raw);
    }
  });
}
function Section({ title, actions, children, className = "" }) {
  return h(
    "section",
    { className: `gs-section ${className}` },
    title || actions ? h(
      "div",
      { className: "gs-section-head" },
      title ? h("h3", null, title) : null,
      actions ? h("div", { className: "gs-section-actions" }, actions) : null
    ) : null,
    h("div", { className: "gs-section-body" }, children)
  );
}
function CopyButton({ text, label = "Copy", copiedLabel = "Copied" }) {
  const [copied, setCopied] = React.useState(false);
  return h(Button, {
    variant: "ghost",
    className: "gs-copy",
    title: copied ? copiedLabel : label,
    onClick: async () => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }
  }, copied ? h(Icon.Check, { size: 14 }) : h(Icon.Copy, { size: 14 }));
}
function inline(text, key) {
  const nodes = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let match;
  let index = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("**")) {
      nodes.push(h("strong", { key: `${key}-b${index}` }, token.slice(2, -2)));
    } else if (token.startsWith("`")) {
      nodes.push(h("code", { key: `${key}-c${index}` }, token.slice(1, -1)));
    } else {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      nodes.push(link ? h("a", { key: `${key}-a${index}`, href: link[2], target: "_blank", rel: "noreferrer" }, link[1]) : token);
    }
    last = match.index + token.length;
    index += 1;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes.length > 0 ? nodes : [text];
}
function Markdown({ text }) {
  if (!text) return null;
  const blocks = [];
  const lines = String(text).split(/\r?\n/);
  let i = 0;
  let key = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const language = line.slice(3).trim();
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith("```")) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(h(
        "pre",
        { key: `code-${key++}`, className: "gs-code", "data-lang": language },
        h("code", null, code.join("\n"))
      ));
      continue;
    }
    if (line.startsWith("#")) {
      const level = Math.min(4, (line.match(/^#+/) ?? ["#"])[0].length);
      const content = line.replace(/^#+\s*/, "");
      blocks.push(h(`h${level + 1}`, { key: `h-${key++}` }, inline(content, `h-${key}`)));
      i += 1;
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(h("li", { key: `li-${key++}` }, inline(lines[i].replace(/^\s*[-*]\s+/, ""), `li-${key}`)));
        i += 1;
      }
      blocks.push(h("ul", { key: `ul-${key++}` }, items));
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(h("li", { key: `oli-${key++}` }, inline(lines[i].replace(/^\s*\d+\.\s+/, ""), `oli-${key}`)));
        i += 1;
      }
      blocks.push(h("ol", { key: `ol-${key++}` }, items));
      continue;
    }
    if (line.trim() === "") {
      i += 1;
      continue;
    }
    const paragraph = [line];
    i += 1;
    while (i < lines.length && lines[i].trim() !== "" && !/^(#|```|\s*[-*]\s+|\s*\d+\.\s+)/.test(lines[i])) {
      paragraph.push(lines[i]);
      i += 1;
    }
    blocks.push(h("p", { key: `p-${key++}` }, inline(paragraph.join(" "), `p-${key}`)));
  }
  return h("div", { className: "gs-markdown" }, blocks);
}

// src/client/DocsView.tsx
function DocsView({ api, t, onClose, initialTopic = "overview" }) {
  const [topic, setTopic] = React.useState(initialTopic);
  const [state, setState] = React.useState({ status: "loading" });
  React.useEffect(() => {
    let alive = true;
    setState({ status: "loading" });
    api.docs(topic).then((value) => {
      if (alive) setState({ status: "ok", value });
    }).catch((error) => {
      if (alive) setState({ status: "error", error });
    });
    return () => {
      alive = false;
    };
  }, [api, topic]);
  const tabs = [
    ["overview", t("docs.overview")],
    ["authoring", t("docs.authoring")],
    ["types", t("docs.types")],
    ["catalog", t("docs.catalog")],
    ["security", t("docs.security")]
  ];
  return /* @__PURE__ */ React.createElement(
    Modal,
    {
      title: t("docs.title"),
      wide: true,
      onClose,
      closeLabel: t("common.close"),
      footer: /* @__PURE__ */ React.createElement(Button, { variant: "subtle", onClick: onClose }, t("common.close"))
    },
    /* @__PURE__ */ React.createElement("div", { className: "gs-docs" }, /* @__PURE__ */ React.createElement("nav", { className: "gs-docs-nav" }, tabs.map(([key, label]) => /* @__PURE__ */ React.createElement(
      "button",
      {
        key,
        type: "button",
        className: `gs-docs-tab${topic === key ? " is-active" : ""}`,
        onClick: () => setTopic(key)
      },
      label
    ))), /* @__PURE__ */ React.createElement("div", { className: "gs-docs-body" }, state.status === "loading" ? /* @__PURE__ */ React.createElement("div", { className: "gs-docs-loading" }, /* @__PURE__ */ React.createElement(Spinner, { size: 18 }), t("common.loading")) : null, state.status === "error" ? /* @__PURE__ */ React.createElement("div", { className: "gs-error-box" }, /* @__PURE__ */ React.createElement(Icon.Alert, { size: 15 }), state.error?.message ?? t("error.docs")) : null, state.status === "ok" ? /* @__PURE__ */ React.createElement(Markdown, { text: state.value.markdown }) : null))
  );
}

// src/client/GraphCanvas.tsx
function nodeMetrics(def) {
  const rows = Math.max(1, def ? Math.max(def.inputs.length, def.outputs.length) : 1);
  return { width: 224, header: 34, row: 21, rows, height: 34 + rows * 21 + 26 };
}
function portY(index, header, row) {
  return header + index * row + row / 2 + 2;
}
function edgePath(x1, y1, x2, y2) {
  const bend = Math.max(48, Math.min(160, Math.abs(x2 - x1) * 0.55));
  return `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`;
}
function GraphCanvas({
  graph,
  defs,
  types,
  selectedId,
  run,
  locale,
  emptyTitle,
  emptyBody,
  fitLabel,
  zoomInLabel,
  zoomOutLabel,
  onSelect,
  onMoveNode,
  onAddEdge,
  onDeleteEdge,
  onDeleteNode,
  onViewChange
}) {
  const rootRef = React.useRef(null);
  const drag = React.useRef(null);
  const hoverPort = React.useRef(null);
  const [connecting, setConnecting] = React.useState(null);
  const [mouse, setMouse] = React.useState({ x: 0, y: 0 });
  const [hoverEdge, setHoverEdge] = React.useState(null);
  const [selectedEdge, setSelectedEdge] = React.useState(null);
  const view = graph.view ?? { x: 40, y: 40, zoom: 1 };
  const statusById = /* @__PURE__ */ new Map();
  for (const state of run?.nodeStates ?? []) statusById.set(state.id, state);
  const incoming = new Set(graph.edges.map((edge) => `${edge.to.node}:${edge.to.port}`));
  const toWorld = (clientX, clientY) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - view.x) / view.zoom,
      y: (clientY - rect.top - view.y) / view.zoom
    };
  };
  const fit = () => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect || graph.nodes.length === 0) {
      onViewChange?.({ x: 40, y: 40, zoom: 1 });
      return;
    }
    const metrics = graph.nodes.map((node) => {
      const def = defs.get(node.type);
      return { ...nodeMetrics(def), x: node.x, y: node.y };
    });
    const minX = Math.min(...metrics.map((m) => m.x)) - 40;
    const minY = Math.min(...metrics.map((m) => m.y)) - 40;
    const maxX = Math.max(...metrics.map((m) => m.x + m.width)) + 40;
    const maxY = Math.max(...metrics.map((m) => m.y + m.height)) + 40;
    const zoom = Math.max(0.35, Math.min(1.4, Math.min((rect.width - 40) / Math.max(1, maxX - minX), (rect.height - 40) / Math.max(1, maxY - minY))));
    onViewChange?.({
      x: (rect.width - (maxX - minX) * zoom) / 2 - minX * zoom,
      y: (rect.height - (maxY - minY) * zoom) / 2 - minY * zoom,
      zoom
    });
  };
  const zoomBy = (factor) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nextZoom = Math.max(0.3, Math.min(2.2, view.zoom * factor));
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    onViewChange?.({
      x: cx - (cx - view.x) / view.zoom * nextZoom,
      y: cy - (cy - view.y) / view.zoom * nextZoom,
      zoom: nextZoom
    });
  };
  React.useEffect(() => {
    if (graph.nodes.length > 0 && graph.nodes.every((node) => node.x === 0 && node.y === 0)) fit();
  }, []);
  React.useEffect(() => {
    const element = rootRef.current;
    if (!element) return void 0;
    const onWheel = (event) => {
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      const nextZoom = Math.max(0.3, Math.min(2.2, view.zoom * (event.deltaY < 0 ? 1.1 : 1 / 1.1)));
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      const worldX = (px - view.x) / view.zoom;
      const worldY = (py - view.y) / view.zoom;
      onViewChange?.({
        x: px - worldX * nextZoom,
        y: py - worldY * nextZoom,
        zoom: nextZoom
      });
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [view.x, view.y, view.zoom, onViewChange]);
  React.useEffect(() => {
    if (!connecting) return void 0;
    const finish = () => {
      setConnecting(null);
      hoverPort.current = null;
    };
    const onKey = (event) => {
      if (event.key === "Escape") finish();
    };
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      window.removeEventListener("keydown", onKey);
    };
  }, [connecting]);
  const nodeCards = graph.nodes.map((node) => {
    const def = defs.get(node.type);
    const metrics = nodeMetrics(def);
    const state = statusById.get(node.id);
    const selected = node.id === selectedId;
    const title = node.title || pick(locale, def?.title) || node.type;
    const inputs = def?.inputs ?? [];
    const outputs = def?.outputs ?? [];
    const rows = Math.max(inputs.length, outputs.length, 1);
    const params = Object.entries(node.params ?? {}).slice(0, 2);
    const status = state?.status;
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        key: node.id,
        className: `gs-node${selected ? " is-selected" : ""}${status ? ` is-${status}` : ""}`,
        style: { left: `${node.x}px`, top: `${node.y}px`, width: `${metrics.width}px`, height: `${metrics.height}px` },
        onPointerDown: (event) => {
          event.stopPropagation();
          onSelect?.(node.id);
          setSelectedEdge(null);
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "gs-node-head",
          onPointerDown: (event) => {
            if (event.button !== 0) return;
            event.stopPropagation();
            onSelect?.(node.id);
            drag.current = { kind: "node", id: node.id, startX: event.clientX, startY: event.clientY, x: node.x, y: node.y };
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }
        },
        /* @__PURE__ */ React.createElement("span", { className: `gs-node-dot gs-cat-${def?.category ?? "utility"}` }),
        /* @__PURE__ */ React.createElement("span", { className: "gs-node-title", title }, title),
        /* @__PURE__ */ React.createElement("span", { className: `gs-node-status gs-status-${status ?? "idle"}`, title: status ?? "" })
      ),
      /* @__PURE__ */ React.createElement("div", { className: "gs-node-rows" }, Array.from({ length: rows }).map((_, index) => {
        const input = inputs[index];
        const output = outputs[index];
        return /* @__PURE__ */ React.createElement("div", { className: "gs-node-row", key: index }, /* @__PURE__ */ React.createElement("span", { className: `gs-port-label${input?.required && !incoming.has(`${node.id}:${input.name}`) ? " is-missing" : ""}`, title: input ? `${input.type}${input.multi ? "[]" : ""}` : "" }, input ? pick(locale, input.label) : ""), /* @__PURE__ */ React.createElement("span", { className: "gs-port-label gs-port-out", title: output ? output.type : "" }, output ? pick(locale, output.label) : ""));
      })),
      /* @__PURE__ */ React.createElement("div", { className: "gs-node-foot" }, params.length > 0 ? params.map(([key, value]) => /* @__PURE__ */ React.createElement("span", { key }, key, ": ", typeof value === "string" ? value : JSON.stringify(value))) : /* @__PURE__ */ React.createElement("span", { className: "gs-muted" }, def?.category ?? "")),
      inputs.map((port, index) => /* @__PURE__ */ React.createElement(
        "button",
        {
          key: `in-${port.name}`,
          type: "button",
          className: `gs-port gs-port-in${port.multi ? " is-multi" : ""}`,
          style: { top: `${portY(index, metrics.header, metrics.row)}px` },
          title: `${pick(locale, port.label)}: ${port.type}${port.multi ? "[]" : ""}`,
          "aria-label": `${pick(locale, port.label)}: ${port.type}${port.multi ? "[]" : ""}`,
          onPointerDown: (event) => event.stopPropagation(),
          onPointerEnter: () => {
            hoverPort.current = { node: node.id, port: port.name, kind: "in" };
          },
          onPointerLeave: () => {
            if (connecting) return;
            hoverPort.current = null;
          },
          onClick: (event) => event.stopPropagation()
        }
      )),
      outputs.map((port, index) => /* @__PURE__ */ React.createElement(
        "button",
        {
          key: `out-${port.name}`,
          type: "button",
          className: "gs-port gs-port-out-port",
          style: { top: `${portY(index, metrics.header, metrics.row)}px` },
          title: `${pick(locale, port.label)}: ${port.type} \u2014 click, then click an input`,
          "aria-label": `${pick(locale, port.label)}: ${port.type}`,
          onPointerDown: (event) => {
            event.stopPropagation();
            const world = toWorld(event.clientX, event.clientY);
            setConnecting({ node: node.id, port: port.name, type: port.type });
            setMouse(world);
          },
          onClick: (event) => {
            event.stopPropagation();
            const world = toWorld(event.clientX, event.clientY);
            setConnecting({ node: node.id, port: port.name, type: port.type });
            setMouse(world);
          }
        }
      ))
    );
  });
  const wires = graph.edges.map((edge) => {
    const fromNode = graph.nodes.find((node) => node.id === edge.from.node);
    const toNode = graph.nodes.find((node) => node.id === edge.to.node);
    if (!fromNode || !toNode) return null;
    const fromDef = defs.get(fromNode.type);
    const toDef = defs.get(toNode.type);
    const fromMetrics = nodeMetrics(fromDef);
    const toMetrics = nodeMetrics(toDef);
    const fromIndex = fromDef?.outputs?.findIndex((port) => port.name === edge.from.port) ?? 0;
    const toIndex = toDef?.inputs?.findIndex((port) => port.name === edge.to.port) ?? 0;
    const x1 = fromNode.x + fromMetrics.width;
    const y1 = fromNode.y + portY(fromIndex, fromMetrics.header, fromMetrics.row);
    const x2 = toNode.x;
    const y2 = toNode.y + portY(toIndex, toMetrics.header, toMetrics.row);
    const selected = hoverEdge === edge.id || selectedEdge === edge.id;
    return /* @__PURE__ */ React.createElement("g", { key: edge.id, className: "gs-edge-group" }, /* @__PURE__ */ React.createElement("path", { className: "gs-edge-hit", d: edgePath(x1, y1, x2, y2), onPointerDown: (event) => event.stopPropagation(), onPointerEnter: () => setHoverEdge(edge.id), onPointerLeave: () => setHoverEdge(null), onClick: (event) => {
      event.stopPropagation();
      setSelectedEdge(edge.id);
    }, onDoubleClick: (event) => {
      event.stopPropagation();
      onDeleteEdge?.(edge.id);
    } }), /* @__PURE__ */ React.createElement("path", { className: `gs-edge${selected ? selectedEdge === edge.id ? " is-selected" : " is-hover" : ""}`, d: edgePath(x1, y1, x2, y2), markerEnd: "url(#gs-arrow)" }), /* @__PURE__ */ React.createElement("title", null, "Click to select; double-click to remove this edge"));
  });
  return /* @__PURE__ */ React.createElement(
    "div",
    {
      className: "gs-canvas",
      ref: rootRef,
      onPointerDown: (event) => {
        if (event.button !== 0) return;
        onSelect?.(null);
        setSelectedEdge(null);
        drag.current = { kind: "pan", startX: event.clientX, startY: event.clientY, x: view.x, y: view.y };
        event.currentTarget.setPointerCapture?.(event.pointerId);
      },
      onPointerMove: (event) => {
        const state = drag.current;
        if (state?.kind === "pan") {
          onViewChange?.({ ...view, x: state.x + event.clientX - state.startX, y: state.y + event.clientY - state.startY });
        } else if (state?.kind === "node") {
          onMoveNode?.(
            state.id,
            Math.round(state.x + (event.clientX - state.startX) / view.zoom),
            Math.round(state.y + (event.clientY - state.startY) / view.zoom)
          );
        } else if (connecting) {
          setMouse(toWorld(event.clientX, event.clientY));
        }
      },
      onPointerUp: () => {
        drag.current = null;
        if (connecting) {
          const target = hoverPort.current;
          if (target && target.kind === "in" && target.node !== connecting.node) {
            onAddEdge?.({ node: connecting.node, port: connecting.port }, { node: target.node, port: target.port });
          }
          setConnecting(null);
          hoverPort.current = null;
        }
      },
      onPointerLeave: () => {
        drag.current = null;
      }
    },
    /* @__PURE__ */ React.createElement("div", { className: "gs-canvas-bg", style: {
      backgroundPosition: `${view.x}px ${view.y}px`,
      backgroundSize: `${24 * view.zoom}px ${24 * view.zoom}px`
    } }),
    /* @__PURE__ */ React.createElement("div", { className: "gs-world", style: { transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`, transformOrigin: "0 0" } }, /* @__PURE__ */ React.createElement("svg", { className: "gs-edges", width: 6e3, height: 4e3, "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement("marker", { id: "gs-arrow", viewBox: "0 0 8 8", refX: "7", refY: "4", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse" }, /* @__PURE__ */ React.createElement("path", { d: "M0,0 L8,4 L0,8 Z", fill: "var(--dsw-alias-label-tertiary)" }))), wires, connecting ? /* @__PURE__ */ React.createElement("path", { className: "gs-edge is-temp", d: edgePath(
      (graph.nodes.find((node) => node.id === connecting.node)?.x ?? 0) + nodeMetrics(defs.get(graph.nodes.find((node) => node.id === connecting.node)?.type)).width,
      (graph.nodes.find((node) => node.id === connecting.node)?.y ?? 0) + portY(
        Math.max(0, defs.get(graph.nodes.find((node) => node.id === connecting.node)?.type)?.outputs?.findIndex((port) => port.name === connecting.port) ?? 0),
        34,
        21
      ),
      mouse.x,
      mouse.y
    ) }) : null), nodeCards),
    graph.nodes.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "gs-canvas-empty" }, /* @__PURE__ */ React.createElement("div", { className: "gs-canvas-empty-mark" }, /* @__PURE__ */ React.createElement(Icon.Compass, { size: 30 })), /* @__PURE__ */ React.createElement("h3", null, emptyTitle), /* @__PURE__ */ React.createElement("p", null, emptyBody)) : null,
    /* @__PURE__ */ React.createElement("div", { className: "gs-canvas-tools", onPointerDown: (event) => event.stopPropagation() }, /* @__PURE__ */ React.createElement(IconButton, { label: zoomOutLabel ?? "Zoom out", onClick: () => zoomBy(1 / 1.15) }, /* @__PURE__ */ React.createElement(Icon.ZoomOut, { size: 15 })), /* @__PURE__ */ React.createElement(IconButton, { label: zoomInLabel ?? "Zoom in", onClick: () => zoomBy(1.15) }, /* @__PURE__ */ React.createElement(Icon.ZoomIn, { size: 15 })), /* @__PURE__ */ React.createElement(IconButton, { label: fitLabel ?? "Fit graph", onClick: fit }, /* @__PURE__ */ React.createElement(Icon.Fit, { size: 15 })))
  );
}

// src/client/datum.ts
var PI = Math.PI;
var A = 6378245;
var EE = 0.006693421622965943;
function outOfChina(lat, lon) {
  return lon < 72.004 || lon > 137.8347 || lat < 0.8293 || lat > 55.8271;
}
function transformLat(x, y) {
  let result = -100 + 2 * x + 3 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
  result += (20 * Math.sin(6 * x * PI) + 20 * Math.sin(2 * x * PI)) * 2 / 3;
  result += (20 * Math.sin(y * PI) + 40 * Math.sin(y / 3 * PI)) * 2 / 3;
  result += (160 * Math.sin(y / 12 * PI) + 320 * Math.sin(y * PI / 30)) * 2 / 3;
  return result;
}
function transformLon(x, y) {
  let result = 300 + x + 2 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
  result += (20 * Math.sin(6 * x * PI) + 20 * Math.sin(2 * x * PI)) * 2 / 3;
  result += (20 * Math.sin(x * PI) + 40 * Math.sin(x / 3 * PI)) * 2 / 3;
  result += (150 * Math.sin(x / 12 * PI) + 300 * Math.sin(x / 30 * PI)) * 2 / 3;
  return result;
}
function wgs84ToGcj02(lat, lon) {
  if (outOfChina(lat, lon)) return { lat, lon };
  let dLat = transformLat(lon - 105, lat - 35);
  let dLon = transformLon(lon - 105, lat - 35);
  const radLat = lat / 180 * PI;
  let magic = Math.sin(radLat);
  magic = 1 - EE * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  dLat = dLat * 180 / (A * (1 - EE) / (magic * sqrtMagic) * PI);
  dLon = dLon * 180 / (A / sqrtMagic * Math.cos(radLat) * PI);
  return { lat: lat + dLat, lon: lon + dLon };
}
function gcj02ToWgs84(lat, lon) {
  if (outOfChina(lat, lon)) return { lat, lon };
  let current = { lat, lon };
  for (let index = 0; index < 3; index += 1) {
    const back = wgs84ToGcj02(current.lat, current.lon);
    current = {
      lat: current.lat + (lat - back.lat),
      lon: current.lon + (lon - back.lon)
    };
  }
  return current;
}

// src/client/mapSource.ts
var SOURCE_KEY = "dsh.geoseeker.mapSource.v1";
var CUSTOM_KEY = "dsh.geoseeker.mapCustom.v1";
function amapSubdomain(x, y) {
  return 1 + Math.abs(x + y) % 4;
}
var BUILTIN_SOURCES = [
  {
    id: "osm",
    label: "OpenStreetMap",
    datum: "wgs84",
    maxZoom: 19,
    attribution: "\xA9 OpenStreetMap contributors",
    attributionUrl: "https://www.openstreetmap.org/copyright",
    url: (x, y, z) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`
  },
  {
    id: "amap",
    label: "\u9AD8\u5FB7\u5730\u56FE / Amap",
    datum: "gcj02",
    maxZoom: 18,
    attribution: "\xA9 \u9AD8\u5FB7\u5730\u56FE / Amap",
    attributionUrl: "https://www.amap.com/",
    url: (x, y, z) => `https://webrd0${amapSubdomain(x, y)}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x=${x}&y=${y}&z=${z}`
  },
  {
    id: "amap-satellite",
    label: "\u9AD8\u5FB7\u536B\u661F / Amap satellite",
    datum: "gcj02",
    maxZoom: 18,
    attribution: "\xA9 \u9AD8\u5FB7\u5730\u56FE / Amap",
    attributionUrl: "https://www.amap.com/",
    url: (x, y, z) => `https://webst0${amapSubdomain(x, y)}.is.autonavi.com/appmaptile?style=6&x=${x}&y=${y}&z=${z}`
  },
  {
    id: "esri",
    label: "Esri satellite",
    datum: "wgs84",
    maxZoom: 19,
    attribution: "Esri, Maxar, Earthstar Geographics",
    attributionUrl: "https://www.esri.com/",
    url: (x, y, z) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`
  },
  {
    id: "carto",
    label: "CARTO Light",
    datum: "wgs84",
    maxZoom: 20,
    attribution: "\xA9 CARTO \xA9 OpenStreetMap",
    attributionUrl: "https://carto.com/attributions",
    url: (x, y, z) => `https://a.basemaps.cartocdn.com/light_all/${z}/${x}/${y}.png`
  }
];
var CUSTOM_ID = "custom";
var listeners = /* @__PURE__ */ new Set();
function notify() {
  for (const listener of listeners) listener();
}
function storageGet(key) {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}
function storageSet(key, value) {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch {
  }
}
function getMapSourceId() {
  const value = storageGet(SOURCE_KEY);
  if (value && (value === CUSTOM_ID || BUILTIN_SOURCES.some((source) => source.id === value))) return value;
  const language = (globalThis.navigator?.language ?? "").toLowerCase();
  return language.startsWith("zh") ? "amap" : "osm";
}
function setMapSourceId(id) {
  storageSet(SOURCE_KEY, id);
  notify();
}
function getCustomMapSource() {
  try {
    const raw = storageGet(CUSTOM_KEY);
    if (!raw) return void 0;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.url !== "string") return void 0;
    return {
      url: parsed.url,
      datum: parsed.datum === "gcj02" ? "gcj02" : "wgs84",
      attribution: typeof parsed.attribution === "string" ? parsed.attribution : "",
      maxZoom: Number.isFinite(parsed.maxZoom) ? Math.max(1, Math.min(22, parsed.maxZoom)) : 19
    };
  } catch {
    return void 0;
  }
}
function saveCustomMapSource(source) {
  storageSet(CUSTOM_KEY, JSON.stringify(source));
  storageSet(SOURCE_KEY, CUSTOM_ID);
  notify();
}
function subscribeMapSource(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function isValidTileTemplate(url) {
  return /\{z\}/.test(url) && /\{x\}/.test(url) && /\{y\}/.test(url);
}
function expandTemplate(template, x, y, z) {
  return template.replace(/\{z\}/g, String(z)).replace(/\{x\}/g, String(x)).replace(/\{y\}/g, String(y)).replace(/\{s\}/g, "a");
}
function resolveMapSource(id, custom) {
  if (id === CUSTOM_ID && custom && isValidTileTemplate(custom.url)) {
    return {
      id: CUSTOM_ID,
      label: custom.attribution || "Custom tiles",
      datum: custom.datum,
      maxZoom: custom.maxZoom,
      attribution: custom.attribution,
      attributionUrl: "",
      url: (x, y, z) => expandTemplate(custom.url, x, y, z),
      custom: true
    };
  }
  return BUILTIN_SOURCES.find((source) => source.id === id) ?? BUILTIN_SOURCES[0];
}

// src/client/MapPicker.tsx
var TILE = 256;
function project(lat, lon, zoom) {
  const size = TILE * 2 ** zoom;
  const clamped = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const x = (lon + 180) / 360 * size;
  const sin = Math.sin(clamped * Math.PI / 180);
  const y = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size;
  return { x, y, size };
}
function unproject(x, y, zoom) {
  const size = TILE * 2 ** zoom;
  const lon = x / size * 360 - 180;
  const n = Math.PI - 2 * Math.PI * y / size;
  const lat = 180 / Math.PI * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lon };
}
function MapPicker({ lat, lon, onChange, t, readOnly = false }) {
  const hostRef = React.useRef(null);
  const [size, setSize] = React.useState({ width: 640, height: 300 });
  const [center, setCenter] = React.useState({ lat: Number(lat) || 0, lon: Number(lon) || 0 });
  const [zoom, setZoom] = React.useState(5);
  const [offline, setOffline] = React.useState(false);
  const [errors, setErrors] = React.useState(0);
  const [sourceId, setSourceIdState] = React.useState(getMapSourceId);
  const [customSource, setCustomSourceState] = React.useState(getCustomMapSource);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [draftUrl, setDraftUrl] = React.useState("");
  const [draftDatum, setDraftDatum] = React.useState("wgs84");
  const [draftAttribution, setDraftAttribution] = React.useState("");
  const [draftMaxZoom, setDraftMaxZoom] = React.useState(19);
  const [draftError, setDraftError] = React.useState("");
  const drag = React.useRef(null);
  const centerRef = React.useRef(center);
  const source = resolveMapSource(sourceId, customSource);
  const toDatum = (nextLat, nextLon) => source.datum === "gcj02" ? wgs84ToGcj02(nextLat, nextLon) : { lat: nextLat, lon: nextLon };
  const fromDatum = (nextLat, nextLon) => source.datum === "gcj02" ? gcj02ToWgs84(nextLat, nextLon) : { lat: nextLat, lon: nextLon };
  React.useEffect(() => {
    centerRef.current = center;
  }, [center]);
  React.useEffect(() => subscribeMapSource(() => {
    setSourceIdState(getMapSourceId());
    setCustomSourceState(getCustomMapSource());
  }), []);
  React.useEffect(() => {
    const element = hostRef.current;
    if (!element) return void 0;
    const measure = () => {
      const rect = element.getBoundingClientRect();
      setSize({ width: Math.max(240, Math.round(rect.width)), height: Math.max(220, Math.round(rect.height)) });
    };
    measure();
    let observer;
    try {
      observer = new ResizeObserver(measure);
      observer.observe(element);
    } catch {
    }
    return () => observer?.disconnect();
  }, []);
  React.useEffect(() => {
    const nextLat = Number(lat);
    const nextLon = Number(lon);
    if (!Number.isFinite(nextLat) || !Number.isFinite(nextLon)) return;
    setCenter((current) => {
      const moved = Math.abs(current.lat - nextLat) > 5e-4 || Math.abs(current.lon - nextLon) > 5e-4;
      return moved ? { lat: nextLat, lon: nextLon } : current;
    });
  }, [lat, lon]);
  React.useEffect(() => {
    const element = hostRef.current;
    if (!element) return void 0;
    const onWheel = (event) => {
      event.preventDefault();
      setZoom((current) => Math.max(2, Math.min(source.maxZoom, current + (event.deltaY < 0 ? 1 : -1))));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [readOnly, source.maxZoom]);
  React.useEffect(() => {
    setErrors(0);
    setOffline(false);
    setZoom((current) => Math.min(current, source.maxZoom));
  }, [source.id, source.maxZoom]);
  React.useEffect(() => {
    setErrors(0);
    setOffline(false);
  }, [zoom]);
  React.useEffect(() => {
    if (errors >= 3) setOffline(true);
  }, [errors]);
  const centerDatum = toDatum(center.lat, center.lon);
  const centerWorld = project(centerDatum.lat, centerDatum.lon, zoom);
  const left = centerWorld.x - size.width / 2;
  const top = centerWorld.y - size.height / 2;
  const minTileX = Math.floor(left / TILE);
  const maxTileX = Math.floor((left + size.width) / TILE);
  const minTileY = Math.floor(top / TILE);
  const maxTileY = Math.floor((top + size.height) / TILE);
  const tiles = [];
  const count = 2 ** zoom;
  for (let tx = minTileX; tx <= maxTileX; tx += 1) {
    for (let ty = minTileY; ty <= maxTileY; ty += 1) {
      if (ty < 0 || ty >= count) continue;
      const wrappedX = (tx % count + count) % count;
      tiles.push({
        key: `${source.id}/${zoom}/${wrappedX}/${ty}`,
        src: source.url(wrappedX, ty, zoom),
        x: tx * TILE - left,
        y: ty * TILE - top
      });
    }
  }
  const dotDatum = toDatum(Number(lat) || 0, Number(lon) || 0);
  const dot = project(dotDatum.lat, dotDatum.lon, zoom);
  const dotX = dot.x - left;
  const dotY = dot.y - top;
  const commit = (nextLat, nextLon) => {
    const next = { lat: nextLat, lon: nextLon };
    centerRef.current = next;
    setCenter(next);
    onChange?.({ lat: nextLat, lon: nextLon });
  };
  const recenter = () => {
    const next = { lat: Number(lat) || 0, lon: Number(lon) || 0 };
    centerRef.current = next;
    setCenter(next);
  };
  const screenToLatLon = (clientX, clientY) => {
    const rect = hostRef.current?.getBoundingClientRect();
    if (!rect) return void 0;
    const world = unproject(left + (clientX - rect.left), top + (clientY - rect.top), zoom);
    if (!Number.isFinite(world.lat) || !Number.isFinite(world.lon)) return void 0;
    return fromDatum(world.lat, world.lon);
  };
  const openSettings = () => {
    const current = customSource;
    setDraftUrl(current?.url ?? "");
    setDraftDatum(current?.datum === "gcj02" ? "gcj02" : "wgs84");
    setDraftAttribution(current?.attribution ?? "");
    setDraftMaxZoom(current?.maxZoom ?? 19);
    setDraftError("");
    setSettingsOpen(true);
  };
  const saveSettings = () => {
    const url = draftUrl.trim();
    if (!isValidTileTemplate(url)) {
      setDraftError(t("map.invalidTemplate"));
      return;
    }
    if (!Number.isFinite(draftMaxZoom) || draftMaxZoom < 1 || draftMaxZoom > 22) {
      setDraftError(t("map.invalidZoom"));
      return;
    }
    const next = {
      url,
      datum: draftDatum,
      attribution: draftAttribution.trim() || "Custom tiles",
      maxZoom: Math.round(draftMaxZoom)
    };
    saveCustomMapSource(next);
    setCustomSourceState(next);
    setSourceIdState(CUSTOM_ID);
    setSettingsOpen(false);
  };
  const onSourceChange = (value) => {
    if (value === CUSTOM_ID) {
      openSettings();
      return;
    }
    setMapSourceId(value);
    setSourceIdState(value);
  };
  const sourceOptions = [...BUILTIN_SOURCES];
  return /* @__PURE__ */ React.createElement("div", { className: "gs-map" }, /* @__PURE__ */ React.createElement(
    "div",
    {
      ref: hostRef,
      className: `gs-map-stage${readOnly ? " is-readonly" : ""}`,
      onPointerDown: (event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        drag.current = { x: event.clientX, y: event.clientY, center, moved: 0 };
      },
      onPointerMove: (event) => {
        const state = drag.current;
        if (!state) return;
        const dx = event.clientX - state.x;
        const dy = event.clientY - state.y;
        state.moved = Math.max(state.moved, Math.abs(dx) + Math.abs(dy));
        if (state.moved > 3) {
          const startDatum = toDatum(state.center.lat, state.center.lon);
          const next = project(startDatum.lat, startDatum.lon, zoom);
          const world = unproject(next.x - dx, next.y - dy, zoom);
          const nextCenter = fromDatum(world.lat, world.lon);
          centerRef.current = nextCenter;
          setCenter(nextCenter);
        }
      },
      onPointerUp: (event) => {
        const state = drag.current;
        drag.current = null;
        if (!state) return;
        if (state.moved <= 3) {
          if (readOnly) return;
          const world = screenToLatLon(event.clientX, event.clientY);
          if (world) commit(world.lat, world.lon);
        } else if (!readOnly) {
          onChange?.({ lat: centerRef.current.lat, lon: centerRef.current.lon });
        }
      },
      onPointerCancel: () => {
        drag.current = null;
      },
      role: "application",
      "aria-label": "Map picker"
    },
    tiles.map((tile) => /* @__PURE__ */ React.createElement(
      "img",
      {
        key: tile.key,
        className: "gs-map-tile",
        src: tile.src,
        alt: "",
        draggable: false,
        referrerPolicy: "no-referrer-when-downgrade",
        loading: "eager",
        style: { left: `${tile.x}px`, top: `${tile.y}px` },
        onError: () => setErrors((value) => value + 1),
        onLoad: () => setOffline(false)
      }
    )),
    Number.isFinite(dotX) && Number.isFinite(dotY) && dotX >= -10 && dotY >= -10 && dotX <= size.width + 10 && dotY <= size.height + 10 ? /* @__PURE__ */ React.createElement("div", { className: "gs-map-marker", style: { left: `${dotX}px`, top: `${dotY}px` }, "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("span", null)) : null,
    /* @__PURE__ */ React.createElement("div", { className: "gs-map-grid", "aria-hidden": "true" }),
    /* @__PURE__ */ React.createElement("div", { className: "gs-map-zoom", onPointerDown: (event) => event.stopPropagation() }, /* @__PURE__ */ React.createElement(IconButton, { label: t("map.zoomIn"), onClick: () => setZoom((value) => Math.min(source.maxZoom, value + 1)) }, /* @__PURE__ */ React.createElement(Icon.ZoomIn, { size: 15 })), /* @__PURE__ */ React.createElement(IconButton, { label: t("map.zoomOut"), onClick: () => setZoom((value) => Math.max(2, value - 1)) }, /* @__PURE__ */ React.createElement(Icon.ZoomOut, { size: 15 })), /* @__PURE__ */ React.createElement(IconButton, { label: t("map.recenter"), onClick: recenter }, /* @__PURE__ */ React.createElement(Icon.MapPin, { size: 15 }))),
    /* @__PURE__ */ React.createElement("div", { className: "gs-map-attribution", onPointerDown: (event) => event.stopPropagation() }, source.attributionUrl ? /* @__PURE__ */ React.createElement("a", { href: source.attributionUrl, target: "_blank", rel: "noreferrer" }, source.attribution || t("map.attribution")) : /* @__PURE__ */ React.createElement("span", null, source.attribution || t("map.attribution"))),
    offline ? /* @__PURE__ */ React.createElement("div", { className: "gs-map-offline", onPointerDown: (event) => event.stopPropagation() }, t("map.offline")) : null
  ), /* @__PURE__ */ React.createElement("div", { className: "gs-map-source-row" }, /* @__PURE__ */ React.createElement("label", { className: "gs-map-source-label" }, /* @__PURE__ */ React.createElement("span", null, t("map.source")), /* @__PURE__ */ React.createElement("select", { value: source.id, disabled: readOnly, onChange: (event) => onSourceChange(event.target.value) }, sourceOptions.map((option) => /* @__PURE__ */ React.createElement("option", { key: option.id, value: option.id }, option.label)), /* @__PURE__ */ React.createElement("option", { value: CUSTOM_ID }, t("map.customSource")))), !readOnly ? /* @__PURE__ */ React.createElement(IconButton, { label: t("map.settings"), onClick: openSettings }, /* @__PURE__ */ React.createElement(Icon.Settings, { size: 15 })) : null), source.datum === "gcj02" ? /* @__PURE__ */ React.createElement("p", { className: "gs-hint gs-map-datum-note" }, t("map.gcjNote")) : null, /* @__PURE__ */ React.createElement("div", { className: "gs-map-controls" }, /* @__PURE__ */ React.createElement("label", { className: "gs-inline-field" }, /* @__PURE__ */ React.createElement("span", null, t("map.lat")), /* @__PURE__ */ React.createElement(
    DraftNumberInput,
    {
      value: Number.isFinite(Number(lat)) ? Number(lat) : 0,
      min: -90,
      max: 90,
      disabled: readOnly,
      onChange: (nextLat) => {
        const nextLon = Number.isFinite(Number(lon)) ? Number(lon) : 0;
        commit(nextLat, nextLon);
      }
    }
  )), /* @__PURE__ */ React.createElement("label", { className: "gs-inline-field" }, /* @__PURE__ */ React.createElement("span", null, t("map.lon")), /* @__PURE__ */ React.createElement(
    DraftNumberInput,
    {
      value: Number.isFinite(Number(lon)) ? Number(lon) : 0,
      min: -180,
      max: 180,
      disabled: readOnly,
      onChange: (nextLon) => {
        const nextLat = Number.isFinite(Number(lat)) ? Number(lat) : 0;
        commit(nextLat, nextLon);
      }
    }
  ))), /* @__PURE__ */ React.createElement("p", { className: "gs-hint" }, t("map.hint")), settingsOpen ? /* @__PURE__ */ React.createElement(
    Modal,
    {
      title: t("map.settingsTitle"),
      onClose: () => setSettingsOpen(false),
      closeLabel: t("common.close"),
      footer: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Button, { variant: "subtle", onClick: () => setSettingsOpen(false) }, t("common.cancel")), /* @__PURE__ */ React.createElement(Button, { variant: "primary", onClick: saveSettings }, t("common.apply")))
    },
    /* @__PURE__ */ React.createElement("p", { className: "gs-hint" }, t("map.customHint")),
    /* @__PURE__ */ React.createElement(Field, { label: t("map.customUrl") }, /* @__PURE__ */ React.createElement(
      "input",
      {
        type: "text",
        value: draftUrl,
        placeholder: "https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=...",
        onChange: (event) => setDraftUrl(event.target.value)
      }
    )),
    /* @__PURE__ */ React.createElement(Field, { label: t("map.datum"), hint: t("map.datumHint") }, /* @__PURE__ */ React.createElement("select", { value: draftDatum, onChange: (event) => setDraftDatum(event.target.value === "gcj02" ? "gcj02" : "wgs84") }, /* @__PURE__ */ React.createElement("option", { value: "wgs84" }, "WGS84"), /* @__PURE__ */ React.createElement("option", { value: "gcj02" }, "GCJ-02"))),
    /* @__PURE__ */ React.createElement(Field, { label: t("map.customAttribution") }, /* @__PURE__ */ React.createElement("input", { type: "text", value: draftAttribution, onChange: (event) => setDraftAttribution(event.target.value) })),
    /* @__PURE__ */ React.createElement(Field, { label: t("map.maxZoom") }, /* @__PURE__ */ React.createElement(DraftNumberInput, { value: draftMaxZoom, min: 1, max: 22, onChange: setDraftMaxZoom })),
    draftError ? /* @__PURE__ */ React.createElement("div", { className: "gs-error-box" }, /* @__PURE__ */ React.createElement(Icon.Alert, { size: 15 }), draftError) : null
  ) : null);
}

// src/client/ZoomableImagePicker.tsx
var clamp = (value, low, high) => Math.max(low, Math.min(high, value));
function ZoomableImagePicker({
  src,
  mode,
  u,
  v,
  u1,
  v1,
  u2,
  v2,
  onChange,
  t,
  hint,
  embedded = false
}) {
  const [zoom, setZoom] = React.useState(1);
  const [pan, setPan] = React.useState({ x: 0, y: 0 });
  const [stage, setStage] = React.useState({ width: 0, height: 0 });
  const [natural, setNatural] = React.useState({ width: 0, height: 0 });
  const [fullscreen, setFullscreen] = React.useState(false);
  const [active, setActive] = React.useState("p1");
  const [dragging, setDragging] = React.useState(false);
  const stageRef = React.useRef(null);
  const imageRef = React.useRef(null);
  const drag = React.useRef(null);
  React.useEffect(() => {
    const element = stageRef.current;
    if (!element) return void 0;
    const measure = () => {
      const rect = element.getBoundingClientRect();
      setStage({ width: Math.max(1, rect.width), height: Math.max(1, rect.height) });
    };
    measure();
    let observer;
    try {
      observer = new ResizeObserver(measure);
      observer.observe(element);
    } catch {
    }
    return () => observer?.disconnect();
  }, [fullscreen, embedded]);
  const base = natural.width > 0 && natural.height > 0 && stage.width > 0 && stage.height > 0 ? Math.min(stage.width / natural.width, stage.height / natural.height) : 0;
  const displayWidth = natural.width * base * zoom;
  const displayHeight = natural.height * base * zoom;
  const clampPan = React.useCallback((next) => {
    const margin = 12;
    let x = next.x;
    let y = next.y;
    if (displayWidth <= stage.width) x = (stage.width - displayWidth) / 2;
    else x = clamp(x, stage.width - displayWidth - margin, margin);
    if (displayHeight <= stage.height) y = (stage.height - displayHeight) / 2;
    else y = clamp(y, stage.height - displayHeight - margin, margin);
    return { x, y };
  }, [displayWidth, displayHeight, stage.width, stage.height]);
  React.useEffect(() => {
    if (!base) return;
    setPan(clampPan({ x: (stage.width - displayWidth) / 2, y: (stage.height - displayHeight) / 2 }));
  }, [base, stage.width, stage.height, natural.width, natural.height]);
  React.useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setNatural({ width: 0, height: 0 });
  }, [src]);
  const zoomAt = (factor, clientX, clientY) => {
    const next = clamp(zoom * factor, 1, 16);
    if (next === zoom) return;
    const element = stageRef.current;
    if (!element) {
      setZoom(next);
      return;
    }
    const rect = element.getBoundingClientRect();
    const px = clientX === void 0 ? rect.width / 2 : clientX - rect.left;
    const py = clientY === void 0 ? rect.height / 2 : clientY - rect.top;
    const contentX = (px - pan.x) / zoom;
    const contentY = (py - pan.y) / zoom;
    const nextPan = { x: px - contentX * next, y: py - contentY * next };
    setZoom(next);
    const nextWidth = displayWidth / zoom * next;
    const nextHeight = displayHeight / zoom * next;
    const margin = 12;
    setPan({
      x: nextWidth <= stage.width ? (stage.width - nextWidth) / 2 : clamp(nextPan.x, stage.width - nextWidth - margin, margin),
      y: nextHeight <= stage.height ? (stage.height - nextHeight) / 2 : clamp(nextPan.y, stage.height - nextHeight - margin, margin)
    });
  };
  React.useEffect(() => {
    const element = stageRef.current;
    if (!element) return void 0;
    const onWheel = (event) => {
      event.preventDefault();
      zoomAt(event.deltaY < 0 ? 1.18 : 1 / 1.18, event.clientX, event.clientY);
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [zoom, pan.x, pan.y, stage.width, stage.height, displayWidth, displayHeight]);
  const fit = () => {
    setZoom(1);
    const fittedWidth = natural.width * base;
    const fittedHeight = natural.height * base;
    setPan({
      x: (stage.width - fittedWidth) / 2,
      y: (stage.height - fittedHeight) / 2
    });
  };
  const place = (clientX, clientY) => {
    const image = imageRef.current;
    if (!image || !displayWidth || !displayHeight) return;
    const rect = image.getBoundingClientRect();
    const nextU = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    const nextV = clamp((clientY - rect.top) / Math.max(1, rect.height), 0, 1);
    if (mode === "point") {
      onChange?.({ u: nextU, v: nextV });
    } else if (active === "p1") {
      onChange?.({ u1: nextU, v1: nextV });
      setActive("p2");
    } else {
      onChange?.({ u2: nextU, v2: nextV });
    }
  };
  const showHint = hint ?? t(mode === "line" ? "line.hint" : "image.zoomHint");
  const pointU = Number(u ?? 0.5);
  const pointV = Number(v ?? 0.5);
  const firstU = Number(u1 ?? 0.2);
  const firstV = Number(v1 ?? 0.8);
  const secondU = Number(u2 ?? 0.8);
  const secondV = Number(v2 ?? 0.8);
  const controls = /* @__PURE__ */ React.createElement("div", { className: "gs-zoom-toolbar" }, mode === "line" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("button", { type: "button", className: `gs-line-mode${active === "p1" ? " is-active" : ""}`, onClick: () => setActive("p1") }, /* @__PURE__ */ React.createElement("span", { className: "gs-line-swatch is-start" }), t("line.start")), /* @__PURE__ */ React.createElement("button", { type: "button", className: `gs-line-mode${active === "p2" ? " is-active" : ""}`, onClick: () => setActive("p2") }, /* @__PURE__ */ React.createElement("span", { className: "gs-line-swatch is-end" }), t("line.end"))) : null, /* @__PURE__ */ React.createElement("span", { className: "gs-zoom-spacer" }), /* @__PURE__ */ React.createElement(IconButton, { label: t("image.zoomOut"), onClick: () => zoomAt(1 / 1.25) }, /* @__PURE__ */ React.createElement(Icon.ZoomOut, { size: 15 })), /* @__PURE__ */ React.createElement("span", { className: "gs-zoom-level" }, Math.round(zoom * 100), "%"), /* @__PURE__ */ React.createElement(IconButton, { label: t("image.zoomIn"), onClick: () => zoomAt(1.25) }, /* @__PURE__ */ React.createElement(Icon.ZoomIn, { size: 15 })), /* @__PURE__ */ React.createElement(IconButton, { label: t("image.fit"), onClick: fit }, /* @__PURE__ */ React.createElement(Icon.Fit, { size: 15 })), !embedded ? /* @__PURE__ */ React.createElement(IconButton, { label: t("image.fullscreen"), onClick: () => setFullscreen(true) }, /* @__PURE__ */ React.createElement(Icon.Maximize, { size: 15 })) : null);
  const stageView = /* @__PURE__ */ React.createElement(
    "div",
    {
      ref: stageRef,
      className: `gs-zoom-stage${embedded ? " is-full" : ""}${dragging ? " is-dragging" : ""}`,
      onPointerDown: (event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        drag.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y, moved: 0 };
        setDragging(true);
      },
      onPointerMove: (event) => {
        const state = drag.current;
        if (!state) return;
        const dx = event.clientX - state.x;
        const dy = event.clientY - state.y;
        state.moved = Math.max(state.moved, Math.abs(dx) + Math.abs(dy));
        if (state.moved > 3) setPan(clampPan({ x: state.panX + dx, y: state.panY + dy }));
      },
      onPointerUp: (event) => {
        const state = drag.current;
        drag.current = null;
        setDragging(false);
        if (!state) return;
        if (state.moved <= 3) place(event.clientX, event.clientY);
      },
      onPointerCancel: () => {
        drag.current = null;
        setDragging(false);
      },
      role: "application",
      "aria-label": t("image.pickerLabel")
    },
    displayWidth > 0 && displayHeight > 0 ? /* @__PURE__ */ React.createElement("div", { className: "gs-zoom-content", style: {
      left: `${pan.x}px`,
      top: `${pan.y}px`,
      width: `${displayWidth}px`,
      height: `${displayHeight}px`
    } }, /* @__PURE__ */ React.createElement(
      "img",
      {
        ref: imageRef,
        src,
        alt: "",
        draggable: false,
        onLoad: (event) => setNatural({
          width: event.currentTarget.naturalWidth,
          height: event.currentTarget.naturalHeight
        })
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "gs-zoom-overlay" }, mode === "point" ? /* @__PURE__ */ React.createElement("span", { className: "gs-zoom-crosshair", style: { left: `${pointU * 100}%`, top: `${pointV * 100}%` } }) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("svg", { className: "gs-zoom-line-svg", viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("line", { x1: firstU * 100, y1: firstV * 100, x2: secondU * 100, y2: secondV * 100, vectorEffect: "non-scaling-stroke" })), /* @__PURE__ */ React.createElement("span", { className: `gs-zoom-endpoint is-start${active === "p1" ? " is-active" : ""}`, style: { left: `${firstU * 100}%`, top: `${firstV * 100}%` } }), /* @__PURE__ */ React.createElement("span", { className: `gs-zoom-endpoint is-end${active === "p2" ? " is-active" : ""}`, style: { left: `${secondU * 100}%`, top: `${secondV * 100}%` } })))) : /* @__PURE__ */ React.createElement("div", { className: "gs-zoom-hidden-image" }, /* @__PURE__ */ React.createElement(
      "img",
      {
        ref: imageRef,
        src,
        alt: "",
        draggable: false,
        onLoad: (event) => setNatural({
          width: event.currentTarget.naturalWidth,
          height: event.currentTarget.naturalHeight
        })
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "gs-image-loading" }, /* @__PURE__ */ React.createElement(Spinner, { size: 18 }), t("common.loading")))
  );
  const readout = mode === "point" ? /* @__PURE__ */ React.createElement("div", { className: "gs-image-readout" }, /* @__PURE__ */ React.createElement("span", null, "u ", pointU.toFixed(4)), /* @__PURE__ */ React.createElement("span", null, "v ", pointV.toFixed(4))) : /* @__PURE__ */ React.createElement("div", { className: "gs-line-readout" }, t("line.readout", {
    u1: firstU.toFixed(4),
    v1: firstV.toFixed(4),
    u2: secondU.toFixed(4),
    v2: secondV.toFixed(4)
  }));
  return /* @__PURE__ */ React.createElement("div", { className: "gs-zoom" }, controls, stageView, readout, showHint ? /* @__PURE__ */ React.createElement("p", { className: "gs-hint" }, showHint) : null, fullscreen ? /* @__PURE__ */ React.createElement(
    Modal,
    {
      title: t("image.fullscreenTitle"),
      onClose: () => setFullscreen(false),
      closeLabel: t("common.close"),
      fullscreen: true,
      footer: /* @__PURE__ */ React.createElement("button", { type: "button", className: "gs-button gs-button-subtle", onClick: () => setFullscreen(false) }, t("common.close"))
    },
    /* @__PURE__ */ React.createElement(
      ZoomableImagePicker,
      {
        src,
        mode,
        u,
        v,
        u1,
        v1,
        u2,
        v2,
        onChange,
        t,
        hint: showHint,
        embedded: true
      }
    )
  ) : null);
}

// src/client/ImagePointPicker.tsx
function ImagePointPicker({ src, u, v, onChange, t, hint }) {
  if (!src) {
    return /* @__PURE__ */ React.createElement("div", { className: "gs-image-empty" }, /* @__PURE__ */ React.createElement(Icon.Image, { size: 28 }), /* @__PURE__ */ React.createElement("p", null, t("frame.noPicture")));
  }
  return /* @__PURE__ */ React.createElement(
    ZoomableImagePicker,
    {
      mode: "point",
      src,
      u,
      v,
      onChange,
      t,
      hint
    }
  );
}

// src/client/ImageLinePicker.tsx
function ImageLinePicker({ src, u1, v1, u2, v2, onChange, t }) {
  if (!src) {
    return /* @__PURE__ */ React.createElement("div", { className: "gs-image-empty" }, /* @__PURE__ */ React.createElement(Icon.Image, { size: 28 }), /* @__PURE__ */ React.createElement("p", null, t("line.noPicture")));
  }
  return /* @__PURE__ */ React.createElement(
    ZoomableImagePicker,
    {
      mode: "line",
      src,
      u1,
      v1,
      u2,
      v2,
      onChange,
      t
    }
  );
}

// src/client/Inspector.tsx
function useAsset(api, caseId, nodeId, version, enabled = true) {
  const [state, setState] = React.useState({ status: "idle" });
  React.useEffect(() => {
    if (!nodeId || !enabled) {
      setState({ status: "idle" });
      return void 0;
    }
    let alive = true;
    setState({ status: "loading" });
    loadAsset(api, caseId, nodeId, version).then((value) => {
      if (alive) setState({ status: "ok", value });
    }).catch((error) => {
      if (alive) setState({ status: "error", error: error?.message ?? String(error) });
    });
    return () => {
      alive = false;
    };
  }, [api, caseId, nodeId, version, enabled]);
  return state;
}
function stateOf(run, nodeId) {
  return run?.nodeStates?.find((state) => state.id === nodeId);
}
function NumberField({ value, onChange, min, max, step, placeholder }) {
  return /* @__PURE__ */ React.createElement(
    DraftNumberInput,
    {
      value,
      onChange,
      min,
      max,
      step,
      placeholder
    }
  );
}
function JsonField({ value, onChange, placeholder }) {
  const initial = typeof value === "string" ? value : JSON.stringify(value ?? null, null, 2);
  const [text, setText] = React.useState(initial);
  const [error, setError] = React.useState("");
  const focused = React.useRef(false);
  React.useEffect(() => {
    if (focused.current) return;
    setText(typeof value === "string" ? value : JSON.stringify(value ?? null, null, 2));
  }, [value]);
  return /* @__PURE__ */ React.createElement("div", { className: "gs-json-field" }, /* @__PURE__ */ React.createElement(
    "textarea",
    {
      rows: 4,
      value: text,
      placeholder,
      onFocus: () => {
        focused.current = true;
      },
      onBlur: () => {
        focused.current = false;
      },
      onChange: (event) => {
        setText(event.target.value);
        try {
          const parsed = JSON.parse(event.target.value);
          setError("");
          onChange(parsed);
        } catch {
          setError("Invalid JSON");
        }
      }
    }
  ), error ? /* @__PURE__ */ React.createElement("span", { className: "gs-field-error" }, error) : null);
}
function ParamField({ param, value, onChange, defs, locale }) {
  const label = pick(locale, param.label) || param.name;
  const hint = pick(locale, param.description);
  if (param.type === "boolean") {
    return /* @__PURE__ */ React.createElement("label", { className: "gs-switch-row" }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: value === true, onChange: (event) => onChange(event.target.checked) }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, label), hint ? /* @__PURE__ */ React.createElement("small", null, hint) : null));
  }
  if (param.type === "enum") {
    return /* @__PURE__ */ React.createElement(Field, { label, hint }, /* @__PURE__ */ React.createElement("select", { value: String(value ?? param.default ?? ""), onChange: (event) => onChange(event.target.value) }, (param.options ?? []).map((option) => /* @__PURE__ */ React.createElement("option", { key: option, value: option }, option))));
  }
  if (param.type === "json") {
    return /* @__PURE__ */ React.createElement(Field, { label, hint }, /* @__PURE__ */ React.createElement(JsonField, { value, onChange, placeholder: param.placeholder }));
  }
  if (param.type === "number" || param.type === "integer") {
    return /* @__PURE__ */ React.createElement(Field, { label, hint }, /* @__PURE__ */ React.createElement(NumberField, { value: value ?? param.default ?? 0, onChange, min: param.min, max: param.max, step: param.type === "integer" ? 1 : param.step, placeholder: param.placeholder }));
  }
  if (param.widget === "type") {
    return /* @__PURE__ */ React.createElement(Field, { label, hint }, /* @__PURE__ */ React.createElement("select", { value: String(value ?? "Number"), onChange: (event) => onChange(event.target.value) }, defs.map((type) => /* @__PURE__ */ React.createElement("option", { key: type.id, value: type.id }, type.id))));
  }
  if (param.widget === "time") {
    return /* @__PURE__ */ React.createElement(Field, { label, hint }, /* @__PURE__ */ React.createElement("div", { className: "gs-input-row" }, /* @__PURE__ */ React.createElement("input", { type: "text", value: String(value ?? ""), placeholder: "2025-06-21T12:00:00+02:00", onChange: (event) => onChange(event.target.value) }), /* @__PURE__ */ React.createElement(Button, { variant: "subtle", onClick: () => onChange((/* @__PURE__ */ new Date()).toISOString()) }, locale.startsWith("zh") ? "\u5F53\u524D" : "Now")));
  }
  return /* @__PURE__ */ React.createElement(Field, { label, hint }, /* @__PURE__ */ React.createElement("input", { type: "text", value: String(value ?? ""), placeholder: param.placeholder, onChange: (event) => onChange(event.target.value) }));
}
function PictureEditor({ api, caseId, node, t, maxUploadBytes, onParams, onUploaded }) {
  const asset = useAsset(api, caseId, node.id, String(node.params?.path ?? ""), Boolean(node.params?.path));
  const inputRef = React.useRef(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const state = stateOf(node.__run, node.id);
  const picture = state?.outputs?.picture;
  const choose = async (file) => {
    if (!file) return;
    if (file.size > maxUploadBytes) {
      setError(t("image.tooLarge", { mb: Math.round(maxUploadBytes / 1024 / 1024) }));
      return;
    }
    if (!/^image\/(png|jpeg|webp|gif|bmp|tiff)$/.test(file.type)) {
      setError(t("image.invalid"));
      return;
    }
    setBusy(true);
    setError("");
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error ?? new Error("read failed"));
        reader.readAsDataURL(file);
      });
      const uploaded = await api.uploadImage(caseId, file.name, dataUrl);
      invalidateAsset(caseId, node.id);
      onParams({ path: uploaded.path, label: file.name });
      onUploaded?.();
    } catch (err) {
      setError(err?.message ?? String(err));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };
  return /* @__PURE__ */ React.createElement("div", { className: "gs-picture-editor" }, /* @__PURE__ */ React.createElement(
    "div",
    {
      className: "gs-picture-frame",
      onDragOver: (event) => event.preventDefault(),
      onDrop: (event) => {
        event.preventDefault();
        choose(event.dataTransfer.files?.[0]);
      }
    },
    asset.status === "ok" ? /* @__PURE__ */ React.createElement("img", { src: asset.value.dataUrl, alt: "", draggable: false }) : asset.status === "loading" ? /* @__PURE__ */ React.createElement("div", { className: "gs-image-loading" }, /* @__PURE__ */ React.createElement(Spinner, { size: 18 }), t("common.loading")) : /* @__PURE__ */ React.createElement("div", { className: "gs-image-empty" }, /* @__PURE__ */ React.createElement(Icon.Image, { size: 30 }), /* @__PURE__ */ React.createElement("p", null, t("image.empty")))
  ), /* @__PURE__ */ React.createElement("div", { className: "gs-picture-actions" }, /* @__PURE__ */ React.createElement(Button, { variant: "primary", onClick: () => inputRef.current?.click(), disabled: busy }, busy ? /* @__PURE__ */ React.createElement(SpinnerLabel, { text: t("image.uploading") }) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Icon.Upload, { size: 15 }), node.params?.path ? t("image.replace") : t("image.choose"))), /* @__PURE__ */ React.createElement("input", { ref: inputRef, type: "file", accept: "image/png,image/jpeg,image/webp,image/gif,image/bmp,image/tiff", hidden: true, onChange: (event) => choose(event.target.files?.[0]) })), error ? /* @__PURE__ */ React.createElement("div", { className: "gs-error-box" }, /* @__PURE__ */ React.createElement(Icon.Alert, { size: 15 }), error) : null, asset.status === "error" ? /* @__PURE__ */ React.createElement("div", { className: "gs-error-box" }, /* @__PURE__ */ React.createElement(Icon.Alert, { size: 15 }), asset.error) : null, picture?.width ? /* @__PURE__ */ React.createElement("div", { className: "gs-meta-grid" }, /* @__PURE__ */ React.createElement("span", null, t("picture.dimensions", { width: picture.width, height: picture.height })), /* @__PURE__ */ React.createElement("span", null, picture.mediaType), picture.exif?.gps ? /* @__PURE__ */ React.createElement("span", null, "GPS ", Number(picture.exif.gps.lat).toFixed(5), ", ", Number(picture.exif.gps.lon).toFixed(5)) : null, picture.exif?.focalLength35mm ? /* @__PURE__ */ React.createElement("span", null, picture.exif.focalLength35mm, " mm eq.") : null, picture.exif?.model ? /* @__PURE__ */ React.createElement("span", null, picture.exif.make ? `${picture.exif.make} ` : "", picture.exif.model) : null) : null);
}
function SpinnerLabel({ text }) {
  return /* @__PURE__ */ React.createElement("span", { className: "gs-spinner-label" }, /* @__PURE__ */ React.createElement(Spinner, { size: 12 }), text);
}
function upstreamPicture(node, run) {
  return node ? stateOf(run, node.id)?.outputs?.picture : void 0;
}
function FramePointEditor({ api, caseId, graph, node, t, onParams, run }) {
  const edge = graph.edges.find((item) => item.to.node === node.id && item.to.port === "picture");
  const pictureNode = graph.nodes.find((item) => item.id === edge?.from.node);
  const generated = upstreamPicture(pictureNode, run);
  const path = String(pictureNode?.params?.path || generated?.path || "");
  const asset = useAsset(api, caseId, pictureNode?.id, path, Boolean(pictureNode && path));
  if (!pictureNode) return /* @__PURE__ */ React.createElement("div", { className: "gs-inline-empty" }, /* @__PURE__ */ React.createElement(Icon.Link, { size: 18 }), /* @__PURE__ */ React.createElement("p", null, t("frame.noPicture")));
  if (asset.status === "loading") return /* @__PURE__ */ React.createElement("div", { className: "gs-image-loading" }, /* @__PURE__ */ React.createElement(Spinner, { size: 18 }), t("common.loading"));
  if (asset.status === "error") return /* @__PURE__ */ React.createElement("div", { className: "gs-error-box" }, /* @__PURE__ */ React.createElement(Icon.Alert, { size: 15 }), asset.error);
  return /* @__PURE__ */ React.createElement(
    ImagePointPicker,
    {
      src: asset.value?.dataUrl,
      u: node.params?.u ?? 0.5,
      v: node.params?.v ?? 0.5,
      onChange: ({ u, v }) => onParams({ u, v }),
      t,
      hint: t("frame.hint")
    }
  );
}
function MapPointEditor({ node, t, onParams }) {
  return /* @__PURE__ */ React.createElement(
    MapPicker,
    {
      lat: node.params?.lat ?? 0,
      lon: node.params?.lon ?? 0,
      t,
      onChange: ({ lat, lon }) => {
        if (lat !== node.params?.lat || lon !== node.params?.lon) onParams({ lat, lon });
      }
    }
  );
}
function FrameLineEditor({ api, caseId, graph, node, t, onParams, run }) {
  const edge = graph.edges.find((item) => item.to.node === node.id && item.to.port === "picture");
  const pictureNode = graph.nodes.find((item) => item.id === edge?.from.node);
  const generated = upstreamPicture(pictureNode, run);
  const path = String(pictureNode?.params?.path || generated?.path || "");
  const asset = useAsset(api, caseId, pictureNode?.id, path, Boolean(pictureNode && path));
  if (!pictureNode) return /* @__PURE__ */ React.createElement("div", { className: "gs-inline-empty" }, /* @__PURE__ */ React.createElement(Icon.Link, { size: 18 }), /* @__PURE__ */ React.createElement("p", null, t("line.noPicture")));
  if (asset.status === "loading") return /* @__PURE__ */ React.createElement("div", { className: "gs-image-loading" }, /* @__PURE__ */ React.createElement(Spinner, { size: 18 }), t("common.loading"));
  if (asset.status === "error") return /* @__PURE__ */ React.createElement("div", { className: "gs-error-box" }, /* @__PURE__ */ React.createElement(Icon.Alert, { size: 15 }), asset.error);
  return /* @__PURE__ */ React.createElement(
    ImageLinePicker,
    {
      src: asset.value?.dataUrl,
      u1: node.params?.u1 ?? 0.2,
      v1: node.params?.v1 ?? 0.8,
      u2: node.params?.u2 ?? 0.8,
      v2: node.params?.v2 ?? 0.8,
      onChange: (patch) => onParams(patch),
      t
    }
  );
}
function CornerIntrinsicsView({ graph, run, node, t }) {
  const state = stateOf(run, node.id);
  const K = state?.outputs?.K;
  const diagnostics = state?.outputs?.diagnostics;
  const count = (port) => graph.edges.filter((edge) => edge.to.node === node.id && edge.to.port === port).length;
  const vps = { x: count("xVanish"), y: count("yVanish"), z: count("zVanish") };
  const lines = { x: count("xLines"), y: count("yLines"), z: count("zLines") };
  const ready = (axis) => vps[axis] >= 1 || lines[axis] >= 2;
  const missing = !ready("x") || !ready("y") || !ready("z");
  return /* @__PURE__ */ React.createElement("div", { className: "gs-view-block" }, /* @__PURE__ */ React.createElement("div", { className: "gs-chip-row" }, ["x", "y", "z"].map((axis) => /* @__PURE__ */ React.createElement("span", { className: `gs-chip${ready(axis) ? "" : " is-warn"}`, key: axis }, axis.toUpperCase(), " \xB7 ", t("corner.status", { vp: vps[axis], lines: lines[axis] })))), missing ? /* @__PURE__ */ React.createElement("p", { className: "gs-hint" }, t("corner.needInputs")) : null, K ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "gs-result-card" }, /* @__PURE__ */ React.createElement("div", { className: "gs-result-label" }, t("corner.focal")), /* @__PURE__ */ React.createElement("div", { className: "gs-result-coord" }, Number(K.fx).toFixed(1), " px"), /* @__PURE__ */ React.createElement("div", { className: "gs-meta-grid" }, /* @__PURE__ */ React.createElement("span", null, t("corner.principal"), " ", Number(K.cx).toFixed(1), ", ", Number(K.cy).toFixed(1)), /* @__PURE__ */ React.createElement("span", null, t("corner.fov"), " ", Number(K.fovDeg).toFixed(2), "\xB0"), diagnostics ? /* @__PURE__ */ React.createElement("span", null, t("corner.rms"), " ", Number(diagnostics.rmsDeg).toFixed(4), "\xB0") : null), diagnostics?.anglesDeg ? /* @__PURE__ */ React.createElement("div", { className: "gs-meta-grid" }, /* @__PURE__ */ React.createElement("span", null, "XY ", Number(diagnostics.anglesDeg.xy).toFixed(3), "\xB0"), /* @__PURE__ */ React.createElement("span", null, "XZ ", Number(diagnostics.anglesDeg.xz).toFixed(3), "\xB0"), /* @__PURE__ */ React.createElement("span", null, "YZ ", Number(diagnostics.anglesDeg.yz).toFixed(3), "\xB0")) : null, Array.isArray(diagnostics?.warnings) && diagnostics.warnings.map((warning) => /* @__PURE__ */ React.createElement("p", { className: "gs-warn-text", key: warning }, warning))), /* @__PURE__ */ React.createElement("p", { className: "gs-hint" }, diagnostics?.assumes ?? "")) : /* @__PURE__ */ React.createElement("div", { className: "gs-inline-empty" }, /* @__PURE__ */ React.createElement(Icon.Camera, { size: 20 }), /* @__PURE__ */ React.createElement("p", null, t("inspector.noOutputs"))));
}
function IntrinsicsEditor({ graph, node, run, t, onParams }) {
  const state = stateOf(run, node.id);
  const k = state?.outputs?.K;
  const pictureEdge = graph.edges.find((item) => item.to.node === node.id && item.to.port === "picture");
  const pictureNode = graph.nodes.find((item) => item.id === pictureEdge?.from.node);
  const pictureState = pictureNode ? stateOf(run, pictureNode.id) : void 0;
  const picture = pictureState?.outputs?.picture;
  return /* @__PURE__ */ React.createElement("div", { className: "gs-view-block" }, picture ? /* @__PURE__ */ React.createElement("div", { className: "gs-meta-grid" }, /* @__PURE__ */ React.createElement("span", null, t("picture.dimensions", { width: picture.width, height: picture.height }))) : null, /* @__PURE__ */ React.createElement("div", { className: "gs-meta-grid" }, /* @__PURE__ */ React.createElement("span", null, "fx ", k?.fx ? Number(k.fx).toFixed(1) : "\u2014"), /* @__PURE__ */ React.createElement("span", null, "fy ", k?.fy ? Number(k.fy).toFixed(1) : "\u2014"), /* @__PURE__ */ React.createElement("span", null, "cx ", k?.cx ? Number(k.cx).toFixed(1) : "\u2014"), /* @__PURE__ */ React.createElement("span", null, "cy ", k?.cy ? Number(k.cy).toFixed(1) : "\u2014"), /* @__PURE__ */ React.createElement("span", null, "HFOV ", k?.fovDeg ? `${Number(k.fovDeg).toFixed(1)}\xB0` : "\u2014")));
}
function TimeEditor({ node, t, onParams }) {
  const value = String(node.params?.iso ?? "");
  return /* @__PURE__ */ React.createElement("div", { className: "gs-view-block" }, /* @__PURE__ */ React.createElement(Field, { label: t("time.iso") }, /* @__PURE__ */ React.createElement("div", { className: "gs-input-row" }, /* @__PURE__ */ React.createElement("input", { type: "text", value, placeholder: "2025-06-21T12:00:00+02:00", onChange: (event) => onParams({ iso: event.target.value }) }), /* @__PURE__ */ React.createElement(Button, { variant: "subtle", onClick: () => onParams({ iso: (/* @__PURE__ */ new Date()).toISOString() }) }, t("time.now")))));
}
function SunView({ run, node, t }) {
  const sun = stateOf(run, node.id)?.outputs?.sun;
  if (!sun) return /* @__PURE__ */ React.createElement("div", { className: "gs-inline-empty" }, /* @__PURE__ */ React.createElement(Icon.Sun, { size: 20 }), /* @__PURE__ */ React.createElement("p", null, t("inspector.noOutputs")));
  return /* @__PURE__ */ React.createElement("div", { className: "gs-sun-view" }, /* @__PURE__ */ React.createElement("div", { className: "gs-big-number" }, Number(sun.azimuthDeg).toFixed(1), "\xB0", /* @__PURE__ */ React.createElement("small", null, t("sun.azimuth"))), /* @__PURE__ */ React.createElement("div", { className: "gs-big-number" }, Number(sun.altitudeDeg).toFixed(1), "\xB0", /* @__PURE__ */ React.createElement("small", null, t("sun.altitude"))), /* @__PURE__ */ React.createElement("div", { className: "gs-big-number" }, Number(sun.shadowAzimuthDeg ?? Number(sun.azimuthDeg) + 180).toFixed(1), "\xB0", /* @__PURE__ */ React.createElement("small", null, t("sun.shadow"))));
}
function ResectView({ graph, run, node, t, onAddAnswer }) {
  const state = stateOf(run, node.id);
  const pose = state?.outputs?.pose;
  const residual = state?.outputs?.residual;
  const controlEdges = graph.edges.filter((edge) => edge.to.node === node.id && edge.to.port === "controls");
  return /* @__PURE__ */ React.createElement("div", { className: "gs-view-block" }, /* @__PURE__ */ React.createElement("div", { className: "gs-chip-row" }, /* @__PURE__ */ React.createElement("span", { className: "gs-chip" }, t("resect.controls", { count: controlEdges.length })), pose ? /* @__PURE__ */ React.createElement("span", { className: "gs-chip" }, Number(pose.rmsDeg).toFixed(3), "\xB0 RMS") : null, pose?.rmsM ? /* @__PURE__ */ React.createElement("span", { className: "gs-chip" }, "\xB1", Number(pose.rmsM).toFixed(0), " m") : null), controlEdges.length < 2 && node.params?.useKnownYaw !== true ? /* @__PURE__ */ React.createElement("p", { className: "gs-hint" }, t("resect.needControls")) : null, pose ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "gs-result-card" }, /* @__PURE__ */ React.createElement("div", { className: "gs-result-label" }, t("resect.result")), /* @__PURE__ */ React.createElement("div", { className: "gs-result-coord" }, Number(pose.position?.lat).toFixed(6), ", ", Number(pose.position?.lon).toFixed(6)), /* @__PURE__ */ React.createElement("div", { className: "gs-meta-grid" }, /* @__PURE__ */ React.createElement("span", null, "yaw ", Number(pose.yawDeg).toFixed(2), "\xB0"), /* @__PURE__ */ React.createElement("span", null, "RMS ", Number(pose.rmsDeg).toFixed(3), "\xB0"), /* @__PURE__ */ React.createElement("span", null, Number(pose.rmsM).toFixed(1), " m"), /* @__PURE__ */ React.createElement("span", null, pose.controls, " controls")), Array.isArray(residual?.diagnostics) && residual.diagnostics.map((text) => /* @__PURE__ */ React.createElement("p", { className: "gs-warn-text", key: text }, text)), /* @__PURE__ */ React.createElement(Button, { variant: "primary", onClick: () => onAddAnswer?.(pose.position, pose.yawDeg) }, /* @__PURE__ */ React.createElement(Icon.Plus, { size: 15 }), t("resect.createAnswer")))) : /* @__PURE__ */ React.createElement("div", { className: "gs-inline-empty" }, /* @__PURE__ */ React.createElement(Icon.Camera, { size: 20 }), /* @__PURE__ */ React.createElement("p", null, t("inspector.noOutputs"))));
}
function AnswerView({ graph, run, node, t }) {
  const state = stateOf(run, node.id);
  const answer = state?.outputs?.answer;
  const edge = graph.edges.find((item) => item.to.node === node.id && item.to.port === "point");
  const upstream = graph.nodes.find((item) => item.id === edge?.from.node);
  const upstreamState = upstream ? stateOf(run, upstream.id) : void 0;
  const point = answer ?? upstreamState?.outputs?.position ?? upstreamState?.outputs?.end ?? upstreamState?.outputs?.point;
  if (!point) return /* @__PURE__ */ React.createElement("div", { className: "gs-inline-empty" }, /* @__PURE__ */ React.createElement(Icon.MapPin, { size: 20 }), /* @__PURE__ */ React.createElement("p", null, t("inspector.noOutputs")));
  return /* @__PURE__ */ React.createElement("div", { className: "gs-view-block" }, /* @__PURE__ */ React.createElement("div", { className: "gs-result-card" }, /* @__PURE__ */ React.createElement("div", { className: "gs-result-label" }, t("answer.position")), /* @__PURE__ */ React.createElement("div", { className: "gs-result-coord" }, Number(point.lat).toFixed(6), ", ", Number(point.lon).toFixed(6)), point.label ? /* @__PURE__ */ React.createElement("div", { className: "gs-muted" }, point.label) : null, /* @__PURE__ */ React.createElement("a", { className: "gs-link", href: `https://www.openstreetmap.org/?mlat=${point.lat}&mlon=${point.lon}#map=15/${point.lat}/${point.lon}`, target: "_blank", rel: "noreferrer" }, "OpenStreetMap \u2197")), /* @__PURE__ */ React.createElement(MapPicker, { lat: point.lat, lon: point.lon, t, readOnly: true, onChange: () => {
  } }));
}
function RotatePictureView({ api, caseId, run, node, t }) {
  const state = stateOf(run, node.id);
  const picture = state?.outputs?.picture;
  const diagnostics = state?.outputs?.diagnostics;
  const K = state?.outputs?.K_level;
  const asset = useAsset(api, caseId, node.id, String(picture?.path ?? ""), Boolean(picture?.path));
  if (!picture) {
    return /* @__PURE__ */ React.createElement("div", { className: "gs-inline-empty" }, /* @__PURE__ */ React.createElement(Icon.Image, { size: 20 }), /* @__PURE__ */ React.createElement("p", null, t("inspector.noOutputs")));
  }
  return /* @__PURE__ */ React.createElement("div", { className: "gs-view-block" }, /* @__PURE__ */ React.createElement("div", { className: "gs-chip-row" }, /* @__PURE__ */ React.createElement("span", { className: "gs-chip" }, t("level.rotation", { deg: Number(diagnostics?.rotationDeg ?? 0).toFixed(2) })), /* @__PURE__ */ React.createElement("span", { className: "gs-chip" }, picture.width, " \xD7 ", picture.height, " px"), K ? /* @__PURE__ */ React.createElement("span", { className: "gs-chip" }, "f ", Number(K.fx).toFixed(1), " px") : null), asset.status === "loading" ? /* @__PURE__ */ React.createElement("div", { className: "gs-image-loading" }, /* @__PURE__ */ React.createElement(Spinner, { size: 18 }), t("common.loading")) : null, asset.status === "error" ? /* @__PURE__ */ React.createElement("div", { className: "gs-error-box" }, /* @__PURE__ */ React.createElement(Icon.Alert, { size: 15 }), asset.error) : null, asset.value?.dataUrl ? /* @__PURE__ */ React.createElement("div", { className: "gs-picture-frame" }, /* @__PURE__ */ React.createElement("img", { src: asset.value.dataUrl, alt: "" })) : null, K ? /* @__PURE__ */ React.createElement("div", { className: "gs-meta-grid" }, /* @__PURE__ */ React.createElement("span", null, t("corner.principal"), " ", Number(K.cx).toFixed(1), ", ", Number(K.cy).toFixed(1)), /* @__PURE__ */ React.createElement("span", null, t("corner.fov"), " ", Number(K.fovDeg).toFixed(2), "\xB0")) : /* @__PURE__ */ React.createElement("p", { className: "gs-hint" }, t("level.noK")));
}
function showKind(value) {
  if (Array.isArray(value)) return "array";
  if (value === null || value === void 0) return "empty";
  if (typeof value !== "object") {
    if (typeof value === "number") return "number";
    if (typeof value === "boolean") return "boolean";
    if (typeof value === "string") return "string";
    return "json";
  }
  if (typeof value.path === "string" && typeof value.width === "number" && typeof value.height === "number") return "picture";
  if (typeof value.lat === "number" && typeof value.lon === "number") return "world";
  if (typeof value.fx === "number" && typeof value.fy === "number") return "intrinsics";
  if (value.p1 && value.p2) return "line";
  if (typeof value.a === "number" && typeof value.b === "number" && typeof value.c === "number") return "horizon";
  if (typeof value.u === "number" && typeof value.v === "number" && typeof value.w === "number") return "vanish";
  if (typeof value.u === "number" && typeof value.v === "number") return "frame";
  return "json";
}
function ShowOverlay({ value, kind, t }) {
  if (kind === "line") {
    const p1 = value.p1 ?? {};
    const p2 = value.p2 ?? {};
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("svg", { className: "gs-show-svg", viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("line", { className: "gs-show-line", x1: Number(p1.u) * 100, y1: Number(p1.v) * 100, x2: Number(p2.u) * 100, y2: Number(p2.v) * 100, vectorEffect: "non-scaling-stroke" })), /* @__PURE__ */ React.createElement("span", { className: "gs-show-point is-start", style: { left: `${Number(p1.u) * 100}%`, top: `${Number(p1.v) * 100}%` } }), /* @__PURE__ */ React.createElement("span", { className: "gs-show-point is-end", style: { left: `${Number(p2.u) * 100}%`, top: `${Number(p2.v) * 100}%` } }));
  }
  if (kind === "frame") {
    return /* @__PURE__ */ React.createElement("span", { className: "gs-show-crosshair", style: { left: `${Number(value.u) * 100}%`, top: `${Number(value.v) * 100}%` } });
  }
  if (kind === "vanish") {
    const w = Number(value.w);
    if (Math.abs(w) < 1e-9) return /* @__PURE__ */ React.createElement("span", { className: "gs-show-infinity" }, t("show.atInfinity"));
    return /* @__PURE__ */ React.createElement("span", { className: "gs-show-crosshair is-vanish", style: { left: `${Number(value.u) / w * 100}%`, top: `${Number(value.v) / w * 100}%` } });
  }
  if (kind === "horizon") {
    const a = Number(value.a), b = Number(value.b), c = Number(value.c);
    if (Math.hypot(a, b) < 1e-12) return null;
    let x1, y1, x2, y2;
    if (Math.abs(b) >= Math.abs(a)) {
      x1 = 0;
      y1 = -c / b;
      x2 = 1;
      y2 = -(a + c) / b;
    } else {
      y1 = 0;
      x1 = -c / a;
      y2 = 1;
      x2 = -(b + c) / a;
    }
    return /* @__PURE__ */ React.createElement("svg", { className: "gs-show-svg", viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("line", { className: "gs-show-line is-horizon", x1: x1 * 100, y1: y1 * 100, x2: x2 * 100, y2: y2 * 100, vectorEffect: "non-scaling-stroke" }));
  }
  return null;
}
function ShowView({ api, caseId, run, node, t }) {
  const state = stateOf(run, node.id);
  const value = state?.outputs?.value;
  const picture = state?.outputs?.picture;
  const kind = showKind(value);
  const asset = useAsset(api, caseId, node.id, String(picture?.path ?? ""), Boolean(picture?.path));
  if (!state) return /* @__PURE__ */ React.createElement("div", { className: "gs-inline-empty" }, /* @__PURE__ */ React.createElement(Icon.Eye, { size: 20 }), /* @__PURE__ */ React.createElement("p", null, t("inspector.noOutputs")));
  if (value === void 0 && !picture) return /* @__PURE__ */ React.createElement("div", { className: "gs-inline-empty" }, /* @__PURE__ */ React.createElement(Icon.Eye, { size: 20 }), /* @__PURE__ */ React.createElement("p", null, t("show.hint")));
  const hasImage = Boolean(picture?.path);
  return /* @__PURE__ */ React.createElement("div", { className: "gs-show" }, /* @__PURE__ */ React.createElement("div", { className: "gs-chip-row" }, /* @__PURE__ */ React.createElement("span", { className: "gs-chip" }, t(`show.type.${kind}`)), picture ? /* @__PURE__ */ React.createElement("span", { className: "gs-chip" }, picture.width, " \xD7 ", picture.height, " px") : null), kind === "world" ? /* @__PURE__ */ React.createElement("div", { className: "gs-result-card" }, /* @__PURE__ */ React.createElement("div", { className: "gs-result-label" }, t("answer.position")), /* @__PURE__ */ React.createElement("div", { className: "gs-result-coord" }, Number(value.lat).toFixed(6), ", ", Number(value.lon).toFixed(6)), Number.isFinite(Number(value.alt)) ? /* @__PURE__ */ React.createElement("div", { className: "gs-muted" }, t("show.altitude"), " ", Number(value.alt).toFixed(1), " m") : null) : null, kind === "intrinsics" ? /* @__PURE__ */ React.createElement("div", { className: "gs-result-card" }, /* @__PURE__ */ React.createElement("div", { className: "gs-result-label" }, "K"), /* @__PURE__ */ React.createElement("div", { className: "gs-result-coord" }, "fx ", Number(value.fx).toFixed(2), " \xB7 fy ", Number(value.fy).toFixed(2)), /* @__PURE__ */ React.createElement("div", { className: "gs-meta-grid" }, /* @__PURE__ */ React.createElement("span", null, "cx ", Number(value.cx).toFixed(2)), /* @__PURE__ */ React.createElement("span", null, "cy ", Number(value.cy).toFixed(2)), /* @__PURE__ */ React.createElement("span", null, value.width, " \xD7 ", value.height), Number.isFinite(Number(value.fovDeg)) ? /* @__PURE__ */ React.createElement("span", null, t("corner.fov"), " ", Number(value.fovDeg).toFixed(2), "\xB0") : null)) : null, kind === "line" ? /* @__PURE__ */ React.createElement("div", { className: "gs-meta-grid" }, /* @__PURE__ */ React.createElement("span", null, "p1 ", Number(value.p1?.u).toFixed(4), ", ", Number(value.p1?.v).toFixed(4)), /* @__PURE__ */ React.createElement("span", null, "p2 ", Number(value.p2?.u).toFixed(4), ", ", Number(value.p2?.v).toFixed(4))) : null, kind === "horizon" ? /* @__PURE__ */ React.createElement("div", { className: "gs-meta-grid" }, /* @__PURE__ */ React.createElement("span", null, "a ", Number(value.a).toFixed(5)), /* @__PURE__ */ React.createElement("span", null, "b ", Number(value.b).toFixed(5)), /* @__PURE__ */ React.createElement("span", null, "c ", Number(value.c).toFixed(5))) : null, kind === "vanish" ? /* @__PURE__ */ React.createElement("div", { className: "gs-meta-grid" }, /* @__PURE__ */ React.createElement("span", null, "u ", Number(value.u).toFixed(5)), /* @__PURE__ */ React.createElement("span", null, "v ", Number(value.v).toFixed(5)), /* @__PURE__ */ React.createElement("span", null, "w ", Number(value.w).toFixed(5))) : null, kind === "frame" ? /* @__PURE__ */ React.createElement("div", { className: "gs-meta-grid" }, /* @__PURE__ */ React.createElement("span", null, "u ", Number(value.u).toFixed(5)), /* @__PURE__ */ React.createElement("span", null, "v ", Number(value.v).toFixed(5))) : null, typeof value === "number" ? /* @__PURE__ */ React.createElement("div", { className: "gs-big-number" }, value) : null, typeof value === "boolean" ? /* @__PURE__ */ React.createElement("div", { className: "gs-big-number" }, String(value)) : null, typeof value === "string" ? /* @__PURE__ */ React.createElement("pre", { className: "gs-code" }, value) : null, hasImage && asset.status === "loading" ? /* @__PURE__ */ React.createElement("div", { className: "gs-image-loading" }, /* @__PURE__ */ React.createElement(Spinner, { size: 18 }), t("common.loading")) : null, hasImage && asset.status === "error" ? /* @__PURE__ */ React.createElement("div", { className: "gs-error-box" }, /* @__PURE__ */ React.createElement(Icon.Alert, { size: 15 }), asset.error) : null, hasImage && asset.value?.dataUrl ? /* @__PURE__ */ React.createElement("div", { className: `gs-show-image${hasImage ? " is-picture" : ""}` }, /* @__PURE__ */ React.createElement("img", { src: asset.value.dataUrl, alt: "" }), /* @__PURE__ */ React.createElement("div", { className: "gs-show-overlay" }, /* @__PURE__ */ React.createElement(ShowOverlay, { value, kind, t }))) : null, kind === "picture" ? /* @__PURE__ */ React.createElement("div", { className: "gs-meta-grid" }, /* @__PURE__ */ React.createElement("span", null, picture?.width ?? value.width, " \xD7 ", picture?.height ?? value.height, " px"), /* @__PURE__ */ React.createElement("span", null, value.mediaType ?? "image")) : null, kind === "world" ? /* @__PURE__ */ React.createElement(MapPicker, { lat: Number(value.lat), lon: Number(value.lon), t, readOnly: true, onChange: () => {
  } }) : null, kind === "json" || kind === "array" ? /* @__PURE__ */ React.createElement("pre", { className: "gs-code" }, JSON.stringify(value, null, 2)) : null, kind === "empty" && !hasImage ? /* @__PURE__ */ React.createElement("p", { className: "gs-hint" }, t("show.hint")) : null);
}
function Inspector({
  graph,
  node,
  def,
  defs,
  types,
  run,
  api,
  caseId,
  t,
  locale,
  onParams,
  onTitle,
  onDelete,
  onAddAnswer,
  onRun,
  maxUploadBytes
}) {
  if (!node || !def) {
    return /* @__PURE__ */ React.createElement("div", { className: "gs-inspector-empty" }, /* @__PURE__ */ React.createElement("div", { className: "gs-empty-icon" }, /* @__PURE__ */ React.createElement(Icon.Compass, { size: 28 })), /* @__PURE__ */ React.createElement("h3", null, t("inspector.empty.title")), /* @__PURE__ */ React.createElement("p", null, t("inspector.empty.body")));
  }
  const state = stateOf(run, node.id);
  const declaredView = def.ui?.view ?? "form";
  const view = def.id === "frame_line" ? "frame_line" : def.id === "corner_intrinsics" ? "corner_intrinsics" : def.id === "rotate_picture_to_level" ? "rotate_picture" : def.id === "show" ? "show" : declaredView;
  const handled = /* @__PURE__ */ new Set();
  if (view === "picture") handled.add("path");
  if (view === "frame_point") {
    handled.add("u");
    handled.add("v");
  }
  if (view === "frame_line") {
    handled.add("u1");
    handled.add("v1");
    handled.add("u2");
    handled.add("v2");
  }
  if (view === "map_point") {
    handled.add("lat");
    handled.add("lon");
  }
  if (view === "time") handled.add("iso");
  const remaining = def.params.filter((param) => !handled.has(param.name));
  const nodeTitle = node.title || pick(locale, def.title);
  const badge = `${def.id} \xB7 ${def.category}`;
  return /* @__PURE__ */ React.createElement("div", { className: "gs-inspector" }, /* @__PURE__ */ React.createElement("div", { className: "gs-inspector-head" }, /* @__PURE__ */ React.createElement("div", { className: "gs-inspector-title" }, /* @__PURE__ */ React.createElement("span", { className: `gs-node-dot gs-cat-${def.category}` }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", null, nodeTitle), /* @__PURE__ */ React.createElement("span", { className: "gs-muted" }, badge))), /* @__PURE__ */ React.createElement("div", { className: "gs-inspector-actions" }, /* @__PURE__ */ React.createElement(Button, { variant: "subtle", onClick: onRun, title: t("toolbar.run") }, /* @__PURE__ */ React.createElement(Icon.Play, { size: 14 })), /* @__PURE__ */ React.createElement(Button, { variant: "danger-ghost", onClick: onDelete, title: t("inspector.deleteNode") }, /* @__PURE__ */ React.createElement(Icon.Trash, { size: 14 })))), /* @__PURE__ */ React.createElement("div", { className: "gs-inspector-scroll" }, /* @__PURE__ */ React.createElement("p", { className: "gs-node-description" }, pick(locale, def.description)), view === "picture" ? /* @__PURE__ */ React.createElement(Section, { title: pick(locale, def.title) }, /* @__PURE__ */ React.createElement(PictureEditor, { api, caseId, node: { ...node, __run: run }, t, maxUploadBytes, onParams, onUploaded: onRun })) : null, view === "frame_point" ? /* @__PURE__ */ React.createElement(Section, { title: pick(locale, def.title) }, /* @__PURE__ */ React.createElement(FramePointEditor, { api, caseId, graph, node, t, onParams, run })) : null, view === "frame_line" ? /* @__PURE__ */ React.createElement(Section, { title: pick(locale, def.title) }, /* @__PURE__ */ React.createElement(FrameLineEditor, { api, caseId, graph, node, t, onParams, run })) : null, view === "map_point" ? /* @__PURE__ */ React.createElement(Section, { title: pick(locale, def.title) }, /* @__PURE__ */ React.createElement(MapPointEditor, { node, t, onParams })) : null, view === "intrinsics" ? /* @__PURE__ */ React.createElement(Section, { title: pick(locale, def.title) }, /* @__PURE__ */ React.createElement(IntrinsicsEditor, { graph, node, run, t, onParams })) : null, view === "corner_intrinsics" ? /* @__PURE__ */ React.createElement(Section, { title: pick(locale, def.title) }, /* @__PURE__ */ React.createElement(CornerIntrinsicsView, { graph, run, node, t })) : null, view === "rotate_picture" ? /* @__PURE__ */ React.createElement(Section, { title: pick(locale, def.title) }, /* @__PURE__ */ React.createElement(RotatePictureView, { api, caseId, run, node, t })) : null, view === "show" ? /* @__PURE__ */ React.createElement(Section, { title: pick(locale, def.title) }, /* @__PURE__ */ React.createElement(ShowView, { api, caseId, run, node, t })) : null, view === "time" ? /* @__PURE__ */ React.createElement(Section, { title: pick(locale, def.title) }, /* @__PURE__ */ React.createElement(TimeEditor, { node, t, onParams })) : null, view === "sun" ? /* @__PURE__ */ React.createElement(Section, { title: pick(locale, def.title) }, /* @__PURE__ */ React.createElement(SunView, { run, node, t })) : null, view === "resect" ? /* @__PURE__ */ React.createElement(Section, { title: pick(locale, def.title) }, /* @__PURE__ */ React.createElement(ResectView, { graph, run, node, t, onAddAnswer })) : null, view === "answer" ? /* @__PURE__ */ React.createElement(Section, { title: pick(locale, def.title) }, /* @__PURE__ */ React.createElement(AnswerView, { graph, run, node, t })) : null, view === "constant" ? null : null, remaining.length > 0 ? /* @__PURE__ */ React.createElement(Section, { title: t("inspector.params") }, /* @__PURE__ */ React.createElement("div", { className: "gs-param-list" }, remaining.map((param) => /* @__PURE__ */ React.createElement(
    ParamField,
    {
      key: param.name,
      param,
      value: node.params?.[param.name] ?? param.default,
      defs: types,
      locale,
      onChange: (value) => onParams({ [param.name]: value })
    }
  )))) : null, /* @__PURE__ */ React.createElement(Section, { title: t("inspector.inputs") }, /* @__PURE__ */ React.createElement("div", { className: "gs-port-status" }, def.inputs.length === 0 ? /* @__PURE__ */ React.createElement("span", { className: "gs-muted" }, t("common.none")) : null, def.inputs.map((port) => {
    const edges = graph.edges.filter((edge) => edge.to.node === node.id && edge.to.port === port.name);
    return /* @__PURE__ */ React.createElement("div", { className: "gs-port-status-row", key: port.name }, /* @__PURE__ */ React.createElement("span", { className: `gs-conn-dot${edges.length > 0 ? " is-on" : ""}` }), /* @__PURE__ */ React.createElement("span", null, pick(locale, port.label)), /* @__PURE__ */ React.createElement("span", { className: "gs-muted" }, port.type, port.multi ? "[]" : "", port.required ? "" : " \xB7 optional"), /* @__PURE__ */ React.createElement("span", { className: "gs-muted" }, edges.length > 0 ? `${edges.length} link${edges.length === 1 ? "" : "s"}` : t("inspector.missingInputs")));
  }))), /* @__PURE__ */ React.createElement(Section, { title: t("inspector.outputs") }, state?.error ? /* @__PURE__ */ React.createElement("div", { className: "gs-error-box" }, /* @__PURE__ */ React.createElement(Icon.Alert, { size: 15 }), /* @__PURE__ */ React.createElement("span", null, state.error)) : null, state?.outputs ? /* @__PURE__ */ React.createElement("div", { className: "gs-output-block" }, /* @__PURE__ */ React.createElement("div", { className: "gs-output-actions" }, /* @__PURE__ */ React.createElement(CopyButton, { text: JSON.stringify(state.outputs, null, 2), label: t("common.copy"), copiedLabel: t("common.copied") })), /* @__PURE__ */ React.createElement("pre", { className: "gs-code" }, JSON.stringify(state.outputs, null, 2))) : /* @__PURE__ */ React.createElement("p", { className: "gs-muted" }, t("inspector.noOutputs"))), /* @__PURE__ */ React.createElement(Section, { title: t("inspector.docs") }, /* @__PURE__ */ React.createElement("div", { className: "gs-node-doc-actions" }, /* @__PURE__ */ React.createElement(CopyButton, { text: def.docs?.en ?? "", label: "Copy reference", copiedLabel: t("common.copied") })), /* @__PURE__ */ React.createElement(Markdown, { text: pick(locale, def.docs) || pick(locale, def.description) }))));
}

// src/client/GeoSeekerPanel.tsx
var CASE_KEY = "dsh.geoseeker.case.v1";
var CATEGORY_ORDER = ["input", "camera", "geometry", "solver", "output", "utility"];
function randomId(prefix) {
  return `${prefix}_${Math.random().toString(16).slice(2, 10)}`;
}
function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}
function defaultsFor(def) {
  const params = {};
  for (const param of def.params) {
    if (param.default !== void 0) params[param.name] = deepClone(param.default);
  }
  return params;
}
function assignable(from, to) {
  if (from === to) return true;
  if (from === "Any" || to === "Any" || to === "Json") return true;
  if (from === "Integer" && to === "Number") return true;
  if (from === "WorldPos3" && to === "WorldPos2") return true;
  return false;
}
function GeoSeekerPanel({ ctx }) {
  const { active: locale, t } = useLocale(ctx);
  const api = React.useMemo(() => {
    try {
      return { value: createApi(ctx) };
    } catch (error2) {
      return { error: error2 };
    }
  }, [ctx]);
  const [boot, setBoot] = React.useState(null);
  const [graph, setGraphState] = React.useState(null);
  const [cases, setCases] = React.useState([]);
  const [selectedId, setSelectedId] = React.useState(null);
  const [dirty, setDirtyState] = React.useState(false);
  const [stale, setStale] = React.useState(false);
  const [saveState, setSaveState] = React.useState("saved");
  const [busy, setBusy] = React.useState("boot");
  const [error, setError] = React.useState("");
  const [notice, setNotice] = React.useState(null);
  const [docsOpen, setDocsOpen] = React.useState(false);
  const [docsTopic, setDocsTopic] = React.useState("overview");
  const [query, setQuery] = React.useState("");
  const [dialog, setDialog] = React.useState(null);
  const [dialogTitle, setDialogTitle] = React.useState("");
  const graphRef = React.useRef(null);
  const dirtyRef = React.useRef(false);
  const defs = React.useMemo(() => new Map((boot?.nodes.nodes ?? []).map((node) => [node.id, node])), [boot]);
  const types = boot?.nodes.types ?? [];
  const selectedNode = graph?.nodes.find((node) => node.id === selectedId) ?? null;
  const selectedDef = selectedNode ? defs.get(selectedNode.type) ?? null : null;
  const visibleRun = stale || !graph ? null : graph.lastRun;
  const apiImpl = api.value;
  const apiError = api.error;
  const commit = React.useCallback((next, nextDirty) => {
    graphRef.current = next;
    dirtyRef.current = nextDirty;
    setGraphState(next);
    setDirtyState(nextDirty);
  }, []);
  const markDirty = React.useCallback((value) => {
    dirtyRef.current = value;
    setDirtyState(value);
  }, []);
  const saveSnapshot = React.useCallback(async (snapshot) => {
    if (!apiImpl) throw new Error(t("error.connection"));
    setSaveState("saving");
    const result = await apiImpl.save(snapshot, snapshot.rev);
    if (result.conflict) {
      commit(result.graph, false);
      setStale(false);
      setSaveState("saved");
      setNotice({ key: "status.conflict" });
      setCases(Array.isArray(result.cases) ? result.cases : cases);
      return result.graph;
    }
    commit(result.graph, false);
    setSaveState("saved");
    setCases(Array.isArray(result.cases) ? result.cases : cases);
    return result.graph;
  }, [apiImpl, cases, commit, t]);
  const persistNow = React.useCallback(async () => {
    const current = graphRef.current;
    if (!current) return null;
    if (!dirtyRef.current) return current;
    try {
      const saved = await saveSnapshot(current);
      return saved;
    } catch (err) {
      setSaveState("error");
      setError(err?.message ?? String(err));
      throw err;
    }
  }, [saveSnapshot]);
  React.useEffect(() => {
    if (!apiImpl) {
      setBusy(null);
      setError(apiError?.message ?? t("error.connection"));
      return void 0;
    }
    let alive = true;
    (async () => {
      try {
        const data = await apiImpl.bootstrap();
        if (!alive) return;
        setBoot(data);
        setCases(data.cases);
        let id = "";
        try {
          id = localStorage.getItem(CASE_KEY) ?? "";
        } catch {
        }
        if (!id || !data.cases.some((item) => item.id === id)) id = data.cases[0]?.id ?? "";
        if (!id) {
          const created = await apiImpl.create(t("case.untitled"));
          if (!alive) return;
          setCases(created.cases);
          commit(created.graph, false);
          setBusy(null);
          return;
        }
        const loaded = await apiImpl.load(id);
        if (!alive) return;
        commit(loaded.graph, false);
        setSelectedId(loaded.graph.nodes[0]?.id ?? null);
        setStale(false);
        try {
          localStorage.setItem(CASE_KEY, id);
        } catch {
        }
      } catch (err) {
        if (alive) setError(err?.message ?? String(err));
      } finally {
        if (alive) setBusy(null);
      }
    })();
    return () => {
      alive = false;
    };
  }, [apiImpl, apiError, commit]);
  React.useEffect(() => {
    if (!apiImpl || !graph || !dirty) return void 0;
    const timer = setTimeout(async () => {
      const snapshot = graphRef.current;
      if (!snapshot || !dirtyRef.current) return;
      try {
        await saveSnapshot(snapshot);
        setError("");
      } catch (err) {
        setSaveState("error");
        setError(err?.message ?? String(err));
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [apiImpl, graph, dirty, saveSnapshot]);
  React.useEffect(() => {
    if (!apiImpl || !graph?.id || dirty || busy) return void 0;
    const timer = setInterval(async () => {
      const current = graphRef.current;
      if (!current || dirtyRef.current) return;
      try {
        const loaded = await apiImpl.load(current.id);
        const next = loaded.graph;
        if (next.rev > current.rev || next.lastRun?.at && next.lastRun.at !== current.lastRun?.at) {
          commit(next, false);
          setStale(false);
          setSelectedId((previous) => previous && next.nodes.some((node) => node.id === previous) ? previous : next.nodes[0]?.id ?? null);
        }
      } catch {
      }
    }, 4500);
    return () => clearInterval(timer);
  }, [apiImpl, graph?.id, dirty, busy, commit]);
  const editGraph = React.useCallback((mutator) => {
    const current = graphRef.current;
    if (!current) return;
    const next = mutator(deepClone(current));
    commit(next, true);
    setStale(true);
    setSaveState("dirty");
    setNotice(null);
  }, [commit]);
  const updateView = React.useCallback((view) => {
    const current = graphRef.current;
    if (!current) return;
    commit({ ...current, view }, true);
    setSaveState("dirty");
  }, [commit]);
  const loadCase = React.useCallback(async (id) => {
    if (!apiImpl || !id) return;
    try {
      if (dirtyRef.current) await persistNow();
      const loaded = await apiImpl.load(id);
      commit(loaded.graph, false);
      setStale(false);
      setSaveState("saved");
      setSelectedId(loaded.graph.nodes[0]?.id ?? null);
      try {
        localStorage.setItem(CASE_KEY, id);
      } catch {
      }
    } catch (err) {
      setError(err?.message ?? String(err));
    }
  }, [apiImpl, commit, persistNow]);
  const runGraph = React.useCallback(async () => {
    if (!apiImpl || busy) return;
    setBusy("run");
    setError("");
    setNotice(null);
    try {
      let current = graphRef.current;
      if (!current) return;
      if (dirtyRef.current) current = await persistNow() ?? current;
      const result = await apiImpl.run(current.id);
      commit(result.graph, false);
      setStale(false);
      setSaveState("saved");
      setCases((previous) => previous.map((item) => item.id === current.id ? { ...item, rev: result.graph.rev, answers: result.run.answers.length, nodeCount: result.graph.nodes.length } : item));
      const firstError = result.run.nodeStates.find((state) => state.status === "error");
      if (firstError) setSelectedId(firstError.id);
      setNotice({
        key: result.run.ok ? "notice.runOk" : "notice.runFailed",
        vars: { ms: result.run.durationMs, errors: result.run.errors.length }
      });
    } catch (err) {
      setError(t("error.run", { message: err?.message ?? String(err) }));
    } finally {
      setBusy(null);
    }
  }, [apiImpl, busy, commit, persistNow, t]);
  const reloadNodes = React.useCallback(async () => {
    if (!apiImpl || !boot) return;
    setBusy("reload");
    try {
      const result = await apiImpl.reloadNodes();
      setBoot({ ...boot, nodes: result.nodes, cases: Array.isArray(result.cases) ? result.cases : boot.cases });
      setCases(Array.isArray(result.cases) ? result.cases : cases);
      setNotice({ key: "notice.nodesReloaded", vars: { count: result.nodes.nodes.length } });
    } catch (err) {
      setError(err?.message ?? String(err));
    } finally {
      setBusy(null);
    }
  }, [apiImpl, boot, cases]);
  const addNode = React.useCallback((def) => {
    const id = randomId("n");
    editGraph((next) => {
      const count = next.nodes.length;
      next.nodes.push({
        id,
        type: def.id,
        x: 80 + count % 5 * 250,
        y: 100 + Math.floor(count / 5) * 170,
        params: defaultsFor(def)
      });
      return next;
    });
    setSelectedId(id);
  }, [editGraph]);
  const patchNode = React.useCallback((nodeId, patch) => {
    editGraph((next) => {
      const node = next.nodes.find((item) => item.id === nodeId);
      if (node) node.params = { ...node.params ?? {}, ...patch };
      return next;
    });
  }, [editGraph]);
  const moveNode = React.useCallback((nodeId, x, y) => {
    editGraph((next) => {
      const node = next.nodes.find((item) => item.id === nodeId);
      if (node) {
        node.x = x;
        node.y = y;
      }
      return next;
    });
  }, [editGraph]);
  const deleteNode = React.useCallback((nodeId) => {
    editGraph((next) => {
      next.nodes = next.nodes.filter((node) => node.id !== nodeId);
      next.edges = next.edges.filter((edge) => edge.from.node !== nodeId && edge.to.node !== nodeId);
      return next;
    });
    setSelectedId(null);
  }, [editGraph]);
  const addEdge = React.useCallback((from, to) => {
    const current = graphRef.current;
    if (!current) return;
    const fromNode = current.nodes.find((node) => node.id === from.node);
    const toNode = current.nodes.find((node) => node.id === to.node);
    if (!fromNode || !toNode) return;
    const fromDef = defs.get(fromNode.type);
    const toDef = defs.get(toNode.type);
    const output = fromDef?.outputs.find((port) => port.name === from.port);
    const input = toDef?.inputs.find((port) => port.name === to.port);
    if (!output || !input) return;
    if (!assignable(output.type, input.type)) {
      setNotice({ key: "edge.type", vars: { from: output.type, to: input.type } });
      return;
    }
    if (!input.multi && current.edges.some((edge) => edge.to.node === to.node && edge.to.port === to.port)) {
      setNotice({ key: "edge.occupied" });
      return;
    }
    editGraph((next) => {
      next.edges.push({ id: randomId("e"), from: { node: from.node, port: from.port }, to: { node: to.node, port: to.port } });
      return next;
    });
  }, [defs, editGraph, types]);
  const deleteEdge = React.useCallback((edgeId) => {
    editGraph((next) => {
      next.edges = next.edges.filter((edge) => edge.id !== edgeId);
      return next;
    });
  }, [editGraph]);
  const addAnswer = React.useCallback((position, yawDeg) => {
    const current = graphRef.current;
    const source = current?.nodes.find((node) => node.id === selectedId);
    if (!current || !source) return;
    const id = randomId("n");
    editGraph((next) => {
      next.nodes.push({
        id,
        type: "answer",
        x: source.x + 300,
        y: source.y + 40,
        params: { label: `Resected camera \xB7 yaw ${Number(yawDeg).toFixed(1)}\xB0`, notes: "Created from Resect camera." }
      });
      next.edges.push({ id: randomId("e"), from: { node: source.id, port: "position" }, to: { node: id, port: "point" } });
      return next;
    });
    setSelectedId(id);
  }, [editGraph, selectedId]);
  React.useEffect(() => {
    const onKey = (event) => {
      const target = event.target;
      const editable = target && (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable);
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        void runGraph();
        return;
      }
      if (editable || document.querySelector(".gs-modal-backdrop")) return;
      if (event.key === "Escape") setSelectedId(null);
      if ((event.key === "Delete" || event.key === "Backspace") && selectedId) {
        event.preventDefault();
        deleteNode(selectedId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [runGraph, selectedId, deleteNode]);
  const submitDialog = async () => {
    if (!apiImpl || !dialog) return;
    const title = dialogTitle.trim();
    try {
      if (dialog.kind === "new") {
        const created = await apiImpl.create(title || t("case.untitled"));
        setCases(created.cases);
        commit(created.graph, false);
        setStale(false);
        setSelectedId(null);
        try {
          localStorage.setItem(CASE_KEY, created.graph.id);
        } catch {
        }
      } else if (dialog.kind === "rename" && graph) {
        const renamed = await apiImpl.rename(graph.id, title || graph.title);
        commit({ ...graph, title: renamed.graph.title, rev: renamed.graph.rev }, false);
        setCases((previous) => previous.map((item) => item.id === graph.id ? { ...item, title: renamed.graph.title } : item));
      } else if (dialog.kind === "delete" && graph) {
        await apiImpl.remove(graph.id);
        const remaining = cases.filter((item) => item.id !== graph.id);
        setCases(remaining);
        if (remaining.length > 0) {
          await loadCase(remaining[0].id);
        } else {
          const created = await apiImpl.create(t("case.untitled"));
          setCases(created.cases);
          commit(created.graph, false);
          setStale(false);
          setSelectedId(null);
        }
      }
      setDialog(null);
      setDialogTitle("");
    } catch (err) {
      setError(err?.message ?? String(err));
    }
  };
  const grouped = React.useMemo(() => {
    const filter = query.trim().toLowerCase();
    const list = (boot?.nodes.nodes ?? []).filter((node) => !node.hidden && (!filter || `${node.id} ${node.title.en} ${node.title.zh} ${node.description.en}`.toLowerCase().includes(filter)));
    const map = /* @__PURE__ */ new Map();
    for (const node of list) {
      const bucket = map.get(node.category) ?? [];
      bucket.push(node);
      map.set(node.category, bucket);
    }
    return CATEGORY_ORDER.map((category) => [category, map.get(category) ?? []]).filter(([, nodes]) => nodes.length > 0);
  }, [boot, query]);
  if (!apiImpl) {
    return /* @__PURE__ */ React.createElement("div", { className: "gs-root gs-loading" }, /* @__PURE__ */ React.createElement(Icon.Alert, { size: 26 }), /* @__PURE__ */ React.createElement("h2", null, "GeoSeeker"), /* @__PURE__ */ React.createElement("p", null, apiError?.message ?? t("error.connection")));
  }
  if (!boot || !graph) {
    return /* @__PURE__ */ React.createElement("div", { className: "gs-root gs-loading" }, error ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Icon.Alert, { size: 26 }), /* @__PURE__ */ React.createElement("h2", null, t("error.run", { message: error }))) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Spinner, { size: 26 }), /* @__PURE__ */ React.createElement("h2", null, t("empty.title")), /* @__PURE__ */ React.createElement("p", null, t("empty.body"))));
  }
  const saveLabel = saveState === "saving" ? t("toolbar.saving") : saveState === "dirty" ? t("status.unsaved") : saveState === "error" ? t("status.error") : t("toolbar.saved");
  return /* @__PURE__ */ React.createElement("div", { className: "gs-root" }, /* @__PURE__ */ React.createElement("header", { className: "gs-header" }, /* @__PURE__ */ React.createElement("div", { className: "gs-brand" }, /* @__PURE__ */ React.createElement("span", { className: "gs-brand-mark" }, /* @__PURE__ */ React.createElement(Icon.Logo, { size: 20 })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h1", null, t("app.name")), /* @__PURE__ */ React.createElement("span", null, t("app.tagline")))), /* @__PURE__ */ React.createElement("div", { className: "gs-case-bar" }, /* @__PURE__ */ React.createElement("span", { className: "gs-case-label" }, t("case.label")), /* @__PURE__ */ React.createElement("select", { value: graph.id, onChange: (event) => void loadCase(event.target.value), "aria-label": t("case.label") }, cases.map((item) => /* @__PURE__ */ React.createElement("option", { key: item.id, value: item.id }, item.title))), /* @__PURE__ */ React.createElement(IconButton, { label: t("case.new"), onClick: () => {
    setDialog({ kind: "new" });
    setDialogTitle("");
  } }, /* @__PURE__ */ React.createElement(Icon.Plus, { size: 15 })), /* @__PURE__ */ React.createElement(IconButton, { label: t("case.rename"), onClick: () => {
    setDialog({ kind: "rename" });
    setDialogTitle(graph.title);
  } }, /* @__PURE__ */ React.createElement(Icon.Edit, { size: 15 })), /* @__PURE__ */ React.createElement(IconButton, { label: t("case.delete"), onClick: () => setDialog({ kind: "delete" }) }, /* @__PURE__ */ React.createElement(Icon.Trash, { size: 15 }))), /* @__PURE__ */ React.createElement("div", { className: "gs-header-actions" }, /* @__PURE__ */ React.createElement("span", { className: `gs-save-badge is-${saveState}` }, saveState === "saving" ? /* @__PURE__ */ React.createElement(Spinner, { size: 11 }) : /* @__PURE__ */ React.createElement(Icon.Dot, { size: 9 }), saveLabel), /* @__PURE__ */ React.createElement(IconButton, { label: t("toolbar.docs"), onClick: () => {
    setDocsTopic("overview");
    setDocsOpen(true);
  } }, /* @__PURE__ */ React.createElement(Icon.Book, { size: 15 })), /* @__PURE__ */ React.createElement(IconButton, { label: t("toolbar.reload"), onClick: () => void reloadNodes(), disabled: busy === "reload" }, busy === "reload" ? /* @__PURE__ */ React.createElement(Spinner, { size: 14 }) : /* @__PURE__ */ React.createElement(Icon.Refresh, { size: 15 })), /* @__PURE__ */ React.createElement(Button, { variant: "primary", onClick: () => void runGraph(), disabled: busy === "run", title: t("toolbar.run") }, busy === "run" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Spinner, { size: 13 }), t("toolbar.running")) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Icon.Play, { size: 14 }), t("toolbar.run"))))), error ? /* @__PURE__ */ React.createElement("div", { className: "gs-banner is-error", role: "alert" }, /* @__PURE__ */ React.createElement(Icon.Alert, { size: 15 }), /* @__PURE__ */ React.createElement("span", null, error), /* @__PURE__ */ React.createElement("button", { type: "button", className: "gs-banner-close", onClick: () => setError("") }, /* @__PURE__ */ React.createElement(Icon.X, { size: 13 }))) : null, notice ? /* @__PURE__ */ React.createElement("div", { className: "gs-banner", role: "status", "aria-live": "polite" }, /* @__PURE__ */ React.createElement(Icon.Check, { size: 15 }), /* @__PURE__ */ React.createElement("span", null, t(notice.key, notice.vars)), /* @__PURE__ */ React.createElement("button", { type: "button", className: "gs-banner-close", onClick: () => setNotice(null) }, /* @__PURE__ */ React.createElement(Icon.X, { size: 13 }))) : null, boot.nodes.errors.length > 0 ? /* @__PURE__ */ React.createElement("div", { className: "gs-banner is-warn" }, /* @__PURE__ */ React.createElement(Icon.Alert, { size: 15 }), /* @__PURE__ */ React.createElement("span", null, boot.nodes.errors.slice(0, 3).join(" \xB7 "))) : null, /* @__PURE__ */ React.createElement("div", { className: "gs-workspace" }, /* @__PURE__ */ React.createElement("aside", { className: "gs-palette" }, /* @__PURE__ */ React.createElement("div", { className: "gs-palette-head" }, /* @__PURE__ */ React.createElement("h2", null, t("palette.title")), /* @__PURE__ */ React.createElement("span", { className: "gs-muted" }, boot.nodes.nodes.length)), /* @__PURE__ */ React.createElement("label", { className: "gs-search" }, /* @__PURE__ */ React.createElement(Icon.Search, { size: 14 }), /* @__PURE__ */ React.createElement("input", { value: query, onChange: (event) => setQuery(event.target.value), placeholder: t("palette.search"), "aria-label": t("palette.search") })), /* @__PURE__ */ React.createElement("div", { className: "gs-palette-list" }, grouped.length === 0 ? /* @__PURE__ */ React.createElement("p", { className: "gs-muted gs-pad" }, t("palette.empty")) : null, grouped.map(([category, nodes]) => /* @__PURE__ */ React.createElement("section", { key: category, className: "gs-palette-group" }, /* @__PURE__ */ React.createElement("h3", null, t(`cat.${category}`)), nodes.map((node) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: node.id,
      type: "button",
      className: "gs-palette-item",
      onClick: () => addNode(node),
      title: pick(locale, node.description)
    },
    /* @__PURE__ */ React.createElement("span", { className: `gs-node-dot gs-cat-${node.category}` }),
    /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("strong", null, pick(locale, node.title)), /* @__PURE__ */ React.createElement("small", null, node.id, node.source === "custom" ? " \xB7 custom" : "")),
    /* @__PURE__ */ React.createElement(Icon.Plus, { size: 13 })
  ))))), /* @__PURE__ */ React.createElement("p", { className: "gs-palette-hint" }, t("palette.hint"))), /* @__PURE__ */ React.createElement("main", { className: "gs-canvas-wrap" }, /* @__PURE__ */ React.createElement(
    GraphCanvas,
    {
      graph,
      defs,
      types,
      selectedId,
      run: visibleRun,
      locale,
      emptyTitle: t("canvas.empty.title"),
      emptyBody: t("canvas.empty.body"),
      fitLabel: t("canvas.fit"),
      zoomInLabel: t("map.zoomIn"),
      zoomOutLabel: t("map.zoomOut"),
      onSelect: setSelectedId,
      onMoveNode: moveNode,
      onAddEdge: addEdge,
      onDeleteEdge: deleteEdge,
      onDeleteNode: deleteNode,
      onViewChange: updateView
    }
  )), /* @__PURE__ */ React.createElement("aside", { className: "gs-inspector-wrap" }, /* @__PURE__ */ React.createElement(
    Inspector,
    {
      key: selectedNode?.id ?? "empty",
      graph,
      node: selectedNode,
      def: selectedDef,
      defs,
      types,
      run: visibleRun,
      api: apiImpl,
      caseId: graph.id,
      t,
      locale,
      maxUploadBytes: boot.config.maxUploadBytes,
      onParams: (patch) => selectedNode && patchNode(selectedNode.id, patch),
      onTitle: (title) => selectedNode && editGraph((next) => {
        const node = next.nodes.find((item) => item.id === selectedNode.id);
        if (node) node.title = title;
        return next;
      }),
      onDelete: () => selectedNode && deleteNode(selectedNode.id),
      onAddAnswer: addAnswer,
      onRun: () => void runGraph()
    }
  ))), /* @__PURE__ */ React.createElement("footer", { className: "gs-status" }, /* @__PURE__ */ React.createElement("span", { className: boot.nodes.python.available ? "is-ok" : "is-error" }, /* @__PURE__ */ React.createElement(Icon.Dot, { size: 9 }), t("status.python"), " ", boot.nodes.python.version ?? "\u2014"), /* @__PURE__ */ React.createElement("span", null, t("status.nodes", { count: boot.nodes.nodes.length })), /* @__PURE__ */ React.createElement("span", null, t("status.links", { count: graph.edges.length })), /* @__PURE__ */ React.createElement("span", { className: "gs-status-spacer" }), stale ? /* @__PURE__ */ React.createElement("span", { className: "is-warn" }, t("inspector.stale")) : null, /* @__PURE__ */ React.createElement("span", { className: "gs-muted" }, graph.id, " \xB7 rev ", graph.rev)), docsOpen ? /* @__PURE__ */ React.createElement(DocsView, { api: apiImpl, t, initialTopic: docsTopic, onClose: () => setDocsOpen(false) }) : null, dialog ? /* @__PURE__ */ React.createElement(
    Modal,
    {
      title: dialog.kind === "new" ? t("case.new") : dialog.kind === "rename" ? t("case.rename") : t("case.delete"),
      onClose: () => setDialog(null),
      closeLabel: t("common.close"),
      footer: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Button, { variant: "subtle", onClick: () => setDialog(null) }, t("common.cancel")), /* @__PURE__ */ React.createElement(Button, { variant: dialog.kind === "delete" ? "danger" : "primary", onClick: () => void submitDialog() }, dialog.kind === "new" ? t("common.create") : dialog.kind === "delete" ? t("common.delete") : t("common.apply")))
    },
    dialog.kind === "delete" ? /* @__PURE__ */ React.createElement("p", null, t("case.deleteConfirm", { title: graph.title })) : /* @__PURE__ */ React.createElement(Field, { label: dialog.kind === "new" ? t("case.newPrompt") : t("case.rename") }, /* @__PURE__ */ React.createElement("input", { autoFocus: true, value: dialogTitle, onChange: (event) => setDialogTitle(event.target.value), onKeyDown: (event) => {
      if (event.key === "Enter") void submitDialog();
    } }))
  ) : null);
}

// src/client/index.tsx
var h2 = React.createElement;
function PanelIcon({ size, active }) {
  return h2(
    "svg",
    {
      viewBox: "0 0 24 24",
      width: size ?? 18,
      height: size ?? 18,
      fill: "none",
      stroke: "currentColor",
      strokeWidth: active ? 2 : 1.7,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": true
    },
    h2("path", { d: "M12 21s6-4.8 6-10.2A6 6 0 1 0 6 10.8C6 16.2 12 21 12 21Z" }),
    h2("circle", { cx: 12, cy: 10.5, r: 2.1 }),
    h2("path", { d: "M3.5 4.2 5.2 5.9M20.5 4.2 18.8 5.9M12 2.2v2.1" })
  );
}
var inject = ["slots", "locale", "connection"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { en, zh }), "geoseeker: dictionaries");
  ctx.effect(() => {
    const element = document.createElement("style");
    element.dataset.geoseeker = "";
    element.textContent = styles_default;
    document.head.appendChild(element);
    return () => element.remove();
  }, "geoseeker: styles");
  const t = () => {
    try {
      return ctx.locale.bind(NS)("panel.label");
    } catch {
      return "GeoSeeker";
    }
  };
  const Panel = () => h2(GeoSeekerPanel, { ctx });
  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
    name: "sidebar.panellist",
    id: "geoseeker",
    order: 20,
    label: t
  }, PanelIcon));
  ctx.slots.inject("main", () => ctx.slots.register({
    name: "main",
    key: "geoseeker",
    locale: NS
  }, Panel));
}

    return module.exports;
  }
});
