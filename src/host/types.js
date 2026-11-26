/**
 * GeoSeeker's value type catalogue.
 *
 * Types are names plus documentation; the Host's evaluator performs shallow
 * runtime checks on built-in structural types and treats dynamic types as
 * opaque JSON. Port compatibility is intentionally strict (with two widening
 * edges) so a graph cannot silently feed a latitude where a pixel belongs.
 */

/** Built-in value types, in palette order. */
export const BUILTIN_TYPES = [
  {
    id: 'Number',
    label: { en: 'Number', zh: '数值' },
    description: { en: 'A JSON number.', zh: '一个 JSON 数值。' },
    color: '#7aa2f7',
    schema: { type: 'number' },
  },
  {
    id: 'Integer',
    label: { en: 'Integer', zh: '整数' },
    description: { en: 'A whole JSON number.', zh: '一个整数值。' },
    color: '#7aa2f7',
    schema: { type: 'integer' },
  },
  {
    id: 'Boolean',
    label: { en: 'Boolean', zh: '布尔值' },
    description: { en: 'true or false.', zh: 'true 或 false。' },
    color: '#bb9af7',
    schema: { type: 'boolean' },
  },
  {
    id: 'String',
    label: { en: 'String', zh: '字符串' },
    description: { en: 'A text value.', zh: '一个文本值。' },
    color: '#9ece6a',
    schema: { type: 'string' },
  },
  {
    id: 'Json',
    label: { en: 'JSON', zh: 'JSON' },
    description: { en: 'Any JSON value; the graph does not inspect it.', zh: '任意 JSON 值；图不对其做结构检查。' },
    color: '#8b93a7',
    schema: {},
  },
  {
    id: 'Any',
    label: { en: 'Any', zh: '任意' },
    description: { en: 'The dynamic output of a Constant node; accepted by every input.', zh: 'Constant 节点的动态输出；可接入任意输入。' },
    color: '#8b93a7',
    schema: {},
  },
  {
    id: 'WorldPos2',
    label: { en: 'World position 2D', zh: '地理坐标 2D' },
    description: { en: 'WGS84 latitude and longitude in degrees, with optional altitude in metres.', zh: 'WGS84 经纬度（度），可选海拔（米）。' },
    color: '#3fb950',
    schema: {
      type: 'object',
      required: ['lat', 'lon'],
      properties: { lat: { type: 'number' }, lon: { type: 'number' }, alt: { type: 'number' }, label: { type: 'string' } },
    },
  },
  {
    id: 'WorldPos3',
    label: { en: 'World position 3D', zh: '地理坐标 3D' },
    description: { en: 'WGS84 latitude, longitude, and altitude in metres.', zh: 'WGS84 经纬度与海拔（米）。' },
    color: '#2ea043',
    schema: {
      type: 'object',
      required: ['lat', 'lon', 'alt'],
      properties: { lat: { type: 'number' }, lon: { type: 'number' }, alt: { type: 'number' }, label: { type: 'string' } },
    },
  },
  {
    id: 'FramePos2',
    label: { en: 'Frame point', zh: '画面点' },
    description: {
      en: 'Normalized image coordinates (u right, v down, origin top-left) plus the owning picture id.',
      zh: '归一化画面坐标（u 向右、v 向下、原点左上）以及所属图片 id。',
    },
    color: '#e0af68',
    schema: {
      type: 'object',
      required: ['pictureId', 'u', 'v'],
      properties: { pictureId: { type: 'string' }, u: { type: 'number' }, v: { type: 'number' }, label: { type: 'string' } },
    },
  },
  {
    id: 'IntrinsicMatrix',
    label: { en: 'Intrinsic matrix', zh: '相机内参' },
    description: {
      en: 'Pinhole intrinsics: image size, fx/fy in pixels, principal point cx/cy.',
      zh: '针孔内参：图像尺寸、以像素计的 fx/fy、主点 cx/cy。',
    },
    color: '#f7768e',
    schema: {
      type: 'object',
      required: ['width', 'height', 'fx', 'fy', 'cx', 'cy'],
      properties: {
        width: { type: 'number' }, height: { type: 'number' },
        fx: { type: 'number' }, fy: { type: 'number' },
        cx: { type: 'number' }, cy: { type: 'number' },
        fovDeg: { type: 'number' },
      },
    },
  },
  {
    id: 'Picture',
    label: { en: 'Picture', zh: '图片' },
    description: {
      en: 'A local image resource with dimensions and optional EXIF metadata.',
      zh: '本地图片资源，包含尺寸与可选 EXIF 元数据。',
    },
    color: '#7dcfff',
    schema: {
      type: 'object',
      required: ['id', 'path', 'width', 'height'],
      properties: {
        id: { type: 'string' }, path: { type: 'string' },
        width: { type: 'number' }, height: { type: 'number' },
        mediaType: { type: 'string' }, exif: { type: 'object' },
      },
    },
  },
  {
    id: 'Time',
    label: { en: 'Time', zh: '时间' },
    description: {
      en: 'An absolute instant with the original UTC offset retained for solar calculations.',
      zh: '一个绝对时刻，并保留原始 UTC 偏移以供太阳计算。',
    },
    color: '#e0af68',
    schema: {
      type: 'object',
      required: ['iso', 'epochMs'],
      properties: { iso: { type: 'string' }, epochMs: { type: 'number' }, tzOffsetMinutes: { type: 'number' } },
    },
  },
  {
    id: 'Sun',
    label: { en: 'Solar position', zh: '太阳位置' },
    description: {
      en: 'Solar azimuth (clockwise from north), altitude, declination, and hour angle in degrees.',
      zh: '太阳方位角（自北顺时针）、高度角、赤纬与时角（度）。',
    },
    color: '#ffb86c',
    schema: {
      type: 'object',
      required: ['azimuthDeg', 'altitudeDeg'],
      properties: {
        azimuthDeg: { type: 'number' }, altitudeDeg: { type: 'number' },
        declinationDeg: { type: 'number' }, hourAngleDeg: { type: 'number' },
      },
    },
  },
  {
    id: 'ControlPoint',
    label: { en: 'Control point', zh: '控制点' },
    description: {
      en: 'A correspondence between one image point and one known world position.',
      zh: '一个画面点与一个已知地理坐标之间的对应关系。',
    },
    color: '#c0a36e',
    schema: {
      type: 'object',
      required: ['world', 'frame'],
      properties: { name: { type: 'string' }, world: { type: 'object' }, frame: { type: 'object' } },
    },
  },
  {
    id: 'CameraPose',
    label: { en: 'Camera pose', zh: '相机位姿' },
    description: {
      en: 'Estimated camera position, heading, and fit diagnostics.',
      zh: '估计的相机位置、朝向与拟合诊断。',
    },
    color: '#ff79c6',
    schema: {
      type: 'object',
      required: ['position', 'yawDeg'],
      properties: {
        position: { type: 'object' }, yawDeg: { type: 'number' },
        pitchDeg: { type: 'number' }, rollDeg: { type: 'number' },
        rmsDeg: { type: 'number' }, rmsM: { type: 'number' }, controls: { type: 'integer' },
      },
    },
  },
  {
    id: 'Bearing',
    label: { en: 'Bearing', zh: '方位' },
    description: { en: 'A compass bearing in degrees clockwise from north, with optional range.', zh: '自北顺时针的方位角（度），可选距离。' },
    color: '#9ece6a',
    schema: {
      type: 'object',
      required: ['deg'],
      properties: { deg: { type: 'number' }, rangeM: { type: 'number' } },
    },
  },
  {
    id: 'Answer',
    label: { en: 'Answer', zh: '答案' },
    description: {
      en: 'A proposed geolocation answer with an optional label and note.',
      zh: '一个建议的地理定位答案，可带标签与备注。',
    },
    color: '#3fb950',
    schema: {
      type: 'object',
      required: ['lat', 'lon'],
      properties: { lat: { type: 'number' }, lon: { type: 'number' }, alt: { type: 'number' }, label: { type: 'string' }, notes: { type: 'string' } },
    },
  },
];

/** Type ids that are always accepted by any input. */
const OPEN_TYPES = new Set(['Any', 'Json']);

/**
 * Whether an output of `from` may connect to an input of `to`.
 * @param {string} from output type id
 * @param {string} to input type id
 * @param {Map<string, object>} [extraTypes] dynamic type definitions
 */
export function isAssignable(from, to, extraTypes = new Map()) {
  if (from === to) return true;
  if (OPEN_TYPES.has(to) || OPEN_TYPES.has(from)) return true;
  if (from === 'Integer' && to === 'Number') return true;
  if (from === 'WorldPos3' && to === 'WorldPos2') return true;
  if (extraTypes.has(from) || extraTypes.has(to)) return false;
  return false;
}

/** Return the built-in type map keyed by id. */
export function builtinTypeMap() {
  return new Map(BUILTIN_TYPES.map(type => [type.id, type]));
}

/**
 * Shallow runtime validation for one declared value type.
 * Dynamic and open types accept anything; the node's own compute function owns
 * their deeper invariants.
 * @returns {string | undefined} a short violation, or undefined when valid.
 */
export function validateValue(typeId, value, dynamicTypes = new Map()) {
  if (OPEN_TYPES.has(typeId)) return undefined;
  if (dynamicTypes.has(typeId)) return undefined;
  const type = builtinTypeMap().get(typeId);
  if (type === undefined) return `unknown type ${typeId}`;
  if (value === null || typeof value !== 'object') {
    return `expected ${typeId}, got ${value === null ? 'null' : typeof value}`;
  }
  const num = key => typeof value[key] === 'number' && Number.isFinite(value[key]);
  switch (typeId) {
    case 'WorldPos2':
      return num('lat') && num('lon') && Math.abs(value.lat) <= 90 && Math.abs(value.lon) <= 180
        ? undefined : 'WorldPos2 needs lat [-90,90] and lon [-180,180]';
    case 'WorldPos3':
      return num('lat') && num('lon') && num('alt') ? undefined : 'WorldPos3 needs lat, lon, alt';
    case 'FramePos2':
      return typeof value.pictureId === 'string' && num('u') && num('v')
        && value.u >= 0 && value.u <= 1 && value.v >= 0 && value.v <= 1
        ? undefined : 'FramePos2 needs pictureId and u,v in [0,1]';
    case 'IntrinsicMatrix':
      return num('width') && num('height') && num('fx') && num('fy') && num('cx') && num('cy')
        && value.fx > 0 && value.fy > 0 ? undefined : 'IntrinsicMatrix needs positive fx,fy and a principal point';
    case 'Picture':
      return typeof value.id === 'string' && typeof value.path === 'string' && num('width') && num('height')
        ? undefined : 'Picture needs id, path, width, height';
    case 'Time':
      return typeof value.iso === 'string' && num('epochMs') ? undefined : 'Time needs iso and epochMs';
    case 'Sun':
      return num('azimuthDeg') && num('altitudeDeg') ? undefined : 'Sun needs azimuthDeg and altitudeDeg';
    case 'ControlPoint':
      return value.world && value.frame && typeof value.world === 'object' && typeof value.frame === 'object'
        ? undefined : 'ControlPoint needs world and frame';
    case 'CameraPose':
      return value.position && num('yawDeg') ? undefined : 'CameraPose needs position and yawDeg';
    case 'Bearing':
      return num('deg') ? undefined : 'Bearing needs deg';
    case 'Answer':
      return num('lat') && num('lon') ? undefined : 'Answer needs lat and lon';
    default:
      return undefined;
  }
}
