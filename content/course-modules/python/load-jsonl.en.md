A dataset of questions is a JSONL file, and somebody edited it by hand. Load what's good and report the rest.

- `save(path, records)` writes one JSON object per line, in UTF-8, with Cyrillic letters as they are;
- `load(path)` returns two lists: the good records, and a description of each problem. Empty lines are skipped, but they count in the line numbers. A line that isn't JSON gives `line N: not JSON`; an object without the key `question` gives `line N: no question`;
- with `strict=True` the first problem raises `DatasetError` with the same text;
- a missing file raises `DatasetError("no such file: NAME")` in both modes.

Raise with `from`, so that the original exception stays as the cause: the checks print its type.

## Expected output

```text
{"question": "Що таке RAG?", "id": 1}
{"question": "What is a token?", "id": 2}
[1, 2, 6]
- line 4: not JSON
- line 5: no question
DatasetError: line 4: not JSON (cause: JSONDecodeError)
DatasetError: no such file: missing.jsonl (cause: FileNotFoundError)
```
