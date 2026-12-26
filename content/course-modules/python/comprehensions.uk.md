Створювати один список з іншого доводиться так часто, що для цього є окремий синтаксис:

```python
texts = ["Hello", "", "RAG", "agents"]

lengths = []
for text in texts:
    if text:
        lengths.append(len(text))

print(lengths == [len(text) for text in texts if text])
```

```text
True
```

Читайте так: «**len(text)** для кожного **text** із texts, якщо він не порожній». Українською цей синтаксис (comprehension) часто називають генератором списку. Він працює і для словників та множин:

```python
scores = {"doc-a": 0.91, "doc-b": 0.42, "doc-c": 0.77}

good = {name: score for name, score in scores.items() if score > 0.5}
kinds = {name.split("-")[0] for name in scores}
labels = ["good" if score > 0.5 else "weak" for score in scores.values()]
print(good, kinds, labels)
```

```text
{'doc-a': 0.91, 'doc-c': 0.77} {'doc'} ['good', 'weak', 'good']
```

`if` **наприкінці** відсіює елементи, а `a if c else b` **на початку** обирає значення для кожного елемента.

## Кілька циклів

Цикли читаються зліва направо, наче вкладені. Типовий випадок — розгорнути список списків:

```python
pages = [["a", "b"], ["c"], []]
print([word for page in pages for word in page])
```

```text
['a', 'b', 'c']
```

## Без списку

Якщо ви лише передаєте елементи далі, приберіть квадратні дужки. Вийде **вираз-генератор**: він віддає по одному елементу й ніколи не зберігає всі.

```python
texts = ["Hello", "", "RAG"]
print(sum(len(text) for text in texts))
print(any(not text for text in texts), all(texts))
print(", ".join(text.lower() for text in texts if text))
```

```text
8
True False
hello, rag
```

`any` і `all` зупиняються, щойно відповідь відома.

## Коли не варто

Цей синтаксис — для **створення колекції**. Беріть звичайний цикл, коли

- потрібна лише дія, як-от вивід чи збереження: `[print(x) for x in xs]` створює непотрібний список із `None`;
- циклів три або умов дві, і читачеві доводиться зупинятися й розшифровувати;
- крок може завершитися помилкою, і її треба обробити.

Якщо той самий вираз потрібен двічі, дайте йому ім'я через `:=`:

```python
raw = ["12", "x", "7"]
print([n for text in raw if text.isdigit() and (n := int(text)) > 5])
```

```text
[12, 7]
```
