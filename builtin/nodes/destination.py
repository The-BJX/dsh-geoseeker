"""Project a position along a bearing and distance."""

from common import NodeError, destination, require_latlon

MANIFEST = {
    "id": "destination",
    "title": {"en": "Destination", "zh": "目标点"},
    "description": {
        "en": "Move from a known position along a bearing for a distance and output the reached WorldPos2.",
        "zh": "从已知坐标沿指定方位移动一段距离，输出到达的 WorldPos2。",
    },
    "category": "geometry",
    "inputs": [
        {"name": "start", "type": "WorldPos2", "required": True},
    ],
    "outputs": [
        {"name": "end", "type": "WorldPos2", "description": {"en": "The projected position.", "zh": "投影得到的坐标。"}},
    ],
    "params": [
        {"name": "bearingDeg", "type": "number", "default": 0, "min": -360, "max": 360, "step": 0.1, "label": {"en": "Bearing (deg)", "zh": "方位角（度）"}},
        {"name": "distanceM", "type": "number", "default": 1000, "min": 0, "step": 1, "label": {"en": "Distance (m)", "zh": "距离（米）"}},
    ],
    "ui": {"view": "destination"},
    "docs": "Uses a spherical forward geodesic with the WGS84 mean radius. At regional scales the error is negligible relative to image-picked landmarks. Altitude is copied from the start point.",
}


def compute(inputs, params, context):
    start = inputs.get("start")
    if not isinstance(start, dict):
        raise NodeError("Connect a WorldPos2 start point")
    require_latlon(start, "start")
    bearing = float(params.get("bearingDeg", 0) or 0)
    distance = float(params.get("distanceM", 0) or 0)
    if distance < 0:
        raise NodeError("Distance cannot be negative")
    return {"end": destination(start, bearing, distance)}
