An agent asks for a tool in JSON. Your program checks the request before it runs anything.

- `Call`, the base class, forbids unknown fields and strips spaces around strings (`str_strip_whitespace`);
- `Search`: `query` isn't empty; `limit` is from 1 to 20, and 5 by default;
- `Calculate`: `expression` may contain only digits, spaces and `+ - * / ( ) .`, because the next step is `eval`. Raise `ValueError` for anything else;
- `Finish`: `answer`;
- `calls` is a `TypeAdapter` for the union of the three, told apart by the field `tool`;
- `run(text)` returns `invalid: TYPE at PLACE` for the first error: its `type`, and the parts of `loc` joined by dots, or `answer` when `loc` is empty.

Such a filter stops code, but not a huge calculation: `9**9**9` still gets through and never ends. A real calculator tool needs its own parser or a time limit.

## Expected output

```text
searching for 'python asyncio', 3 results
2 * (3 + 4) = 14
done: It is 14.
invalid: string_too_short at search.query
invalid: less_than_equal at search.limit
invalid: value_error at calculate.expression
invalid: extra_forbidden at finish.note
invalid: union_tag_invalid at answer
invalid: union_tag_not_found at answer
invalid: json_invalid at answer
tool ['calculate', 'finish', 'search']
```
