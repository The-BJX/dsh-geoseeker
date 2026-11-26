"""Pinhole camera intrinsics from an image size and a field of view."""

import math

from common import NodeError

MANIFEST = {
    "id": "intrinsics",
    "title": {"en": "Camera intrinsics", "zh": "相机内参"},
    "description": {
        "en": "Build a pinhole intrinsic matrix from the picture size and either a horizontal field of view or explicit focal lengths.",
        "zh": "由图片尺寸与水平视场角（或显式焦距）构建针孔相机内参矩阵。",
    },
    "category": "camera",
    "inputs": [
        {"name": "picture", "type": "Picture", "required": False},
    ],
    "outputs": [
        {"name": "K", "type": "IntrinsicMatrix", "description": {"en": "The pinhole intrinsics.", "zh": "针孔内参。"}},
    ],
    "params": [
        {"name": "mode", "type": "enum", "options": ["fov", "manual"], "default": "fov", "label": {"en": "Mode", "zh": "模式"}},
        {"name": "fovDeg", "type": "number", "default": 60, "min": 5, "max": 170, "step": 0.1, "label": {"en": "Horizontal FOV (deg)", "zh": "水平视场角（度）"}, "description": {"en": "Used when mode is fov. A typical phone main camera is about 65–70°.", "zh": "mode=fov 时使用。常见手机主摄约为 65–70°。"}},
        {"name": "fx", "type": "number", "default": 0, "min": 0, "step": 1, "label": {"en": "fx (px)", "zh": "fx（像素）"}},
        {"name": "fy", "type": "number", "default": 0, "min": 0, "step": 1, "label": {"en": "fy (px)", "zh": "fy（像素）"}},
        {"name": "cx", "type": "number", "default": 0, "step": 1, "label": {"en": "cx (px)", "zh": "cx（像素）"}},
        {"name": "cy", "type": "number", "default": 0, "step": 1, "label": {"en": "cy (px)", "zh": "cy（像素）"}},
        {"name": "width", "type": "number", "default": 0, "min": 0, "step": 1, "label": {"en": "Width override (px)", "zh": "宽度覆盖（像素）"}},
        {"name": "height", "type": "number", "default": 0, "min": 0, "step": 1, "label": {"en": "Height override (px)", "zh": "高度覆盖（像素）"}},
    ],
    "ui": {"view": "intrinsics"},
    "docs": "The default assumes square pixels, a principal point at the image centre, and no skew or lens distortion. A field of view is horizontal. If the picture's EXIF reports a 35 mm-equivalent focal length, a rough horizontal FOV is `2*atan(36/(2*f35))`; prefer a known value when one exists. The resection node currently ignores vertical image coordinates beyond the horizontal bearing, so fx is the most important number here.",
}


def compute(inputs, params, context):
    picture = inputs.get("picture") if isinstance(inputs.get("picture"), dict) else None
    width = float(params.get("width") or 0)
    height = float(params.get("height") or 0)
    if picture:
        width = width or float(picture.get("width") or 0)
        height = height or float(picture.get("height") or 0)
    if width <= 0 or height <= 0:
        raise NodeError("Intrinsics need a picture (or width and height overrides)")
    mode = str(params.get("mode") or "fov")
    if mode == "manual":
        fx = float(params.get("fx") or 0)
        fy = float(params.get("fy") or 0) or fx
        if fx <= 0 or fy <= 0:
            raise NodeError("Manual intrinsics need positive fx and fy")
        fov = 2.0 * math.degrees(math.atan(width / (2.0 * fx)))
    else:
        fov = float(params.get("fovDeg") or 60)
        if not (0 < fov < 180):
            raise NodeError("Horizontal FOV must be between 0 and 180 degrees")
        fx = width / (2.0 * math.tan(math.radians(fov) / 2.0))
        fy = fx
    cx = float(params.get("cx") or 0) or width / 2.0
    cy = float(params.get("cy") or 0) or height / 2.0
    return {
        "K": {
            "width": width,
            "height": height,
            "fx": fx,
            "fy": fy,
            "cx": cx,
            "cy": cy,
            "fovDeg": fov,
            "skew": 0.0,
        }
    }
