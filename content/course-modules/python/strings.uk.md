Рядок — це незмінна послідовність символів Unicode. Одинарні й подвійні лапки означають те саме; потрійні вміщають кілька рядків. «Незмінна» означає, що кожен метод повертає **новий** рядок, а старий не чіпає.

```python
prompt = "  Summarise this text.  "
prompt.strip()                # the result is lost
print(repr(prompt))
prompt = prompt.strip()       # kept
print(repr(prompt), len(prompt))
```

```text
'  Summarise this text.  '
'Summarise this text.' 20
```

`repr()` показує значення так, як ви набрали б його в коді, тож пробіли й переноси рядків стають видимими. Це перше, що варто спробувати, коли два тексти «виглядають однаково».

## Індекси та зрізи

Позиції починаються з 0, від'ємні рахують від кінця. Зріз `[start:stop]` включає `start` і не включає `stop`:

```python
model = "tiny-7b-chat"
print(model[0], model[-1])
print(model[:4], model[5:7], model[-4:])
print(model[::-1])
```

```text
t t
tiny 7b chat
tahc-b7-ynit
```

Зріз ніколи не падає: `"abc"[:100]` — це `"abc"`, а `"abc"[100]` кидає `IndexError`.

## Методи на щодень

| Метод | Приклад | Результат |
| --- | --- | --- |
| `split` | `"a, b".split(", ")` | `["a", "b"]` |
| `split()` | `" a   b ".split()` | `["a", "b"]`, будь-які пробіли |
| `join` | `"-".join(["a", "b"])` | `"a-b"` |
| `replace` | `"aa".replace("a", "b")` | `"bb"` |
| `lower`, `casefold` | `"Straße".casefold()` | `"strasse"`, для порівнянь |
| `startswith`, `endswith` | `"a.pdf".endswith(".pdf")` | `True` |
| `removeprefix` | `"v1.2".removeprefix("v")` | `"1.2"` |
| `in` | `"cat" in "concatenate"` | `True` |

Зауважте, що `join` — метод роздільника. Збирайте ним довгий текст із багатьох шматків: додавання рядків у циклі щоразу копіює текст наново.

## F-рядки

Поставте `f` перед лапками, а у фігурні дужки — будь-який вираз. Після двокрапки йде формат:

```python
name, score, tokens = "rag-v2", 0.87654, 1234567
print(f"{name}: {score:.1%} on {tokens:,} tokens")
print(f"|{name:<10}|{name:>10}|{name:^10}|")
print(f"{score=:.2f}")
print(f"{{literal braces}}")
```

```text
rag-v2: 87.7% on 1,234,567 tokens
|rag-v2    |    rag-v2|  rag-v2  |
score=0.88
{literal braces}
```

`{score=}` виводить ім'я разом зі значенням, що зручно для налагодження.

## Текст і байти

Файли й мережа переносять **байти**. `"Київ".encode("utf-8")` перетворює текст на байти, а `.decode("utf-8")` — назад:

```python
data = "Київ".encode("utf-8")
print(len("Київ"), len(data), data[:2])
print(data.decode("utf-8"))
```

```text
4 8 b'\xd0\x9a'
Київ
```

Чотири символи тут — це вісім байтів. Кількість токенів — третя міра, відмінна від обох.
