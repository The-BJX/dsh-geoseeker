# GeoSeeker

A node-graph image geolocation workbench for DeepSeek Harness (DSH). Pick landmarks on a photo and on a map, bind each pair, and solve the camera's latitude/longitude and heading with Python nodes.

## Install

### From GitHub

```powershell
git clone https://github.com/The-BJX/dsh-geoseeker.git
cd dsh-geoseeker
pnpm install
pnpm run build:client
```

`client.js` is checked in, so the build step is only needed after changing the client sources.

### Add to DeepSeek Harness

Install the checkout directory through **Settings → Plugins → Add plugin**, or with the `plugin_manager` tool:

```text
install_bundle  target: <path-to>\dsh-geoseeker
```

The plugin appears as **GeoSeeker** with a map-pin icon in the left sidebar. Click it to open the full workbench. The agent also receives `geoseeker_nodes`, `geoseeker_case`, `geoseeker_edit`, `geoseeker_run`, `geoseeker_node_write`, and `geoseeker_docs`.

Requirements: a DSH desktop installation, Node.js 20 or newer, and pnpm. Python nodes use the Python runtime bundled with DSH; the runner and Pillow are resolved by the Host.

## First run

A demo case (Eiffel Tower sun) is created on first activation. It shows a map point, a time, a solar-position node, and an answer; press **Run graph**.

For a real problem:

1. Add **Picture** and choose the image.
2. Add **Ground point on frame** for each identifiable landmark, connect it to the picture, and click the landmark base.
3. Add **Ground point on map** for the same landmarks.
4. Add **Control point pair** nodes to bind each frame point to its map point.
5. Add **Camera intrinsics**, connect the picture, and set the horizontal FOV (65–70° is a typical phone main camera).
6. Add **Resect camera**, connect the intrinsics and all control pairs, then add **Answer** and connect `Resect.position → Answer.point`.
7. Run the graph and read the answer, residuals, and covariance.

If the lens/FOV is unknown, **calibrate from a wall corner**. Mark two parallel 3D edges along each of three mutually perpendicular directions with **Frame line** nodes, feed each pair to a **Parallel lines to vanishing point** node, and connect the three resulting `VanishPoint` outputs to `Intrinsics from corner`'s X/Y/Z inputs. The node solves focal length (and optionally the principal point) from the orthogonality of the three directions; connect its `K` output to Resect. The older direct `FrameLine` inputs remain supported for existing graphs.

The same vanishing-point primitives build a horizon: connect two `VanishPoint` outputs to **Two vanishing points to horizon**, then feed the resulting `Horizon` and the picture to **Rotate picture to level**. The node removes roll without scaling, expands the canvas to contain the rotated frame, fills the new corners, and — when `K` is connected — outputs the transformed `K′` for the rotated picture.

Use **Sun position** with the capture time and a known location as an independent check (azimuth, altitude, shadow direction).

The frame-point and frame-line pickers support scroll zoom, drag pan, fit, and a **full-screen** button. Zoom in on the actual feature before placing the point or endpoint; the coordinates remain normalized to the original image, independent of the display zoom.

The map picker has a **Map source** selector: Amap (高德), Amap satellite, Esri satellite, CARTO, OpenStreetMap, or a custom XYZ template (MapTiler, Mapbox, a self-hosted tile server, and so on). Chinese browsers default to Amap. Amap uses GCJ-02 tiles, so the picker converts display coordinates back to WGS84 before they enter the graph; the graph itself is always WGS84. Custom templates support `{z}`, `{x}`, `{y}`, and `{s}`; the URL (including any key) is stored in the browser's localStorage.

The Answer node's map is read-only for the answer point but still supports wheel/buttons zoom, drag pan, and **Center on answer**; inspecting a result does not move it.

Use **Show** to inspect any intermediate value without changing it. Connect a world position, frame point, K, FrameLine, horizon, vanishing point, or picture to `value`; the inspector renders coordinates, matrices, overlays on a picture, or generic JSON. `value` is passed through, so Show can sit inline, and connecting a Picture as the backdrop lets frame-space values be drawn over the source image.

## Data and node library

Everything is under `%DSH_HOME%/geoseeker`:

- `cases/*.json` — node graphs and saved runs
- `assets/<case>/` — uploaded images
- `nodes/*.py` — the editable Python node library
- `runner.py`, `common.py` — execution and shared math helpers

Built-in node scripts are seeded only when missing, so local edits survive plugin upgrades. Delete a node file to restore it on the next activation. Node code runs as local Python with the user's privileges and a timeout; there is no sandbox. Only run node code you trust.

## Development

- Host: `src/host` (plain ESM, Node built-ins only). Entry `entry.js`.
- Client: `src/client` (React, no JSX dependency at runtime). `pnpm run build:client` bundles it into `client.js` for the DSH module loader.
- Geometry nodes: `frame_line.py`, `parallel_to_vanish.py`, `vanish_to_horizon.py`, `rotate_picture_to_level.py`, and `corner_intrinsics.py`.
- Inspection: `show.py` renders intermediate values without modifying them.
- Tests:
  - `pnpm run test:host` — registry, demo, run
  - `pnpm run test:rpc` — RPC envelope and tool registration
  - `pnpm run test:e2e` — synthetic resection recovery
  - `pnpm run test:corner` — synthetic wall-corner calibration (fixed and free principal point)
  - `pnpm run test:zoom` — zoomed/full-screen image point mapping
  - `pnpm run test:map` — WGS84/GCJ-02 conversion and map-source expansion
  - `pnpm run test:inspector` — all node inspectors, including Show overlays and the Answer map controls
  - `tools/test-level.py` — vanishing point, horizon, rotation, and K′ checks (run with the bundled Python)
  - `pnpm run test:panel` — jsdom render, palette add, autosave, run, docs

Map tiles come from the selected provider (Amap/Esri/CARTO/OSM/custom); without network access, the map picker still accepts typed coordinates.

## Accuracy

`Resect camera` assumes a level pinhole camera with no roll or lens distortion and ground-level landmark points. Three control points with an unknown heading are exactly determined, so the residual cannot reveal one bad landmark; four or more give a real consistency check. A wrong FOV or a rooftop coordinate paired with a base pixel produces a confident-looking wrong answer. Inspect `rmsDeg`, `rmsM`, and per-control residuals.

## License

MIT. See [LICENSE](LICENSE).
