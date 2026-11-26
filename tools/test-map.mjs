/** Verify datum conversion, provider selection, and custom tile expansion. */
import { build } from 'esbuild';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';

const root = process.cwd();
const outfile = path.join(root, 'tools', '.map-test.cjs');
await build({
  entryPoints: [path.join(root, 'tools', 'map-entry.ts')],
  bundle: true, format: 'cjs', platform: 'node', target: 'es2020',
  outfile, logLevel: 'silent',
});
const { wgs84ToGcj02, gcj02ToWgs84 } = await import(pathToFileURL(outfile).href);
const { resolveMapSource, isValidTileTemplate } = await import(pathToFileURL(outfile).href);

const beijing = { lat: 39.9087, lon: 116.3975 };
const gcj = wgs84ToGcj02(beijing.lat, beijing.lon);
const back = gcj02ToWgs84(gcj.lat, gcj.lon);
console.log('gcj', gcj, 'roundtrip', back);
const gcjOk = Math.abs(back.lat - beijing.lat) < 1e-6 && Math.abs(back.lon - beijing.lon) < 1e-6;
const amap = resolveMapSource('amap');
const osm = resolveMapSource('osm');
const custom = resolveMapSource('custom', {
  url: 'https://example.test/{z}/{x}/{y}.png?key=K',
  datum: 'wgs84',
  attribution: 'Example',
  maxZoom: 18,
});
console.log('amap', amap.datum, amap.url(1, 2, 3));
console.log('osm', osm.datum, osm.url(1, 2, 3));
console.log('custom', custom.url(1, 2, 3), isValidTileTemplate('https://example.test/{z}/{x}/{y}.png?key=K'));
const sourceOk = amap.datum === 'gcj02' && custom.url(1, 2, 3) === 'https://example.test/3/1/2.png?key=K';
console.log('ok', gcjOk && sourceOk);
fs.rmSync(outfile, { force: true });
if (!gcjOk || !sourceOk) process.exitCode = 1;
