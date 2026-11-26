/** A dependency-free Web Mercator picker with selectable raster tile sources. */
import { Button, DraftNumberInput, Field, Icon, IconButton, Modal } from './ui';
import { gcj02ToWgs84, wgs84ToGcj02 } from './datum';
import {
  BUILTIN_SOURCES, CUSTOM_ID, getCustomMapSource, getMapSourceId,
  isValidTileTemplate, resolveMapSource, saveCustomMapSource, setMapSourceId,
  subscribeMapSource,
} from './mapSource';

const TILE = 256;

function project(lat: number, lon: number, zoom: number) {
  const size = TILE * 2 ** zoom;
  const clamped = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const x = ((lon + 180) / 360) * size;
  const sin = Math.sin((clamped * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size;
  return { x, y, size };
}

function unproject(x: number, y: number, zoom: number) {
  const size = TILE * 2 ** zoom;
  const lon = (x / size) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / size;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lon };
}

export function MapPicker({ lat, lon, onChange, t, readOnly = false }: any) {
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const [size, setSize] = React.useState({ width: 640, height: 300 });
  const [center, setCenter] = React.useState({ lat: Number(lat) || 0, lon: Number(lon) || 0 });
  const [zoom, setZoom] = React.useState(5);
  const [offline, setOffline] = React.useState(false);
  const [errors, setErrors] = React.useState(0);
  const [sourceId, setSourceIdState] = React.useState<string>(getMapSourceId);
  const [customSource, setCustomSourceState] = React.useState<any>(getCustomMapSource);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [draftUrl, setDraftUrl] = React.useState('');
  const [draftDatum, setDraftDatum] = React.useState<'wgs84' | 'gcj02'>('wgs84');
  const [draftAttribution, setDraftAttribution] = React.useState('');
  const [draftMaxZoom, setDraftMaxZoom] = React.useState(19);
  const [draftError, setDraftError] = React.useState('');
  const drag = React.useRef<any>(null);
  const centerRef = React.useRef(center);

  const source = resolveMapSource(sourceId, customSource);
  const toDatum = (nextLat: number, nextLon: number) => source.datum === 'gcj02'
    ? wgs84ToGcj02(nextLat, nextLon)
    : { lat: nextLat, lon: nextLon };
  const fromDatum = (nextLat: number, nextLon: number) => source.datum === 'gcj02'
    ? gcj02ToWgs84(nextLat, nextLon)
    : { lat: nextLat, lon: nextLon };

  React.useEffect(() => {
    centerRef.current = center;
  }, [center]);

  React.useEffect(() => subscribeMapSource(() => {
    setSourceIdState(getMapSourceId());
    setCustomSourceState(getCustomMapSource());
  }), []);

  React.useEffect(() => {
    const element = hostRef.current;
    if (!element) return undefined;
    const measure = () => {
      const rect = element.getBoundingClientRect();
      setSize({ width: Math.max(240, Math.round(rect.width)), height: Math.max(220, Math.round(rect.height)) });
    };
    measure();
    let observer: ResizeObserver | undefined;
    try {
      observer = new ResizeObserver(measure);
      observer.observe(element);
    } catch { /* ResizeObserver unavailable */ }
    return () => observer?.disconnect();
  }, []);

  React.useEffect(() => {
    const nextLat = Number(lat);
    const nextLon = Number(lon);
    if (!Number.isFinite(nextLat) || !Number.isFinite(nextLon)) return;
    setCenter(current => {
      const moved = Math.abs(current.lat - nextLat) > 0.0005 || Math.abs(current.lon - nextLon) > 0.0005;
      return moved ? { lat: nextLat, lon: nextLon } : current;
    });
  }, [lat, lon]);

  React.useEffect(() => {
    const element = hostRef.current;
    if (!element) return undefined;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setZoom(current => Math.max(2, Math.min(source.maxZoom, current + (event.deltaY < 0 ? 1 : -1))));
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, [readOnly, source.maxZoom]);

  React.useEffect(() => {
    setErrors(0);
    setOffline(false);
    setZoom(current => Math.min(current, source.maxZoom));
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
  const tiles: any[] = [];
  const count = 2 ** zoom;
  for (let tx = minTileX; tx <= maxTileX; tx += 1) {
    for (let ty = minTileY; ty <= maxTileY; ty += 1) {
      if (ty < 0 || ty >= count) continue;
      const wrappedX = ((tx % count) + count) % count;
      tiles.push({
        key: `${source.id}/${zoom}/${wrappedX}/${ty}`,
        src: source.url(wrappedX, ty, zoom),
        x: tx * TILE - left,
        y: ty * TILE - top,
      });
    }
  }
  const dotDatum = toDatum(Number(lat) || 0, Number(lon) || 0);
  const dot = project(dotDatum.lat, dotDatum.lon, zoom);
  const dotX = dot.x - left;
  const dotY = dot.y - top;

  const commit = (nextLat: number, nextLon: number) => {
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
  const screenToLatLon = (clientX: number, clientY: number) => {
    const rect = hostRef.current?.getBoundingClientRect();
    if (!rect) return undefined;
    const world = unproject(left + (clientX - rect.left), top + (clientY - rect.top), zoom);
    if (!Number.isFinite(world.lat) || !Number.isFinite(world.lon)) return undefined;
    return fromDatum(world.lat, world.lon);
  };

  const openSettings = () => {
    const current = customSource;
    setDraftUrl(current?.url ?? '');
    setDraftDatum(current?.datum === 'gcj02' ? 'gcj02' : 'wgs84');
    setDraftAttribution(current?.attribution ?? '');
    setDraftMaxZoom(current?.maxZoom ?? 19);
    setDraftError('');
    setSettingsOpen(true);
  };

  const saveSettings = () => {
    const url = draftUrl.trim();
    if (!isValidTileTemplate(url)) {
      setDraftError(t('map.invalidTemplate'));
      return;
    }
    if (!Number.isFinite(draftMaxZoom) || draftMaxZoom < 1 || draftMaxZoom > 22) {
      setDraftError(t('map.invalidZoom'));
      return;
    }
    const next = {
      url,
      datum: draftDatum,
      attribution: draftAttribution.trim() || 'Custom tiles',
      maxZoom: Math.round(draftMaxZoom),
    };
    saveCustomMapSource(next);
    setCustomSourceState(next);
    setSourceIdState(CUSTOM_ID);
    setSettingsOpen(false);
  };

  const onSourceChange = (value: string) => {
    if (value === CUSTOM_ID) {
      openSettings();
      return;
    }
    setMapSourceId(value);
    setSourceIdState(value);
  };

  const sourceOptions = [...BUILTIN_SOURCES];
  return <div className="gs-map">
    <div
      ref={hostRef}
      className={`gs-map-stage${readOnly ? ' is-readonly' : ''}`}
      onPointerDown={event => {
        if (event.button !== 0) return;
        (event.currentTarget as HTMLDivElement).setPointerCapture?.(event.pointerId);
        drag.current = { x: event.clientX, y: event.clientY, center, moved: 0 };
      }}
      onPointerMove={event => {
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
      }}
      onPointerUp={event => {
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
      }}
      onPointerCancel={() => { drag.current = null; }}
      role="application"
      aria-label="Map picker"
    >
      {tiles.map(tile => <img
        key={tile.key}
        className="gs-map-tile"
        src={tile.src}
        alt=""
        draggable={false}
        referrerPolicy="no-referrer-when-downgrade"
        loading="eager"
        style={{ left: `${tile.x}px`, top: `${tile.y}px` }}
        onError={() => setErrors(value => value + 1)}
        onLoad={() => setOffline(false)}
      />)}
      {Number.isFinite(dotX) && Number.isFinite(dotY) && dotX >= -10 && dotY >= -10 && dotX <= size.width + 10 && dotY <= size.height + 10
        ? <div className="gs-map-marker" style={{ left: `${dotX}px`, top: `${dotY}px` }} aria-hidden="true"><span /></div>
        : null}
      <div className="gs-map-grid" aria-hidden="true" />
      <div className="gs-map-zoom" onPointerDown={event => event.stopPropagation()}>
        <IconButton label={t('map.zoomIn')} onClick={() => setZoom(value => Math.min(source.maxZoom, value + 1))}><Icon.ZoomIn size={15} /></IconButton>
        <IconButton label={t('map.zoomOut')} onClick={() => setZoom(value => Math.max(2, value - 1))}><Icon.ZoomOut size={15} /></IconButton>
        <IconButton label={t('map.recenter')} onClick={recenter}><Icon.MapPin size={15} /></IconButton>
      </div>
      <div className="gs-map-attribution" onPointerDown={event => event.stopPropagation()}>
        {source.attributionUrl
          ? <a href={source.attributionUrl} target="_blank" rel="noreferrer">{source.attribution || t('map.attribution')}</a>
          : <span>{source.attribution || t('map.attribution')}</span>}
      </div>
      {offline ? <div className="gs-map-offline" onPointerDown={event => event.stopPropagation()}>{t('map.offline')}</div> : null}
    </div>
    <div className="gs-map-source-row">
      <label className="gs-map-source-label">
        <span>{t('map.source')}</span>
        <select value={source.id} disabled={readOnly} onChange={event => onSourceChange(event.target.value)}>
          {sourceOptions.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
          <option value={CUSTOM_ID}>{t('map.customSource')}</option>
        </select>
      </label>
      {!readOnly ? <IconButton label={t('map.settings')} onClick={openSettings}><Icon.Settings size={15} /></IconButton> : null}
    </div>
    {source.datum === 'gcj02' ? <p className="gs-hint gs-map-datum-note">{t('map.gcjNote')}</p> : null}
    <div className="gs-map-controls">
      <label className="gs-inline-field">
        <span>{t('map.lat')}</span>
        <DraftNumberInput
          value={Number.isFinite(Number(lat)) ? Number(lat) : 0}
          min={-90}
          max={90}
          disabled={readOnly}
          onChange={(nextLat: number) => {
            const nextLon = Number.isFinite(Number(lon)) ? Number(lon) : 0;
            commit(nextLat, nextLon);
          }}
        />
      </label>
      <label className="gs-inline-field">
        <span>{t('map.lon')}</span>
        <DraftNumberInput
          value={Number.isFinite(Number(lon)) ? Number(lon) : 0}
          min={-180}
          max={180}
          disabled={readOnly}
          onChange={(nextLon: number) => {
            const nextLat = Number.isFinite(Number(lat)) ? Number(lat) : 0;
            commit(nextLat, nextLon);
          }}
        />
      </label>
    </div>
    <p className="gs-hint">{t('map.hint')}</p>

    {settingsOpen ? <Modal
      title={t('map.settingsTitle')}
      onClose={() => setSettingsOpen(false)}
      closeLabel={t('common.close')}
      footer={<>
        <Button variant="subtle" onClick={() => setSettingsOpen(false)}>{t('common.cancel')}</Button>
        <Button variant="primary" onClick={saveSettings}>{t('common.apply')}</Button>
      </>}
    >
      <p className="gs-hint">{t('map.customHint')}</p>
      <Field label={t('map.customUrl')}>
        <input
          type="text"
          value={draftUrl}
          placeholder="https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=..."
          onChange={event => setDraftUrl(event.target.value)}
        />
      </Field>
      <Field label={t('map.datum')} hint={t('map.datumHint')}>
        <select value={draftDatum} onChange={event => setDraftDatum(event.target.value === 'gcj02' ? 'gcj02' : 'wgs84')}>
          <option value="wgs84">WGS84</option>
          <option value="gcj02">GCJ-02</option>
        </select>
      </Field>
      <Field label={t('map.customAttribution')}>
        <input type="text" value={draftAttribution} onChange={event => setDraftAttribution(event.target.value)} />
      </Field>
      <Field label={t('map.maxZoom')}>
        <DraftNumberInput value={draftMaxZoom} min={1} max={22} onChange={setDraftMaxZoom} />
      </Field>
      {draftError ? <div className="gs-error-box"><Icon.Alert size={15} />{draftError}</div> : null}
    </Modal> : null}
  </div>;
}
