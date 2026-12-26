When something goes wrong, Python **raises an exception**. It travels up through the calls until something catches it; if nothing does, the program ends with a traceback.

```python
def parse_score(text):
    try:
        score = float(text)
    except ValueError:
        return None
    else:
        return min(score, 1.0)
    finally:
        print("checked", repr(text))

print(parse_score("0.8"), parse_score("n/a"))
```

```text
checked '0.8'
checked 'n/a'
0.8 None
```

- `except` handles the exceptions it names;
- `else` runs when there was none, and keeps the `try` block short;
- `finally` always runs, even after `return`: it's for cleanup.

## Catch what you expect

Keep the `try` block small, and name the exception. `except Exception` in the middle of a program also swallows a misspelled variable, and you'll look for that bug for hours. `except:` without a class is worse: it even catches Ctrl+C.

```python
try:
    value = {"a": 1}["b"]
except (KeyError, IndexError) as error:
    print(type(error).__name__, error)
```

```text
KeyError 'b'
```

The common ones: `ValueError` (right type, wrong value), `TypeError` (wrong type), `KeyError`, `IndexError`, `AttributeError`, `FileNotFoundError`, `TimeoutError`. Classes form a tree, and catching a parent catches its children: `except OSError` covers `FileNotFoundError`.

## Ask forgiveness, not permission

Python code often just tries. Checking first takes two steps, and between them the file may disappear:

```python
from pathlib import Path

try:
    text = Path("notes.txt").read_text(encoding="utf-8")
except FileNotFoundError:
    text = ""
print(repr(text))
```

```text
''
```

## Raise your own

Raise an exception as early as you can, with a message that names the bad value. A class of your own lets callers catch errors of your module and nothing else:

```python
class ModelError(Exception):
    """The model didn't give a usable answer."""

def parse_answer(raw):
    try:
        return int(raw)
    except ValueError as error:
        raise ModelError(f"expected a number, got {raw!r}") from error

try:
    parse_answer("forty-two")
except ModelError as error:
    print(error, "| cause:", type(error.__cause__).__name__)
```

```text
expected a number, got 'forty-two' | cause: ValueError
```

`from error` keeps the original as the cause, so the traceback shows both. A bare `raise` inside `except` passes the same exception on, for example after logging it.

## Where to catch

Catch an error where you can **do something** about it: retry, use a default, tell the user. A function deep inside usually can't, so let the exception pass. At the edge of the program, such as a request handler or a job, one broad `except Exception` that logs the traceback is right.
