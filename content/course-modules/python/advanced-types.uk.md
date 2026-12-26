Прості підказки покривають більшість коду. Решту точно описують ці інструменти.

## Literal і TypedDict

`Literal` перелічує дозволені значення, а `TypedDict` описує ключі словника, як-от повідомлення для API моделі:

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

Засіб перевірки помітить `{"role": "robot"}` та одрук у ключі. Під час виконання це звичайний словник, і нічого не валідується. `type Role = ...` дає довгому типу ім'я.

## Protocol

**Протокол** описує, що об'єкт уміє, а не від кого успадкований:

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

`LetterEmbedder` підходить, бо має потрібний метод. Тож ваш код не залежить від одного постачальника, а тест передає крихітну підробку. Із `@runtime_checkable` працює й `isinstance`, але він перевіряє лише наявність імен.

## Узагальнення

Коли тип результату залежить від типу аргументу, використовуйте **параметр типу** у квадратних дужках:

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

Засіб перевірки знає, що перший результат — `str`, а другий — `int | None`. Цей синтаксис потребує Python 3.12; у старішому коді пишуть `T = TypeVar("T")` і `Generic[T]`.

## Усі випадки враховано

`assert_never` змушує засіб перевірки довести, що ви охопили все об'єднання. Коли хтось додасть третю подію, код нижче перестане проходити перевірку:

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

## Підказки під час виконання

`typing.get_type_hints(function)` повертає підказки словником. Саме так FastAPI, Pydantic і фреймворки для агентів дізнаються, що приймає ваша функція. У другій практиці цього модуля ви зробите те саме.
