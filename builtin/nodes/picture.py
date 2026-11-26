"""Read a local picture, its dimensions, and useful EXIF metadata."""

import hashlib
import os

from common import NodeError

MANIFEST = {
    "id": "picture",
    "title": {"en": "Picture", "zh": "图片"},
    "description": {
        "en": "Load a local image, report its size, and extract EXIF GPS, time, camera, and focal-length hints.",
        "zh": "加载本地图片，报告尺寸，并提取 EXIF 中的 GPS、时间、相机与焦距信息。",
    },
    "category": "input",
    "inputs": [],
    "outputs": [
        {"name": "picture", "type": "Picture", "description": {"en": "The image resource and metadata.", "zh": "图片资源与元数据。"}},
    ],
    "params": [
        {
            "name": "path",
            "type": "string",
            "required": True,
            "default": "",
            "widget": "image",
            "label": {"en": "Image file", "zh": "图片文件"},
            "description": {"en": "Choose an image; it is copied into the case's asset directory.", "zh": "选择图片；它会被复制到案例的资源目录。"},
        },
        {
            "name": "label",
            "type": "string",
            "default": "",
            "label": {"en": "Label", "zh": "标签"},
        },
    ],
    "ui": {"view": "picture", "outputPort": "picture"},
    "docs": "Picture reads the image with Pillow and reports `width`, `height`, `mediaType`, and an `exif` object. EXIF GPS is converted to decimal degrees when present. The file path is kept on the Picture value so the runner can reopen the pixels; the panel serves the bytes through an authenticated RPC instead of exposing a URL.",
}


def _ratio(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        try:
            return float(value.numerator) / float(value.denominator)
        except Exception:
            return None


def _gps_degrees(value, ref):
    if not isinstance(value, (tuple, list)) or len(value) < 3:
        return None
    degrees = _ratio(value[0])
    minutes = _ratio(value[1])
    seconds = _ratio(value[2])
    if degrees is None or minutes is None or seconds is None:
        return None
    result = degrees + minutes / 60.0 + seconds / 3600.0
    if isinstance(ref, str) and ref.strip().upper() in ("S", "W"):
        result = -result
    return result


def _read_exif(image):
    out = {}
    try:
        exif = image.getexif()
    except Exception:
        return out
    if not exif:
        return out
    tags = {
        271: "make",
        272: "model",
        306: "datetime",
        36867: "datetimeOriginal",
        37386: "focalLengthMm",
        41989: "focalLength35mm",
        33437: "fNumber",
        34855: "iso",
        42036: "lensModel",
    }
    for tag, key in tags.items():
        value = exif.get(tag)
        if value in (None, ""):
            continue
        if hasattr(value, "numerator"):
            value = _ratio(value)
        out[key] = value
    try:
        gps = exif.get_ifd(34853)
    except Exception:
        gps = None
    if gps:
        lat = _gps_degrees(gps.get(2), gps.get(1))
        lon = _gps_degrees(gps.get(4), gps.get(3))
        if lat is not None and lon is not None:
            out["gps"] = {"lat": lat, "lon": lon, "timestamp": gps.get(7)}
            altitude = _ratio(gps.get(6)) if gps.get(6) is not None else None
            if altitude is not None:
                out["gps"]["alt"] = altitude
    return out


def compute(inputs, params, context):
    raw_path = str(params.get("path") or "").strip()
    if not raw_path:
        raise NodeError("No picture selected. Choose an image in the Picture node.")
    path = raw_path
    if not os.path.isabs(path):
        path = os.path.join(context.get("dataRoot") or os.getcwd(), path)
    path = os.path.abspath(path)
    if not os.path.isfile(path):
        raise NodeError(f"Picture file does not exist: {path}")
    try:
        from PIL import Image
    except ImportError as error:
        raise NodeError("Pillow is required for Picture; use the bundled DSH Python runtime or install Pillow.") from error
    try:
        with Image.open(path) as image:
            width, height = image.size
            media_type = Image.MIME.get(image.format or "", "application/octet-stream")
            exif = _read_exif(image)
    except Exception as error:
        raise NodeError(f"Cannot read image {os.path.basename(path)}: {error}") from error
    stat = os.stat(path)
    digest = hashlib.sha1(f"{path.lower()}:{stat.st_size}:{int(stat.st_mtime)}".encode("utf-8")).hexdigest()[:12]
    return {
        "picture": {
            "id": digest,
            "path": path,
            "width": width,
            "height": height,
            "mediaType": media_type,
            "label": str(params.get("label") or os.path.basename(path)),
            "exif": exif,
        }
    }
