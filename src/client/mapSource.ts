/** Selectable raster tile sources for the GeoSeeker map picker. */

export type MapDatum = 'wgs84' | 'gcj02';

export interface CustomMapSource {
  url: string;
  datum: MapDatum;
  attribution: string;
  maxZoom: number;
}

export interface MapSource {
  id: string;
  label: string;
  datum: MapDatum;
  maxZoom: number;
  attribution: string;
  attributionUrl: string;
  url: (x: number, y: number, z: number) => string;
  custom?: boolean;
}

const SOURCE_KEY = 'dsh.geoseeker.mapSource.v1';
const CUSTOM_KEY = 'dsh.geoseeker.mapCustom.v1';

function amapSubdomain(x: number, y: number): number {
  return 1 + (Math.abs(x + y) % 4);
}

/** Built-in providers. Amap tiles are GCJ-02; the picker stores WGS84. */
export const BUILTIN_SOURCES: MapSource[] = [
  {
    id: 'osm',
    label: 'OpenStreetMap',
    datum: 'wgs84',
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors',
    attributionUrl: 'https://www.openstreetmap.org/copyright',
    url: (x, y, z) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`,
  },
  {
    id: 'amap',
    label: '高德地图 / Amap',
    datum: 'gcj02',
    maxZoom: 18,
    attribution: '© 高德地图 / Amap',
    attributionUrl: 'https://www.amap.com/',
    url: (x, y, z) => `https://webrd0${amapSubdomain(x, y)}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x=${x}&y=${y}&z=${z}`,
  },
  {
    id: 'amap-satellite',
    label: '高德卫星 / Amap satellite',
    datum: 'gcj02',
    maxZoom: 18,
    attribution: '© 高德地图 / Amap',
    attributionUrl: 'https://www.amap.com/',
    url: (x, y, z) => `https://webst0${amapSubdomain(x, y)}.is.autonavi.com/appmaptile?style=6&x=${x}&y=${y}&z=${z}`,
  },
  {
    id: 'esri',
    label: 'Esri satellite',
    datum: 'wgs84',
    maxZoom: 19,
    attribution: 'Esri, Maxar, Earthstar Geographics',
    attributionUrl: 'https://www.esri.com/',
    url: (x, y, z) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`,
  },
  {
    id: 'carto',
    label: 'CARTO Light',
    datum: 'wgs84',
    maxZoom: 20,
    attribution: '© CARTO © OpenStreetMap',
    attributionUrl: 'https://carto.com/attributions',
    url: (x, y, z) => `https://a.basemaps.cartocdn.com/light_all/${z}/${x}/${y}.png`,
  },
];

const CUSTOM_ID = 'custom';
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function storageGet(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function storageSet(key: string, value: string) {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch { /* storage unavailable */ }
}

/** Persisted provider id; unknown ids fall back to a locale-aware default. */
export function getMapSourceId(): string {
  const value = storageGet(SOURCE_KEY);
  if (value && (value === CUSTOM_ID || BUILTIN_SOURCES.some(source => source.id === value))) return value;
  const language = (globalThis.navigator?.language ?? '').toLowerCase();
  return language.startsWith('zh') ? 'amap' : 'osm';
}

/** Change the active provider and notify every open map picker. */
export function setMapSourceId(id: string) {
  storageSet(SOURCE_KEY, id);
  notify();
}

/** Read the custom provider configuration, if any. */
export function getCustomMapSource(): CustomMapSource | undefined {
  try {
    const raw = storageGet(CUSTOM_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.url !== 'string') return undefined;
    return {
      url: parsed.url,
      datum: parsed.datum === 'gcj02' ? 'gcj02' : 'wgs84',
      attribution: typeof parsed.attribution === 'string' ? parsed.attribution : '',
      maxZoom: Number.isFinite(parsed.maxZoom) ? Math.max(1, Math.min(22, parsed.maxZoom)) : 19,
    };
  } catch {
    return undefined;
  }
}

/** Save a custom tile template and select it. */
export function saveCustomMapSource(source: CustomMapSource) {
  storageSet(CUSTOM_KEY, JSON.stringify(source));
  storageSet(SOURCE_KEY, CUSTOM_ID);
  notify();
}

/** Subscribe to provider/custom-source changes. */
export function subscribeMapSource(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Whether a URL template has all required tile placeholders. */
export function isValidTileTemplate(url: string): boolean {
  return /\{z\}/.test(url) && /\{x\}/.test(url) && /\{y\}/.test(url);
}

function expandTemplate(template: string, x: number, y: number, z: number): string {
  return template
    .replace(/\{z\}/g, String(z))
    .replace(/\{x\}/g, String(x))
    .replace(/\{y\}/g, String(y))
    .replace(/\{s\}/g, 'a');
}

/** Resolve the active source; invalid custom configurations fall back to OSM. */
export function resolveMapSource(id: string, custom?: CustomMapSource): MapSource {
  if (id === CUSTOM_ID && custom && isValidTileTemplate(custom.url)) {
    return {
      id: CUSTOM_ID,
      label: custom.attribution || 'Custom tiles',
      datum: custom.datum,
      maxZoom: custom.maxZoom,
      attribution: custom.attribution,
      attributionUrl: '',
      url: (x, y, z) => expandTemplate(custom.url, x, y, z),
      custom: true,
    };
  }
  return BUILTIN_SOURCES.find(source => source.id === id) ?? BUILTIN_SOURCES[0];
}

export { CUSTOM_ID };
