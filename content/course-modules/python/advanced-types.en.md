The simple hints cover most code. These tools describe the rest precisely.

## Literal and TypedDict

`Literal` lists the allowed values, and `TypedDict` describes the keys of a dictionary, such as a message for a model API:

```python
from typing import Literal, NotRequired, TypedDict

type Role = Literal["system", "user", "assistant"]

class Message(TypedDict):
    role: Role
    content: str
    name: NotRequired[str]

message: Message = {"role": "user", "content": "Hi"}
print(message, type(message).__name__)
```

```text
{'role': 'user', 'content': 'Hi'} dict
```

A checker reports `{"role": "robot"}` and a misspelled key. At run time it's a plain dictionary, and nothing is validated. `type Role = ...` gives a name to a long type.

## Protocol

A **protocol** describes what an object can do, not what it inherits from:

```python
from typing import Protocol

class Embedder(Protocol):
    def embed(self, text: str) -> list[float]: ...

def similarity(embedder: Embedder, a: str, b: str) -> float:
    return sum(x * y for x, y in zip(embedder.embed(a), embedder.embed(b)))

class LetterEmbedder:                      # knows nothing about Embedder
    def embed(self, text: str) -> list[float]:
        return [float(text.count(letter)) for letter in "aeiou"]

print(similarity(LetterEmbedder(), "banana", "sauna"))
```

```text
6.0
```

`LetterEmbedder` fits because it has the method. So your code doesn't depend on one provider, and a test passes a tiny fake. With `@runtime_checkable`, `isinstance` works too, but it only checks that the names exist.

## Generics

When the result's type depends on the argument's, use a **type parameter** in square brackets:

```python
from collections.abc import Callable, Iterable

def best[T](items: Iterable[T], score: Callable[[T], float]) -> T:
    return max(items, key=score)

class Page[T]:
    def __init__(self, items: list[T], total: int) -> None:
        self.items, self.total = items, total

    def first(self) -> T | None:
        return self.items[0] if self.items else None

print(best(["a", "ccc", "bb"], len))
print(Page([10, 20], total=2).first())
```

```text
ccc
10
```

The checker knows that the first result is a `str` and the second an `int | None`. This syntax needs Python 3.12; older code writes `T = TypeVar("T")` and `Generic[T]`.

## Every case handled

`assert_never` makes the checker prove that you've covered a whole union. When somebody adds a third event, the code below stops passing the check:

```python
from dataclasses import dataclass
from typing import assert_never

@dataclass
class Text:
    value: str

@dataclass
class ToolCall:
    name: str

def show(event: Text | ToolCall) -> str:
    match event:
        case Text(value):
            return value
        case ToolCall(name):
            return f"[calls {name}]"
        case _:
            assert_never(event)

print(show(Text("Let me check.")), show(ToolCall("search")))
```

```text
Let me check. [calls search]
```

## Hints at run time

`typing.get_type_hints(function)` returns the hints as a dictionary. That's how FastAPI, Pydantic and agent frameworks learn what your function takes. You'll do the same in the second practice of this module.
