Щоб модель могла викликати вашу функцію, їй надсилають опис у форматі **JSON Schema**. Фреймворки для агентів будують його з підказок типів, і зараз ви зробите так само.

`type_schema(hint)` перетворює тип на схему:

| Підказка | Схема |
| --- | --- |
| `str`, `int`, `float`, `bool` | `{"type": "string"}` тощо, див. `BASIC` |
| `list[str]` | `{"type": "array", "items": {"type": "string"}}` |
| `Literal["a", "b"]` | `{"enum": ["a", "b"]}` |
| `float \| None` | `{"anyOf": [{"type": "number"}, {"type": "null"}]}` |
| будь-що інше | `TypeError("unsupported type: bytes")` |

`tool_schema(function)` повертає `name`, `description` (рядок документації) і `parameters`: схему об'єкта з `properties` та `required`, тобто назвами параметрів без типового значення. Параметр без підказки кидає `TypeError("no type hint: value")`.

`get_origin(list[str])` — це `list`, а `get_args(list[str])` — `(str,)`. Тип `None` — це `NoneType`.

## Очікуваний результат

```text
{"name": "search", "description": "Search the documents.", "parameters": {"type": "object", "properties": {"query": {"type": "string"}, "limit": {"type": "integer"}}, "required": ["query"]}}
{"name": "set_mode", "description": "Change how the agent works.", "parameters": {"type": "object", "properties": {"mode": {"enum": ["fast", "careful"]}, "debug": {"type": "boolean"}}, "required": ["mode", "debug"]}}
{"name": "tag", "description": "Tag a document.", "parameters": {"type": "object", "properties": {"names": {"type": "array", "items": {"type": "string"}}, "score": {"anyOf": [{"type": "number"}, {"type": "null"}]}}, "required": ["names"]}}
TypeError: unsupported type: bytes
TypeError: no type hint: value
```
