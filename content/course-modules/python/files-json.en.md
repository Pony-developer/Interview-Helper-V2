`pathlib.Path` represents a path on any system, and `/` joins its parts:

```python
from pathlib import Path

folder = Path("data") / "raw"
folder.mkdir(parents=True, exist_ok=True)
path = folder / "notes.txt"
path.write_text("first\nsecond\n", encoding="utf-8")

print(path.name, path.stem, path.suffix, path.exists())
print(path.read_text(encoding="utf-8").splitlines())
print([p.name for p in Path("data").rglob("*.txt")])
```

```text
notes.txt notes .txt True
['first', 'second']
['notes.txt']
```

## Line by line

For anything larger, open the file and loop over it. `with` closes it when the block ends, even after an error:

```python
from pathlib import Path

path = Path("log.txt")
with path.open("w", encoding="utf-8") as file:
    file.write("ok\n")
    print("error: timeout", file=file)

with path.open(encoding="utf-8") as file:
    for number, line in enumerate(file, start=1):
        print(number, line.rstrip("\n"))
```

```text
1 ok
2 error: timeout
```

Modes: `"r"` reads (the default), `"w"` **erases** and writes, `"a"` appends, `"x"` creates and fails if the file exists; add `"b"` for bytes, such as images. Always pass `encoding="utf-8"` for text: otherwise the default may depend on the computer.

## JSON

```python
import json

config = {"model": "small", "stop": None, "stream": True, "city": "Київ"}
text = json.dumps(config, ensure_ascii=False)
print(text)
print(json.loads(text) == config)

try:
    json.loads("{'model': 'small'}")
except json.JSONDecodeError as error:
    print("line", error.lineno, "column", error.colno)
```

```text
{"model": "small", "stop": null, "stream": true, "city": "Київ"}
True
line 1 column 2
```

`dumps` and `loads` work with a **s**tring, `dump` and `load` with a file. `ensure_ascii=False` keeps letters readable, `indent=2` makes the text pretty. JSON knows objects, arrays, strings, numbers, booleans and null; a tuple comes back as a list, dictionary keys come back as strings, and a date must be turned into a string first.

## JSONL

Datasets, logs and batch requests for models usually come as **JSON Lines**: one object per line. Unlike one big JSON array, such a file can be read lazily, appended to, and repaired line by line:

```python
import json

lines = ['{"q": "What is RAG?"}', '{"q": "What is a token?"}']
print([json.loads(line)["q"] for line in lines])
```

```text
['What is RAG?', 'What is a token?']
```

## CSV

Never split CSV by commas yourself: values may contain commas and line breaks in quotes. The `csv` module knows the rules:

```python
import csv
import io

text = 'model,note\nsmall,"fast, cheap"\n'
for row in csv.DictReader(io.StringIO(text)):
    print(row["model"], "->", row["note"])
```

```text
small -> fast, cheap
```

Every value is a string, so convert numbers yourself. Open CSV files with `newline=""`. For real analysis you'll use pandas, in the next courses of the path.
