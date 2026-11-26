"""Bearing and distance between two known positions."""

from common import NodeError, haversine, initial_bearing, require_latlon

MANIFEST = {
    "id": "bearing",
    "title": {"en": "Bearing between points", "zh": "两点方位"},
    "description": {
        "en": "Report the initial compass bearing and great-circle distance from one WorldPos2 to another.",
        "zh": "计算一个 WorldPos2 到另一个的初始方位角与大圆距离。",
    },
    "category": "geometry",
    "inputs": [
        {"name": "from", "type": "WorldPos2", "required": True},
        {"name": "to", "type": "WorldPos2", "required": True},
    ],
    "outputs": [
        {"name": "bearing", "type": "Bearing", "description": {"en": "Bearing and range.", "zh": "方位与距离。"}},
    ],
    "params": [],
    "ui": {"view": "bearing"},
    "docs": "Uses the WGS84 mean radius for distance and the initial great-circle bearing at the first point. Useful for sanity-checking a map point against a known landmark, or for building a bearing-only constraint before a resection.",
}


def compute(inputs, params, context):
    start = inputs.get("from")
    end = inputs.get("to")
    if not isinstance(start, dict) or not isinstance(end, dict):
        raise NodeError("Connect both from and to WorldPos2 points")
    require_latlon(start, "from")
    require_latlon(end, "to")
    return {
        "bearing": {
            "deg": initial_bearing(start, end),
            "rangeM": haversine(start, end),
        }
    }
