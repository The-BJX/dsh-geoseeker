"""Rotate a picture so its horizon becomes horizontal, expanding the canvas."""

import hashlib
import io
import math
import os
import uuid

from PIL import Image

from common import NodeError

MANIFEST = {
    "id": "rotate_picture_to_level",
    "title": {"en": "Rotate picture to level", "zh": "旋转图片到水平"},
    "description": {
        "en": "Remove camera roll using a Horizon line. The picture keeps its scale; the canvas grows to contain the rotated frame, and K is transformed when supplied.",
        "zh": "根据地平线消除相机滚转。保持像素尺度旋转，画布扩展到容纳旋转后的画面；提供 K 时同时输出 K'。",
    },
    "category": "camera",
    "inputs": [
        {"name": "picture", "type": "Picture", "required": True,
         "label": {"en": "Picture", "zh": "图片"}},
        {"name": "horizon", "type": "Horizon", "required": True,
         "label": {"en": "Horizon", "zh": "地平线"}},
        {"name": "K", "type": "IntrinsicMatrix", "required": False,
         "label": {"en": "Camera intrinsics", "zh": "相机内参"}},
    ],
    "outputs": [
        {"name": "picture", "type": "Picture",
         "description": {"en": "The rotated picture with an expanded canvas.", "zh": "旋转并扩展画布后的图片。"}},
        {"name": "K_level", "type": "IntrinsicMatrix", "optional": True,
         "description": {"en": "Intrinsics for the rotated picture; present only when K is connected.", "zh": "旋转后图片的内参；仅在连接 K 时输出。"}},
        {"name": "diagnostics", "type": "Json",
         "description": {"en": "Applied roll, canvas size, and principal-point shift.", "zh": "施加的滚转角、画布尺寸与主点位移。"}},
    ],
    "params": [
        {"name": "background", "type": "enum", "options": ["black", "white"], "default": "black",
         "label": {"en": "Canvas fill", "zh": "画布填充"}},
    ],
    "ui": {"view": "form"},
    "docs": "The horizon line is converted from normalized to pixel coordinates. The smallest roll that makes the line horizontal is applied to the pixels without scaling. The output canvas is the bounding box of the rotated frame, so corners are filled with the selected background instead of cropping the image. When K is connected, its width and height must match the picture; fx and fy are preserved, and the principal point is rotated about the image centre into the expanded canvas. The result assumes square pixels and zero skew, like the rest of the camera pipeline. The generated JPEG is written into the case asset directory and served through the normal authenticated asset route.",
}


def _number(value, name):
    try:
        number = float(value)
    except (TypeError, ValueError):
        raise NodeError(f"{name} must be numeric")
    if not math.isfinite(number):
        raise NodeError(f"{name} must be finite")
    return number


def _picture(value):
    if not isinstance(value, dict):
        raise NodeError("Connect a Picture node")
    path = str(value.get("path") or "")
    if not path or not os.path.isfile(path):
        raise NodeError("The Picture has no readable file")
    try:
        width = int(value.get("width"))
        height = int(value.get("height"))
    except (TypeError, ValueError):
        raise NodeError("The Picture has no valid size")
    if width <= 0 or height <= 0:
        raise NodeError("The Picture has no valid size")
    return value, path, width, height


def _horizon(value):
    if not isinstance(value, dict):
        raise NodeError("Connect a Horizon node")
    return (
        str(value.get("pictureId") or ""),
        _number(value.get("a"), "horizon.a"),
        _number(value.get("b"), "horizon.b"),
        _number(value.get("c"), "horizon.c"),
    )


def _principal(value, width, height):
    if not isinstance(value, dict):
        raise NodeError("K must be an IntrinsicMatrix")
    if int(value.get("width") or 0) != width or int(value.get("height") or 0) != height:
        raise NodeError("K dimensions do not match the input picture")
    fx = _number(value.get("fx"), "K.fx")
    fy = _number(value.get("fy"), "K.fy") or fx
    if fx <= 0 or fy <= 0:
        raise NodeError("K needs positive fx and fy")
    return {
        "fx": fx,
        "fy": fy,
        "cx": _number(value.get("cx"), "K.cx"),
        "cy": _number(value.get("cy"), "K.cy"),
    }


def compute(inputs, params, context):
    picture, path, width, height = _picture(inputs.get("picture"))
    picture_id, a, b, c = _horizon(inputs.get("horizon"))
    if picture_id and picture_id != str(picture.get("id") or ""):
        raise NodeError("The horizon belongs to a different picture")

    # Normalized line a*u + b*v + c = 0 -> pixel line A*x + B*y + C = 0.
    A = a / width
    B = b / height
    C = c
    if math.hypot(A, B) < 1e-12:
        raise NodeError("The horizon is the line at infinity and has no finite roll")

    # Visual angle of the horizon direction (B,-A); a minimal rotation levels it.
    phi = math.atan2(A, B)
    phi = ((phi + math.pi / 2.0) % math.pi) - math.pi / 2.0
    alpha = -phi
    cos_alpha = math.cos(alpha)
    sin_alpha = math.sin(alpha)

    new_width = max(1, int(math.ceil(abs(width * cos_alpha) + abs(height * sin_alpha))))
    new_height = max(1, int(math.ceil(abs(width * sin_alpha) + abs(height * cos_alpha))))

    try:
        image = Image.open(path)
        image = image.convert("RGB")
    except Exception as error:
        raise NodeError(f"Cannot read the image: {error}")

    # Pillow's AFFINE data maps output (x',y') to input (x,y):
    # x = cos*x' - sin*y' + cx0, y = sin*x' + cos*y' + cy0.
    cx0 = width / 2.0 - cos_alpha * new_width / 2.0 + sin_alpha * new_height / 2.0
    cy0 = height / 2.0 - sin_alpha * new_width / 2.0 - cos_alpha * new_height / 2.0
    fill = (0, 0, 0) if str(params.get("background") or "black") != "white" else (255, 255, 255)
    try:
        rotated = image.transform(
            (new_width, new_height),
            Image.Transform.AFFINE,
            (cos_alpha, -sin_alpha, cx0, sin_alpha, cos_alpha, cy0),
            resample=Image.Resampling.BICUBIC,
            fillcolor=fill,
        )
    except Exception as error:
        raise NodeError(f"Cannot rotate the image: {error}")

    buffer = io.BytesIO()
    rotated.save(buffer, format="JPEG", quality=92, optimize=True)
    data = buffer.getvalue()
    digest = hashlib.sha1(data).hexdigest()[:12]
    case_id = str(context.get("caseId") or "generated")
    assets_dir = str(context.get("assetsDir") or "")
    if not assets_dir:
        raise NodeError("The runtime has no asset directory")
    target_dir = os.path.join(assets_dir, case_id)
    os.makedirs(target_dir, exist_ok=True)
    target = os.path.join(target_dir, f"level-{digest}-{uuid.uuid4().hex[:6]}.jpg")
    with open(target, "wb") as handle:
        handle.write(data)

    result = {
        "picture": {
            "id": digest,
            "path": target,
            "width": new_width,
            "height": new_height,
            "mediaType": "image/jpeg",
            "label": "rectified",
            "exif": {},
        },
        "diagnostics": {
            "rotationDeg": math.degrees(alpha),
            "horizonAngleDeg": math.degrees(phi),
            "originalWidth": width,
            "originalHeight": height,
            "width": new_width,
            "height": new_height,
            "expanded": new_width != width or new_height != height,
            "background": "white" if fill == (255, 255, 255) else "black",
            "kProvided": isinstance(inputs.get("K"), dict),
        },
    }

    K = inputs.get("K")
    if isinstance(K, dict):
        principal = _principal(K, width, height)
        dx = principal["cx"] - width / 2.0
        dy = principal["cy"] - height / 2.0
        cx = new_width / 2.0 + cos_alpha * dx + sin_alpha * dy
        cy = new_height / 2.0 - sin_alpha * dx + cos_alpha * dy
        result["K_level"] = {
            "width": new_width,
            "height": new_height,
            "fx": principal["fx"],
            "fy": principal["fy"],
            "cx": cx,
            "cy": cy,
            "skew": 0.0,
            "fovDeg": 2.0 * math.degrees(math.atan(new_width / (2.0 * principal["fx"]))),
            "rotationDeg": math.degrees(alpha),
        }
    return result
