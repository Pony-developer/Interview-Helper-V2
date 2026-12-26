A test calls your code and compares the result with what you expect. In **pytest** it's a function whose name starts with `test_`, in a file `test_*.py`, with a plain `assert`:

```python
# tests/test_text.py
from assistant.text import slugify

def test_replaces_spaces():
    assert slugify("Hello World") == "hello-world"
```

`uv run pytest` finds and runs all of them. When an `assert` fails, pytest shows both values, so no special comparison functions are needed. Useful options: `-k slug` runs the tests with this word in the name, `-x` stops at the first failure, `--lf` repeats the ones that failed last time.

## Errors and fractions

```python
import pytest

def average(values):
    if not values:
        raise ValueError("no values")
    return sum(values) / len(values)

def test_average():
    assert average([0.1, 0.2]) == pytest.approx(0.15)

def test_empty_list():
    with pytest.raises(ValueError, match="no values"):
        average([])

test_average()
test_empty_list()
print(0.1 + 0.2 == 0.3, 0.1 + 0.2 == pytest.approx(0.3))
```

```text
False True
```

`pytest.raises` fails if there was **no** exception. Compare fractions with `approx`.

## One test, many cases

```python
import pytest

@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("Hello World", "hello-world"),
        ("  spaces  ", "spaces"),
        ("", ""),
    ],
)
def test_slugify(text, expected):
    assert slugify(text) == expected
```

Each case is a separate test in the report. Think of the borders: empty, one item, exactly at the limit, wrong type, other alphabets.

## Fixtures

A **fixture** prepares what tests need. A test asks for it by naming a parameter; the part after `yield` cleans up:

```python
import sqlite3
import pytest

@pytest.fixture
def db():
    connection = sqlite3.connect(":memory:")
    connection.execute("create table notes (text)")
    yield connection
    connection.close()

def test_new_table_is_empty(db):
    assert db.execute("select count(*) from notes").fetchone() == (0,)

def test_reads_file(tmp_path):              # a built-in fixture: an empty folder
    path = tmp_path / "note.txt"
    path.write_text("hi", encoding="utf-8")
    assert path.read_text(encoding="utf-8") == "hi"
```

Every test gets a new database, so tests don't depend on each other or on their order. Shared fixtures go to `conftest.py`. Built-in ones include `tmp_path`, `monkeypatch` (changes something for one test) and `capsys` (the printed text).

## What makes a good test

- It checks the **behaviour**, not the implementation: you can rewrite the function, and the test stays.
- It has one reason to fail, and its name tells which.
- It's fast and gives the same result each time: no network, no real clock, no random numbers without a seed.
- It **can fail**. After fixing a bug, check that the new test fails on the old code.
