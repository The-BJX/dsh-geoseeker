/** A zoomable, pannable image stage for precise point and line picking. */
import { Icon, IconButton, Modal, Spinner } from './ui';

type Mode = 'point' | 'line';

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

export function ZoomableImagePicker({
  src, mode, u, v, u1, v1, u2, v2, onChange, t, hint, embedded = false,
}: any) {
  const [zoom, setZoom] = React.useState(1);
  const [pan, setPan] = React.useState({ x: 0, y: 0 });
  const [stage, setStage] = React.useState({ width: 0, height: 0 });
  const [natural, setNatural] = React.useState({ width: 0, height: 0 });
  const [fullscreen, setFullscreen] = React.useState(false);
  const [active, setActive] = React.useState<'p1' | 'p2'>('p1');
  const [dragging, setDragging] = React.useState(false);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const imageRef = React.useRef<HTMLImageElement | null>(null);
  const drag = React.useRef<any>(null);

  React.useEffect(() => {
    const element = stageRef.current;
    if (!element) return undefined;
    const measure = () => {
      const rect = element.getBoundingClientRect();
      setStage({ width: Math.max(1, rect.width), height: Math.max(1, rect.height) });
    };
    measure();
    let observer: ResizeObserver | undefined;
    try {
      observer = new ResizeObserver(measure);
      observer.observe(element);
    } catch { /* ResizeObserver unavailable */ }
    return () => observer?.disconnect();
  }, [fullscreen, embedded]);

  const base = natural.width > 0 && natural.height > 0 && stage.width > 0 && stage.height > 0
    ? Math.min(stage.width / natural.width, stage.height / natural.height)
    : 0;
  const displayWidth = natural.width * base * zoom;
  const displayHeight = natural.height * base * zoom;

  const clampPan = React.useCallback((next: { x: number; y: number }) => {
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
    // Recentre when the fitted size changes (new image, stage resize, zoom).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, stage.width, stage.height, natural.width, natural.height]);

  React.useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setNatural({ width: 0, height: 0 });
  }, [src]);

  const zoomAt = (factor: number, clientX?: number, clientY?: number) => {
    const next = clamp(zoom * factor, 1, 16);
    if (next === zoom) return;
    const element = stageRef.current;
    if (!element) { setZoom(next); return; }
    const rect = element.getBoundingClientRect();
    const px = clientX === undefined ? rect.width / 2 : clientX - rect.left;
    const py = clientY === undefined ? rect.height / 2 : clientY - rect.top;
    const contentX = (px - pan.x) / zoom;
    const contentY = (py - pan.y) / zoom;
    const nextPan = { x: px - contentX * next, y: py - contentY * next };
    setZoom(next);
    const nextWidth = displayWidth / zoom * next;
    const nextHeight = displayHeight / zoom * next;
    const margin = 12;
    setPan({
      x: nextWidth <= stage.width ? (stage.width - nextWidth) / 2 : clamp(nextPan.x, stage.width - nextWidth - margin, margin),
      y: nextHeight <= stage.height ? (stage.height - nextHeight) / 2 : clamp(nextPan.y, stage.height - nextHeight - margin, margin),
    });
  };

  React.useEffect(() => {
    const element = stageRef.current;
    if (!element) return undefined;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      zoomAt(event.deltaY < 0 ? 1.18 : 1 / 1.18, event.clientX, event.clientY);
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, [zoom, pan.x, pan.y, stage.width, stage.height, displayWidth, displayHeight]);

  const fit = () => {
    setZoom(1);
    const fittedWidth = natural.width * base;
    const fittedHeight = natural.height * base;
    setPan({
      x: (stage.width - fittedWidth) / 2,
      y: (stage.height - fittedHeight) / 2,
    });
  };

  const place = (clientX: number, clientY: number) => {
    const image = imageRef.current;
    if (!image || !displayWidth || !displayHeight) return;
    const rect = image.getBoundingClientRect();
    const nextU = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    const nextV = clamp((clientY - rect.top) / Math.max(1, rect.height), 0, 1);
    if (mode === 'point') {
      onChange?.({ u: nextU, v: nextV });
    } else if (active === 'p1') {
      onChange?.({ u1: nextU, v1: nextV });
      setActive('p2');
    } else {
      onChange?.({ u2: nextU, v2: nextV });
    }
  };

  const showHint = hint ?? t(mode === 'line' ? 'line.hint' : 'image.zoomHint');
  const pointU = Number(u ?? 0.5);
  const pointV = Number(v ?? 0.5);
  const firstU = Number(u1 ?? 0.2);
  const firstV = Number(v1 ?? 0.8);
  const secondU = Number(u2 ?? 0.8);
  const secondV = Number(v2 ?? 0.8);

  const controls = <div className="gs-zoom-toolbar">
    {mode === 'line' ? <>
      <button type="button" className={`gs-line-mode${active === 'p1' ? ' is-active' : ''}`} onClick={() => setActive('p1')}>
        <span className="gs-line-swatch is-start" />{t('line.start')}
      </button>
      <button type="button" className={`gs-line-mode${active === 'p2' ? ' is-active' : ''}`} onClick={() => setActive('p2')}>
        <span className="gs-line-swatch is-end" />{t('line.end')}
      </button>
    </> : null}
    <span className="gs-zoom-spacer" />
    <IconButton label={t('image.zoomOut')} onClick={() => zoomAt(1 / 1.25)}><Icon.ZoomOut size={15} /></IconButton>
    <span className="gs-zoom-level">{Math.round(zoom * 100)}%</span>
    <IconButton label={t('image.zoomIn')} onClick={() => zoomAt(1.25)}><Icon.ZoomIn size={15} /></IconButton>
    <IconButton label={t('image.fit')} onClick={fit}><Icon.Fit size={15} /></IconButton>
    {!embedded ? <IconButton label={t('image.fullscreen')} onClick={() => setFullscreen(true)}><Icon.Maximize size={15} /></IconButton> : null}
  </div>;

  const stageView = <div
    ref={stageRef}
    className={`gs-zoom-stage${embedded ? ' is-full' : ''}${dragging ? ' is-dragging' : ''}`}
    onPointerDown={event => {
      if (event.button !== 0) return;
      (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
      drag.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y, moved: 0 };
      setDragging(true);
    }}
    onPointerMove={event => {
      const state = drag.current;
      if (!state) return;
      const dx = event.clientX - state.x;
      const dy = event.clientY - state.y;
      state.moved = Math.max(state.moved, Math.abs(dx) + Math.abs(dy));
      if (state.moved > 3) setPan(clampPan({ x: state.panX + dx, y: state.panY + dy }));
    }}
    onPointerUp={event => {
      const state = drag.current;
      drag.current = null;
      setDragging(false);
      if (!state) return;
      if (state.moved <= 3) place(event.clientX, event.clientY);
    }}
    onPointerCancel={() => { drag.current = null; setDragging(false); }}
    role="application"
    aria-label={t('image.pickerLabel')}
  >
    {displayWidth > 0 && displayHeight > 0 ? <div className="gs-zoom-content" style={{
      left: `${pan.x}px`,
      top: `${pan.y}px`,
      width: `${displayWidth}px`,
      height: `${displayHeight}px`,
    }}>
      <img
        ref={imageRef}
        src={src}
        alt=""
        draggable={false}
        onLoad={event => setNatural({
          width: event.currentTarget.naturalWidth,
          height: event.currentTarget.naturalHeight,
        })}
      />
      <div className="gs-zoom-overlay">
        {mode === 'point' ? <span className="gs-zoom-crosshair" style={{ left: `${pointU * 100}%`, top: `${pointV * 100}%` }} /> : <>
          <svg className="gs-zoom-line-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <line x1={firstU * 100} y1={firstV * 100} x2={secondU * 100} y2={secondV * 100} vectorEffect="non-scaling-stroke" />
          </svg>
          <span className={`gs-zoom-endpoint is-start${active === 'p1' ? ' is-active' : ''}`} style={{ left: `${firstU * 100}%`, top: `${firstV * 100}%` }} />
          <span className={`gs-zoom-endpoint is-end${active === 'p2' ? ' is-active' : ''}`} style={{ left: `${secondU * 100}%`, top: `${secondV * 100}%` }} />
        </>}
      </div>
    </div> : <div className="gs-zoom-hidden-image">
      <img
        ref={imageRef}
        src={src}
        alt=""
        draggable={false}
        onLoad={event => setNatural({
          width: event.currentTarget.naturalWidth,
          height: event.currentTarget.naturalHeight,
        })}
      />
      <div className="gs-image-loading"><Spinner size={18} />{t('common.loading')}</div>
    </div>}
  </div>;

  const readout = mode === 'point'
    ? <div className="gs-image-readout"><span>u {pointU.toFixed(4)}</span><span>v {pointV.toFixed(4)}</span></div>
    : <div className="gs-line-readout">{t('line.readout', {
      u1: firstU.toFixed(4), v1: firstV.toFixed(4),
      u2: secondU.toFixed(4), v2: secondV.toFixed(4),
    })}</div>;

  return <div className="gs-zoom">
    {controls}
    {stageView}
    {readout}
    {showHint ? <p className="gs-hint">{showHint}</p> : null}
    {fullscreen ? <Modal
      title={t('image.fullscreenTitle')}
      onClose={() => setFullscreen(false)}
      closeLabel={t('common.close')}
      fullscreen
      footer={<button type="button" className="gs-button gs-button-subtle" onClick={() => setFullscreen(false)}>{t('common.close')}</button>}
    >
      <ZoomableImagePicker
        src={src}
        mode={mode}
        u={u} v={v} u1={u1} v1={v1} u2={u2} v2={v2}
        onChange={onChange}
        t={t}
        hint={showHint}
        embedded
      />
    </Modal> : null}
  </div>;
}
