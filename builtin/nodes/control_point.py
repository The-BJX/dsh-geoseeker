"""Bind one image point to one known world position."""

from common import NodeError

MANIFEST = {
    "id": "control_point",
    "title": {"en": "Control point pair", "zh": "控制点对"},
    "description": {
        "en": "Connect one FramePos2 and one WorldPos2 to form the correspondence a resection consumes. Feed several of these into Resect.",
        "zh": "连接一个画面点与一个地理坐标，形成交会求解所需的对应关系。多个控制点输入 Resect。",
    },
    "category": "geometry",
    "inputs": [
        {"name": "frame", "type": "FramePos2", "required": True},
        {"name": "world", "type": "WorldPos2", "required": True},
    ],
    "outputs": [
        {"name": "control", "type": "ControlPoint", "description": {"en": "The named correspondence.", "zh": "命名后的对应关系。"}},
    ],
    "params": [
        {"name": "name", "type": "string", "default": "", "label": {"en": "Name", "zh": "名称"}},
    ],
    "ui": {"view": "control"},
    "docs": "A control point is valid only when the world position is the ground point at the base of the object whose pixel you picked. Pairing a rooftop coordinate with a base pixel biases the fit. Use the same picture for every frame point; the resection checks picture ids.",
}


def compute(inputs, params, context):
    frame = inputs.get("frame")
    world = inputs.get("world")
    if not isinstance(frame, dict):
        raise NodeError("Connect a FramePos2 point")
    if not isinstance(world, dict):
        raise NodeError("Connect a WorldPos2 point")
    name = str(params.get("name") or frame.get("label") or world.get("label") or "").strip()
    return {
        "control": {
            "name": name or "control",
            "frame": frame,
            "world": world,
        }
    }
