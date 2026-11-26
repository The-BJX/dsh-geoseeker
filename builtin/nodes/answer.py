"""The graph's proposed answer: a WGS84 position with a label and a note."""

from common import NodeError

MANIFEST = {
    "id": "answer",
    "title": {"en": "Answer", "zh": "答案"},
    "description": {
        "en": "Mark one WorldPos2 as the graph's geolocation answer and carry a label or reasoning note.",
        "zh": "将一个 WorldPos2 标记为整张图的地理定位答案，并附带标签或推理备注。",
    },
    "category": "output",
    "inputs": [
        {"name": "point", "type": "WorldPos2", "required": True},
    ],
    "outputs": [
        {"name": "answer", "type": "Answer", "description": {"en": "The final answer.", "zh": "最终答案。"}},
    ],
    "params": [
        {"name": "label", "type": "string", "default": "", "label": {"en": "Label", "zh": "标签"}},
        {"name": "notes", "type": "string", "default": "", "label": {"en": "Notes", "zh": "备注"}},
    ],
    "ui": {"view": "answer"},
    "docs": "Connect a Resect position, a Map point, or any WorldPos2. The run summary lists every Answer output; the panel shows it on the map with a coordinate readout. Notes are for the human, not a substitute for documenting assumptions in the graph.",
}


def compute(inputs, params, context):
    point = inputs.get("point")
    if not isinstance(point, dict):
        raise NodeError("Connect a WorldPos2 point")
    lat = point.get("lat")
    lon = point.get("lon")
    if not isinstance(lat, (int, float)) or not isinstance(lon, (int, float)):
        raise NodeError("The answer point needs numeric lat and lon")
    return {
        "answer": {
            "lat": float(lat),
            "lon": float(lon),
            "alt": float(point.get("alt", 0) or 0),
            "label": str(params.get("label") or point.get("label") or "Answer"),
            "notes": str(params.get("notes") or ""),
        }
    }
