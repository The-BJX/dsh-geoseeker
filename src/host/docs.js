/** In-product documentation: overview, type catalogue, authoring guide, and node reference. */
import { BUILTIN_TYPES } from './types.js';

function table(rows) {
  return rows.join('\n');
}

function ports(list) {
  if (!list || list.length === 0) return '—';
  return list.map(port => `${port.name}: ${port.type}${port.multi ? '[]' : ''}${port.required ? '' : '?'}`).join(', ');
}

function params(list) {
  if (!list || list.length === 0) return '—';
  return list.map(param => `${param.name}: ${param.type}${param.default !== undefined ? ` = ${JSON.stringify(param.default)}` : ''}`).join(', ');
}

/** Stable architecture and workflow note. */
export const OVERVIEW = `# GeoSeeker

GeoSeeker is a node-graph workbench for locating the camera that took a picture. The graph is the model: every fact is a node, every parameter dependency is a directed edge, and evaluation is a pure topological pass.

## The flow

1. Add a **Picture** node and choose an image. Its pixels stay local; the panel fetches them through the authenticated host RPC.
2. Add **Ground point on frame** nodes and click the base of identifiable landmarks. The picker supports scroll zoom, drag pan, fit, and full-screen editing for sub-pixel placement.
3. Add **Ground point on map** nodes and place the same landmarks on the map, or type coordinates.
4. Bind each pair with **Control point pair** nodes, then fan all pairs into **Resect camera**.
5. Add **Camera intrinsics**, connect the picture, and set a plausible horizontal field of view (a phone main camera is roughly 65–70°).
6. Connect **Resect camera → Answer** and run the graph. The run summary and the Answer node show the estimated latitude/longitude, heading, residuals, and covariance.

The **Sun position** node is an independent check: it takes a time and a place and reports the solar azimuth and altitude, and the anti-solar shadow direction. **Bearing between points** and **Destination** are small geometry aids.

## Calibrating from a wall corner

When the camera intrinsics are unknown, a trihedral corner can replace the FOV guess. Mark two parallel 3D edges along each of the corner's three orthogonal directions with **Frame line** nodes, feed each pair to **Parallel lines to vanishing point**, and connect the three VanishPoint outputs to **Intrinsics from corner**. Each pair intersects at that direction's vanishing point; the three points are images of mutually orthogonal directions, so their back-projected rays must be perpendicular. The node solves the focal length with a fixed principal point, or f, cx, and cy with a free principal point. It reports the recovered vanishing points, pairwise angles, and orthogonality RMS. Existing graphs may still connect FrameLine groups directly. Connect its K output to Resect camera instead of the manual Camera intrinsics node.

The corner method assumes square pixels, zero skew, no lens distortion, and truly perpendicular directions. Three vanishing points are exactly enough for the free-principal-point case, so noise can move cx/cy; prefer the centre mode unless the principal point is genuinely off-centre.

Two vanishing points also determine a horizon. Connect them to **Two vanishing points to horizon**, then connect the Horizon and the picture to **Rotate picture to level**. The image is rotated by the smallest roll that makes the horizon horizontal, without scaling; the canvas expands to contain the rotated frame and fills the new corners. If K is connected, the node also outputs K′: fx and fy are preserved and the principal point is rotated about the image centre into the expanded canvas. The same assumption of square pixels and zero skew applies.

**Show** previews any intermediate value without changing it. Connect a world position, frame point, K, FrameLine, Horizon, VanishPoint, Picture, or generic JSON to the value input; the inspector renders coordinates, matrices, overlays on a picture, or JSON. The value is passed through, and an optional Picture input supplies the backdrop for frame-space overlays.

The map picker can switch between OpenStreetMap, Amap, Amap satellite, Esri satellite, CARTO, and a custom XYZ template. Amap uses GCJ-02 tiles; the picker converts display positions to WGS84 before writing a node and converts WGS84 values to GCJ-02 for the marker, so the graph is always WGS84. A custom template supports MapTiler, Mapbox, or a self-hosted tile server; any key in the URL is stored in the browser's localStorage.

## Conventions

- \`WorldPos2\` is WGS84 latitude/longitude in degrees, optional altitude in metres. Latitude is positive north, longitude positive east.
- \`FramePos2\` is normalized image coordinates: u right, v down, origin top-left, both in [0,1]. The picture id travels with the point.
- \`FrameLine\` is a normalized image segment (two endpoints) plus the picture id.
- \`VanishPoint\` is a homogeneous normalized image point \`(u,v,w)\` plus the picture id; \`w=0\` means a direction parallel to the image plane.
- \`Horizon\` is a homogeneous normalized image line \`(a,b,c)\` plus the picture id, satisfying \`a·u+b·v+c=0\`.
- \`IntrinsicMatrix\` is a pinhole model: \`width\`, \`height\`, \`fx\`, \`fy\`, \`cx\`, \`cy\` in pixels. No skew or lens distortion is modelled.
- Bearings are degrees clockwise from true north. The resection's yaw is the bearing of the image centre (the optical axis).

## Answers are not certainty

The graph reports a best fit, not a probability. Read \`rmsDeg\`, \`rmsM\`, and the per-control residuals. Three controls with an unknown heading are exactly determined: the residual cannot detect one bad landmark. Four or more controls give a real consistency check. A large position covariance means the landmarks are nearly collinear from the camera and the intersection is ill-conditioned.

## Security and storage

Node scripts are Python files under \`%DSH_HOME%/geoseeker/nodes\`. They run as local processes with the user's privileges. Only write or run node code you trust. Cases, assets, and the node library live under the same GeoSeeker data directory; delete a case document to remove it. Uploaded images are copied into the case's asset directory.

## Why Python nodes

The mathematical work — local tangent planes, solar ephemeris, nonlinear resection, EXIF, future PnP — is clearer in Python with NumPy/Pillow available. The browser owns the graph editor, previews, and mouse interaction. Node UIs are declarative views over a typed parameter schema, so a dynamic node can still get a rich picker without shipping browser code.`;

/** Type catalogue as a Markdown table. */
export function typesDoc(extraTypes = []) {
  const rows = ['| Type | Meaning |', '| --- | --- |'];
  for (const type of BUILTIN_TYPES) {
    rows.push(`| \`${type.id}\` | ${type.description.en.replace(/\|/g, '\\|')} |`);
  }
  for (const type of extraTypes) {
    if (!BUILTIN_TYPES.some(builtin => builtin.id === type.id)) {
      rows.push(`| \`${type.id}\` | Dynamic type declared by \`${type.declaredBy ?? 'a node'}\`. |`);
    }
  }
  return `# Value types\n\nPorts are checked at save and run time. \`Any\` accepts everything (a Constant is the usual source); \`Json\` is opaque but also accepts any JSON value. \`Integer\` widens to \`Number\`; \`WorldPos3\` widens to \`WorldPos2\`. All other connections require the exact type.\n\n${rows.join('\n')}`;
}

/** Node authoring reference. */
export const AUTHORING = `# Writing a GeoSeeker node

A node is one Python file in \`%DSH_HOME%/geoseeker/nodes/<id>.py\`. The file declares a \`MANIFEST\` dict and a \`compute(inputs, params, context)\` function. The host imports the file in a child process to read the manifest, and calls \`compute\` in a fresh child process for each run.

\`\`\`python
from common import NodeError

MANIFEST = {
    "id": "rise_over_run",
    "title": {"en": "Rise over run", "zh": "坡度"},
    "description": {"en": "Compute a slope.", "zh": "计算坡度。"},
    "category": "geometry",
    "inputs": [
        {"name": "value", "type": "Number", "required": True},
    ],
    "outputs": [
        {"name": "ratio", "type": "Number"},
    ],
    "params": [
        {"name": "run", "type": "number", "default": 1.0, "min": 0.0001,
         "label": {"en": "Run", "zh": "水平距离"}},
    ],
    "ui": {"view": "form"},
    "docs": "Explain the model, assumptions, and units here.",
}

def compute(inputs, params, context):
    run = float(params["run"])
    if run <= 0:
        raise NodeError("run must be positive")
    return {"ratio": float(inputs["value"]) / run}
\`\`\`

## Manifest fields

- \`id\`: lowercase snake_case, matching the file stem.
- \`title\`, \`description\`: strings or \`{en, zh}\` objects.
- \`category\`: \`input\`, \`camera\`, \`geometry\`, \`solver\`, \`output\`, or \`utility\`.
- \`inputs\`, \`outputs\`: arrays of \`{name, type, required?, multi?, optional?, label?, description?}\`. Only inputs may be \`multi\`; several edges then arrive as a list in the same order. Outputs marked \`optional: true\` may be omitted at runtime (for example K′ when K was not connected).
- \`params\`: array of \`{name, type, default?, required?, min?, max?, step?, options?, label?, description?, placeholder?, widget?}\`. Types are \`number\`, \`integer\`, \`string\`, \`boolean\`, \`enum\`, and \`json\`.
- \`ui.view\`: one of \`form\`, \`constant\`, \`picture\`, \`frame_point\`, \`frame_line\`, \`map_point\`, \`intrinsics\`, \`time\`, \`sun\`, \`control\`, \`resect\`, \`answer\`, \`bearing\`, \`destination\`.
- \`types\`: optional \`{TypeName: {label, description, color, schema}}\` to register a new value type. A dynamic type is opaque to the host; compatibility is exact.
- \`docs\`: Markdown for the node reference.

## Contracts

- \`compute\` receives \`inputs\` keyed by input port name. A single port arrives as its value; a \`multi\` port arrives as a list. Optional unconnected ports arrive as \`null\` or \`[]\`.
- \`params\` contains defaults merged with the editor's values, already range-checked by the host.
- Return one dict keyed by every declared output. Missing outputs fail the node.
- Raise \`common.NodeError("message")\` for a user-facing problem; the panel shows it without a traceback. Any other exception is reported with its traceback.
- \`context\` includes \`caseId\`, \`caseTitle\`, \`dataRoot\`, \`assetsDir\`, \`nodeId\`, and \`nowIso\`.
- Use only the standard library by default; Pillow and NumPy exist in the bundled DSH Python runtime but should be treated as optional.

## Self-evolution

The agent writes a new file with the \`geoseeker_node_write\` tool, then reloads the registry. The manifest is validated immediately; a syntax error leaves the previous file intact. After that, add the node to a graph with \`geoseeker_edit\` and run it with \`geoseeker_run\`. Existing node files are never overwritten by package upgrades.`;

/** Security note. */
export const SECURITY = `# Execution model and limits

GeoSeeker is a local analysis tool, not a sandbox. A node's \`compute\` runs in a separate Python process with the same user account as DSH, a timeout (20 seconds by default), a bounded stdout/stderr capture, and the case's data directory as the working directory. It can read the files the user can read and open a network connection. Treat a node script with the same caution as any other local program.

The panel reaches the host through the authenticated Connection RPC channel \`/geoseeker\`; the browser never gets a file URL or an unauthenticated route. Images are returned as data URLs only for Picture nodes that belong to the requested case. Uploads are limited in size and media type.

The solver assumes a level pinhole camera without lens distortion or roll. A tilted camera, a wide-angle lens, a rooftop map point paired with a base pixel, or a wrong field of view all produce a confident-looking but wrong location. Check the residuals and try a second constellation of landmarks.`;

/** One node's reference entry. */
export function nodeDoc(node) {
  const lines = [
    `# ${node.title.en}`,
    '',
    node.description.en || '',
    '',
    `**Category:** ${node.category}  `,
    `**Inputs:** ${ports(node.inputs)}  `,
    `**Outputs:** ${ports(node.outputs)}  `,
    `**Params:** ${params(node.params)}`,
    '',
    node.docs?.en || '',
  ];
  if (node.inputs.length > 0) {
    lines.push('', '## Inputs', '');
    for (const port of node.inputs) {
      lines.push(`- \`${port.name}\` (\`${port.type}${port.multi ? '[]' : ''}\`${port.required ? '' : ', optional'}): ${port.description?.en ?? ''}`);
    }
  }
  if (node.outputs.length > 0) {
    lines.push('', '## Outputs', '');
    for (const port of node.outputs) {
      lines.push(`- \`${port.name}\` (\`${port.type}\`): ${port.description?.en ?? ''}`);
    }
  }
  if (node.params.length > 0) {
    lines.push('', '## Parameters', '');
    for (const param of node.params) {
      const range = [
        param.min !== undefined ? `min ${param.min}` : '',
        param.max !== undefined ? `max ${param.max}` : '',
        param.options ? `options ${param.options.join(', ')}` : '',
        param.default !== undefined ? `default ${JSON.stringify(param.default)}` : '',
      ].filter(Boolean).join(', ');
      lines.push(`- \`${param.name}\` (${param.type}${range ? `; ${range}` : ''}): ${param.description?.en ?? ''}`);
    }
  }
  lines.push('', `Source: \`${node.file}\``);
  return lines.join('\n');
}

/** Full node catalogue. */
export function catalogDoc(nodes) {
  const byCategory = new Map();
  for (const node of nodes) {
    const list = byCategory.get(node.category) ?? [];
    list.push(node);
    byCategory.set(node.category, list);
  }
  const lines = ['# Node catalogue', ''];
  for (const category of ['input', 'camera', 'geometry', 'solver', 'output', 'utility']) {
    const list = byCategory.get(category);
    if (!list || list.length === 0) continue;
    lines.push(`## ${category}`, '');
    for (const node of list) {
      lines.push(`### \`${node.id}\` — ${node.title.en}`, '', node.description.en || '', '', `Inputs: ${ports(node.inputs)}  `, `Outputs: ${ports(node.outputs)}  `, `Params: ${params(node.params)}`, '', node.docs?.en || '');
    }
  }
  return lines.join('\n');
}
