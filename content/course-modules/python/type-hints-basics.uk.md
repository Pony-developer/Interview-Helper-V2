**Підказка типу** каже, що функція очікує й що повертає:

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

Python зберігає підказки, але під час виконання **не перевіряє їх**. Ними користуються інші:

- ваш **редактор** — для автодоповнення й попереджень під час набору;
- **засіб перевірки типів**, як-от mypy чи Pyright, зазвичай і в CI;
- **бібліотеки**: Pydantic і FastAPI читають підказки й таки перевіряють дані.

```python
def double(n: int) -> int:
    return n * 2

print(double("ab"))      # works! mypy: Argument 1 to "double" has incompatible type "str"
```

```text
abab
```

## Поширені типи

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

У старішому коді трапляються `List[str]`, `Optional[str]` і `Union[int, str]` з `typing`. Це те саме, що `list[str]`, `str | None` та `int | str`.

Добре правило: **приймайте загальні типи, повертайте точні**. Функція, що лише проходить аргумент циклом, має приймати `Iterable[str]`: тоді підійдуть список, множина, генератор і відкритий файл.

Анотувати кожну локальну змінну не треба: засіб перевірки сам виведе, що `n = 5` — це `int`. Анотуйте функції та порожні колекції, де вгадати неможливо: `items: list[str] = []`.

## Звуження

`str | None` змушує подумати про `None`. Після перевірки засіб знає більше:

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

У цьому головна користь підказок: «`NoneType` has no attribute `upper`» знаходять до запуску програми, а не користувач уночі.

## Any

`Any` вимикає перевірку: з ним дозволено будь-яку операцію, і він поширюється на все, що з нього обчислено. Результат `json.loads` — це `Any`, тож одразу перетворюйте його на справжній тип. Якщо ви справді приймаєте що завгодно, пишіть `object`: засіб перевірки змусить вас спершу з'ясувати тип.

Почніть із підказок для публічних функцій, а потім увімкніть строгий режим (`mypy --strict`) для нових модулів.
