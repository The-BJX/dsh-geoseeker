"""Preview any intermediate value, optionally over its source picture."""

MANIFEST = {
    "id": "show",
    "title": {"en": "Show", "zh": "预览"},
    "description": {
        "en": "Display an intermediate value in the inspector and pass it through unchanged. Values can be coordinates, intrinsics, lines, horizons, vanishing points, pictures, or arbitrary JSON.",
        "zh": "在检查器中预览中间结果并原样传递。可以查看坐标、内参、直线、地平线、消失点、图片或任意 JSON。",
    },
    "category": "utility",
    "inputs": [
        {"name": "value", "type": "Any", "required": False,
         "label": {"en": "Value to inspect", "zh": "要查看的值"}},
        {"name": "picture", "type": "Picture", "required": False,
         "label": {"en": "Backdrop (optional)", "zh": "背景图片（可选）"}},
    ],
    "outputs": [
        {"name": "value", "type": "Any", "optional": True,
         "description": {"en": "The inspected value, passed through unchanged.", "zh": "被查看的值，原样传递。"}},
        {"name": "picture", "type": "Picture", "optional": True,
         "description": {"en": "A picture for the preview: the value itself when it is a Picture, otherwise the backdrop.", "zh": "预览用图片：值为 Picture 时使用它本身，否则使用背景图片。"}},
    ],
    "params": [],
    "ui": {"view": "form"},
    "docs": "Connect any output to `value` to inspect it. The inspector recognises WorldPos2/3, FramePos2, IntrinsicMatrix, FrameLine, Horizon, VanishPoint, Picture, arrays, and generic JSON. For frame-space values, connect the source Picture to `picture` to draw the value over the image. `value` is passed through, so a Show node can sit inline in a chain; `picture` is also passed through for a preview thumbnail. This node does not modify its input.",
}


def _picture_like(value):
    return (
        isinstance(value, dict)
        and isinstance(value.get("path"), str)
        and isinstance(value.get("width"), (int, float))
        and isinstance(value.get("height"), (int, float))
    )


def compute(inputs, params, context):
    value = inputs.get("value")
    backdrop = inputs.get("picture") if isinstance(inputs.get("picture"), dict) else None
    if backdrop is None and _picture_like(value):
        backdrop = value
    result = {}
    if value is not None:
        result["value"] = value
    if backdrop is not None:
        result["picture"] = backdrop
    return result
