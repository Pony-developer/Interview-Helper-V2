`pathlib.Path` описує шлях у будь-якій системі, а `/` з'єднує його частини:

```python
from pathlib import Path

folder = Path("data") / "raw"
folder.mkdir(parents=True, exist_ok=True)
path = folder / "notes.txt"
path.write_text("first\nsecond\n", encoding="utf-8")

print(path.name, path.stem, path.suffix, path.exists())
print(path.read_text(encoding="utf-8").splitlines())
print([p.name for p in Path("data").rglob("*.txt")])
```

```text
notes.txt notes .txt True
['first', 'second']
['notes.txt']
```

## Рядок за рядком

Усе, що більше, відкривайте й проходьте циклом. `with` закриє файл, коли блок завершиться, навіть після помилки:

```python
from pathlib import Path

path = Path("log.txt")
with path.open("w", encoding="utf-8") as file:
    file.write("ok\n")
    print("error: timeout", file=file)

with path.open(encoding="utf-8") as file:
    for number, line in enumerate(file, start=1):
        print(number, line.rstrip("\n"))
```

```text
1 ok
2 error: timeout
```

Режими: `"r"` читає (типовий), `"w"` **стирає** й пише, `"a"` дописує, `"x"` створює і падає, якщо файл уже є; для байтів, як-от зображень, додайте `"b"`. Для тексту завжди передавайте `encoding="utf-8"`: інакше типове кодування може залежати від комп'ютера.

## JSON

```python
import json

config = {"model": "small", "stop": None, "stream": True, "city": "Київ"}
text = json.dumps(config, ensure_ascii=False)
print(text)
print(json.loads(text) == config)

try:
    json.loads("{'model': 'small'}")
except json.JSONDecodeError as error:
    print("line", error.lineno, "column", error.colno)
```

```text
{"model": "small", "stop": null, "stream": true, "city": "Київ"}
True
line 1 column 2
```

`dumps` і `loads` працюють із рядком (**s** від string), а `dump` і `load` — з файлом. `ensure_ascii=False` лишає літери читабельними, `indent=2` робить текст охайним. JSON знає об'єкти, масиви, рядки, числа, булеві значення та null; кортеж повертається списком, ключі словника — рядками, а дату спершу треба перетворити на рядок.

## JSONL

Набори даних, журнали й пакетні запити до моделей зазвичай мають формат **JSON Lines**: один об'єкт на рядок. На відміну від одного великого масиву JSON, такий файл можна читати ліниво, дописувати й лагодити рядок за рядком:

```python
import json

lines = ['{"q": "What is RAG?"}', '{"q": "What is a token?"}']
print([json.loads(line)["q"] for line in lines])
```

```text
['What is RAG?', 'What is a token?']
```

## CSV

Ніколи не діліть CSV за комами самі: значення в лапках можуть містити коми та переноси рядків. Правила знає модуль `csv`:

```python
import csv
import io

text = 'model,note\nsmall,"fast, cheap"\n'
for row in csv.DictReader(io.StringIO(text)):
    print(row["model"], "->", row["note"])
```

```text
small -> fast, cheap
```

Кожне значення — рядок, тож числа перетворюйте самі. CSV-файли відкривайте з `newline=""`. Для справжнього аналізу ви візьмете pandas у наступних курсах шляху.
