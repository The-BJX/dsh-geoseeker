"""Mark one straight 3D edge in the picture."""

import math

from common import NodeError

MANIFEST = {
    "id": "frame_line",
    "title": {"en": "Frame line", "zh": "画面直线"},
    "description": {
        "en": "Mark a straight 3D edge as a segment in the picture. Two parallel edges of the corner along each direction produce one vanishing point.",
        "zh": "在图片中标出一条三维直线段。墙角每个方向的两条平行边可以确定一个灭点。",
    },
    "category": "input",
    "inputs": [
        {"name": "picture", "type": "Picture", "required": True},
    ],
    "outputs": [
        {"name": "line", "type": "FrameLine", "description": {"en": "The marked segment.", "zh": "标记的线段。"}},
    ],
    "params": [
        {"name": "u1", "type": "number", "default": 0.2, "min": 0, "max": 1, "step": 0.001, "label": {"en": "Start u", "zh": "起点 u"}},
        {"name": "v1", "type": "number", "default": 0.8, "min": 0, "max": 1, "step": 0.001, "label": {"en": "Start v", "zh": "起点 v"}},
        {"name": "u2", "type": "number", "default": 0.8, "min": 0, "max": 1, "step": 0.001, "label": {"en": "End u", "zh": "终点 u"}},
        {"name": "v2", "type": "number", "default": 0.8, "min": 0, "max": 1, "step": 0.001, "label": {"en": "End v", "zh": "终点 v"}},
        {"name": "label", "type": "string", "default": "", "label": {"en": "Label", "zh": "标签"}},
    ],
    "ui": {"view": "form"},
    "types": {
        "FrameLine": {
            "label": {"en": "Frame line", "zh": "画面直线"},
            "description": {
                "en": "A straight 3D edge as a segment in normalized image coordinates, plus the owning picture id.",
                "zh": "一条三维直线在画面中的线段（归一化坐标），以及所属图片 id。",
            },
            "color": "#d7a95c",
            "schema": {
                "type": "object",
                "required": ["pictureId", "p1", "p2"],
                "properties": {
                    "pictureId": {"type": "string"},
                    "p1": {"type": "object", "properties": {"u": {"type": "number"}, "v": {"type": "number"}}},
                    "p2": {"type": "object", "properties": {"u": {"type": "number"}, "v": {"type": "number"}}},
                    "label": {"type": "string"},
                },
            },
        }
    },
    "docs": "A FrameLine is a segment, not an infinite line: the image line is reconstructed from its two normalized endpoints. Mark the two edges along one world direction as two separate FrameLine nodes and connect both to the same X (or Y, or Z) input of Corner intrinsics. The two lines must be parallel in 3D; they do not need to be close or the same length. Pick long, well-separated edges for a stable vanishing point.",
}


def compute(inputs, params, context):
    picture = inputs.get("picture")
    if not isinstance(picture, dict) or not picture.get("id"):
        raise NodeError("Connect a Picture node to this frame line")
    points = []
    for name in ("u1", "v1", "u2", "v2"):
        value = params.get(name)
        try:
            value = float(value)
        except (TypeError, ValueError):
            raise NodeError(f"{name} must be a number")
        if not (0.0 <= value <= 1.0):
            raise NodeError(f"{name} must be inside [0,1]")
        points.append(value)
    u1, v1, u2, v2 = points
    if math.hypot(u2 - u1, v2 - v1) < 1e-5:
        raise NodeError("The two endpoints of a frame line are too close")
    return {
        "line": {
            "pictureId": str(picture["id"]),
            "p1": {"u": u1, "v": v1},
            "p2": {"u": u2, "v": v2},
            "label": str(params.get("label") or ""),
        }
    }
