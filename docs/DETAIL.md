# GeoSeeker

GeoSeeker is a node-graph workbench for **image geolocation** (网络迷踪 / geoguessing). It does not guess from pixels with a model. It makes you write down the geometry: this pixel is that landmark, this is where the camera stood, this is the field of view, and this is how the numbers follow.

## The graph

Every fact is a node and every dependency is an edge. The graph is evaluated in one topological pass, so a run is explainable from start to finish.

The core chain is:

1. **Picture** — choose an image. It stays local; the panel fetches it through the authenticated Host RPC.
2. **Ground point on frame** — click the base of a landmark on the image.
3. **Ground point on map** — place the same landmark on the map, or type coordinates.
4. **Control point pair** — bind that pixel to that world position.
5. **Camera intrinsics** — connect the picture and set a horizontal field of view (a phone main camera is roughly 65–70°), or enter fx/fy directly.
6. **Resect camera** — fan three or more pairs into its multi-input port to solve the camera position and optical-axis heading, with per-control residuals and a position covariance.
7. **Answer** — mark the result as the graph's proposed location.

If the camera's field of view is unknown, use **Frame line** to mark two parallel 3D edges along each of three mutually perpendicular corner directions. Feed each pair to **Parallel lines to vanishing point**, then connect the three `VanishPoint` outputs to X/Y/Z inputs of **Intrinsics from corner**. The node back-projects the three points with a pinhole K and solves the focal length (or f plus principal point) so the three directions are pairwise orthogonal. Connect its `K` output to Resect camera. The older direct `FrameLine` inputs are retained for existing graphs. The method assumes square pixels, zero skew, no distortion, and truly perpendicular corner directions; with a fixed principal point it is usually the more stable choice.

Two vanishing points also define the **Horizon** line. **Two vanishing points to horizon** joins them, and **Rotate picture to level** rotates the image to make that line horizontal. The rotation preserves pixel scale, expands the canvas to the bounding box of the rotated frame, and fills the new corners; when `K` is connected the node also emits `K′`. The transformed principal point is rotated about the image centre and the focal lengths are preserved, assuming square pixels and zero skew.

**Show** is the inspection node. Connect any value to `value` and the inspector renders coordinates, K, FrameLine, Horizon, VanishPoint, Picture, arrays, or generic JSON; connect a Picture as a backdrop to draw frame-space values on the image. The value passes through unchanged, so the node can sit inline without altering the chain.

The map picker offers Amap, Amap satellite, Esri satellite, CARTO, OpenStreetMap, and a custom XYZ tile template. Amap and other Chinese providers publish GCJ-02 tiles; the picker converts GCJ-02 ↔ WGS84 for display and clicks, so node values remain WGS84. A custom template supports MapTiler, Mapbox, or a self-hosted tile server; any API key in the URL is stored in the browser's localStorage. The Answer node's map is point-read-only but remains navigable: zoom buttons/wheel, drag pan, and Center on answer.

Two smaller aids are built in: **Sun position** reports the solar azimuth, altitude, and anti-solar shadow direction for a time and place, and **Bearing between points** / **Destination** handle simple geometry checks.

Open GeoSeeker from the map-pin entry in the left sidebar. The graph is saved automatically; several cases live side by side.

## Python nodes and self-evolution

A node is one Python file under `%DSH_HOME%/geoseeker/nodes/<id>.py`. It declares a `MANIFEST` (title, ports, parameter schema, UI view) and a `compute(inputs, params, context)` function. Built-in nodes are seeded there as ordinary, editable files. Agent tools can list the catalogue, add nodes, connect ports, run the graph, and write new Python nodes; a new manifest is validated before it is accepted, and a broken write is rolled back.

The browser owns the editor, image/map pickers, and rendering. Frame-point and frame-line pickers support zoom, drag-pan, fit, and a full-screen mode; click coordinates are always normalized to the original image, so zooming changes the display scale, not the stored geometry. Node-specific UI is declarative (`ui.view`), so a dynamic node can still get a rich picker without shipping browser code.

## Accuracy and limits

- `Resect camera` assumes a **level pinhole camera**, no roll, no lens distortion, and landmark points at ground level. A tilted camera or a rooftop coordinate paired with a base pixel biases the result.
- Three controls with an unknown heading are exactly determined; the residual cannot detect one bad landmark. Four or more give a real consistency check.
- A large `rmsM` means the landmarks are nearly collinear from the camera and the intersection is ill-conditioned.
- A wrong field of view or a wrong map point produces a confident-looking wrong answer. Use the sun and a second constellation of landmarks as independent checks.
- Node code runs as local Python with the user's privileges, subject to a timeout and bounded output. There is no sandbox. Only run node code you trust.
- Map tiles come from OpenStreetMap; without network access the picker still accepts typed coordinates.

## Data

Everything lives under `%DSH_HOME%/geoseeker`: `cases/*.json` for graphs, `assets/<case>/` for uploaded images, and `nodes/` for the Python library. Deleting a case leaves its image files in place.

## Development

`pnpm run build:client` rebuilds `client.js` from `src/client` with esbuild. The Host half is plain ESM under `src/host` and has no runtime dependency beyond Node.
