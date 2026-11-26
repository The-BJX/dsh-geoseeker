/** The GeoSeeker main-panel page. */
import { createApi } from './api';
import { DocsView } from './DocsView';
import { GraphCanvas } from './GraphCanvas';
import { Inspector } from './Inspector';
import { Button, Field, Icon, IconButton, Modal, Spinner, useLocale } from './ui';
import { pick } from './i18n';
import type { Bootstrap, GeoGraph, NodeDef, TypeDef } from './types';

const CASE_KEY = 'dsh.geoseeker.case.v1';
const CATEGORY_ORDER = ['input', 'camera', 'geometry', 'solver', 'output', 'utility'];

function randomId(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2, 10)}`;
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function defaultsFor(def: NodeDef) {
  const params: Record<string, unknown> = {};
  for (const param of def.params) {
    if (param.default !== undefined) params[param.name] = deepClone(param.default);
  }
  return params;
}

function assignable(from: string, to: string) {
  if (from === to) return true;
  if (from === 'Any' || to === 'Any' || to === 'Json') return true;
  if (from === 'Integer' && to === 'Number') return true;
  if (from === 'WorldPos3' && to === 'WorldPos2') return true;
  return false;
}

export function GeoSeekerPanel({ ctx }: { ctx: any }) {
  const { active: locale, t } = useLocale(ctx);
  const api = React.useMemo(() => {
    try {
      return { value: createApi(ctx) };
    } catch (error: any) {
      return { error };
    }
  }, [ctx]);

  const [boot, setBoot] = React.useState<Bootstrap | null>(null);
  const [graph, setGraphState] = React.useState<GeoGraph | null>(null);
  const [cases, setCases] = React.useState<any[]>([]);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [dirty, setDirtyState] = React.useState(false);
  const [stale, setStale] = React.useState(false);
  const [saveState, setSaveState] = React.useState<'saved' | 'saving' | 'dirty' | 'error'>('saved');
  const [busy, setBusy] = React.useState<'run' | 'boot' | 'reload' | null>('boot');
  const [error, setError] = React.useState<string>('');
  const [notice, setNotice] = React.useState<{ key: string; vars?: any } | null>(null);
  const [docsOpen, setDocsOpen] = React.useState(false);
  const [docsTopic, setDocsTopic] = React.useState('overview');
  const [query, setQuery] = React.useState('');
  const [dialog, setDialog] = React.useState<{ kind: 'new' | 'rename' | 'delete' } | null>(null);
  const [dialogTitle, setDialogTitle] = React.useState('');
  const graphRef = React.useRef<GeoGraph | null>(null);
  const dirtyRef = React.useRef(false);

  const defs = React.useMemo(() => new Map<string, NodeDef>((boot?.nodes.nodes ?? []).map(node => [node.id, node])), [boot]);
  const types = boot?.nodes.types ?? [];
  const selectedNode = graph?.nodes.find(node => node.id === selectedId) ?? null;
  const selectedDef = selectedNode ? defs.get(selectedNode.type) ?? null : null;
  const visibleRun = stale || !graph ? null : graph.lastRun;
  const apiImpl = (api as any).value;
  const apiError = (api as any).error;

  const commit = React.useCallback((next: GeoGraph, nextDirty: boolean) => {
    graphRef.current = next;
    dirtyRef.current = nextDirty;
    setGraphState(next);
    setDirtyState(nextDirty);
  }, []);

  const markDirty = React.useCallback((value: boolean) => {
    dirtyRef.current = value;
    setDirtyState(value);
  }, []);

  const saveSnapshot = React.useCallback(async (snapshot: GeoGraph) => {
    if (!apiImpl) throw new Error(t('error.connection'));
    setSaveState('saving');
    const result = await apiImpl.save(snapshot, snapshot.rev);
    if (result.conflict) {
      commit(result.graph, false);
      setStale(false);
      setSaveState('saved');
      setNotice({ key: 'status.conflict' });
      setCases(Array.isArray(result.cases) ? result.cases : cases);
      return result.graph;
    }
    commit(result.graph, false);
    setSaveState('saved');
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
    } catch (err: any) {
      setSaveState('error');
      setError(err?.message ?? String(err));
      throw err;
    }
  }, [saveSnapshot]);

  // Initial bootstrap.
  React.useEffect(() => {
    if (!apiImpl) {
      setBusy(null);
      setError(apiError?.message ?? t('error.connection'));
      return undefined;
    }
    let alive = true;
    (async () => {
      try {
        const data = await apiImpl.bootstrap();
        if (!alive) return;
        setBoot(data);
        setCases(data.cases);
        let id = '';
        try { id = localStorage.getItem(CASE_KEY) ?? ''; } catch { /* storage may be unavailable */ }
        if (!id || !data.cases.some((item: any) => item.id === id)) id = data.cases[0]?.id ?? '';
        if (!id) {
          const created = await apiImpl.create(t('case.untitled'));
          if (!alive) return;
          setCases(created.cases as any[]);
          commit(created.graph, false);
          setBusy(null);
          return;
        }
        const loaded = await apiImpl.load(id);
        if (!alive) return;
        commit(loaded.graph, false);
        setSelectedId(loaded.graph.nodes[0]?.id ?? null);
        setStale(false);
        try { localStorage.setItem(CASE_KEY, id); } catch { /* ignore */ }
      } catch (err: any) {
        if (alive) setError(err?.message ?? String(err));
      } finally {
        if (alive) setBusy(null);
      }
    })();
    return () => { alive = false; };
  }, [apiImpl, apiError, commit]);

  // Debounced save.
  React.useEffect(() => {
    if (!apiImpl || !graph || !dirty) return undefined;
    const timer = setTimeout(async () => {
      const snapshot = graphRef.current;
      if (!snapshot || !dirtyRef.current) return;
      try {
        await saveSnapshot(snapshot);
        setError('');
      } catch (err: any) {
        setSaveState('error');
        setError(err?.message ?? String(err));
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [apiImpl, graph, dirty, saveSnapshot]);

  // Poll for edits made by the agent in another view.
  React.useEffect(() => {
    if (!apiImpl || !graph?.id || dirty || busy) return undefined;
    const timer = setInterval(async () => {
      const current = graphRef.current;
      if (!current || dirtyRef.current) return;
      try {
        const loaded = await apiImpl.load(current.id);
        const next = loaded.graph;
        if (next.rev > current.rev || (next.lastRun?.at && next.lastRun.at !== current.lastRun?.at)) {
          commit(next, false);
          setStale(false);
          setSelectedId(previous => previous && next.nodes.some((node: any) => node.id === previous) ? previous : (next.nodes[0]?.id ?? null));
        }
      } catch { /* offline; keep the local graph */ }
    }, 4500);
    return () => clearInterval(timer);
  }, [apiImpl, graph?.id, dirty, busy, commit]);

  const editGraph = React.useCallback((mutator: (graph: GeoGraph) => GeoGraph) => {
    const current = graphRef.current;
    if (!current) return;
    const next = mutator(deepClone(current));
    commit(next, true);
    setStale(true);
    setSaveState('dirty');
    setNotice(null);
  }, [commit]);

  // Panning and zooming change only the saved viewport. They must not hide the
  // last run's outputs or pretend the computational graph is stale.
  const updateView = React.useCallback((view: { x: number; y: number; zoom: number }) => {
    const current = graphRef.current;
    if (!current) return;
    commit({ ...current, view }, true);
    setSaveState('dirty');
  }, [commit]);

  const loadCase = React.useCallback(async (id: string) => {
    if (!apiImpl || !id) return;
    try {
      if (dirtyRef.current) await persistNow();
      const loaded = await apiImpl.load(id);
      commit(loaded.graph, false);
      setStale(false);
      setSaveState('saved');
      setSelectedId(loaded.graph.nodes[0]?.id ?? null);
      try { localStorage.setItem(CASE_KEY, id); } catch { /* ignore */ }
    } catch (err: any) {
      setError(err?.message ?? String(err));
    }
  }, [apiImpl, commit, persistNow]);

  const runGraph = React.useCallback(async () => {
    if (!apiImpl || busy) return;
    setBusy('run');
    setError('');
    setNotice(null);
    try {
      let current = graphRef.current;
      if (!current) return;
      if (dirtyRef.current) current = (await persistNow()) ?? current;
      const result = await apiImpl.run(current.id);
      commit(result.graph, false);
      setStale(false);
      setSaveState('saved');
      setCases((previous: any[]) => previous.map(item => item.id === current!.id
        ? { ...item, rev: result.graph.rev, answers: result.run.answers.length, nodeCount: result.graph.nodes.length }
        : item));
      const firstError = result.run.nodeStates.find((state: any) => state.status === 'error');
      if (firstError) setSelectedId(firstError.id);
      setNotice({
        key: result.run.ok ? 'notice.runOk' : 'notice.runFailed',
        vars: { ms: result.run.durationMs, errors: result.run.errors.length },
      });
    } catch (err: any) {
      setError(t('error.run', { message: err?.message ?? String(err) }));
    } finally {
      setBusy(null);
    }
  }, [apiImpl, busy, commit, persistNow, t]);

  const reloadNodes = React.useCallback(async () => {
    if (!apiImpl || !boot) return;
    setBusy('reload');
    try {
      const result = await apiImpl.reloadNodes();
      setBoot({ ...boot, nodes: result.nodes, cases: Array.isArray(result.cases) ? result.cases : boot.cases });
      setCases(Array.isArray(result.cases) ? result.cases : cases);
      setNotice({ key: 'notice.nodesReloaded', vars: { count: result.nodes.nodes.length } });
    } catch (err: any) {
      setError(err?.message ?? String(err));
    } finally {
      setBusy(null);
    }
  }, [apiImpl, boot, cases]);

  const addNode = React.useCallback((def: NodeDef) => {
    const id = randomId('n');
    editGraph(next => {
      const count = next.nodes.length;
      next.nodes.push({
        id,
        type: def.id,
        x: 80 + (count % 5) * 250,
        y: 100 + Math.floor(count / 5) * 170,
        params: defaultsFor(def),
      });
      return next;
    });
    setSelectedId(id);
  }, [editGraph]);

  const patchNode = React.useCallback((nodeId: string, patch: Record<string, unknown>) => {
    editGraph(next => {
      const node = next.nodes.find(item => item.id === nodeId);
      if (node) node.params = { ...(node.params ?? {}), ...patch };
      return next;
    });
  }, [editGraph]);

  const moveNode = React.useCallback((nodeId: string, x: number, y: number) => {
    editGraph(next => {
      const node = next.nodes.find(item => item.id === nodeId);
      if (node) { node.x = x; node.y = y; }
      return next;
    });
  }, [editGraph]);

  const deleteNode = React.useCallback((nodeId: string) => {
    editGraph(next => {
      next.nodes = next.nodes.filter(node => node.id !== nodeId);
      next.edges = next.edges.filter(edge => edge.from.node !== nodeId && edge.to.node !== nodeId);
      return next;
    });
    setSelectedId(null);
  }, [editGraph]);

  const addEdge = React.useCallback((from: any, to: any) => {
    const current = graphRef.current;
    if (!current) return;
    const fromNode = current.nodes.find(node => node.id === from.node);
    const toNode = current.nodes.find(node => node.id === to.node);
    if (!fromNode || !toNode) return;
    const fromDef = defs.get(fromNode.type);
    const toDef = defs.get(toNode.type);
    const output = fromDef?.outputs.find(port => port.name === from.port);
    const input = toDef?.inputs.find(port => port.name === to.port);
    if (!output || !input) return;
    if (!assignable(output.type, input.type)) {
      setNotice({ key: 'edge.type', vars: { from: output.type, to: input.type } });
      return;
    }
    if (!input.multi && current.edges.some(edge => edge.to.node === to.node && edge.to.port === to.port)) {
      setNotice({ key: 'edge.occupied' });
      return;
    }
    editGraph(next => {
      next.edges.push({ id: randomId('e'), from: { node: from.node, port: from.port }, to: { node: to.node, port: to.port } });
      return next;
    });
  }, [defs, editGraph, types]);

  const deleteEdge = React.useCallback((edgeId: string) => {
    editGraph(next => {
      next.edges = next.edges.filter(edge => edge.id !== edgeId);
      return next;
    });
  }, [editGraph]);

  const addAnswer = React.useCallback((position: any, yawDeg: number) => {
    const current = graphRef.current;
    const source = current?.nodes.find(node => node.id === selectedId);
    if (!current || !source) return;
    const id = randomId('n');
    editGraph(next => {
      next.nodes.push({
        id,
        type: 'answer',
        x: source.x + 300,
        y: source.y + 40,
        params: { label: `Resected camera · yaw ${Number(yawDeg).toFixed(1)}°`, notes: 'Created from Resect camera.' },
      });
      next.edges.push({ id: randomId('e'), from: { node: source.id, port: 'position' }, to: { node: id, port: 'point' } });
      return next;
    });
    setSelectedId(id);
  }, [editGraph, selectedId]);

  // Keyboard: run and delete.
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const editable = target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        void runGraph();
        return;
      }
      if (editable || document.querySelector('.gs-modal-backdrop')) return;
      if (event.key === 'Escape') setSelectedId(null);
      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedId) {
        event.preventDefault();
        deleteNode(selectedId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [runGraph, selectedId, deleteNode]);

  const submitDialog = async () => {
    if (!apiImpl || !dialog) return;
    const title = dialogTitle.trim();
    try {
      if (dialog.kind === 'new') {
        const created = await apiImpl.create(title || t('case.untitled'));
        setCases(created.cases as any[]);
        commit(created.graph, false);
        setStale(false);
        setSelectedId(null);
        try { localStorage.setItem(CASE_KEY, created.graph.id); } catch { /* ignore */ }
      } else if (dialog.kind === 'rename' && graph) {
        const renamed = await apiImpl.rename(graph.id, title || graph.title);
        commit({ ...graph, title: renamed.graph.title, rev: renamed.graph.rev }, false);
        setCases((previous: any[]) => previous.map(item => item.id === graph.id ? { ...item, title: renamed.graph.title } : item));
      } else if (dialog.kind === 'delete' && graph) {
        await apiImpl.remove(graph.id);
        const remaining = cases.filter(item => item.id !== graph.id);
        setCases(remaining);
        if (remaining.length > 0) {
          await loadCase(remaining[0].id);
        } else {
          const created = await apiImpl.create(t('case.untitled'));
          setCases(created.cases as any[]);
          commit(created.graph, false);
          setStale(false);
          setSelectedId(null);
        }
      }
      setDialog(null);
      setDialogTitle('');
    } catch (err: any) {
      setError(err?.message ?? String(err));
    }
  };

  const grouped = React.useMemo(() => {
    const filter = query.trim().toLowerCase();
    const list = (boot?.nodes.nodes ?? []).filter(node => !node.hidden
      && (!filter || `${node.id} ${node.title.en} ${node.title.zh} ${node.description.en}`.toLowerCase().includes(filter)));
    const map = new Map<string, NodeDef[]>();
    for (const node of list) {
      const bucket = map.get(node.category) ?? [];
      bucket.push(node);
      map.set(node.category, bucket);
    }
    return CATEGORY_ORDER.map(category => [category, map.get(category) ?? []] as const).filter(([, nodes]) => nodes.length > 0);
  }, [boot, query]);

  if (!apiImpl) {
    return <div className="gs-root gs-loading">
      <Icon.Alert size={26} />
      <h2>GeoSeeker</h2>
      <p>{apiError?.message ?? t('error.connection')}</p>
    </div>;
  }

  if (!boot || !graph) {
    return <div className="gs-root gs-loading">
      {error ? <><Icon.Alert size={26} /><h2>{t('error.run', { message: error })}</h2></> : <><Spinner size={26} /><h2>{t('empty.title')}</h2><p>{t('empty.body')}</p></>}
    </div>;
  }

  const saveLabel = saveState === 'saving' ? t('toolbar.saving')
    : saveState === 'dirty' ? t('status.unsaved')
      : saveState === 'error' ? t('status.error')
        : t('toolbar.saved');

  return <div className="gs-root">
    <header className="gs-header">
      <div className="gs-brand">
        <span className="gs-brand-mark"><Icon.Logo size={20} /></span>
        <div>
          <h1>{t('app.name')}</h1>
          <span>{t('app.tagline')}</span>
        </div>
      </div>
      <div className="gs-case-bar">
        <span className="gs-case-label">{t('case.label')}</span>
        <select value={graph.id} onChange={event => void loadCase(event.target.value)} aria-label={t('case.label')}>
          {cases.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
        <IconButton label={t('case.new')} onClick={() => { setDialog({ kind: 'new' }); setDialogTitle(''); }}><Icon.Plus size={15} /></IconButton>
        <IconButton label={t('case.rename')} onClick={() => { setDialog({ kind: 'rename' }); setDialogTitle(graph.title); }}><Icon.Edit size={15} /></IconButton>
        <IconButton label={t('case.delete')} onClick={() => setDialog({ kind: 'delete' })}><Icon.Trash size={15} /></IconButton>
      </div>
      <div className="gs-header-actions">
        <span className={`gs-save-badge is-${saveState}`}>{saveState === 'saving' ? <Spinner size={11} /> : <Icon.Dot size={9} />}{saveLabel}</span>
        <IconButton label={t('toolbar.docs')} onClick={() => { setDocsTopic('overview'); setDocsOpen(true); }}><Icon.Book size={15} /></IconButton>
        <IconButton label={t('toolbar.reload')} onClick={() => void reloadNodes()} disabled={busy === 'reload'}>{busy === 'reload' ? <Spinner size={14} /> : <Icon.Refresh size={15} />}</IconButton>
        <Button variant="primary" onClick={() => void runGraph()} disabled={busy === 'run'} title={t('toolbar.run')}>
          {busy === 'run' ? <><Spinner size={13} />{t('toolbar.running')}</> : <><Icon.Play size={14} />{t('toolbar.run')}</>}
        </Button>
      </div>
    </header>

    {error ? <div className="gs-banner is-error" role="alert"><Icon.Alert size={15} /><span>{error}</span><button type="button" className="gs-banner-close" onClick={() => setError('')}><Icon.X size={13} /></button></div> : null}
    {notice ? <div className="gs-banner" role="status" aria-live="polite"><Icon.Check size={15} /><span>{t(notice.key, notice.vars)}</span><button type="button" className="gs-banner-close" onClick={() => setNotice(null)}><Icon.X size={13} /></button></div> : null}
    {boot.nodes.errors.length > 0 ? <div className="gs-banner is-warn"><Icon.Alert size={15} /><span>{boot.nodes.errors.slice(0, 3).join(' · ')}</span></div> : null}

    <div className="gs-workspace">
      <aside className="gs-palette">
        <div className="gs-palette-head">
          <h2>{t('palette.title')}</h2>
          <span className="gs-muted">{boot.nodes.nodes.length}</span>
        </div>
        <label className="gs-search">
          <Icon.Search size={14} />
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder={t('palette.search')} aria-label={t('palette.search')} />
        </label>
        <div className="gs-palette-list">
          {grouped.length === 0 ? <p className="gs-muted gs-pad">{t('palette.empty')}</p> : null}
          {grouped.map(([category, nodes]) => <section key={category} className="gs-palette-group">
            <h3>{t(`cat.${category}`)}</h3>
            {nodes.map((node: NodeDef) => <button
              key={node.id}
              type="button"
              className="gs-palette-item"
              onClick={() => addNode(node)}
              title={pick(locale, node.description)}
            >
              <span className={`gs-node-dot gs-cat-${node.category}`} />
              <span>
                <strong>{pick(locale, node.title)}</strong>
                <small>{node.id}{node.source === 'custom' ? ' · custom' : ''}</small>
              </span>
              <Icon.Plus size={13} />
            </button>)}
          </section>)}
        </div>
        <p className="gs-palette-hint">{t('palette.hint')}</p>
      </aside>

      <main className="gs-canvas-wrap">
        <GraphCanvas
          graph={graph}
          defs={defs}
          types={types}
          selectedId={selectedId}
          run={visibleRun}
          locale={locale}
          emptyTitle={t('canvas.empty.title')}
          emptyBody={t('canvas.empty.body')}
          fitLabel={t('canvas.fit')}
          zoomInLabel={t('map.zoomIn')}
          zoomOutLabel={t('map.zoomOut')}
          onSelect={setSelectedId}
          onMoveNode={moveNode}
          onAddEdge={addEdge}
          onDeleteEdge={deleteEdge}
          onDeleteNode={deleteNode}
          onViewChange={updateView}
        />
      </main>

      <aside className="gs-inspector-wrap">
        <Inspector
          key={selectedNode?.id ?? 'empty'}
          graph={graph}
          node={selectedNode}
          def={selectedDef}
          defs={defs}
          types={types}
          run={visibleRun}
          api={apiImpl}
          caseId={graph.id}
          t={t}
          locale={locale}
          maxUploadBytes={boot.config.maxUploadBytes}
          onParams={(patch: any) => selectedNode && patchNode(selectedNode.id, patch)}
          onTitle={(title: string) => selectedNode && editGraph(next => {
            const node = next.nodes.find(item => item.id === selectedNode.id);
            if (node) node.title = title;
            return next;
          })}
          onDelete={() => selectedNode && deleteNode(selectedNode.id)}
          onAddAnswer={addAnswer}
          onRun={() => void runGraph()}
        />
      </aside>
    </div>

    <footer className="gs-status">
      <span className={boot.nodes.python.available ? 'is-ok' : 'is-error'}>
        <Icon.Dot size={9} />{t('status.python')} {boot.nodes.python.version ?? '—'}
      </span>
      <span>{t('status.nodes', { count: boot.nodes.nodes.length })}</span>
      <span>{t('status.links', { count: graph.edges.length })}</span>
      <span className="gs-status-spacer" />
      {stale ? <span className="is-warn">{t('inspector.stale')}</span> : null}
      <span className="gs-muted">{graph.id} · rev {graph.rev}</span>
    </footer>

    {docsOpen ? <DocsView api={apiImpl} t={t} initialTopic={docsTopic} onClose={() => setDocsOpen(false)} /> : null}
    {dialog ? <Modal
      title={dialog.kind === 'new' ? t('case.new') : dialog.kind === 'rename' ? t('case.rename') : t('case.delete')}
      onClose={() => setDialog(null)}
      closeLabel={t('common.close')}
      footer={<>
        <Button variant="subtle" onClick={() => setDialog(null)}>{t('common.cancel')}</Button>
        <Button variant={dialog.kind === 'delete' ? 'danger' : 'primary'} onClick={() => void submitDialog()}>
          {dialog.kind === 'new' ? t('common.create') : dialog.kind === 'delete' ? t('common.delete') : t('common.apply')}
        </Button>
      </>}
    >
      {dialog.kind === 'delete'
        ? <p>{t('case.deleteConfirm', { title: graph.title })}</p>
        : <Field label={dialog.kind === 'new' ? t('case.newPrompt') : t('case.rename')}>
          <input autoFocus value={dialogTitle} onChange={event => setDialogTitle(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') void submitDialog(); }} />
        </Field>}
    </Modal> : null}
  </div>;
}
