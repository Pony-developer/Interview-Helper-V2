A **module** is a `.py` file. A **package** is a folder with modules, usually with an `__init__.py`.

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

A module runs **once**, on the first import; later imports take the ready module from `sys.modules`. So the top level of a module should only define things. What starts the program goes under the guard, and then the file can also be imported, for example by a test:

```python
def main() -> None:
    print("starting")

if __name__ == "__main__":
    main()
```

Don't call your files `random.py`, `json.py` or `openai.py`: Python would import them instead of the library. If two modules import each other, move the common part to a third one.

## Environments and packages

Each project gets its own **virtual environment**, the folder `.venv`, so that projects don't fight over versions. The classic way:

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install fastapi
```

Many projects now use **uv**, which does all of it, and quickly: it creates the environment, installs packages and even Python itself.

```bash
uv init assistant && cd assistant
uv add fastapi pydantic          # add dependencies
uv add --dev pytest ruff         # tools for development
uv run pytest                    # run a command in the project's environment
uv sync --locked                 # in CI: install exactly what the lock file says
```

The project is described in `pyproject.toml`:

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

`pyproject.toml` lists what you need, and `uv.lock` the exact versions of everything that was installed, including the dependencies of dependencies. Commit both; put `.venv` into `.gitignore`.

## A usual layout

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

## Tools

- **Ruff** formats the code (`ruff format`) and finds likely mistakes (`ruff check --fix`): unused imports, mutable default arguments and hundreds of others;
- **mypy** or **Pyright** checks the types;
- **pytest** runs the tests.

Run all of them in CI on each pull request. Keep keys out of the code: read them from environment variables, and leave `.env` out of Git.
