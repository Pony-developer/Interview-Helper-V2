A **type hint** says what a function expects and returns:

```python
def count_tokens(text: str, per_word: float = 1.3) -> int:
    return round(len(text.split()) * per_word)

print(count_tokens("How are you today?"))
print(count_tokens.__annotations__)
```

```text
5
{'text': <class 'str'>, 'per_word': <class 'float'>, 'return': <class 'int'>}
```

Python stores the hints and **doesn't check them** when it runs. Three others use them:

- your **editor**, for completion and for warnings as you type;
- a **type checker** such as mypy or Pyright, usually also in CI;
- **libraries**: Pydantic and FastAPI read the hints and do validate data.

```python
def double(n: int) -> int:
    return n * 2

print(double("ab"))      # works! mypy: Argument 1 to "double" has incompatible type "str"
```

```text
abab
```

## Common types

```python
from collections.abc import Callable, Iterable

name: str = "Ada"
scores: list[float] = [0.9, 0.7]
index: dict[str, set[int]] = {"token": {1, 2}}
point: tuple[float, float] = (1.0, 2.0)         # exactly two
history: tuple[str, ...] = ("a", "b", "c")      # any number
model: str | None = None                        # a string or None

def apply(texts: Iterable[str], step: Callable[[str], str]) -> list[str]:
    return [step(text) for text in texts]

print(apply({"hi": 1}, str.upper))
```

```text
['HI']
```

In older code you'll meet `List[str]`, `Optional[str]` and `Union[int, str]` from `typing`. They mean `list[str]`, `str | None` and `int | str`.

A good rule: **accept general types, return precise ones**. A function that only loops over its argument should take `Iterable[str]`, so a list, a set, a generator and an open file all fit.

You needn't annotate every local variable: the checker works out that `n = 5` is an `int`. Annotate the functions, and empty collections, where it can't guess: `items: list[str] = []`.

## Narrowing

`str | None` forces you to think about `None`. After a check, the checker knows more:

```python
def shout(text: str | None) -> str:
    if text is None:
        return "..."
    return text.upper()          # here text is a str

def size(value: int | str | list[int]) -> int:
    match value:
        case int():
            return 1
        case str() | list():
            return len(value)

print(shout(None), shout("hi"), size([1, 2, 3]))
```

```text
... HI 3
```

This is the main profit from hints: "`NoneType` has no attribute `upper`" is found before the program runs, not by a user at night.

## Any

`Any` switches the checks off: every operation on it is allowed, and it spreads to everything computed from it. The result of `json.loads` is `Any`, so turn it into a proper type right away. If you really accept everything, write `object`: the checker will make you test the type first.

Start with hints on public functions, then turn on strict mode (`mypy --strict`) for new modules.
