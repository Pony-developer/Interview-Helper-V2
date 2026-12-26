Files, connections, locks and transactions have to be finished properly, whatever happens in between. `with` guarantees it:

```python
import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    db.execute("create table notes (text)")
    try:
        with db:                                   # one transaction
            db.execute("insert into notes values ('first')")
            raise ValueError("something broke")
    except ValueError as error:
        print("rolled back:", error)
    print(db.execute("select count(*) from notes").fetchone())
```

```text
rolled back: something broke
(0,)
```

The connection closes at the end of the outer block. The inner `with db` commits if all went well and rolls back after an exception.

## The protocol

A context manager has two methods. `__enter__` prepares and returns what goes after `as`. `__exit__` cleans up, and always runs:

```python
class Section:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("begin", self.name)
        return self

    def __exit__(self, error_type, error, traceback):
        print("end", self.name, "| error:", error)
        return False                 # don't hide the exception

try:
    with Section("search"):
        raise TimeoutError("too slow")
except TimeoutError:
    print("still raised")
```

```text
begin search
end search | error: too slow
still raised
```

If `__exit__` returns a true value, the exception disappears. That's rarely what you want.

## The short way

With `contextlib.contextmanager` one generator is enough: what's before `yield` runs at the start, what's after it at the end.

```python
from contextlib import contextmanager

settings = {"model": "small"}

@contextmanager
def override(**changes):
    before = dict(settings)
    settings.update(changes)
    try:
        yield settings
    finally:
        settings.clear()
        settings.update(before)

with override(model="large", temperature=0) as current:
    print(current)
print(settings)
```

```text
{'model': 'large', 'temperature': 0}
{'model': 'small'}
```

The exception from the block is raised **at the `yield`**, so without `try/finally` the cleanup would be skipped.

## From the standard library

```python
import io
from contextlib import redirect_stdout, suppress
from pathlib import Path

with suppress(FileNotFoundError):
    Path("missing.txt").unlink()

buffer = io.StringIO()
with redirect_stdout(buffer):
    print("captured")
print(repr(buffer.getvalue()))
```

```text
'captured\n'
```

Others you'll meet: `tempfile.TemporaryDirectory()`, `threading.Lock()`, `decimal.localcontext()`, `pytest.raises(...)`. Several managers fit in one line: `with open(a) as source, open(b, "w") as target:`, and they close in reverse order. In asynchronous code the same idea is written `async with`.
