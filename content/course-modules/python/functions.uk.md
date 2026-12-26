```python
def estimate_tokens(text, chars_per_token=4):
    """Return a rough number of tokens in the text."""
    return max(1, len(text) // chars_per_token)

print(estimate_tokens("How are you today?"))
print(estimate_tokens("How are you today?", chars_per_token=3))
```

```text
4
6
```

Рядок під `def` — це **docstring**: його показують редактори та `help()`. Функція без `return` повертає `None`.

## Передавання аргументів

Аргументи передають за позицією або за іменем. Дві позначки в сигнатурі кажуть, що дозволено: параметри перед `/` лише позиційні, а після `*` — **лише іменовані**:

```python
def search(query, /, *, limit=5, rerank=False):
    return f"{query} limit={limit} rerank={rerank}"

print(search("vectors", rerank=True))
```

```text
vectors limit=5 rerank=True
```

`search("vectors", 5, True)` — це `TypeError`. Робіть налаштування лише іменованими: щоб зрозуміти `search("vectors", rerank=True)`, читачеві не треба відкривати функцію.

`*args` збирає зайві позиційні аргументи в кортеж, `**kwargs` — зайві іменовані у словник. Ті самі зірочки розпаковують їх у виклику:

```python
def call_model(prompt, **options):
    print(prompt, options)

defaults = {"temperature": 0.2, "max_tokens": 100}
call_model("Hi", **defaults, stop=["END"])
print(*["a", "b"], sep="-")
```

```text
Hi {'temperature': 0.2, 'max_tokens': 100, 'stop': ['END']}
a-b
```

## Пастка змінних значень за замовчуванням

Значення за замовчуванням створюється **один раз**, коли виконується `def`, і спільне для всіх викликів:

```python
def remember(message, history=[]):   # a bug
    history.append(message)
    return history

remember("first")
print(remember("second"))

def remember(message, history=None):
    history = [] if history is None else history
    history.append(message)
    return history

remember("first")
print(remember("second"))
```

```text
['first', 'second']
['second']
```

Ніколи не беріть список, словник чи множину як значення за замовчуванням. Пишіть `None` і створюйте об'єкт усередині.

## Функції — це значення

Функцію можна зберегти, передати й повернути, як число. `lambda` створює маленьку безіменну:

```python
def apply(values, action):
    result = []
    for value in values:
        result.append(action(value))
    return result

print(apply(["a", "bb"], len))
print(apply([1, 2, 3], lambda x: x * 10))
```

```text
[1, 2]
[10, 20, 30]
```

## Де живуть імена

Python шукає ім'я у функції, потім у функціях довкола неї, потім у модулі, потім серед вбудованих. Читати зовнішнє ім'я можна просто так. Присвоєння ж створює **локальне** ім'я, якщо не оголосити `global` чи `nonlocal`:

```python
total = 0

def add(n):
    total = n      # a new local name
    return total

add(5)
print(total)
```

```text
0
```

Замість того щоб міняти глобальну змінну, повертайте результат, а зберігає його нехай той, хто викликав. І не називайте змінну `list`, `id` чи `type`: вона закриє собою вбудоване ім'я.
