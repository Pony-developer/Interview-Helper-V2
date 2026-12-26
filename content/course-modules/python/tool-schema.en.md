To let a model call your function, you send its description as **JSON Schema**. Agent frameworks build it from the type hints, and now you will too.

`type_schema(hint)` turns a type into a schema:

| Hint | Schema |
| --- | --- |
| `str`, `int`, `float`, `bool` | `{"type": "string"}` and so on, see `BASIC` |
| `list[str]` | `{"type": "array", "items": {"type": "string"}}` |
| `Literal["a", "b"]` | `{"enum": ["a", "b"]}` |
| `float \| None` | `{"anyOf": [{"type": "number"}, {"type": "null"}]}` |
| anything else | `TypeError("unsupported type: bytes")` |

`tool_schema(function)` returns `name`, `description` (the docstring) and `parameters`: an object schema with `properties` and `required`, the names of the parameters without a default value. A parameter without a hint raises `TypeError("no type hint: value")`.

`get_origin(list[str])` is `list`, and `get_args(list[str])` is `(str,)`. The type of `None` is `NoneType`.

## Expected output

```text
{"name": "search", "description": "Search the documents.", "parameters": {"type": "object", "properties": {"query": {"type": "string"}, "limit": {"type": "integer"}}, "required": ["query"]}}
{"name": "set_mode", "description": "Change how the agent works.", "parameters": {"type": "object", "properties": {"mode": {"enum": ["fast", "careful"]}, "debug": {"type": "boolean"}}, "required": ["mode", "debug"]}}
{"name": "tag", "description": "Tag a document.", "parameters": {"type": "object", "properties": {"names": {"type": "array", "items": {"type": "string"}}, "score": {"anyOf": [{"type": "number"}, {"type": "null"}]}}, "required": ["names"]}}
TypeError: unsupported type: bytes
TypeError: no type hint: value
```
