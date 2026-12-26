**Модуль** — це файл `.py`. **Пакет** — це тека з модулями, зазвичай із файлом `__init__.py`.

```python
import sys
from pathlib import Path

sys.path.insert(0, ".")                       # look for modules in the current folder
Path("prices.py").write_text('print("loading prices")\nRATE = 0.002\n')

import prices
import prices
from prices import RATE

print(prices.__name__, RATE, __name__)
```

```text
loading prices
prices 0.002 __main__
```

Модуль виконується **один раз**, під час першого імпорту; наступні беруть готовий модуль із `sys.modules`. Тож верхній рівень модуля має лише щось визначати. Те, що запускає програму, ставте під перевірку, і тоді файл можна буде ще й імпортувати, наприклад у тесті:

```python
def main() -> None:
    print("starting")

if __name__ == "__main__":
    main()
```

Не називайте свої файли `random.py`, `json.py` чи `openai.py`: Python імпортує їх замість бібліотеки. Якщо два модулі імпортують один одного, винесіть спільну частину в третій.

## Середовища та пакети

Кожен проєкт отримує власне **віртуальне середовище**, теку `.venv`, щоб проєкти не сварилися через версії. Класичний спосіб:

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install fastapi
```

Чимало проєктів тепер користуються **uv**, який робить усе це, до того ж швидко: створює середовище, встановлює пакети й навіть сам Python.

```bash
uv init assistant && cd assistant
uv add fastapi pydantic          # add dependencies
uv add --dev pytest ruff         # tools for development
uv run pytest                    # run a command in the project's environment
uv sync --locked                 # in CI: install exactly what the lock file says
```

Проєкт описує файл `pyproject.toml`:

```toml
[project]
name = "assistant"
version = "0.1.0"
requires-python = ">=3.13"
dependencies = ["fastapi>=0.136", "pydantic>=2.12"]

[dependency-groups]
dev = ["pytest>=9", "ruff>=0.14"]

[tool.ruff.lint]
select = ["E", "F", "I", "B", "UP"]
```

`pyproject.toml` перелічує, що вам треба, а `uv.lock` — точні версії всього встановленого, разом із залежностями залежностей. Комітьте обидва; `.venv` додайте в `.gitignore`.

## Звична структура

```text
assistant/
├── pyproject.toml
├── uv.lock
├── src/assistant/
│   ├── __init__.py
│   ├── main.py
│   └── search.py
└── tests/
    └── test_search.py
```

## Інструменти

- **Ruff** форматує код (`ruff format`) і знаходить імовірні помилки (`ruff check --fix`): зайві імпорти, змінні типові аргументи та сотні інших;
- **mypy** або **Pyright** перевіряє типи;
- **pytest** запускає тести.

Запускайте їх усі в CI на кожен pull request. Не тримайте ключів у коді: читайте їх зі змінних середовища, а `.env` не додавайте в Git.
