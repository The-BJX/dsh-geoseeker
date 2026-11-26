"""Geometry checks for vanishing point, horizon, and picture-level nodes."""

import math
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "builtin"))
sys.path.insert(0, os.path.join(ROOT, "builtin", "nodes"))

import parallel_to_vanish
import vanish_to_horizon
import rotate_picture_to_level


def assert_close(actual, expected, tolerance, label):
    if abs(actual - expected) > tolerance:
        raise AssertionError(f"{label}: {actual} != {expected}")


def line_for(p1, p2, picture_id="p"):
    return {"pictureId": picture_id, "p1": {"u": p1[0], "v": p1[1]}, "p2": {"u": p2[0], "v": p2[1]}}


def main():
    test_dir = os.path.join(os.environ.get("DSH_HOME", ROOT), "geoseeker", ".level-test")
    os.makedirs(test_dir, exist_ok=True)
    image_path = os.path.join(test_dir, "level.png")
    image = Image.new("RGB", (1000, 600), "white")
    image.save(image_path)

    # Two image lines that meet at pixel (1200, 300): normalized (1.2, 0.5).
    lines = [
        line_for((0.0, 0.05), (1.0, 0.425)),
        line_for((0.0, 0.95), (1.0, 0.575)),
    ]
    vanish = parallel_to_vanish.compute({"lines": lines}, {}, {})["vanish"]
    assert_close(vanish["u"] / vanish["w"], 1.2, 1e-9, "vanish u")
    assert_close(vanish["v"] / vanish["w"], 0.5, 1e-9, "vanish v")

    second = {"pictureId": "p", "u": 0.5, "v": 1.8, "w": 1.0}
    horizon = vanish_to_horizon.compute({"vanishA": vanish, "vanishB": second}, {}, {})["horizon"]
    A, B, C = horizon["a"] / 1000.0, horizon["b"] / 600.0, horizon["c"]

    # Cross-check the horizon through both original pixel points.
    for point in ((1200.0, 300.0), (500.0, 1080.0)):
        value = A * point[0] + B * point[1] + C
        assert_close(value, 0.0, 1e-7, "horizon point")

    # Draw the actual horizon and verify that the pixels become horizontal.
    horizon_image_path = os.path.join(test_dir, "level-horizon.png")
    horizon_image = Image.new("RGB", (1000, 600), "white")
    from PIL import ImageDraw
    drawer = ImageDraw.Draw(horizon_image)
    y0 = -C / B
    y1 = (A * 1000.0 + C) / -B
    drawer.line([(0, y0), (1000, y1)], fill="black", width=3)
    horizon_image.save(horizon_image_path)

    K = {"width": 1000, "height": 600, "fx": 800.0, "fy": 800.0, "cx": 550.0, "cy": 280.0, "skew": 0.0}
    result = rotate_picture_to_level.compute(
        {"picture": {"id": "p", "path": horizon_image_path, "width": 1000, "height": 600}, "horizon": horizon, "K": K},
        {"background": "white"},
        {"caseId": "level-test", "assetsDir": os.path.join(test_dir, "assets")},
    )
    assert os.path.isfile(result["picture"]["path"]), "rotated image missing"
    assert "K_level" in result, "K_level missing"
    assert result["picture"]["width"] > 0 and result["picture"]["height"] > 0

    rotated = Image.open(result["picture"]["path"]).convert("L")
    dark = [(x, y) for y in range(rotated.height) for x in range(rotated.width) if rotated.getpixel((x, y)) < 80]
    assert dark, "no rotated horizon pixels"
    ys = [y for _x, y in dark]
    mean_y = sum(ys) / len(ys)
    spread = math.sqrt(sum((y - mean_y) ** 2 for y in ys) / len(ys))
    assert spread < 3.0, f"rotated horizon is not horizontal: spread {spread}"
    print("rotated horizon row spread", spread)

    angle = math.radians(result["diagnostics"]["rotationDeg"])
    cos_alpha, sin_alpha = math.cos(angle), math.sin(angle)
    width, height = result["picture"]["width"], result["picture"]["height"]
    # A horizon point's forward mapping into the expanded canvas: y' must be constant.
    ys = []
    for x, y in ((0.0, -C / B), (1000.0, (A * 1000.0 + C) / -B)):
        dx, dy = x - 500.0, y - 300.0
        new_x = width / 2.0 + cos_alpha * dx + sin_alpha * dy
        new_y = height / 2.0 - sin_alpha * dx + cos_alpha * dy
        ys.append((new_x, new_y))
    assert_close(ys[0][1], ys[1][1], 1e-6, "levelled horizon")
    print("horizon points", ys)

    # The transformed principal point should match the node's K'.
    dx, dy = 550.0 - 500.0, 280.0 - 300.0
    expected_cx = width / 2.0 + cos_alpha * dx + sin_alpha * dy
    expected_cy = height / 2.0 - sin_alpha * dx + cos_alpha * dy
    assert_close(result["K_level"]["cx"], expected_cx, 1e-6, "K' cx")
    assert_close(result["K_level"]["cy"], expected_cy, 1e-6, "K' cy")
    print("rotation", result["diagnostics"], "K'", result["K_level"])

    without_k = rotate_picture_to_level.compute(
        {"picture": {"id": "p", "path": image_path, "width": 1000, "height": 600}, "horizon": horizon},
        {},
        {"caseId": "level-test", "assetsDir": os.path.join(test_dir, "assets")},
    )
    assert "K_level" not in without_k, "K_level should be omitted without K"
    print("ok")


if __name__ == "__main__":
    main()
