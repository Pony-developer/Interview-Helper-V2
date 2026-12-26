Тест викликає ваш код і порівнює результат з очікуваним. У **pytest** це функція, назва якої починається з `test_`, у файлі `test_*.py`, зі звичайним `assert`:

```python
# tests/test_text.py
from assistant.text import slugify

def test_replaces_spaces():
    assert slugify("Hello World") == "hello-world"
```

`uv run pytest` знаходить і запускає їх усі. Коли `assert` не справджується, pytest показує обидва значення, тож спеціальні функції порівняння не потрібні. Корисні параметри: `-k slug` запускає тести із цим словом у назві, `-x` зупиняється на першому падінні, `--lf` повторює ті, що впали минулого разу.

## Помилки та дроби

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

`pytest.raises` падає, якщо винятку **не було**. Дроби порівнюйте через `approx`.

## Один тест, багато випадків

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

У звіті кожен випадок — окремий тест. Думайте про межі: порожньо, один елемент, рівно на ліміті, не той тип, інші абетки.

## Фікстури

**Фікстура** готує те, що потрібно тестам. Тест просить її, назвавши параметр; частина після `yield` прибирає:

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

Кожен тест отримує нову базу, тож тести не залежать ні один від одного, ні від порядку. Спільні фікстури кладуть у `conftest.py`. Серед вбудованих — `tmp_path`, `monkeypatch` (змінює щось на час одного тесту) і `capsys` (надрукований текст).

## Який тест добрий

- Він перевіряє **поведінку**, а не реалізацію: функцію можна переписати, а тест лишиться.
- Він має одну причину впасти, і назва каже, яку саме.
- Він швидкий і щоразу дає той самий результат: без мережі, справжнього годинника й випадкових чисел без зерна.
- Він **може впасти**. Виправивши баг, переконайтеся, що новий тест падає на старому коді.
