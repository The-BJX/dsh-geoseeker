"""Pinhole intrinsics from three mutually perpendicular directions.

A wall corner is a trihedral frame. Mark two parallel 3D edges along each of
the three corner directions; each pair intersects at that direction's
vanishing point. The three vanishing points are images of three mutually
orthogonal directions, so their back-projected rays must be pairwise
orthogonal. With square pixels and zero skew this yields enough constraints to
recover the focal length, and optionally the principal point.
"""

import math

from common import (
    NodeError,
    require_number,
    solve_linear,
)

MANIFEST = {
    "id": "corner_intrinsics",
    "title": {"en": "Intrinsics from corner", "zh": "墙角标定内参"},
    "description": {
        "en": "Recover focal length (and optionally the principal point) from three vanishing points of a wall corner's three mutually perpendicular directions.",
        "zh": "由墙角三个互相垂直方向的灭点恢复焦距（可选主点）。",
    },
    "category": "camera",
    "inputs": [
        {"name": "picture", "type": "Picture", "required": False},
        {"name": "xVanish", "type": "VanishPoint", "required": False,
         "label": {"en": "X vanishing point", "zh": "X 方向灭点"}},
        {"name": "yVanish", "type": "VanishPoint", "required": False,
         "label": {"en": "Y vanishing point", "zh": "Y 方向灭点"}},
        {"name": "zVanish", "type": "VanishPoint", "required": False,
         "label": {"en": "Z vanishing point", "zh": "Z 方向灭点"}},
        {"name": "xLines", "type": "FrameLine", "required": False, "multi": True,
         "label": {"en": "X-direction lines", "zh": "X 方向直线"}},
        {"name": "yLines", "type": "FrameLine", "required": False, "multi": True,
         "label": {"en": "Y-direction lines", "zh": "Y 方向直线"}},
        {"name": "zLines", "type": "FrameLine", "required": False, "multi": True,
         "label": {"en": "Z-direction lines", "zh": "Z 方向直线"}},
    ],
    "outputs": [
        {"name": "K", "type": "IntrinsicMatrix", "description": {"en": "The calibrated pinhole intrinsics.", "zh": "标定后的针孔内参。"}},
        {"name": "diagnostics", "type": "Json", "description": {"en": "Vanishing points, angles, residuals, and warnings.", "zh": "灭点、夹角、残差与警告。"}},
    ],
    "params": [
        {"name": "principalPoint", "type": "enum", "options": ["center", "free"], "default": "center",
         "label": {"en": "Principal point", "zh": "主点"},
         "description": {"en": "center fixes cx,cy at the image centre and solves one focal length; free solves fx=fy=f, cx, and cy from the three orthogonality constraints.", "zh": "center 固定主点在画面中心，只解一个焦距；free 由三个正交约束同时解 fx=fy=f、cx、cy。"}},
        {"name": "fovGuessDeg", "type": "number", "default": 60, "min": 5, "max": 170, "step": 0.1,
         "label": {"en": "Initial FOV guess (deg)", "zh": "初始视场角猜测（度）"}},
        {"name": "width", "type": "number", "default": 0, "min": 0, "step": 1,
         "label": {"en": "Width override (px)", "zh": "宽度覆盖（像素）"}},
        {"name": "height", "type": "number", "default": 0, "min": 0, "step": 1,
         "label": {"en": "Height override (px)", "zh": "高度覆盖（像素）"}},
    ],
    "ui": {"view": "form"},
    "docs": "Mark a trihedral corner where three 3D directions (X, Y, Z) are mutually perpendicular. The preferred input is one VanishPoint per direction, normally from three Parallel lines to vanishing point nodes, each fitted to two or more edges parallel to that direction. Older graphs may still connect the FrameLine groups directly. The node back-projects the three vanishing points with K^-1 and solves for square-pixel intrinsic parameters. With Principal point = center, cx and cy stay at the image centre and only f is solved (usually the most stable choice). With Principal point = free, f, cx, and cy are solved from the three orthogonality constraints; this is exactly determined, so noise can move the principal point substantially. The model assumes square pixels, zero skew, no lens distortion, and that the three marked directions are truly perpendicular. Long, well-separated edges and a corner near the image centre give the most stable result.",
}


def _lines(raw):
    if isinstance(raw, dict):
        return [raw]
    if isinstance(raw, list):
        return [item for item in raw if isinstance(item, dict)]
    return []


def _point(value, name, width, height):
    if not isinstance(value, dict):
        raise NodeError(f"{name} must be an object with u and v")
    u = require_number(value.get("u"), f"{name}.u")
    v = require_number(value.get("v"), f"{name}.v")
    if not (0.0 <= u <= 1.0 and 0.0 <= v <= 1.0):
        raise NodeError(f"{name} has u,v outside [0,1]")
    return u * width, v * height


def _line_coefficients(line, width, height, axis):
    x1, y1 = _point(line.get("p1"), f"{axis}.p1", width, height)
    x2, y2 = _point(line.get("p2"), f"{axis}.p2", width, height)
    a = y1 - y2
    b = x2 - x1
    c = x1 * y2 - x2 * y1
    norm = math.hypot(a, b)
    if norm < 1e-9:
        raise NodeError(f"A {axis} line has coincident endpoints")
    return a / norm, b / norm, c / norm


def _vanish(lines, axis):
    # Homogeneous least squares for a finite intersection:
    #   [sum(a^2) sum(ab)] [u]   [-sum(ac)]
    #   [sum(ab) sum(b^2)] [v] = [-sum(bc)]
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
        # The image lines are parallel to within noise: the 3D direction is
        # parallel to the image plane, so its vanishing point is at infinity.
        # Use one line's normal; summing the normals would cancel when two
        # marked edges were drawn in opposite directions.
        first_a, first_b, _first_c = lines[0]
        norm = math.hypot(first_a, first_b)
        if norm < 1e-12:
            raise NodeError(f"Cannot determine the {axis} vanishing point from these lines")
        vector = [first_b / norm, -first_a / norm, 0.0]
    norm = math.sqrt(sum(value * value for value in vector))
    if norm < 1e-12:
        raise NodeError(f"Cannot determine the {axis} vanishing point from these lines")
    vector = [value / norm for value in vector]
    # A finite vanishing point normally has w > 0; a direction parallel to the
    # image plane has w ~ 0 and is still a valid homogeneous point.
    if vector[2] < -1e-12:
        vector = [-value for value in vector]
    for index in range(3):
        if abs(vector[index]) < 1e-15:
            vector[index] = 0.0
    return vector


def _direction(vp, focal, cx, cy):
    u, v, w = vp
    return ((u - cx * w) / focal, (v - cy * w) / focal, w)


def _cosines(vps, focal, cx, cy):
    directions = [_direction(vp, focal, cx, cy) for vp in vps]
    values = []
    for first, second in ((0, 1), (0, 2), (1, 2)):
        a = directions[first]
        b = directions[second]
        na = math.sqrt(sum(value * value for value in a))
        nb = math.sqrt(sum(value * value for value in b))
        if na < 1e-15 or nb < 1e-15:
            values.append(1.0)
            continue
        values.append(sum(a[i] * b[i] for i in range(3)) / (na * nb))
    return values


def _cost(vps, focal, cx, cy):
    return sum(value * value for value in _cosines(vps, focal, cx, cy))


def _focal_candidates(vps, cx, cy):
    candidates = []
    for first, second in ((0, 1), (0, 2), (1, 2)):
        u1, v1, w1 = vps[first]
        u2, v2, w2 = vps[second]
        if abs(w1 * w2) < 1e-14:
            continue
        numerator = (u1 - cx * w1) * (u2 - cx * w2) + (v1 - cy * w1) * (v2 - cy * w2)
        square = -numerator / (w1 * w2)
        if square > 0 and math.isfinite(square):
            candidates.append(math.sqrt(square))
    return candidates


def _solve_fixed_center(vps, width, height, fov_guess):
    cx, cy = width / 2.0, height / 2.0
    candidates = _focal_candidates(vps, cx, cy)
    initial = sorted(candidates)[len(candidates) // 2] if candidates else width / (2.0 * math.tan(math.radians(fov_guess) / 2.0))
    if not math.isfinite(initial) or initial <= 0:
        initial = width
    # Golden-section search on log(f) is robust even when one pair gives a
    # negative radicand or when all three constraints are inconsistent.
    low = math.log(max(1.0, width * 0.02))
    high = math.log(max(width * 0.04, width * 50.0))
    ratio = (math.sqrt(5.0) - 1.0) / 2.0
    a, b = low, high
    c = b - ratio * (b - a)
    d = a + ratio * (b - a)
    fc = _cost(vps, math.exp(c), cx, cy)
    fd = _cost(vps, math.exp(d), cx, cy)
    for _ in range(120):
        if fc < fd:
            b, d, fd = d, c, fc
            c = b - ratio * (b - a)
            fc = _cost(vps, math.exp(c), cx, cy)
        else:
            a, c, fc = c, d, fd
            d = a + ratio * (b - a)
            fd = _cost(vps, math.exp(d), cx, cy)
    best = math.exp((a + b) / 2.0)
    if _cost(vps, best, cx, cy) > _cost(vps, initial, cx, cy):
        best = initial
    warnings = []
    if candidates:
        spread = max(candidates) / max(1e-9, min(candidates))
        if spread > 1.25:
            warnings.append("focal candidates disagree by more than 25%; the line pairs or the corner may be inaccurate")
    if best <= width * 0.0201 or best >= width * 49.0:
        warnings.append("focal length reached the search bound; the geometry may be degenerate")
    return best, cx, cy, warnings


def _solve_free_center(vps, width, height, fov_guess):
    def refine(start, iterations=70):
        state = list(start)
        damping = 1e-3
        for _ in range(iterations):
            focal, cx, cy = math.exp(state[0]), state[1], state[2]
            values = _cosines(vps, focal, cx, cy)
            current = sum(value * value for value in values)
            jacobian = [[0.0] * 3 for _ in range(3)]
            steps = [1e-4, max(0.25, width * 0.0005), max(0.25, height * 0.0005)]
            for column in range(3):
                shifted = list(state)
                shifted[column] += steps[column]
                shifted_values = _cosines(vps, math.exp(shifted[0]), shifted[1], shifted[2])
                for row in range(3):
                    jacobian[row][column] = (shifted_values[row] - values[row]) / steps[column]
            normal = [[0.0] * 3 for _ in range(3)]
            rhs = [0.0] * 3
            for row in range(3):
                for a in range(3):
                    rhs[a] -= jacobian[row][a] * values[row]
                    for b in range(3):
                        normal[a][b] += jacobian[row][a] * jacobian[row][b]
            for index in range(3):
                normal[index][index] += damping * (1.0 + normal[index][index])
            delta = solve_linear(normal, rhs)
            if delta is None:
                damping *= 10.0
                if damping > 1e9:
                    break
                continue
            candidate = [
                state[0] + delta[0],
                min(width, max(0.0, state[1] + delta[1])),
                min(height, max(0.0, state[2] + delta[2])),
            ]
            candidate[0] = min(math.log(width * 50.0), max(math.log(max(1.0, width * 0.02)), candidate[0]))
            candidate_values = _cosines(vps, math.exp(candidate[0]), candidate[1], candidate[2])
            candidate_cost = sum(value * value for value in candidate_values)
            if candidate_cost <= current:
                state = candidate
                damping = max(1e-6, damping * 0.3)
            else:
                damping = min(1e9, damping * 10.0)
        return state

    starts = []
    base_focal = width / (2.0 * math.tan(math.radians(fov_guess) / 2.0))
    if not math.isfinite(base_focal) or base_focal <= 0:
        base_focal = width
    for focal in (base_focal, width, width * 2.0):
        for cx in (width / 2.0, width * 0.4, width * 0.6):
            for cy in (height / 2.0, height * 0.4, height * 0.6):
                starts.append([math.log(max(1.0, focal)), cx, cy])
    best = None
    best_cost = math.inf
    for start in starts:
        candidate = refine(start)
        cost = _cost(vps, math.exp(candidate[0]), candidate[1], candidate[2])
        if cost < best_cost:
            best, best_cost = candidate, cost
    best = refine(best, 120)
    focal = math.exp(best[0])
    cx, cy = best[1], best[2]
    warnings = []
    if cx <= 1e-6 or cx >= width - 1e-6 or cy <= 1e-6 or cy >= height - 1e-6:
        warnings.append("principal point reached an image boundary; free mode is ill-conditioned")
    if focal <= width * 0.0201 or focal >= width * 49.0:
        warnings.append("focal length reached the search bound; the geometry may be degenerate")
    return focal, cx, cy, warnings


def _vanish_point(value, name, width, height):
    """Convert a normalized homogeneous VanishPoint into pixel coordinates."""
    if not isinstance(value, dict):
        raise NodeError(f"{name} must be a VanishPoint")
    u = require_number(value.get("u"), f"{name}.u")
    v = require_number(value.get("v"), f"{name}.v")
    w = require_number(value.get("w"), f"{name}.w")
    picture_id = str(value.get("pictureId") or "")
    if not picture_id:
        raise NodeError(f"{name} is missing its picture id")
    vector = [u * width, v * height, w]
    norm = math.sqrt(sum(component * component for component in vector))
    if norm < 1e-12:
        raise NodeError(f"{name} is not a valid homogeneous point")
    vector = [component / norm for component in vector]
    if vector[2] < -1e-12:
        vector = [-component for component in vector]
    for index in range(3):
        if abs(vector[index]) < 1e-15:
            vector[index] = 0.0
    return picture_id, vector


def compute(inputs, params, context):
    picture = inputs.get("picture") if isinstance(inputs.get("picture"), dict) else None
    width = float(params.get("width") or 0)
    height = float(params.get("height") or 0)
    if picture:
        width = width or float(picture.get("width") or 0)
        height = height or float(picture.get("height") or 0)
    if width <= 0 or height <= 0:
        raise NodeError("Corner intrinsics need a connected Picture or width/height overrides")

    groups = {}
    vps = {}
    sources = {}
    picture_ids = set()
    for axis, vanish_key, lines_key in (
        ("x", "xVanish", "xLines"),
        ("y", "yVanish", "yLines"),
        ("z", "zVanish", "zLines"),
    ):
        raw_vanish = inputs.get(vanish_key)
        if isinstance(raw_vanish, dict):
            vanish_id, vector = _vanish_point(raw_vanish, vanish_key, width, height)
            picture_ids.add(vanish_id)
            groups[axis] = []
            vps[axis] = vector
            sources[axis] = "vanishPoint"
            continue
        raw = _lines(inputs.get(lines_key))
        if len(raw) < 2:
            raise NodeError(
                f"Connect a {vanish_key} VanishPoint, or at least two FrameLine nodes to {lines_key}"
            )
        for line in raw:
            picture_ids.add(str(line.get("pictureId") or ""))
        groups[axis] = [_line_coefficients(line, width, height, axis) for line in raw]
        sources[axis] = "frameLines"
    if len(picture_ids) > 1:
        raise NodeError("All corner inputs must come from the same picture")
    if picture and picture_ids and "" not in picture_ids and str(picture.get("id")) not in picture_ids:
        raise NodeError("The corner inputs belong to a different picture than the connected Picture")
    if "" in picture_ids:
        raise NodeError("A VanishPoint or FrameLine is missing its picture id")

    for axis in ("x", "y", "z"):
        if sources[axis] == "frameLines":
            vps[axis] = _vanish(groups[axis], axis)
    ordered = [vps["x"], vps["y"], vps["z"]]

    mode = str(params.get("principalPoint") or "center")
    if mode not in ("center", "free"):
        raise NodeError("principalPoint must be center or free")
    fov_guess = float(params.get("fovGuessDeg") or 60)
    if not (5 <= fov_guess <= 170):
        raise NodeError("Initial FOV guess must be between 5 and 170 degrees")

    if mode == "center":
        focal, cx, cy, warnings = _solve_fixed_center(ordered, width, height, fov_guess)
    else:
        focal, cx, cy, warnings = _solve_free_center(ordered, width, height, fov_guess)

    if not math.isfinite(focal) or focal <= 0:
        raise NodeError("The calibration did not produce a positive focal length")
    cosines = _cosines(ordered, focal, cx, cy)
    angles = []
    errors = []
    for value in cosines:
        clamped = max(-1.0, min(1.0, value))
        angle = math.degrees(math.acos(clamped))
        angles.append(angle)
        errors.append(abs(angle - 90.0))
    rms = math.sqrt(sum(error * error for error in errors) / len(errors))
    max_error = max(errors)

    vp_report = {}
    for axis in ("x", "y", "z"):
        u, v, w = vps[axis]
        item = {"homogeneousPixel": [u, v, w]}
        if abs(w) > 1e-9:
            item["pixel"] = [u / w, v / w]
            item["normalized"] = [u / w / width, v / w / height]
        else:
            item["atInfinity"] = True
            item["direction"] = [u, v]
        vp_report[axis] = item

    if max_error > 2.0:
        warnings.append("the three directions are not orthogonal to within 2 degrees; check the line pairs")
    if mode == "center" and (cx <= 0 or cx >= width or cy <= 0 or cy >= height):
        warnings.append("principal point is outside the image; verify the principal point mode")

    diagnostics = {
        "method": "orthogonal-vanishing-points",
        "principalPoint": mode,
        "assumes": "square pixels, zero skew, no lens distortion, three mutually perpendicular directions",
        "lineCounts": {axis: len(groups[axis]) for axis in ("x", "y", "z")},
        "inputKinds": sources,
        "vanishingPoints": vp_report,
        "anglesDeg": dict(zip(("xy", "xz", "yz"), angles)),
        "rmsDeg": rms,
        "maxAngleErrorDeg": max_error,
        "focalPx": focal,
        "principalPointPx": [cx, cy],
        "fovDeg": 2.0 * math.degrees(math.atan(width / (2.0 * focal))),
        "warnings": warnings,
    }
    return {
        "K": {
            "width": width,
            "height": height,
            "fx": focal,
            "fy": focal,
            "cx": cx,
            "cy": cy,
            "fovDeg": diagnostics["fovDeg"],
            "skew": 0.0,
            "principalPointMode": mode,
        },
        "diagnostics": diagnostics,
    }
