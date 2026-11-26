"""Compute the horizon line from two vanishing points."""

import math

from common import NodeError

MANIFEST = {
    "id": "vanish_to_horizon",
    "title": {"en": "Two vanishing points to horizon", "zh": "两灭点求地平线"},
    "description": {
        "en": "Join two vanishing points lying on the horizon into a Horizon line.",
        "zh": "连接地平线上的两个消失点，得到地平线。",
    },
    "category": "geometry",
    "inputs": [
        {"name": "vanishA", "type": "VanishPoint", "required": True,
         "label": {"en": "First vanishing point", "zh": "第一个消失点"}},
        {"name": "vanishB", "type": "VanishPoint", "required": True,
         "label": {"en": "Second vanishing point", "zh": "第二个消失点"}},
    ],
    "outputs": [
        {"name": "horizon", "type": "Horizon", "description": {"en": "Homogeneous horizon line in normalized image coordinates.", "zh": "归一化画面坐标中的齐次地平线。"}},
    ],
    "params": [],
    "ui": {"view": "form"},
    "types": {
        "Horizon": {
            "label": {"en": "Horizon", "zh": "地平线"},
            "description": {
                "en": "A homogeneous image line (a,b,c) in normalized coordinates with a·u + b·v + c = 0, plus the picture id.",
                "zh": "归一化坐标中的齐次画面直线 (a,b,c)，满足 a·u + b·v + c = 0，并携带图片 id。",
            },
            "color": "#9ece6a",
            "schema": {
                "type": "object",
                "required": ["pictureId", "a", "b", "c"],
                "properties": {
                    "pictureId": {"type": "string"},
                    "a": {"type": "number"},
                    "b": {"type": "number"},
                    "c": {"type": "number"},
                },
            },
        }
    },
    "docs": "Connect two VanishPoint nodes whose vanishing points lie on the horizon, typically one horizontal direction and one vertical direction from parallel line groups. The two homogeneous points are joined by a cross product, producing a Horizon for Rotate picture to level. Both vanishing points must belong to the same picture. Two vanishing points determine the horizon line under a square-pixel, zero-skew pinhole camera.",
}


def _point(value, name):
    if not isinstance(value, dict):
        raise NodeError(f"{name} must be a VanishPoint")
    try:
        u = float(value.get("u"))
        v = float(value.get("v"))
        w = float(value.get("w"))
    except (TypeError, ValueError):
        raise NodeError(f"{name} needs numeric u, v and w")
    if not all(math.isfinite(number) for number in (u, v, w)) or math.hypot(u, v, w) < 1e-12:
        raise NodeError(f"{name} has an invalid homogeneous point")
    picture_id = str(value.get("pictureId") or "")
    if not picture_id:
        raise NodeError(f"{name} is missing its picture id")
    return picture_id, u, v, w


def compute(inputs, params, context):
    first_id, u1, v1, w1 = _point(inputs.get("vanishA"), "vanishA")
    second_id, u2, v2, w2 = _point(inputs.get("vanishB"), "vanishB")
    if first_id != second_id:
        raise NodeError("The two vanishing points belong to different pictures")
    a = v1 * w2 - w1 * v2
    b = w1 * u2 - u1 * w2
    c = u1 * v2 - v1 * u2
    norm = math.hypot(a, b)
    if norm < 1e-10:
        raise NodeError("The vanishing points are coincident, so they do not define a horizon")
    a /= norm
    b /= norm
    c /= norm
    if a < -1e-12 or (abs(a) <= 1e-12 and b < 0):
        a, b, c = -a, -b, -c
    return {"horizon": {"pictureId": first_id, "a": a, "b": b, "c": c}}
