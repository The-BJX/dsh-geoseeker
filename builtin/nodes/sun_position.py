"""Solar azimuth and altitude for a place and instant."""

from common import NodeError, parse_time, require_latlon, solar_position

MANIFEST = {
    "id": "sun_position",
    "title": {"en": "Sun position", "zh": "太阳位置"},
    "description": {
        "en": "Compute the sun's azimuth and altitude from a time and a known position. Use it to check shadows, the horizon, or a reading of the scene.",
        "zh": "由时间与已知位置计算太阳方位角与高度角，可用于核对影子、地平线或场景判断。",
    },
    "category": "solver",
    "inputs": [
        {"name": "time", "type": "Time", "required": True},
        {"name": "place", "type": "WorldPos2", "required": True},
    ],
    "outputs": [
        {"name": "sun", "type": "Sun", "description": {"en": "Solar geometry in degrees.", "zh": "以度表示的太阳几何。"}},
    ],
    "params": [],
    "ui": {"view": "sun"},
    "docs": "Implements the NOAA solar position approximation. Azimuth is clockwise from true north; altitude is degrees above the astronomical horizon. `shadowAzimuthDeg` is the anti-solar direction, useful when a shadow or a lit facade is the only orientation cue. The accuracy is typically well under a degree for modern dates, far better than the uncertainty of a hand-picked landmark.",
}


def compute(inputs, params, context):
    time_value = inputs.get("time")
    place = inputs.get("place")
    if not isinstance(time_value, dict):
        raise NodeError("Connect a Time node")
    if not isinstance(place, dict):
        raise NodeError("Connect a WorldPos2 node")
    epoch, _ = parse_time(time_value)
    lat, lon, _ = require_latlon(place, "place")
    return {"sun": solar_position(lat, lon, epoch)}
