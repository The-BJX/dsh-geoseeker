/** Node inspector: typed parameter forms, rich pickers, outputs, and reference text. */
import { loadAsset, invalidateAsset } from './api';
import { MapPicker } from './MapPicker';
import { ImagePointPicker } from './ImagePointPicker';
import { ImageLinePicker } from './ImageLinePicker';
import { Icon, Button, CopyButton, Field, Section, Markdown, Spinner, DraftNumberInput } from './ui';
import { pick } from './i18n';

function useAsset(api: any, caseId: string, nodeId: string | undefined, version: string, enabled = true) {
  const [state, setState] = React.useState<any>({ status: 'idle' });
  React.useEffect(() => {
    if (!nodeId || !enabled) {
      setState({ status: 'idle' });
      return undefined;
    }
    let alive = true;
    setState({ status: 'loading' });
    loadAsset(api, caseId, nodeId, version)
      .then(value => { if (alive) setState({ status: 'ok', value }); })
      .catch(error => { if (alive) setState({ status: 'error', error: error?.message ?? String(error) }); });
    return () => { alive = false; };
  }, [api, caseId, nodeId, version, enabled]);
  return state;
}

function stateOf(run: any, nodeId: string) {
  return run?.nodeStates?.find((state: any) => state.id === nodeId);
}

function NumberField({ value, onChange, min, max, step, placeholder }: any) {
  return <DraftNumberInput
    value={value}
    onChange={onChange}
    min={min}
    max={max}
    step={step}
    placeholder={placeholder}
  />;
}

function JsonField({ value, onChange, placeholder }: any) {
  const initial = typeof value === 'string' ? value : JSON.stringify(value ?? null, null, 2);
  const [text, setText] = React.useState(initial);
  const [error, setError] = React.useState('');
  const focused = React.useRef(false);
  React.useEffect(() => {
    if (focused.current) return;
    setText(typeof value === 'string' ? value : JSON.stringify(value ?? null, null, 2));
  }, [value]);
  return <div className="gs-json-field">
    <textarea
      rows={4}
      value={text}
      placeholder={placeholder}
      onFocus={() => { focused.current = true; }}
      onBlur={() => { focused.current = false; }}
      onChange={event => {
        setText(event.target.value);
        try {
          const parsed = JSON.parse(event.target.value);
          setError('');
          onChange(parsed);
        } catch {
          setError('Invalid JSON');
        }
      }}
    />
    {error ? <span className="gs-field-error">{error}</span> : null}
  </div>;
}

function ParamField({ param, value, onChange, defs, locale }: any) {
  const label = pick(locale, param.label) || param.name;
  const hint = pick(locale, param.description);
  if (param.type === 'boolean') {
    return <label className="gs-switch-row">
      <input type="checkbox" checked={value === true} onChange={event => onChange(event.target.checked)} />
      <span><strong>{label}</strong>{hint ? <small>{hint}</small> : null}</span>
    </label>;
  }
  if (param.type === 'enum') {
    return <Field label={label} hint={hint}>
      <select value={String(value ?? param.default ?? '')} onChange={event => onChange(event.target.value)}>
        {(param.options ?? []).map((option: string) => <option key={option} value={option}>{option}</option>)}
      </select>
    </Field>;
  }
  if (param.type === 'json') {
    return <Field label={label} hint={hint}><JsonField value={value} onChange={onChange} placeholder={param.placeholder} /></Field>;
  }
  if (param.type === 'number' || param.type === 'integer') {
    return <Field label={label} hint={hint}>
      <NumberField value={value ?? param.default ?? 0} onChange={onChange} min={param.min} max={param.max} step={param.type === 'integer' ? 1 : param.step} placeholder={param.placeholder} />
    </Field>;
  }
  if (param.widget === 'type') {
    return <Field label={label} hint={hint}>
      <select value={String(value ?? 'Number')} onChange={event => onChange(event.target.value)}>
        {defs.map((type: any) => <option key={type.id} value={type.id}>{type.id}</option>)}
      </select>
    </Field>;
  }
  if (param.widget === 'time') {
    return <Field label={label} hint={hint}>
      <div className="gs-input-row">
        <input type="text" value={String(value ?? '')} placeholder="2025-06-21T12:00:00+02:00" onChange={event => onChange(event.target.value)} />
        <Button variant="subtle" onClick={() => onChange(new Date().toISOString())}>{locale.startsWith('zh') ? '当前' : 'Now'}</Button>
      </div>
    </Field>;
  }
  return <Field label={label} hint={hint}>
    <input type="text" value={String(value ?? '')} placeholder={param.placeholder} onChange={event => onChange(event.target.value)} />
  </Field>;
}

function PictureEditor({ api, caseId, node, t, maxUploadBytes, onParams, onUploaded }: any) {
  const asset = useAsset(api, caseId, node.id, String(node.params?.path ?? ''), Boolean(node.params?.path));
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  const state = stateOf(node.__run, node.id);
  const picture = state?.outputs?.picture;
  const choose = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > maxUploadBytes) {
      setError(t('image.tooLarge', { mb: Math.round(maxUploadBytes / 1024 / 1024) }));
      return;
    }
    if (!/^image\/(png|jpeg|webp|gif|bmp|tiff)$/.test(file.type)) {
      setError(t('image.invalid'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      const dataUrl: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error ?? new Error('read failed'));
        reader.readAsDataURL(file);
      });
      const uploaded = await api.uploadImage(caseId, file.name, dataUrl);
      invalidateAsset(caseId, node.id);
      onParams({ path: uploaded.path, label: file.name });
      onUploaded?.();
    } catch (err: any) {
      setError(err?.message ?? String(err));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };
  return <div className="gs-picture-editor">
    <div className="gs-picture-frame"
      onDragOver={event => event.preventDefault()}
      onDrop={event => { event.preventDefault(); choose(event.dataTransfer.files?.[0]); }}>
      {asset.status === 'ok'
        ? <img src={asset.value.dataUrl} alt="" draggable={false} />
        : asset.status === 'loading'
          ? <div className="gs-image-loading"><Spinner size={18} />{t('common.loading')}</div>
          : <div className="gs-image-empty"><Icon.Image size={30} /><p>{t('image.empty')}</p></div>}
    </div>
    <div className="gs-picture-actions">
      <Button variant="primary" onClick={() => inputRef.current?.click()} disabled={busy}>
        {busy ? <SpinnerLabel text={t('image.uploading')} /> : <><Icon.Upload size={15} />{node.params?.path ? t('image.replace') : t('image.choose')}</>}
      </Button>
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/tiff" hidden onChange={event => choose(event.target.files?.[0])} />
    </div>
    {error ? <div className="gs-error-box"><Icon.Alert size={15} />{error}</div> : null}
    {asset.status === 'error' ? <div className="gs-error-box"><Icon.Alert size={15} />{asset.error}</div> : null}
    {picture?.width ? <div className="gs-meta-grid">
      <span>{t('picture.dimensions', { width: picture.width, height: picture.height })}</span>
      <span>{picture.mediaType}</span>
      {picture.exif?.gps ? <span>GPS {Number(picture.exif.gps.lat).toFixed(5)}, {Number(picture.exif.gps.lon).toFixed(5)}</span> : null}
      {picture.exif?.focalLength35mm ? <span>{picture.exif.focalLength35mm} mm eq.</span> : null}
      {picture.exif?.model ? <span>{picture.exif.make ? `${picture.exif.make} ` : ''}{picture.exif.model}</span> : null}
    </div> : null}
  </div>;
}

function SpinnerLabel({ text }: any) {
  return <span className="gs-spinner-label"><Spinner size={12} />{text}</span>;
}

function upstreamPicture(node: any, run: any) {
  return node ? stateOf(run, node.id)?.outputs?.picture : undefined;
}

function FramePointEditor({ api, caseId, graph, node, t, onParams, run }: any) {
  const edge = graph.edges.find((item: any) => item.to.node === node.id && item.to.port === 'picture');
  const pictureNode = graph.nodes.find((item: any) => item.id === edge?.from.node);
  const generated = upstreamPicture(pictureNode, run);
  const path = String(pictureNode?.params?.path || generated?.path || '');
  const asset = useAsset(api, caseId, pictureNode?.id, path, Boolean(pictureNode && path));
  if (!pictureNode) return <div className="gs-inline-empty"><Icon.Link size={18} /><p>{t('frame.noPicture')}</p></div>;
  if (asset.status === 'loading') return <div className="gs-image-loading"><Spinner size={18} />{t('common.loading')}</div>;
  if (asset.status === 'error') return <div className="gs-error-box"><Icon.Alert size={15} />{asset.error}</div>;
  return <ImagePointPicker
    src={asset.value?.dataUrl}
    u={node.params?.u ?? 0.5}
    v={node.params?.v ?? 0.5}
    onChange={({ u, v }: any) => onParams({ u, v })}
    t={t}
    hint={t('frame.hint')}
  />;
}

function MapPointEditor({ node, t, onParams }: any) {
  return <MapPicker
    lat={node.params?.lat ?? 0}
    lon={node.params?.lon ?? 0}
    t={t}
    onChange={({ lat, lon }: any) => {
      if (lat !== node.params?.lat || lon !== node.params?.lon) onParams({ lat, lon });
    }}
  />;
}

function FrameLineEditor({ api, caseId, graph, node, t, onParams, run }: any) {
  const edge = graph.edges.find((item: any) => item.to.node === node.id && item.to.port === 'picture');
  const pictureNode = graph.nodes.find((item: any) => item.id === edge?.from.node);
  const generated = upstreamPicture(pictureNode, run);
  const path = String(pictureNode?.params?.path || generated?.path || '');
  const asset = useAsset(api, caseId, pictureNode?.id, path, Boolean(pictureNode && path));
  if (!pictureNode) return <div className="gs-inline-empty"><Icon.Link size={18} /><p>{t('line.noPicture')}</p></div>;
  if (asset.status === 'loading') return <div className="gs-image-loading"><Spinner size={18} />{t('common.loading')}</div>;
  if (asset.status === 'error') return <div className="gs-error-box"><Icon.Alert size={15} />{asset.error}</div>;
  return <ImageLinePicker
    src={asset.value?.dataUrl}
    u1={node.params?.u1 ?? 0.2}
    v1={node.params?.v1 ?? 0.8}
    u2={node.params?.u2 ?? 0.8}
    v2={node.params?.v2 ?? 0.8}
    onChange={(patch: any) => onParams(patch)}
    t={t}
  />;
}

function CornerIntrinsicsView({ graph, run, node, t }: any) {
  const state = stateOf(run, node.id);
  const K = state?.outputs?.K;
  const diagnostics = state?.outputs?.diagnostics;
  const count = (port: string) => graph.edges.filter((edge: any) => edge.to.node === node.id && edge.to.port === port).length;
  const vps = { x: count('xVanish'), y: count('yVanish'), z: count('zVanish') };
  const lines = { x: count('xLines'), y: count('yLines'), z: count('zLines') };
  const ready = (axis: 'x' | 'y' | 'z') => vps[axis] >= 1 || lines[axis] >= 2;
  const missing = !ready('x') || !ready('y') || !ready('z');
  return <div className="gs-view-block">
    <div className="gs-chip-row">
      {(['x', 'y', 'z'] as const).map(axis => <span className={`gs-chip${ready(axis) ? '' : ' is-warn'}`} key={axis}>
        {axis.toUpperCase()} · {t('corner.status', { vp: vps[axis], lines: lines[axis] })}
      </span>)}
    </div>
    {missing ? <p className="gs-hint">{t('corner.needInputs')}</p> : null}
    {K ? <>
      <div className="gs-result-card">
        <div className="gs-result-label">{t('corner.focal')}</div>
        <div className="gs-result-coord">{Number(K.fx).toFixed(1)} px</div>
        <div className="gs-meta-grid">
          <span>{t('corner.principal')} {Number(K.cx).toFixed(1)}, {Number(K.cy).toFixed(1)}</span>
          <span>{t('corner.fov')} {Number(K.fovDeg).toFixed(2)}°</span>
          {diagnostics ? <span>{t('corner.rms')} {Number(diagnostics.rmsDeg).toFixed(4)}°</span> : null}
        </div>
        {diagnostics?.anglesDeg ? <div className="gs-meta-grid">
          <span>XY {Number(diagnostics.anglesDeg.xy).toFixed(3)}°</span>
          <span>XZ {Number(diagnostics.anglesDeg.xz).toFixed(3)}°</span>
          <span>YZ {Number(diagnostics.anglesDeg.yz).toFixed(3)}°</span>
        </div> : null}
        {Array.isArray(diagnostics?.warnings) && diagnostics.warnings.map((warning: string) => <p className="gs-warn-text" key={warning}>{warning}</p>)}
      </div>
      <p className="gs-hint">{diagnostics?.assumes ?? ''}</p>
    </> : <div className="gs-inline-empty"><Icon.Camera size={20} /><p>{t('inspector.noOutputs')}</p></div>}
  </div>;
}

function IntrinsicsEditor({ graph, node, run, t, onParams }: any) {
  const state = stateOf(run, node.id);
  const k = state?.outputs?.K;
  const pictureEdge = graph.edges.find((item: any) => item.to.node === node.id && item.to.port === 'picture');
  const pictureNode = graph.nodes.find((item: any) => item.id === pictureEdge?.from.node);
  const pictureState = pictureNode ? stateOf(run, pictureNode.id) : undefined;
  const picture = pictureState?.outputs?.picture;
  return <div className="gs-view-block">
    {picture ? <div className="gs-meta-grid"><span>{t('picture.dimensions', { width: picture.width, height: picture.height })}</span></div> : null}
    <div className="gs-meta-grid">
      <span>fx {k?.fx ? Number(k.fx).toFixed(1) : '—'}</span>
      <span>fy {k?.fy ? Number(k.fy).toFixed(1) : '—'}</span>
      <span>cx {k?.cx ? Number(k.cx).toFixed(1) : '—'}</span>
      <span>cy {k?.cy ? Number(k.cy).toFixed(1) : '—'}</span>
      <span>HFOV {k?.fovDeg ? `${Number(k.fovDeg).toFixed(1)}°` : '—'}</span>
    </div>
  </div>;
}

function TimeEditor({ node, t, onParams }: any) {
  const value = String(node.params?.iso ?? '');
  return <div className="gs-view-block">
    <Field label={t('time.iso')}>
      <div className="gs-input-row">
        <input type="text" value={value} placeholder="2025-06-21T12:00:00+02:00" onChange={event => onParams({ iso: event.target.value })} />
        <Button variant="subtle" onClick={() => onParams({ iso: new Date().toISOString() })}>{t('time.now')}</Button>
      </div>
    </Field>
  </div>;
}

function SunView({ run, node, t }: any) {
  const sun = stateOf(run, node.id)?.outputs?.sun;
  if (!sun) return <div className="gs-inline-empty"><Icon.Sun size={20} /><p>{t('inspector.noOutputs')}</p></div>;
  return <div className="gs-sun-view">
    <div className="gs-big-number">{Number(sun.azimuthDeg).toFixed(1)}°<small>{t('sun.azimuth')}</small></div>
    <div className="gs-big-number">{Number(sun.altitudeDeg).toFixed(1)}°<small>{t('sun.altitude')}</small></div>
    <div className="gs-big-number">{Number(sun.shadowAzimuthDeg ?? (Number(sun.azimuthDeg) + 180)).toFixed(1)}°<small>{t('sun.shadow')}</small></div>
  </div>;
}

function ResectView({ graph, run, node, t, onAddAnswer }: any) {
  const state = stateOf(run, node.id);
  const pose = state?.outputs?.pose;
  const residual = state?.outputs?.residual;
  const controlEdges = graph.edges.filter((edge: any) => edge.to.node === node.id && edge.to.port === 'controls');
  return <div className="gs-view-block">
    <div className="gs-chip-row">
      <span className="gs-chip">{t('resect.controls', { count: controlEdges.length })}</span>
      {pose ? <span className="gs-chip">{Number(pose.rmsDeg).toFixed(3)}° RMS</span> : null}
      {pose?.rmsM ? <span className="gs-chip">±{Number(pose.rmsM).toFixed(0)} m</span> : null}
    </div>
    {controlEdges.length < 2 && node.params?.useKnownYaw !== true ? <p className="gs-hint">{t('resect.needControls')}</p> : null}
    {pose ? <>
      <div className="gs-result-card">
        <div className="gs-result-label">{t('resect.result')}</div>
        <div className="gs-result-coord">{Number(pose.position?.lat).toFixed(6)}, {Number(pose.position?.lon).toFixed(6)}</div>
        <div className="gs-meta-grid">
          <span>yaw {Number(pose.yawDeg).toFixed(2)}°</span>
          <span>RMS {Number(pose.rmsDeg).toFixed(3)}°</span>
          <span>{Number(pose.rmsM).toFixed(1)} m</span>
          <span>{pose.controls} controls</span>
        </div>
        {Array.isArray(residual?.diagnostics) && residual.diagnostics.map((text: string) => <p className="gs-warn-text" key={text}>{text}</p>)}
        <Button variant="primary" onClick={() => onAddAnswer?.(pose.position, pose.yawDeg)}>
          <Icon.Plus size={15} />{t('resect.createAnswer')}
        </Button>
      </div>
    </> : <div className="gs-inline-empty"><Icon.Camera size={20} /><p>{t('inspector.noOutputs')}</p></div>}
  </div>;
}

function AnswerView({ graph, run, node, t }: any) {
  const state = stateOf(run, node.id);
  const answer = state?.outputs?.answer;
  const edge = graph.edges.find((item: any) => item.to.node === node.id && item.to.port === 'point');
  const upstream = graph.nodes.find((item: any) => item.id === edge?.from.node);
  const upstreamState = upstream ? stateOf(run, upstream.id) : undefined;
  const point = answer ?? upstreamState?.outputs?.position ?? upstreamState?.outputs?.end ?? upstreamState?.outputs?.point;
  if (!point) return <div className="gs-inline-empty"><Icon.MapPin size={20} /><p>{t('inspector.noOutputs')}</p></div>;
  return <div className="gs-view-block">
    <div className="gs-result-card">
      <div className="gs-result-label">{t('answer.position')}</div>
      <div className="gs-result-coord">{Number(point.lat).toFixed(6)}, {Number(point.lon).toFixed(6)}</div>
      {point.label ? <div className="gs-muted">{point.label}</div> : null}
      <a className="gs-link" href={`https://www.openstreetmap.org/?mlat=${point.lat}&mlon=${point.lon}#map=15/${point.lat}/${point.lon}`} target="_blank" rel="noreferrer">OpenStreetMap ↗</a>
    </div>
    <MapPicker lat={point.lat} lon={point.lon} t={t} readOnly onChange={() => {}} />
  </div>;
}

function RotatePictureView({ api, caseId, run, node, t }: any) {
  const state = stateOf(run, node.id);
  const picture = state?.outputs?.picture;
  const diagnostics = state?.outputs?.diagnostics;
  const K = state?.outputs?.K_level;
  const asset = useAsset(api, caseId, node.id, String(picture?.path ?? ''), Boolean(picture?.path));
  if (!picture) {
    return <div className="gs-inline-empty"><Icon.Image size={20} /><p>{t('inspector.noOutputs')}</p></div>;
  }
  return <div className="gs-view-block">
    <div className="gs-chip-row">
      <span className="gs-chip">{t('level.rotation', { deg: Number(diagnostics?.rotationDeg ?? 0).toFixed(2) })}</span>
      <span className="gs-chip">{picture.width} × {picture.height} px</span>
      {K ? <span className="gs-chip">f {Number(K.fx).toFixed(1)} px</span> : null}
    </div>
    {asset.status === 'loading' ? <div className="gs-image-loading"><Spinner size={18} />{t('common.loading')}</div> : null}
    {asset.status === 'error' ? <div className="gs-error-box"><Icon.Alert size={15} />{asset.error}</div> : null}
    {asset.value?.dataUrl ? <div className="gs-picture-frame"><img src={asset.value.dataUrl} alt="" /></div> : null}
    {K ? <div className="gs-meta-grid">
      <span>{t('corner.principal')} {Number(K.cx).toFixed(1)}, {Number(K.cy).toFixed(1)}</span>
      <span>{t('corner.fov')} {Number(K.fovDeg).toFixed(2)}°</span>
    </div> : <p className="gs-hint">{t('level.noK')}</p>}
  </div>;
}

function showKind(value: any): string {
  if (Array.isArray(value)) return 'array';
  if (value === null || value === undefined) return 'empty';
  if (typeof value !== 'object') {
    if (typeof value === 'number') return 'number';
    if (typeof value === 'boolean') return 'boolean';
    if (typeof value === 'string') return 'string';
    return 'json';
  }
  if (typeof value.path === 'string' && typeof value.width === 'number' && typeof value.height === 'number') return 'picture';
  if (typeof value.lat === 'number' && typeof value.lon === 'number') return 'world';
  if (typeof value.fx === 'number' && typeof value.fy === 'number') return 'intrinsics';
  if (value.p1 && value.p2) return 'line';
  if (typeof value.a === 'number' && typeof value.b === 'number' && typeof value.c === 'number') return 'horizon';
  if (typeof value.u === 'number' && typeof value.v === 'number' && typeof value.w === 'number') return 'vanish';
  if (typeof value.u === 'number' && typeof value.v === 'number') return 'frame';
  return 'json';
}

function ShowOverlay({ value, kind, t }: any) {
  if (kind === 'line') {
    const p1 = value.p1 ?? {};
    const p2 = value.p2 ?? {};
    return <>
      <svg className="gs-show-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <line className="gs-show-line" x1={Number(p1.u) * 100} y1={Number(p1.v) * 100} x2={Number(p2.u) * 100} y2={Number(p2.v) * 100} vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="gs-show-point is-start" style={{ left: `${Number(p1.u) * 100}%`, top: `${Number(p1.v) * 100}%` }} />
      <span className="gs-show-point is-end" style={{ left: `${Number(p2.u) * 100}%`, top: `${Number(p2.v) * 100}%` }} />
    </>;
  }
  if (kind === 'frame') {
    return <span className="gs-show-crosshair" style={{ left: `${Number(value.u) * 100}%`, top: `${Number(value.v) * 100}%` }} />;
  }
  if (kind === 'vanish') {
    const w = Number(value.w);
    if (Math.abs(w) < 1e-9) return <span className="gs-show-infinity">{t('show.atInfinity')}</span>;
    return <span className="gs-show-crosshair is-vanish" style={{ left: `${(Number(value.u) / w) * 100}%`, top: `${(Number(value.v) / w) * 100}%` }} />;
  }
  if (kind === 'horizon') {
    const a = Number(value.a), b = Number(value.b), c = Number(value.c);
    if (Math.hypot(a, b) < 1e-12) return null;
    let x1: number, y1: number, x2: number, y2: number;
    if (Math.abs(b) >= Math.abs(a)) {
      x1 = 0; y1 = -c / b; x2 = 1; y2 = -(a + c) / b;
    } else {
      y1 = 0; x1 = -c / a; y2 = 1; x2 = -(b + c) / a;
    }
    return <svg className="gs-show-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <line className="gs-show-line is-horizon" x1={x1 * 100} y1={y1 * 100} x2={x2 * 100} y2={y2 * 100} vectorEffect="non-scaling-stroke" />
    </svg>;
  }
  return null;
}

function ShowView({ api, caseId, run, node, t }: any) {
  const state = stateOf(run, node.id);
  const value = state?.outputs?.value;
  const picture = state?.outputs?.picture;
  const kind = showKind(value);
  const asset = useAsset(api, caseId, node.id, String(picture?.path ?? ''), Boolean(picture?.path));
  if (!state) return <div className="gs-inline-empty"><Icon.Eye size={20} /><p>{t('inspector.noOutputs')}</p></div>;
  if (value === undefined && !picture) return <div className="gs-inline-empty"><Icon.Eye size={20} /><p>{t('show.hint')}</p></div>;
  const hasImage = Boolean(picture?.path);
  return <div className="gs-show">
    <div className="gs-chip-row">
      <span className="gs-chip">{t(`show.type.${kind}`)}</span>
      {picture ? <span className="gs-chip">{picture.width} × {picture.height} px</span> : null}
    </div>
    {kind === 'world' ? <div className="gs-result-card">
      <div className="gs-result-label">{t('answer.position')}</div>
      <div className="gs-result-coord">{Number(value.lat).toFixed(6)}, {Number(value.lon).toFixed(6)}</div>
      {Number.isFinite(Number(value.alt)) ? <div className="gs-muted">{t('show.altitude')} {Number(value.alt).toFixed(1)} m</div> : null}
    </div> : null}
    {kind === 'intrinsics' ? <div className="gs-result-card">
      <div className="gs-result-label">K</div>
      <div className="gs-result-coord">fx {Number(value.fx).toFixed(2)} · fy {Number(value.fy).toFixed(2)}</div>
      <div className="gs-meta-grid">
        <span>cx {Number(value.cx).toFixed(2)}</span>
        <span>cy {Number(value.cy).toFixed(2)}</span>
        <span>{value.width} × {value.height}</span>
        {Number.isFinite(Number(value.fovDeg)) ? <span>{t('corner.fov')} {Number(value.fovDeg).toFixed(2)}°</span> : null}
      </div>
    </div> : null}
    {kind === 'line' ? <div className="gs-meta-grid">
      <span>p1 {Number(value.p1?.u).toFixed(4)}, {Number(value.p1?.v).toFixed(4)}</span>
      <span>p2 {Number(value.p2?.u).toFixed(4)}, {Number(value.p2?.v).toFixed(4)}</span>
    </div> : null}
    {kind === 'horizon' ? <div className="gs-meta-grid">
      <span>a {Number(value.a).toFixed(5)}</span>
      <span>b {Number(value.b).toFixed(5)}</span>
      <span>c {Number(value.c).toFixed(5)}</span>
    </div> : null}
    {kind === 'vanish' ? <div className="gs-meta-grid">
      <span>u {Number(value.u).toFixed(5)}</span>
      <span>v {Number(value.v).toFixed(5)}</span>
      <span>w {Number(value.w).toFixed(5)}</span>
    </div> : null}
    {kind === 'frame' ? <div className="gs-meta-grid">
      <span>u {Number(value.u).toFixed(5)}</span>
      <span>v {Number(value.v).toFixed(5)}</span>
    </div> : null}
    {typeof value === 'number' ? <div className="gs-big-number">{value}</div> : null}
    {typeof value === 'boolean' ? <div className="gs-big-number">{String(value)}</div> : null}
    {typeof value === 'string' ? <pre className="gs-code">{value}</pre> : null}
    {hasImage && asset.status === 'loading' ? <div className="gs-image-loading"><Spinner size={18} />{t('common.loading')}</div> : null}
    {hasImage && asset.status === 'error' ? <div className="gs-error-box"><Icon.Alert size={15} />{asset.error}</div> : null}
    {hasImage && asset.value?.dataUrl ? <div className={`gs-show-image${hasImage ? ' is-picture' : ''}`}>
      <img src={asset.value.dataUrl} alt="" />
      <div className="gs-show-overlay"><ShowOverlay value={value} kind={kind} t={t} /></div>
    </div> : null}
    {kind === 'picture' ? <div className="gs-meta-grid">
      <span>{picture?.width ?? value.width} × {picture?.height ?? value.height} px</span>
      <span>{value.mediaType ?? 'image'}</span>
    </div> : null}
    {kind === 'world' ? <MapPicker lat={Number(value.lat)} lon={Number(value.lon)} t={t} readOnly onChange={() => {}} /> : null}
    {(kind === 'json' || kind === 'array') ? <pre className="gs-code">{JSON.stringify(value, null, 2)}</pre> : null}
    {kind === 'empty' && !hasImage ? <p className="gs-hint">{t('show.hint')}</p> : null}
  </div>;
}

export function Inspector({
  graph, node, def, defs, types, run, api, caseId, t, locale,
  onParams, onTitle, onDelete, onAddAnswer, onRun, maxUploadBytes,
}: any) {
  if (!node || !def) {
    return <div className="gs-inspector-empty">
      <div className="gs-empty-icon"><Icon.Compass size={28} /></div>
      <h3>{t('inspector.empty.title')}</h3>
      <p>{t('inspector.empty.body')}</p>
    </div>;
  }
  const state = stateOf(run, node.id);
  const declaredView = def.ui?.view ?? 'form';
  // The two corner-calibration nodes were added as dynamic Python nodes. Keep
  // their rich editors working even when an older Host normalizes an unknown
  // declarative view back to "form".
  const view = def.id === 'frame_line' ? 'frame_line'
    : def.id === 'corner_intrinsics' ? 'corner_intrinsics'
      : def.id === 'rotate_picture_to_level' ? 'rotate_picture'
        : def.id === 'show' ? 'show'
          : declaredView;
  const handled = new Set<string>();
  if (view === 'picture') handled.add('path');
  if (view === 'frame_point') { handled.add('u'); handled.add('v'); }
  if (view === 'frame_line') { handled.add('u1'); handled.add('v1'); handled.add('u2'); handled.add('v2'); }
  if (view === 'map_point') { handled.add('lat'); handled.add('lon'); }
  if (view === 'time') handled.add('iso');
  const remaining = def.params.filter((param: any) => !handled.has(param.name));
  const nodeTitle = node.title || pick(locale, def.title);
  const badge = `${def.id} · ${def.category}`;
  return <div className="gs-inspector">
    <div className="gs-inspector-head">
      <div className="gs-inspector-title">
        <span className={`gs-node-dot gs-cat-${def.category}`} />
        <div>
          <h2>{nodeTitle}</h2>
          <span className="gs-muted">{badge}</span>
        </div>
      </div>
      <div className="gs-inspector-actions">
        <Button variant="subtle" onClick={onRun} title={t('toolbar.run')}><Icon.Play size={14} /></Button>
        <Button variant="danger-ghost" onClick={onDelete} title={t('inspector.deleteNode')}><Icon.Trash size={14} /></Button>
      </div>
    </div>
    <div className="gs-inspector-scroll">
      <p className="gs-node-description">{pick(locale, def.description)}</p>

      {view === 'picture' ? <Section title={pick(locale, def.title)}>
        <PictureEditor api={api} caseId={caseId} node={{ ...node, __run: run }} t={t} maxUploadBytes={maxUploadBytes} onParams={onParams} onUploaded={onRun} />
      </Section> : null}
      {view === 'frame_point' ? <Section title={pick(locale, def.title)}>
        <FramePointEditor api={api} caseId={caseId} graph={graph} node={node} t={t} onParams={onParams} run={run} />
      </Section> : null}
      {view === 'frame_line' ? <Section title={pick(locale, def.title)}>
        <FrameLineEditor api={api} caseId={caseId} graph={graph} node={node} t={t} onParams={onParams} run={run} />
      </Section> : null}
      {view === 'map_point' ? <Section title={pick(locale, def.title)}>
        <MapPointEditor node={node} t={t} onParams={onParams} />
      </Section> : null}
      {view === 'intrinsics' ? <Section title={pick(locale, def.title)}>
        <IntrinsicsEditor graph={graph} node={node} run={run} t={t} onParams={onParams} />
      </Section> : null}
      {view === 'corner_intrinsics' ? <Section title={pick(locale, def.title)}>
        <CornerIntrinsicsView graph={graph} run={run} node={node} t={t} />
      </Section> : null}
      {view === 'rotate_picture' ? <Section title={pick(locale, def.title)}>
        <RotatePictureView api={api} caseId={caseId} run={run} node={node} t={t} />
      </Section> : null}
      {view === 'show' ? <Section title={pick(locale, def.title)}>
        <ShowView api={api} caseId={caseId} run={run} node={node} t={t} />
      </Section> : null}
      {view === 'time' ? <Section title={pick(locale, def.title)}>
        <TimeEditor node={node} t={t} onParams={onParams} />
      </Section> : null}
      {view === 'sun' ? <Section title={pick(locale, def.title)}><SunView run={run} node={node} t={t} /></Section> : null}
      {view === 'resect' ? <Section title={pick(locale, def.title)}>
        <ResectView graph={graph} run={run} node={node} t={t} onAddAnswer={onAddAnswer} />
      </Section> : null}
      {view === 'answer' ? <Section title={pick(locale, def.title)}><AnswerView graph={graph} run={run} node={node} t={t} /></Section> : null}
      {view === 'constant' ? null : null}

      {remaining.length > 0 ? <Section title={t('inspector.params')}>
        <div className="gs-param-list">
          {remaining.map((param: any) => <ParamField
            key={param.name}
            param={param}
            value={node.params?.[param.name] ?? param.default}
            defs={types}
            locale={locale}
            onChange={(value: any) => onParams({ [param.name]: value })}
          />)}
        </div>
      </Section> : null}

      <Section title={t('inspector.inputs')}>
        <div className="gs-port-status">
          {def.inputs.length === 0 ? <span className="gs-muted">{t('common.none')}</span> : null}
          {def.inputs.map((port: any) => {
            const edges = graph.edges.filter((edge: any) => edge.to.node === node.id && edge.to.port === port.name);
            return <div className="gs-port-status-row" key={port.name}>
              <span className={`gs-conn-dot${edges.length > 0 ? ' is-on' : ''}`} />
              <span>{pick(locale, port.label)}</span>
              <span className="gs-muted">{port.type}{port.multi ? '[]' : ''}{port.required ? '' : ' · optional'}</span>
              <span className="gs-muted">{edges.length > 0 ? `${edges.length} link${edges.length === 1 ? '' : 's'}` : t('inspector.missingInputs')}</span>
            </div>;
          })}
        </div>
      </Section>

      <Section title={t('inspector.outputs')}>
        {state?.error ? <div className="gs-error-box"><Icon.Alert size={15} /><span>{state.error}</span></div> : null}
        {state?.outputs
          ? <div className="gs-output-block">
            <div className="gs-output-actions"><CopyButton text={JSON.stringify(state.outputs, null, 2)} label={t('common.copy')} copiedLabel={t('common.copied')} /></div>
            <pre className="gs-code">{JSON.stringify(state.outputs, null, 2)}</pre>
          </div>
          : <p className="gs-muted">{t('inspector.noOutputs')}</p>}
      </Section>

      <Section title={t('inspector.docs')}>
        <div className="gs-node-doc-actions">
          <CopyButton text={def.docs?.en ?? ''} label="Copy reference" copiedLabel={t('common.copied')} />
        </div>
        <Markdown text={pick(locale, def.docs) || pick(locale, def.description)} />
      </Section>
    </div>
  </div>;
}
