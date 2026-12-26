**Список** — це впорядкована послідовність, яку можна змінювати:

```python
messages = ["hi", "how are you?"]
messages.append("bye")          # one item at the end
messages.extend(["a", "b"])     # several items
messages.insert(0, "start")     # before position 0: moves all the others
last = messages.pop()           # removes and returns the last item
messages.remove("a")            # removes the first equal item
print(messages, last, len(messages))
print("bye" in messages, messages.index("bye"), messages[-2:])
```

```text
['start', 'hi', 'how are you?', 'bye'] b 4
True 3 ['how are you?', 'bye']
```

`append` і `pop()` наприкінці швидкі. На початку ж доводиться зсувати все, тож для черги беріть `collections.deque` з `appendleft` і `popleft`.

## Сортування

`sorted(x)` повертає новий список, а `x.sort()` змінює наявний і повертає `None`. `key` — це функція, яка каже, що саме порівнювати:

```python
results = [("doc-b", 0.71), ("doc-a", 0.93), ("doc-c", 0.71)]
print(sorted(results, key=lambda r: r[1], reverse=True))
print(sorted(results, key=lambda r: (-r[1], r[0])))
print(max(results, key=lambda r: r[1]))
```

```text
[('doc-a', 0.93), ('doc-b', 0.71), ('doc-c', 0.71)]
[('doc-a', 0.93), ('doc-b', 0.71), ('doc-c', 0.71)]
('doc-a', 0.93)
```

Кортеж як ключ сортує за першою частиною, а потім за другою. Сортування **стабільне**: рівні елементи зберігають свій порядок.

## Копії

`b = a` дає тому самому списку друге ім'я. `a.copy()` чи `a[:]` створює новий зовнішній список, але елементи всередині лишаються спільними: копія **поверхнева**.

```python
import copy

chat = [{"role": "user", "text": "Hi"}]
shallow = chat.copy()
deep = copy.deepcopy(chat)
chat[0]["text"] = "Changed"
print(shallow[0]["text"], deep[0]["text"])

grid = [[0] * 2] * 2     # the same row twice
grid[0][0] = 1
print(grid)
```

```text
Changed Hi
[[1, 0], [1, 0]]
```

Функція, якій передали список, отримує оригінал. Якщо вона його змінить, це побачить і той, хто викликав. Повертайте натомість новий список, якщо зміна не є метою функції.

## Кортежі

**Кортеж** змінити не можна. Беріть його для сталої групи значень, які йдуть разом, як-от пара з назви та оцінки:

```python
point = 3, 4                    # the parentheses are optional
x, y = point
first, *middle, last = [1, 2, 3, 4, 5]
single = (1,)                   # the comma makes the tuple
print(x + y, first, middle, last, single)
```

```text
7 1 [2, 3, 4] 5 (1,)
```

Функція, яка повертає кілька значень, повертає кортеж: `return answer, tokens`. Коли частинам потрібні імена, краще підійде dataclass: ви зустрінете його в модулі про класи.
