"""Shared math, time, and solar helpers for GeoSeeker Python nodes.

This module is copied into the writable GeoSeeker data directory. Nodes import
it with a plain ``from common import ...``; keep it free of third-party
dependencies so any Python 3.10+ interpreter can run the graph.
"""

from __future__ import annotations

import datetime as _dt
import math
import time as _time

WGS84_A = 6378137.0
WGS84_F = 1.0 / 298.257223563
WGS84_E2 = WGS84_F * (2.0 - WGS84_F)


class NodeError(Exception):
    """A user-facing computation error; the runner reports it without a traceback."""


def wrap360(value: float) -> float:
    return value % 360.0


def wrap180(value: float) -> float:
    value = (value + 180.0) % 360.0 - 180.0
    return 180.0 if value == -180.0 else value


def clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def require_number(value, name: str) -> float:
    try:
        number = float(value)
    except (TypeError, ValueError):
        raise NodeError(f'"{name}" must be a number')
    if not math.isfinite(number):
        raise NodeError(f'"{name}" must be finite')
    return number


def require_latlon(value, name: str = 'position') -> tuple[float, float, float]:
    if not isinstance(value, dict):
        raise NodeError(f'"{name}" must be a WorldPos2 object')
    lat = require_number(value.get('lat'), f'{name}.lat')
    lon = require_number(value.get('lon'), f'{name}.lon')
    alt = float(value.get('alt', 0.0) or 0.0)
    if abs(lat) > 90 or abs(lon) > 180:
        raise NodeError(f'"{name}" has an out-of-range latitude or longitude')
    return lat, lon, alt


def haversine(a: dict, b: dict) -> float:
    """Great-circle distance in metres between two lat/lon dictionaries."""
    lat1, lon1, _ = require_latlon(a, 'a')
    lat2, lon2, _ = require_latlon(b, 'b')
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = p2 - p1
    dl = math.radians(lon2 - lon1)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2.0 * 6371008.8 * math.asin(math.sqrt(clamp(h, 0.0, 1.0)))


def initial_bearing(a: dict, b: dict) -> float:
    """Initial great-circle bearing from a to b, degrees clockwise from north."""
    lat1, lon1, _ = require_latlon(a, 'a')
    lat2, lon2, _ = require_latlon(b, 'b')
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dl = math.radians(lon2 - lon1)
    y = math.sin(dl) * math.cos(p2)
    x = math.cos(p1) * math.sin(p2) - math.sin(p1) * math.cos(p2) * math.cos(dl)
    return wrap360(math.degrees(math.atan2(y, x)))


def destination(start: dict, bearing_deg: float, distance_m: float) -> dict:
    """Point reached from start along a compass bearing for a distance."""
    lat, lon, alt = require_latlon(start, 'start')
    distance = require_number(distance_m, 'distanceM')
    bearing = math.radians(require_number(bearing_deg, 'bearingDeg'))
    p1, l1 = math.radians(lat), math.radians(lon)
    d = distance / 6371008.8
    p2 = math.asin(math.sin(p1) * math.cos(d) + math.cos(p1) * math.sin(d) * math.cos(bearing))
    l2 = l1 + math.atan2(
        math.sin(bearing) * math.sin(d) * math.cos(p1),
        math.cos(d) - math.sin(p1) * math.sin(p2),
    )
    return {
        'lat': math.degrees(p2),
        'lon': wrap180(math.degrees(l2)),
        'alt': alt,
        'label': start.get('label', '') if isinstance(start, dict) else '',
    }


# ---------------------------------------------------------------------------
# Ellipsoid / local tangent-plane conversions
# ---------------------------------------------------------------------------

def llh_to_ecef(lat: float, lon: float, alt: float = 0.0) -> tuple[float, float, float]:
    phi = math.radians(lat)
    lam = math.radians(lon)
    sin_phi = math.sin(phi)
    n = WGS84_A / math.sqrt(1.0 - WGS84_E2 * sin_phi * sin_phi)
    return (
        (n + alt) * math.cos(phi) * math.cos(lam),
        (n + alt) * math.cos(phi) * math.sin(lam),
        (n * (1.0 - WGS84_E2) + alt) * sin_phi,
    )


def ecef_to_llh(x: float, y: float, z: float) -> tuple[float, float, float]:
    lon = math.atan2(y, x)
    p = math.hypot(x, y)
    if p < 1e-9:
        return (90.0 if z >= 0 else -90.0), 0.0, abs(z) - WGS84_A * (1.0 - WGS84_F)
    phi = math.atan2(z, p * (1.0 - WGS84_E2))
    alt = 0.0
    for _ in range(8):
        sin_phi = math.sin(phi)
        n = WGS84_A / math.sqrt(1.0 - WGS84_E2 * sin_phi * sin_phi)
        alt = p / math.cos(phi) - n
        phi = math.atan2(z, p * (1.0 - WGS84_E2 * n / (n + alt)))
    return math.degrees(phi), wrap180(math.degrees(lon)), alt


def enu_from_llh(origin: dict, point: dict) -> tuple[float, float, float]:
    lat0, lon0, alt0 = require_latlon(origin, 'origin')
    lat, lon, alt = require_latlon(point, 'point')
    x0, y0, z0 = llh_to_ecef(lat0, lon0, alt0)
    x1, y1, z1 = llh_to_ecef(lat, lon, alt)
    dx, dy, dz = x1 - x0, y1 - y0, z1 - z0
    phi, lam = math.radians(lat0), math.radians(lon0)
    return (
        -math.sin(lam) * dx + math.cos(lam) * dy,
        -math.sin(phi) * math.cos(lam) * dx - math.sin(phi) * math.sin(lam) * dy + math.cos(phi) * dz,
        math.cos(phi) * math.cos(lam) * dx + math.cos(phi) * math.sin(lam) * dy + math.sin(phi) * dz,
    )


def llh_from_enu(origin: dict, east: float, north: float, up: float = 0.0) -> dict:
    lat0, lon0, alt0 = require_latlon(origin, 'origin')
    x0, y0, z0 = llh_to_ecef(lat0, lon0, alt0)
    phi, lam = math.radians(lat0), math.radians(lon0)
    dx = -math.sin(lam) * east - math.sin(phi) * math.cos(lam) * north + math.cos(phi) * math.cos(lam) * up
    dy = math.cos(lam) * east - math.sin(phi) * math.sin(lam) * north + math.cos(phi) * math.sin(lam) * up
    dz = math.cos(phi) * north + math.sin(phi) * up
    lat, lon, alt = ecef_to_llh(x0 + dx, y0 + dy, z0 + dz)
    return {'lat': lat, 'lon': lon, 'alt': alt}


def solve_linear(matrix: list[list[float]], vector: list[float]) -> list[float] | None:
    """Solve a small dense system with partial-pivot Gaussian elimination."""
    n = len(vector)
    a = [list(row) + [vector[i]] for i, row in enumerate(matrix)]
    for col in range(n):
        pivot = max(range(col, n), key=lambda row: abs(a[row][col]))
        if abs(a[pivot][col]) < 1e-12:
            return None
        if pivot != col:
            a[col], a[pivot] = a[pivot], a[col]
        scale = a[col][col]
        for row in range(col + 1, n):
            factor = a[row][col] / scale
            if factor == 0.0:
                continue
            for k in range(col, n + 1):
                a[row][k] -= factor * a[col][k]
    solution = [0.0] * n
    for row in range(n - 1, -1, -1):
        total = a[row][n] - sum(a[row][k] * solution[k] for k in range(row + 1, n))
        solution[row] = total / a[row][row]
    return solution


# ---------------------------------------------------------------------------
# Time values and solar position (NOAA formulation)
# ---------------------------------------------------------------------------

def parse_time(value, fallback_offset_minutes: float | None = None) -> tuple[int, float]:
    """Return (epoch milliseconds, UTC offset minutes) for a Time value."""
    if not isinstance(value, dict):
        raise NodeError('"time" must be a Time object')
    offset = value.get('tzOffsetMinutes')
    offset = float(offset) if offset is not None else fallback_offset_minutes
    if isinstance(value.get('epochMs'), (int, float)):
        epoch = int(value['epochMs'])
        if offset is None:
            offset = 0.0
        return epoch, float(offset)
    raw = value.get('iso')
    if not isinstance(raw, str) or not raw.strip():
        raise NodeError('"time.iso" is empty')
    text = raw.strip()
    if text.endswith('Z'):
        text = text[:-1] + '+00:00'
    try:
        parsed = _dt.datetime.fromisoformat(text)
    except ValueError:
        raise NodeError(f'cannot parse time {raw!r}; use ISO 8601, for example 2025-06-21T12:00:00+02:00')
    if parsed.tzinfo is None:
        if offset is None:
            offset = 0.0
        parsed = parsed.replace(tzinfo=_dt.timezone(_dt.timedelta(minutes=offset)))
    else:
        offset = parsed.utcoffset().total_seconds() / 60.0
    return int(parsed.timestamp() * 1000), float(offset)


def time_value(epoch_ms: int, offset_minutes: float | None = None) -> dict:
    offset = 0.0 if offset_minutes is None else float(offset_minutes)
    tz = _dt.timezone(_dt.timedelta(minutes=offset))
    moment = _dt.datetime.fromtimestamp(epoch_ms / 1000.0, tz)
    return {
        'iso': moment.isoformat(timespec='seconds'),
        'epochMs': int(epoch_ms),
        'tzOffsetMinutes': offset,
        'utcIso': _dt.datetime.fromtimestamp(epoch_ms / 1000.0, _dt.timezone.utc).isoformat(timespec='seconds'),
    }


def solar_position(lat: float, lon: float, epoch_ms: int) -> dict:
    """NOAA solar position: azimuth clockwise from north and altitude in degrees."""
    jd = epoch_ms / 86400000.0 + 2440587.5
    t = (jd - 2451545.0) / 36525.0
    l0 = (280.46646 + t * (36000.76983 + 0.0003032 * t)) % 360.0
    m = 357.52911 + t * (35999.05029 - 0.0001537 * t)
    e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t)
    c = (math.sin(math.radians(m)) * (1.914602 - t * (0.004817 + 0.000014 * t))
         + math.sin(math.radians(2.0 * m)) * (0.019993 - 0.000101 * t)
         + math.sin(math.radians(3.0 * m)) * 0.000289)
    true_long = l0 + c
    omega = 125.04 - 1934.136 * t
    app_long = true_long - 0.00569 - 0.00478 * math.sin(math.radians(omega))
    eps0 = 23.0 + (26.0 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60.0) / 60.0
    eps = eps0 + 0.00256 * math.cos(math.radians(omega))
    decl = math.degrees(math.asin(math.sin(math.radians(eps)) * math.sin(math.radians(app_long))))
    y = math.tan(math.radians(eps / 2.0)) ** 2
    eq_time = 4.0 * math.degrees(
        y * math.sin(2.0 * math.radians(l0))
        - 2.0 * e * math.sin(math.radians(m))
        + 4.0 * e * y * math.sin(math.radians(m)) * math.cos(2.0 * math.radians(l0))
        - 0.5 * y * y * math.sin(4.0 * math.radians(l0))
        - 1.25 * e * e * math.sin(2.0 * math.radians(m))
    )
    minutes_utc = (epoch_ms / 60000.0) % 1440.0
    true_solar_minutes = (minutes_utc + eq_time + 4.0 * lon) % 1440.0
    hour_angle = true_solar_minutes / 4.0 - 180.0
    lat_r = math.radians(lat)
    decl_r = math.radians(decl)
    ha_r = math.radians(hour_angle)
    cos_zenith = clamp(
        math.sin(lat_r) * math.sin(decl_r) + math.cos(lat_r) * math.cos(decl_r) * math.cos(ha_r),
        -1.0,
        1.0,
    )
    zenith = math.degrees(math.acos(cos_zenith))
    altitude = 90.0 - zenith
    denom = math.cos(lat_r) * math.sin(math.radians(zenith))
    if abs(denom) < 1e-9:
        azimuth = 180.0
    else:
        cos_az = clamp((math.sin(lat_r) * cos_zenith - math.sin(decl_r)) / denom, -1.0, 1.0)
        azimuth = math.degrees(math.acos(cos_az))
        if hour_angle > 0:
            azimuth = (azimuth + 180.0) % 360.0
        else:
            azimuth = (540.0 - azimuth) % 360.0
    return {
        'azimuthDeg': wrap360(azimuth),
        'altitudeDeg': altitude,
        'declinationDeg': decl,
        'hourAngleDeg': hour_angle,
        'equationOfTimeMinutes': eq_time,
        'shadowAzimuthDeg': wrap360(azimuth + 180.0),
        'epochMs': int(epoch_ms),
    }


def now_epoch_ms() -> int:
    return int(_time.time() * 1000)
