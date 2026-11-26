"""A constant typed value.

The constant's output port is ``Any``; the selected value type is advisory for
the palette and is not enforced by the graph's connection checker. The value
is parsed from JSON so a Constant can carry a WorldPos2, an array, or a
primitive without a new node per type.
"""

import json
import math

from common import NodeError

MANIFEST = {
    "id": "constant",
    "title": {"en": "Constant", "zh": "常数"},
    "description": {
        "en": "A typed constant value. Edit the JSON value and pick the type the rest of the graph should see.",
        "zh": "一个有类型的常数值。编辑 JSON 值，并选择下游应看到的数据类型。",
    },
    "category": "input",
    "inputs": [],
    "outputs": [
        {"name": "value", "type": "Any", "description": {"en": "The parsed constant.", "zh": "解析后的常数值。"}},
    ],
    "params": [
        {
            "name": "valueType",
            "type": "string",
            "default": "Number",
            "widget": "type",
            "label": {"en": "Value type", "zh": "值类型"},
            "description": {"en": "Advisory type used by the editor and downstream ports.", "zh": "用于编辑器和下游端口的提示类型。"},
        },
        {
            "name": "value",
            "type": "json",
            "default": 0,
            "label": {"en": "Value (JSON)", "zh": "值（JSON）"},
            "description": {"en": "A JSON value, for example 42, \"north\", {\"lat\": 48.85, \"lon\": 2.29}, or [1,2].", "zh": "JSON 值，例如 42、\"north\"、{\"lat\": 48.85, \"lon\": 2.29} 或 [1,2]。"},
            "placeholder": "48.8584",
        },
    ],
    "ui": {"view": "constant"},
    "docs": "Use Constant for timestamps, known altitudes, manual focal lengths, and small lookup values. A Constant's output is `Any`, so the host cannot check that a downstream input receives the type you intended; the value type is a label and an editor hint.",
}


def _parse(value, value_type):
    if value_type in ("Number", "Integer"):
        try:
            number = float(value)
        except (TypeError, ValueError):
            raise NodeError("Constant value must be a number")
        if not math.isfinite(number):
            raise NodeError("Constant value must be finite")
        return int(number) if value_type == "Integer" else number
    if value_type == "Boolean":
        if isinstance(value, bool):
            return value
        if isinstance(value, str) and value.lower() in ("true", "false"):
            return value.lower() == "true"
        raise NodeError("Constant value must be true or false")
    if value_type == "String":
        return value if isinstance(value, str) else json.dumps(value, ensure_ascii=False)
    if value_type == "Json":
        return value
    return value


def compute(inputs, params, context):
    value_type = str(params.get("valueType") or "Number")
    value = params.get("value")
    if isinstance(value, str):
        try:
            value = json.loads(value)
        except json.JSONDecodeError:
            # A bare string is a reasonable Constant even without JSON quotes.
            value = value
    parsed = _parse(value, value_type)
    return {"value": parsed}
