Файли, з'єднання, блокування й транзакції треба правильно завершувати, хоч би що сталося посередині. Це гарантує `with`:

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

З'єднання закривається наприкінці зовнішнього блоку. Внутрішній `with db` фіксує транзакцію, якщо все гаразд, і відкочує її після винятку.

## Протокол

Контекстний менеджер має два методи. `__enter__` готує й повертає те, що стоїть після `as`. `__exit__` прибирає й виконується завжди:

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

Якщо `__exit__` поверне істинне значення, виняток зникне. Це рідко те, що вам треба.

## Короткий шлях

Із `contextlib.contextmanager` досить одного генератора: те, що до `yield`, виконується на початку, а те, що після, — наприкінці.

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

Виняток із блоку виникає **на місці `yield`**, тож без `try/finally` прибирання було б пропущено.

## Зі стандартної бібліотеки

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

Вам іще трапляться `tempfile.TemporaryDirectory()`, `threading.Lock()`, `decimal.localcontext()`, `pytest.raises(...)`. Кілька менеджерів вміщаються в один рядок: `with open(a) as source, open(b, "w") as target:`, а закриваються вони у зворотному порядку. В асинхронному коді та сама ідея записується як `async with`.
