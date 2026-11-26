"""Pick one normalized point on a picture."""

from common import NodeError

MANIFEST = {
    "id": "frame_point",
    "title": {"en": "Ground point on frame", "zh": "画面点"},
    "description": {
        "en": "Pick a pixel in the connected picture; the output is normalized (u right, v down) with the picture id.",
        "zh": "在连接的图片上取一个像素；输出归一化坐标（u 向右、v 向下）及图片 id。",
    },
    "category": "input",
    "inputs": [
        {"name": "picture", "type": "Picture", "required": True},
    ],
    "outputs": [
        {"name": "point", "type": "FramePos2", "description": {"en": "The picked frame point.", "zh": "选中的画面点。"}},
    ],
    "params": [
        {"name": "u", "type": "number", "default": 0.5, "min": 0, "max": 1, "step": 0.001, "label": {"en": "u", "zh": "u"}},
        {"name": "v", "type": "number", "default": 0.5, "min": 0, "max": 1, "step": 0.001, "label": {"en": "v", "zh": "v"}},
        {"name": "label", "type": "string", "default": "", "label": {"en": "Label", "zh": "标签"}},
    ],
    "ui": {"view": "frame_point"},
    "docs": "The editor shows the upstream Picture and lets you click a pixel. Coordinates are normalized to [0,1] with the origin at the top-left, independent of the displayed image size. The picture id travels with the point so the resection step can reject a correspondence that mixes two pictures.",
}


def compute(inputs, params, context):
    picture = inputs.get("picture")
    if not isinstance(picture, dict) or not picture.get("id"):
        raise NodeError("Connect a Picture node to this frame point")
    u = float(params.get("u", 0.5))
    v = float(params.get("v", 0.5))
    if not (0.0 <= u <= 1.0 and 0.0 <= v <= 1.0):
        raise NodeError("Frame point u,v must be inside [0,1]")
    return {
        "point": {
            "pictureId": str(picture["id"]),
            "u": u,
            "v": v,
            "label": str(params.get("label") or ""),
        }
    }
