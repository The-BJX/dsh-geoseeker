"""An absolute time value used by solar calculations."""

from common import NodeError, now_epoch_ms, parse_time, time_value

MANIFEST = {
    "id": "time",
    "title": {"en": "Time", "zh": "时间"},
    "description": {
        "en": "An ISO 8601 instant with its UTC offset retained. Solar position depends on the offset and longitude.",
        "zh": "带 UTC 偏移的 ISO 8601 时刻。太阳位置计算依赖偏移与经度。",
    },
    "category": "input",
    "inputs": [],
    "outputs": [
        {"name": "time", "type": "Time", "description": {"en": "The normalized instant.", "zh": "规范化后的时刻。"}},
    ],
    "params": [
        {
            "name": "iso",
            "type": "string",
            "default": "2025-06-21T12:00:00+02:00",
            "widget": "time",
            "label": {"en": "ISO 8601 time", "zh": "ISO 8601 时间"},
            "description": {"en": "For example 2025-06-21T12:00:00+02:00, or 2025-06-21T10:00:00Z. Leave empty to use now.", "zh": "例如 2025-06-21T12:00:00+02:00 或 2025-06-21T10:00:00Z。留空表示当前时刻。"},
        },
        {
            "name": "tzOffsetMinutes",
            "type": "number",
            "default": 120,
            "min": -840,
            "max": 840,
            "step": 15,
            "label": {"en": "UTC offset (min)", "zh": "UTC 偏移（分钟）"},
            "description": {"en": "Used when the ISO text has no offset. +120 means UTC+2.", "zh": "当 ISO 文本没有偏移时使用。+120 表示 UTC+2。"},
        },
    ],
    "ui": {"view": "time"},
    "docs": "Time keeps the original UTC offset, because the solar ephemeris needs the local civil time the photographer experienced. Use a `Z` suffix for UTC or an explicit `+hh:mm` offset. A naive ISO string uses the offset parameter. The output also includes `epochMs` and a UTC form for downstream nodes.",
}


def compute(inputs, params, context):
    iso = str(params.get("iso") or "").strip()
    offset = float(params.get("tzOffsetMinutes", 0) or 0)
    if not (-840 <= offset <= 840):
        raise NodeError("UTC offset must be between -840 and 840 minutes")
    if not iso:
        epoch = now_epoch_ms()
        return {"time": time_value(epoch, offset)}
    epoch, parsed_offset = parse_time({"iso": iso, "tzOffsetMinutes": offset}, offset)
    return {"time": time_value(epoch, parsed_offset)}
