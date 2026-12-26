Мовній моделі не дати всі документи компанії на кожне питання. Тож їх ріжуть на **фрагменти** (chunks), і до запиту потрапляють лише найдоречніші. Це підготовка до RAG, і її якість вирішує більше, ніж вибір моделі.

## Розмір

- **Великий** фрагмент змішує кілька тем: його вектор «про все», а запит стає довгим.
- **Малий** губить контекст: «Повертається за п'ять днів». Що саме?

Зазвичай починають із кількох сотень токенів, а потім вимірюють, який розмір дає найкращий пошук на справжніх питаннях. Для грубої оцінки один токен — це близько 4 символів англійської; для української символів на токен помітно менше. Точні числа дасть токенізатор вашої моделі.

## Ріжте за змістом

Найпростіше — за фіксованою кількістю слів із **перекриттям**, щоб думка, розрізана на межі, була цілою в одного із сусідів:

```python
def windows(words, size, overlap):
    step = size - overlap
    return [words[i:i + size] for i in range(0, max(len(words) - overlap, 1), step)]

text = "one two three four five six seven eight nine ten"
for part in windows(text.split(), size=5, overlap=2):
    print(part)
```

```text
['one', 'two', 'three', 'four', 'five']
['four', 'five', 'six', 'seven', 'eight']
['seven', 'eight', 'nine', 'ten']
```

Краще скористатися структурою, яку вже створив автор: спершу за заголовками, потім за абзацами, і лише те, що досі задовге, — за кількістю слів. Не розривайте таблиці та код.

## Дайте фрагменту контекст

Фрагмент читають окремо, тож додайте до нього те, що було довкола:

```python
import pandas as pd

chunks = pd.DataFrame([
    {"source": "returns.md", "title": "Refunds", "updated": "2026-02-01", "body": "It's returned within five days."},
    {"source": "delivery.md", "title": "Couriers", "updated": "2025-11-20", "body": "They call an hour before."},
])
chunks["text"] = chunks["title"] + ": " + chunks["body"]
print(chunks[["source", "text"]].to_string(index=False))
```

```text
     source                                     text
 returns.md Refunds: It's returned within five days.
delivery.md      Couriers: They call an hour before.
```

Тепер "Refunds: It's returned within five days" можна знайти й зрозуміти. Решта стовпців — **метадані**: джерело для посилання у відповіді, дата, щоб надавати перевагу свіжим версіям, права доступу, щоб ніхто не побачив чужого документа.

## Сталі ідентифікатори

Документи змінюються, і шкода щоразу обчислювати вектори всіх фрагментів. Беріть ідентифікатор зі **змісту**: хеш. Той самий текст дає той самий id, а змінений — новий.

```python
import hashlib

def chunk_id(source, text):
    return hashlib.sha256(f"{source}|{text}".encode()).hexdigest()[:12]

old = {chunk_id("a.md", t): t for t in ["Refunds: five days", "Couriers: call first"]}
new = {chunk_id("a.md", t): t for t in ["Refunds: ten days", "Couriers: call first"]}
print("add:", [new[k] for k in new.keys() - old.keys()], "| delete:", [old[k] for k in old.keys() - new.keys()])
print("unchanged:", len(old.keys() & new.keys()))
```

```text
add: ['Refunds: ten days'] | delete: ['Refunds: five days']
unchanged: 1
```

Не беріть для цього вбудований `hash()`: для рядків він у кожному запуску інший.

## Набори прикладів

Для оцінювання й донавчання збирають приклади «питання → добра відповідь» і зберігають їх у **JSONL**, по одному запису в рядку:

```python
import io
import pandas as pd

examples = pd.DataFrame({"question": ["Where's my order?", "Як повернути?"], "answer": ["Check the link\nin the letter", "За 14 днів"]})
buffer = io.StringIO()
examples.to_json(buffer, orient="records", lines=True, force_ascii=False)
print(buffer.getvalue())
print(pd.read_json(io.StringIO(buffer.getvalue()), lines=True).equals(examples))
```

```text
{"question":"Where's my order?","answer":"Check the link\nin the letter"}
{"question":"Як повернути?","answer":"За 14 днів"}

True
```

`force_ascii=False` лишає українські літери читабельними.

Як ділити їх на частини:

- **Копії** мають бути в одній частині. Приберіть повні й пошукайте майже повні: за очищеним текстом або за подібністю ембедингів.
- **Усе з одного джерела разом.** Якщо клієнт написав п'ять схожих звернень, усі п'ять ідуть або в навчання, або в тест. Діліть клієнтів, а не звернення.
- **Зафіксуйте тестовий набір.** Не додавайте до нього баченого під час навчання й не підганяйте під нього промпти.

П'ятдесят добрих прикладів, перевірених людиною, корисніші за десять тисяч, зібраних не дивлячись.
