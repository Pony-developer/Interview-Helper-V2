Коли щось іде не так, Python **кидає виняток**. Він піднімається по викликах, доки його хтось не зловить; якщо ніхто не зловив, програма завершується з traceback.

```python
def parse_score(text):
    try:
        score = float(text)
    except ValueError:
        return None
    else:
        return min(score, 1.0)
    finally:
        print("checked", repr(text))

print(parse_score("0.8"), parse_score("n/a"))
```

```text
checked '0.8'
checked 'n/a'
0.8 None
```

- `except` обробляє винятки, які називає;
- `else` виконується, коли винятку не було, і дає змогу тримати блок `try` коротким;
- `finally` виконується завжди, навіть після `return`: він для прибирання.

## Ловіть те, чого очікуєте

Тримайте блок `try` маленьким і називайте виняток. `except Exception` посеред програми проковтне й одрук у назві змінної, і цей баг ви шукатимете годинами. `except:` без класу ще гірший: він ловить навіть Ctrl+C.

```python
try:
    value = {"a": 1}["b"]
except (KeyError, IndexError) as error:
    print(type(error).__name__, error)
```

```text
KeyError 'b'
```

Найпоширеніші: `ValueError` (тип правильний, значення ні), `TypeError` (неправильний тип), `KeyError`, `IndexError`, `AttributeError`, `FileNotFoundError`, `TimeoutError`. Класи утворюють дерево, і хто ловить предка, той ловить і нащадків: `except OSError` охоплює `FileNotFoundError`.

## Просіть пробачення, а не дозволу

Код на Python часто просто пробує. Перевірка наперед — це два кроки, а між ними файл може зникнути:

```python
from pathlib import Path

try:
    text = Path("notes.txt").read_text(encoding="utf-8")
except FileNotFoundError:
    text = ""
print(repr(text))
```

```text
''
```

## Кидайте власні

Кидайте виняток якомога раніше, з повідомленням, що називає погане значення. Власний клас дає змогу ловити помилки саме вашого модуля й нічого іншого:

```python
class ModelError(Exception):
    """The model didn't give a usable answer."""

def parse_answer(raw):
    try:
        return int(raw)
    except ValueError as error:
        raise ModelError(f"expected a number, got {raw!r}") from error

try:
    parse_answer("forty-two")
except ModelError as error:
    print(error, "| cause:", type(error.__cause__).__name__)
```

```text
expected a number, got 'forty-two' | cause: ValueError
```

`from error` зберігає початкову помилку як причину, тож traceback покаже обидві. Просте `raise` всередині `except` передає той самий виняток далі, наприклад після запису в журнал.

## Де ловити

Ловіть помилку там, де можете з нею **щось зробити**: повторити, взяти типове значення, сказати користувачеві. Функція десь у глибині зазвичай не може, тож нехай виняток летить далі. А на краю програми, як-от в обробнику запиту чи фоновій задачі, один широкий `except Exception`, що записує traceback у журнал, доречний.
