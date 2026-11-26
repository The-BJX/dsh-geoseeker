/** The node canvas: SVG wires under absolutely positioned node cards. */
import { Icon, IconButton } from './ui';
import { pick } from './i18n';

export function nodeMetrics(def: any) {
  const rows = Math.max(1, def ? Math.max(def.inputs.length, def.outputs.length) : 1);
  return { width: 224, header: 34, row: 21, rows, height: 34 + rows * 21 + 26 };
}

function portY(index: number, header: number, row: number) {
  return header + index * row + row / 2 + 2;
}

function edgePath(x1: number, y1: number, x2: number, y2: number) {
  const bend = Math.max(48, Math.min(160, Math.abs(x2 - x1) * 0.55));
  return `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`;
}

export function GraphCanvas({
  graph, defs, types, selectedId, run, locale, emptyTitle, emptyBody, fitLabel, zoomInLabel, zoomOutLabel,
  onSelect, onMoveNode, onAddEdge, onDeleteEdge, onDeleteNode, onViewChange,
}: any) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const drag = React.useRef<any>(null);
  const hoverPort = React.useRef<any>(null);
  const [connecting, setConnecting] = React.useState<any>(null);
  const [mouse, setMouse] = React.useState({ x: 0, y: 0 });
  const [hoverEdge, setHoverEdge] = React.useState<string | null>(null);
  const [selectedEdge, setSelectedEdge] = React.useState<string | null>(null);
  const view = graph.view ?? { x: 40, y: 40, zoom: 1 };
  const statusById = new Map<string, any>();
  for (const state of run?.nodeStates ?? []) statusById.set(state.id, state);
  const incoming = new Set(graph.edges.map((edge: any) => `${edge.to.node}:${edge.to.port}`));

  const toWorld = (clientX: number, clientY: number) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - view.x) / view.zoom,
      y: (clientY - rect.top - view.y) / view.zoom,
    };
  };

  const fit = () => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect || graph.nodes.length === 0) {
      onViewChange?.({ x: 40, y: 40, zoom: 1 });
      return;
    }
    const metrics = graph.nodes.map((node: any) => {
      const def = defs.get(node.type);
      return { ...nodeMetrics(def), x: node.x, y: node.y };
    });
    const minX = Math.min(...metrics.map((m: any) => m.x)) - 40;
    const minY = Math.min(...metrics.map((m: any) => m.y)) - 40;
    const maxX = Math.max(...metrics.map((m: any) => m.x + m.width)) + 40;
    const maxY = Math.max(...metrics.map((m: any) => m.y + m.height)) + 40;
    const zoom = Math.max(0.35, Math.min(1.4, Math.min((rect.width - 40) / Math.max(1, maxX - minX), (rect.height - 40) / Math.max(1, maxY - minY))));
    onViewChange?.({
      x: (rect.width - (maxX - minX) * zoom) / 2 - minX * zoom,
      y: (rect.height - (maxY - minY) * zoom) / 2 - minY * zoom,
      zoom,
    });
  };

  const zoomBy = (factor: number) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nextZoom = Math.max(0.3, Math.min(2.2, view.zoom * factor));
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    onViewChange?.({
      x: cx - ((cx - view.x) / view.zoom) * nextZoom,
      y: cy - ((cy - view.y) / view.zoom) * nextZoom,
      zoom: nextZoom,
    });
  };

  React.useEffect(() => {
    if (graph.nodes.length > 0 && graph.nodes.every((node: any) => node.x === 0 && node.y === 0)) fit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;
    const onWheel = (event: WheelEvent) => {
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
        zoom: nextZoom,
      });
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, [view.x, view.y, view.zoom, onViewChange]);

  React.useEffect(() => {
    if (!connecting) return undefined;
    const finish = () => {
      setConnecting(null);
      hoverPort.current = null;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish();
    };
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      window.removeEventListener('keydown', onKey);
    };
  }, [connecting]);

  const nodeCards = graph.nodes.map((node: any) => {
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
    return <div
      key={node.id}
      className={`gs-node${selected ? ' is-selected' : ''}${status ? ` is-${status}` : ''}`}
      style={{ left: `${node.x}px`, top: `${node.y}px`, width: `${metrics.width}px`, height: `${metrics.height}px` }}
      onPointerDown={event => { event.stopPropagation(); onSelect?.(node.id); setSelectedEdge(null); }}
    >
      <div
        className="gs-node-head"
        onPointerDown={event => {
          if (event.button !== 0) return;
          event.stopPropagation();
          onSelect?.(node.id);
          drag.current = { kind: 'node', id: node.id, startX: event.clientX, startY: event.clientY, x: node.x, y: node.y };
          (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
        }}
      >
        <span className={`gs-node-dot gs-cat-${def?.category ?? 'utility'}`} />
        <span className="gs-node-title" title={title}>{title}</span>
        <span className={`gs-node-status gs-status-${status ?? 'idle'}`} title={status ?? ''} />
      </div>
      <div className="gs-node-rows">
        {Array.from({ length: rows }).map((_, index) => {
          const input = inputs[index];
          const output = outputs[index];
          return <div className="gs-node-row" key={index}>
            <span className={`gs-port-label${input?.required && !incoming.has(`${node.id}:${input.name}`) ? ' is-missing' : ''}`} title={input ? `${input.type}${input.multi ? '[]' : ''}` : ''}>
              {input ? pick(locale, input.label) : ''}
            </span>
            <span className="gs-port-label gs-port-out" title={output ? output.type : ''}>
              {output ? pick(locale, output.label) : ''}
            </span>
          </div>;
        })}
      </div>
      <div className="gs-node-foot">
        {params.length > 0
          ? params.map(([key, value]: any) => <span key={key}>{key}: {typeof value === 'string' ? value : JSON.stringify(value)}</span>)
          : <span className="gs-muted">{def?.category ?? ''}</span>}
      </div>
      {inputs.map((port: any, index: number) => <button
        key={`in-${port.name}`}
        type="button"
        className={`gs-port gs-port-in${port.multi ? ' is-multi' : ''}`}
        style={{ top: `${portY(index, metrics.header, metrics.row)}px` }}
        title={`${pick(locale, port.label)}: ${port.type}${port.multi ? '[]' : ''}`}
        aria-label={`${pick(locale, port.label)}: ${port.type}${port.multi ? '[]' : ''}`}
        onPointerDown={event => event.stopPropagation()}
        onPointerEnter={() => { hoverPort.current = { node: node.id, port: port.name, kind: 'in' }; }}
        onPointerLeave={() => { if (connecting) return; hoverPort.current = null; }}
        onClick={event => event.stopPropagation()}
      />)}
      {outputs.map((port: any, index: number) => <button
        key={`out-${port.name}`}
        type="button"
        className="gs-port gs-port-out-port"
        style={{ top: `${portY(index, metrics.header, metrics.row)}px` }}
        title={`${pick(locale, port.label)}: ${port.type} — click, then click an input`}
        aria-label={`${pick(locale, port.label)}: ${port.type}`}
        onPointerDown={event => {
          event.stopPropagation();
          const world = toWorld(event.clientX, event.clientY);
          setConnecting({ node: node.id, port: port.name, type: port.type });
          setMouse(world);
        }}
        onClick={event => {
          // A click (rather than a drag) also starts a connection, so a
          // keyboard or trackpad user can pick the output and then the input.
          event.stopPropagation();
          const world = toWorld(event.clientX, event.clientY);
          setConnecting({ node: node.id, port: port.name, type: port.type });
          setMouse(world);
        }}
      />)}
    </div>;
  });

  const wires = graph.edges.map((edge: any) => {
    const fromNode = graph.nodes.find((node: any) => node.id === edge.from.node);
    const toNode = graph.nodes.find((node: any) => node.id === edge.to.node);
    if (!fromNode || !toNode) return null;
    const fromDef = defs.get(fromNode.type);
    const toDef = defs.get(toNode.type);
    const fromMetrics = nodeMetrics(fromDef);
    const toMetrics = nodeMetrics(toDef);
    const fromIndex = fromDef?.outputs?.findIndex((port: any) => port.name === edge.from.port) ?? 0;
    const toIndex = toDef?.inputs?.findIndex((port: any) => port.name === edge.to.port) ?? 0;
    const x1 = fromNode.x + fromMetrics.width;
    const y1 = fromNode.y + portY(fromIndex, fromMetrics.header, fromMetrics.row);
    const x2 = toNode.x;
    const y2 = toNode.y + portY(toIndex, toMetrics.header, toMetrics.row);
    const selected = hoverEdge === edge.id || selectedEdge === edge.id;
    return <g key={edge.id} className="gs-edge-group">
      <path className="gs-edge-hit" d={edgePath(x1, y1, x2, y2)} onPointerDown={event => event.stopPropagation()} onPointerEnter={() => setHoverEdge(edge.id)} onPointerLeave={() => setHoverEdge(null)} onClick={event => { event.stopPropagation(); setSelectedEdge(edge.id); }} onDoubleClick={event => { event.stopPropagation(); onDeleteEdge?.(edge.id); }} />
      <path className={`gs-edge${selected ? (selectedEdge === edge.id ? ' is-selected' : ' is-hover') : ''}`} d={edgePath(x1, y1, x2, y2)} markerEnd="url(#gs-arrow)" />
      <title>Click to select; double-click to remove this edge</title>
    </g>;
  });

  return <div className="gs-canvas" ref={rootRef}
    onPointerDown={event => {
      if (event.button !== 0) return;
      onSelect?.(null);
      setSelectedEdge(null);
      drag.current = { kind: 'pan', startX: event.clientX, startY: event.clientY, x: view.x, y: view.y };
      (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    }}
    onPointerMove={event => {
      const state = drag.current;
      if (state?.kind === 'pan') {
        onViewChange?.({ ...view, x: state.x + event.clientX - state.startX, y: state.y + event.clientY - state.startY });
      } else if (state?.kind === 'node') {
        onMoveNode?.(
          state.id,
          Math.round(state.x + (event.clientX - state.startX) / view.zoom),
          Math.round(state.y + (event.clientY - state.startY) / view.zoom),
        );
      } else if (connecting) {
        setMouse(toWorld(event.clientX, event.clientY));
      }
    }}
    onPointerUp={() => {
      drag.current = null;
      if (connecting) {
        const target = hoverPort.current;
        if (target && target.kind === 'in' && target.node !== connecting.node) {
          onAddEdge?.({ node: connecting.node, port: connecting.port }, { node: target.node, port: target.port });
        }
        setConnecting(null);
        hoverPort.current = null;
      }
    }}
    onPointerLeave={() => { drag.current = null; }}
  >
    <div className="gs-canvas-bg" style={{
      backgroundPosition: `${view.x}px ${view.y}px`,
      backgroundSize: `${24 * view.zoom}px ${24 * view.zoom}px`,
    }} />
    <div className="gs-world" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`, transformOrigin: '0 0' }}>
      <svg className="gs-edges" width={6000} height={4000} aria-hidden="true">
        <defs>
          <marker id="gs-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L8,4 L0,8 Z" fill="var(--dsw-alias-label-tertiary)" />
          </marker>
        </defs>
        {wires}
        {connecting ? <path className="gs-edge is-temp" d={edgePath(
          (graph.nodes.find((node: any) => node.id === connecting.node)?.x ?? 0) + nodeMetrics(defs.get(graph.nodes.find((node: any) => node.id === connecting.node)?.type)).width,
          (graph.nodes.find((node: any) => node.id === connecting.node)?.y ?? 0) + portY(
            Math.max(0, defs.get(graph.nodes.find((node: any) => node.id === connecting.node)?.type)?.outputs?.findIndex((port: any) => port.name === connecting.port) ?? 0),
            34, 21),
          mouse.x,
          mouse.y,
        )} /> : null}
      </svg>
      {nodeCards}
    </div>
    {graph.nodes.length === 0 ? <div className="gs-canvas-empty">
      <div className="gs-canvas-empty-mark"><Icon.Compass size={30} /></div>
      <h3>{emptyTitle}</h3>
      <p>{emptyBody}</p>
    </div> : null}
    <div className="gs-canvas-tools" onPointerDown={event => event.stopPropagation()}>
      <IconButton label={zoomOutLabel ?? 'Zoom out'} onClick={() => zoomBy(1 / 1.15)}><Icon.ZoomOut size={15} /></IconButton>
      <IconButton label={zoomInLabel ?? 'Zoom in'} onClick={() => zoomBy(1.15)}><Icon.ZoomIn size={15} /></IconButton>
      <IconButton label={fitLabel ?? 'Fit graph'} onClick={fit}><Icon.Fit size={15} /></IconButton>
    </div>
  </div>;
}
