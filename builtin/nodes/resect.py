"""Two-dimensional camera resection from image bearings to known landmarks.

Model: a level pinhole camera with no roll, no lens distortion, and a known
horizontal focal length. Each control point contributes one bearing equation

    bearing(world_i, camera) = yaw + atan((u_i*W - cx) / fx)

With three or more control points the camera position (E, N) and the optical
axis yaw are over-determined and solved by damped Gauss-Newton. With a known
yaw two control points are enough. This is deliberately smaller than a full 3D
PnP: geoguessing usually has ground landmarks and no accurate camera height,
and the extra parameters would be unobservable.
"""

import math

from common import (
    NodeError,
    enu_from_llh,
    llh_from_enu,
    require_latlon,
    require_number,
    solve_linear,
    wrap180,
    wrap360,
)

MANIFEST = {
    "id": "resect",
    "title": {"en": "Resect camera", "zh": "相机交会"},
    "description": {
        "en": "Estimate camera latitude/longitude and optical-axis heading from three or more landmark bearings (two when the heading is known).",
        "zh": "由三个及以上地标方位（已知朝向时两个）估计相机经纬度与光轴朝向。",
    },
    "category": "solver",
    "inputs": [
        {"name": "K", "type": "IntrinsicMatrix", "required": True},
        {"name": "controls", "type": "ControlPoint", "required": True, "multi": True,
         "label": {"en": "Control points", "zh": "控制点"}},
    ],
    "outputs": [
        {"name": "position", "type": "WorldPos2", "description": {"en": "Estimated camera position.", "zh": "估计的相机位置。"}},
        {"name": "pose", "type": "CameraPose", "description": {"en": "Camera position and heading with fit diagnostics.", "zh": "相机位置、朝向与拟合诊断。"}},
        {"name": "residual", "type": "Json", "description": {"en": "Per-control residuals and covariance diagnostics.", "zh": "各控制点残差与协方差诊断。"}},
    ],
    "params": [
        {"name": "useKnownYaw", "type": "boolean", "default": False, "label": {"en": "Known heading", "zh": "已知朝向"}},
        {"name": "knownYawDeg", "type": "number", "default": 0, "min": -360, "max": 360, "step": 0.1, "label": {"en": "Optical-axis yaw (deg)", "zh": "光轴朝向（度）"}, "description": {"en": "Bearing of the image centre, clockwise from north.", "zh": "画面中心自北顺时针的方位角。"}},
        {"name": "altitude", "type": "number", "default": 0, "step": 1, "label": {"en": "Camera altitude (m)", "zh": "相机海拔（米）"}},
    ],
    "ui": {"view": "resect"},
    "docs": "Resect is a planar bearing resection. Connect three or more Control point pairs to solve position and heading, or two plus a known heading. The camera is assumed level, with no roll and no distortion; pick the base of each landmark, not its roof. A large `rmsDeg` means the correspondences disagree: a wrong map point, a mixed picture, or a severely tilted camera. Exactly three controls have no redundancy, so inspect the residual carefully. The local grid is a WGS84 tangent plane around the centroid of the controls; the result is converted back to WGS84.",
}


def _wrap_rad(value):
    return (value + math.pi) % (2.0 * math.pi) - math.pi


def _circular_mean(values):
    sin_sum = sum(math.sin(value) for value in values)
    cos_sum = sum(math.cos(value) for value in values)
    if abs(sin_sum) < 1e-15 and abs(cos_sum) < 1e-15:
        return values[0] if values else 0.0
    return math.atan2(sin_sum, cos_sum)


def _controls(raw):
    if isinstance(raw, dict):
        return [raw]
    if not isinstance(raw, list):
        return []
    return [item for item in raw if isinstance(item, dict)]


def _prepare(controls, K, known_yaw_deg, use_known_yaw):
    width = require_number(K.get("width"), "K.width")
    height = require_number(K.get("height"), "K.height")
    fx = require_number(K.get("fx"), "K.fx")
    cx = require_number(K.get("cx"), "K.cx")
    if fx <= 0 or width <= 0 or height <= 0:
        raise NodeError("Intrinsics need positive width, height, and fx")
    points = []
    pictures = set()
    for index, control in enumerate(controls):
        frame = control.get("frame")
        world = control.get("world")
        if not isinstance(frame, dict) or not isinstance(world, dict):
            raise NodeError(f"control point {index + 1} is missing frame or world")
        u = require_number(frame.get("u"), "frame.u")
        v = require_number(frame.get("v"), "frame.v")
        if not (0.0 <= u <= 1.0 and 0.0 <= v <= 1.0):
            raise NodeError(f"control point {index + 1} has u,v outside [0,1]")
        pictures.add(str(frame.get("pictureId") or ""))
        lat, lon, alt = require_latlon(world, "world")
        theta = math.atan2(u * width - cx, fx)
        points.append({
            "name": str(control.get("name") or f"control {index + 1}"),
            "lat": lat,
            "lon": lon,
            "alt": alt,
            "theta": theta,
            "u": u,
            "v": v,
        })
    if len(pictures) > 1:
        raise NodeError("control points come from different pictures; use one picture per resection")
    if use_known_yaw:
        if len(points) < 2:
            raise NodeError("a known heading needs at least two control points")
        yaw = math.radians(wrap360(known_yaw_deg))
    else:
        if len(points) < 3:
            raise NodeError("an unknown heading needs at least three control points (or enable Known heading)")
        yaw = None
    lat0 = sum(point["lat"] for point in points) / len(points)
    lon0 = sum(point["lon"] for point in points) / len(points)
    origin = {"lat": lat0, "lon": lon0, "alt": 0.0}
    for point in points:
        east, north, up = enu_from_llh(origin, point)
        point["east"] = east
        point["north"] = north
        point["up"] = up
    return points, origin, width, height, yaw


def _fit(points, use_known_yaw, known_yaw):
    east0 = sum(point["east"] for point in points) / len(points)
    north0 = sum(point["north"] for point in points) / len(points)
    free = [0, 1] if use_known_yaw else [0, 1, 2]
    median_range = sorted(
        math.hypot(point["east"] - east0, point["north"] - north0) for point in points
    )[len(points) // 2]

    def residuals(current):
        east, north, yaw = current
        values = []
        for point in points:
            predicted = math.atan2(point["east"] - east, point["north"] - north)
            values.append(_wrap_rad(predicted - (yaw + point["theta"])))
        return values

    def weights_for(values):
        ordered = sorted(abs(value) for value in values)
        median = ordered[len(ordered) // 2] if ordered else 0.0
        scale = max(math.radians(0.15), median * 1.4826)
        return [1.0 / math.sqrt(1.0 + (value / scale) ** 2) for value in values], scale

    def cost(values, weights):
        return sum(weight * value * value for weight, value in zip(weights, values))

    def score(values):
        ordered = sorted(abs(value) for value in values)
        return ordered[len(ordered) // 2]

    def yaw_at(east, north):
        implied = []
        for point in points:
            bearing = math.atan2(point["east"] - east, point["north"] - north)
            implied.append(_wrap_rad(bearing - point["theta"]))
        return _circular_mean(implied)

    def iterate(start, iterations):
        state = list(start)
        damping = 1e-3
        for _ in range(iterations):
            values = residuals(state)
            weights, _ = weights_for(values)
            current_cost = cost(values, weights)
            jacobian = [[0.0] * len(free) for _ in points]
            epsilons = [0.5, 0.5, 1e-5]
            for column, index in enumerate(free):
                step = epsilons[index]
                shifted = list(state)
                shifted[index] += step
                shifted_values = residuals(shifted)
                for row in range(len(points)):
                    jacobian[row][column] = (shifted_values[row] - values[row]) / step
            normal = [[0.0] * len(free) for _ in range(len(free))]
            rhs = [0.0] * len(free)
            for row in range(len(points)):
                weight = weights[row]
                for a in range(len(free)):
                    rhs[a] -= weight * jacobian[row][a] * values[row]
                    for b in range(len(free)):
                        normal[a][b] += weight * jacobian[row][a] * jacobian[row][b]
            for index in range(len(free)):
                normal[index][index] += damping * (1.0 + normal[index][index])
            step = solve_linear(normal, rhs)
            if step is None:
                damping *= 10.0
                if damping > 1e8:
                    break
                continue
            step = [max(-500.0, min(500.0, value)) for value in step[:2]] + (
                [max(-math.radians(10), min(math.radians(10), step[2]))] if len(step) > 2 else []
            )
            candidate = list(state)
            for column, index in enumerate(free):
                candidate[index] += step[column]
            candidate_values = residuals(candidate)
            candidate_weights, _ = weights_for(candidate_values)
            if cost(candidate_values, candidate_weights) <= current_cost:
                state = candidate
                damping = max(1e-6, damping * 0.3)
            else:
                damping = min(1e9, damping * 10.0)
        return state

    # A camera inside a tight landmark cluster is a local minimum, so seed a
    # coarse global grid plus an anti-mean ray and a ring, then refine only the
    # most promising few seeds.
    starts = []
    mean_east = sum(point["east"] - east0 for point in points)
    mean_north = sum(point["north"] - north0 for point in points)
    mean_bearing = math.atan2(mean_east, mean_north)
    for distance_factor in (0.5, 1.0, 2.0, 4.0):
        distance = max(50.0, median_range * distance_factor)
        for offset in (0.0, math.radians(25), math.radians(-25)):
            direction = mean_bearing + math.pi + offset
            east = east0 + distance * math.sin(direction)
            north = north0 + distance * math.cos(direction)
            starts.append([east, north, known_yaw if use_known_yaw else yaw_at(east, north)])
    for index in range(8):
        direction = 2.0 * math.pi * index / 8.0
        east = east0 + median_range * math.sin(direction)
        north = north0 + median_range * math.cos(direction)
        starts.append([east, north, known_yaw if use_known_yaw else yaw_at(east, north)])

    # Coarse grid over the bounding box expanded past the landmarks. The camera
    # is often outside the constellation; this keeps the coarse search from
    # locking onto the centroid.
    min_east = min(point["east"] for point in points)
    max_east = max(point["east"] for point in points)
    min_north = min(point["north"] for point in points)
    max_north = max(point["north"] for point in points)
    expand = max(100.0, (max_east - min_east), (max_north - min_north), median_range * 2.0)
    step = max(50.0, expand / 16.0)
    east = min_east - expand
    while east <= max_east + expand:
        north = min_north - expand
        while north <= max_north + expand:
            starts.append([east, north, known_yaw if use_known_yaw else yaw_at(east, north)])
            north += step
        east += step

    starts.sort(key=lambda start: score(residuals(start)))
    best = None
    best_score = math.inf
    for start in starts[:8]:
        refined = iterate(start, 40)
        candidate_score = score(residuals(refined))
        if candidate_score < best_score:
            best = refined
            best_score = candidate_score
    state = iterate(best, 100)
    return state, free, residuals, weights_for, cost


def compute(inputs, params, context):
    K = inputs.get("K")
    if not isinstance(K, dict):
        raise NodeError("Connect a Camera intrinsics node")
    controls = _controls(inputs.get("controls"))
    use_known_yaw = bool(params.get("useKnownYaw"))
    known_yaw = float(params.get("knownYawDeg", 0) or 0)
    points, origin, width, height, initial_yaw = _prepare(controls, K, known_yaw, use_known_yaw)
    state, free, residuals, weights_for, cost = _fit(points, use_known_yaw, initial_yaw or 0.0)
    east, north, yaw = state
    final_values = residuals(state)
    weights, scale = weights_for(final_values)
    n = len(points)
    dof = max(1, n - len(free))
    sigma2 = sum(weight * value * value for weight, value in zip(weights, final_values)) / dof
    # Approximate covariance from the weighted normal matrix at the solution.
    jacobian = [[0.0] * len(free) for _ in points]
    epsilons = [0.5, 0.5, 1e-5]
    for column, index in enumerate(free):
        step = epsilons[index]
        shifted = list(state)
        shifted[index] += step
        shifted_values = residuals(shifted)
        for row in range(n):
            jacobian[row][column] = (shifted_values[row] - final_values[row]) / step
    normal = [[0.0] * len(free) for _ in range(len(free))]
    for row in range(n):
        for a in range(len(free)):
            for b in range(len(free)):
                normal[a][b] += weights[row] * jacobian[row][a] * jacobian[row][b]
    covariance = [[0.0] * len(free) for _ in range(len(free))]
    for column in range(len(free)):
        unit = [1.0 if index == column else 0.0 for index in range(len(free))]
        solution = solve_linear([row[:] for row in normal], unit)
        if solution is not None:
            for row in range(len(free)):
                covariance[row][column] = solution[row] * sigma2
    rms_deg = math.degrees(math.sqrt(sum(value * value for value in final_values) / n))
    rms_m = math.sqrt(max(0.0, covariance[0][0] + covariance[1][1])) if covariance else 0.0
    altitude = float(params.get("altitude", 0) or 0)
    if altitude == 0.0:
        altitude = sum(point["alt"] for point in points) / n
    position = llh_from_enu(origin, east, north, altitude)
    position["alt"] = altitude
    position["label"] = f"resected camera ({n} controls)"
    yaw_deg = wrap360(math.degrees(yaw))
    per_control = []
    for point, value in zip(points, final_values):
        per_control.append({
            "name": point["name"],
            "residualDeg": math.degrees(value),
            "bearingDeg": wrap360(math.degrees(math.atan2(point["east"] - east, point["north"] - north))),
        })
    diagnostics = []
    if n == 3 and not use_known_yaw:
        diagnostics.append("exactly determined: 3 controls, 3 unknowns; the residual cannot detect an outlier")
    if rms_deg > 2.0:
        diagnostics.append("large RMS: check map points, picture ids, and camera level")
    if rms_m > 500.0:
        diagnostics.append("wide position covariance: the landmarks may be nearly collinear from the camera")
    return {
        "position": position,
        "pose": {
            "position": position,
            "yawDeg": yaw_deg,
            "pitchDeg": 0.0,
            "rollDeg": 0.0,
            "rmsDeg": rms_deg,
            "rmsM": rms_m,
            "controls": n,
            "knownYaw": use_known_yaw,
            "sigmaDeg": math.degrees(math.sqrt(max(0.0, sigma2))),
        },
        "residual": {
            "rmsDeg": rms_deg,
            "rmsM": rms_m,
            "perControl": per_control,
            "covariance": covariance,
            "diagnostics": diagnostics,
            "assumptions": "level pinhole camera, no roll or lens distortion, ground-level landmark points",
        },
    }
