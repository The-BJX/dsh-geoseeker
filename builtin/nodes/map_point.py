"""A known WGS84 position picked on a map."""

from common import NodeError

MANIFEST = {
    "id": "map_point",
    "title": {"en": "Ground point on map", "zh": "地图点"},
    "description": {
        "en": "Pick a known location on a map, or type its latitude and longitude. This is the anchor for every correspondence.",
        "zh": "在地图上选取已知位置，或直接输入经纬度。它是每个对应关系的锚点。",
    },
    "category": "input",
    "inputs": [],
    "outputs": [
        {"name": "point", "type": "WorldPos2", "description": {"en": "The selected WGS84 position.", "zh": "选中的 WGS84 坐标。"}},
    ],
    "params": [
        {"name": "lat", "type": "number", "required": True, "default": 48.8584, "min": -90, "max": 90, "step": 0.000001, "label": {"en": "Latitude", "zh": "纬度"}},
        {"name": "lon", "type": "number", "required": True, "default": 2.2945, "min": -180, "max": 180, "step": 0.000001, "label": {"en": "Longitude", "zh": "经度"}},
        {"name": "alt", "type": "number", "default": 0, "step": 1, "label": {"en": "Altitude (m)", "zh": "海拔（米）"}},
        {"name": "label", "type": "string", "default": "", "label": {"en": "Label", "zh": "标签"}},
    ],
    "ui": {"view": "map_point"},
    "docs": "The map picker uses OpenStreetMap raster tiles; it still accepts typed coordinates when tiles are unavailable. Altitude is optional and defaults to zero. For a landmark, prefer the base of the structure at ground level over its roof, because the camera resection treats observed points as surface points.",
}


def compute(inputs, params, context):
    lat = float(params.get("lat"))
    lon = float(params.get("lon"))
    alt = float(params.get("alt", 0) or 0)
    if not (-90 <= lat <= 90) or not (-180 <= lon <= 180):
        raise NodeError("Latitude must be in [-90,90] and longitude in [-180,180]")
    return {"point": {"lat": lat, "lon": lon, "alt": alt, "label": str(params.get("label") or "")}}
