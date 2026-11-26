"""Intersect a group of parallel image lines at their vanishing point."""

import math

from common import NodeError

MANIFEST = {
    "id": "parallel_to_vanish",
    "title": {"en": "Parallel lines to vanishing point", "zh": "平行线求灭点"},
    "description": {
        "en": "Fit one vanishing point to two or more parallel 3D edges marked in the picture.",
        "zh": "由两条以上平行的三维边拟合一个消失点。",
    },
    "category": "geometry",
    "inputs": [
        {"name": "lines", "type": "FrameLine", "required": True, "multi": True,
         "label": {"en": "Parallel lines", "zh": "平行直线"}},
    ],
    "outputs": [
        {"name": "vanish", "type": "VanishPoint", "description": {"en": "Homogeneous vanishing point in normalized image coordinates.", "zh": "归一化画面坐标中的齐次灭点。"}},
    ],
    "params": [],
    "ui": {"view": "form"},
    "types": {
        "VanishPoint": {
            "label": {"en": "Vanishing point", "zh": "消失点"},
            "description": {
                "en": "A homogeneous image point (u,v,w) in normalized coordinates, plus the picture id. w=0 means a direction parallel to the image plane.",
                "zh": "归一化坐标中的齐次画面点 (u,v,w) 及图片 id；w=0 表示方向平行于画面。",
            },
            "color": "#ff9e64",
            "schema": {
                "type": "object",
                "required": ["pictureId", "u", "v", "w"],
                "properties": {
                    "pictureId": {"type": "string"},
                    "u": {"type": "number"},
                    "v": {"type": "number"},
                    "w": {"type": "number"},
                    "label": {"type": "string"},
                },
            },
        }
    },
    "docs": "Connect two or more FrameLine nodes that lie on parallel 3D lines. The image lines are intersected by homogeneous least squares; when the image lines are parallel to within noise the vanishing point is returned at infinity (w=0). All lines must belong to the same picture. This node replaces the implicit line grouping inside Corner intrinsics and is also useful for vanishing-point/horizon construction.",
}


def _lines(raw):
    if isinstance(raw, dict):
        return [raw]
    if isinstance(raw, list):
        return [item for item in raw if isinstance(item, dict)]
    return []


def _point(value, name):
    if not isinstance(value, dict):
        raise NodeError(f"{name} must be an object with u and v")
    try:
        u = float(value.get("u"))
        v = float(value.get("v"))
    except (TypeError, ValueError):
        raise NodeError(f"{name} needs numeric u and v")
    if not (0.0 <= u <= 1.0 and 0.0 <= v <= 1.0):
        raise NodeError(f"{name} has u,v outside [0,1]")
    return u, v


def _line_coefficients(line):
    u1, v1 = _point(line.get("p1"), "p1")
    u2, v2 = _point(line.get("p2"), "p2")
    a = v1 - v2
    b = u2 - u1
    c = u1 * v2 - u2 * v1
    norm = math.hypot(a, b)
    if norm < 1e-9:
        raise NodeError("A frame line has coincident endpoints")
    return a / norm, b / norm, c / norm


def _vanish(lines):
    saa = sum(a * a for a, _b, _c in lines)
    sab = sum(a * b for a, b, _c in lines)
    sbb = sum(b * b for _a, b, _c in lines)
    sac = sum(a * c for a, _b, c in lines)
    sbc = sum(b * c for _a, b, c in lines)
    determinant = saa * sbb - sab * sab
    if determinant > 1e-10 * max(1e-12, saa * sbb):
        u = (sab * sbc - sbb * sac) / determinant
        v = (sab * sac - saa * sbc) / determinant
        vector = [u, v, 1.0]
    else:
        first_a, first_b, _first_c = lines[0]
        norm = math.hypot(first_a, first_b)
        if norm < 1e-12:
            raise NodeError("Cannot determine a vanishing point from these lines")
        vector = [first_b / norm, -first_a / norm, 0.0]
    norm = math.sqrt(sum(value * value for value in vector))
    if norm < 1e-12:
        raise NodeError("Cannot determine a vanishing point from these lines")
    vector = [value / norm for value in vector]
    if vector[2] < -1e-12:
        vector = [-value for value in vector]
    return vector


def compute(inputs, params, context):
    lines = _lines(inputs.get("lines"))
    if len(lines) < 2:
        raise NodeError("Connect at least two parallel FrameLine nodes")
    picture_ids = {str(line.get("pictureId") or "") for line in lines}
    if len(picture_ids) > 1:
        raise NodeError("All parallel lines must come from the same picture")
    if "" in picture_ids:
        raise NodeError("A FrameLine is missing its picture id")
    coefficients = [_line_coefficients(line) for line in lines]
    u, v, w = _vanish(coefficients)
    return {
        "vanish": {
            "pictureId": picture_ids.pop(),
            "u": u,
            "v": v,
            "w": w,
        }
    }
