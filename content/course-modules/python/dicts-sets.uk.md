**Словник** зіставляє ключі зі значеннями та знаходить значення за ключем за сталий час, хоч би скільки їх було. Об'єкти JSON стають словниками, тож у роботі з ШІ ви бачитимете їх усюди.

```python
usage = {"input": 1200, "output": 300}
usage["cached"] = 800                 # add or replace
print(usage["input"], usage.get("images"), usage.get("images", 0))
print("output" in usage, len(usage))

for kind, tokens in usage.items():
    print(f"{kind}: {tokens}")

removed = usage.pop("cached")
print(removed, list(usage), sum(usage.values()))
```

```text
1200 None 0
True 3
input: 1200
output: 300
cached: 800
800 ['input', 'output'] 1500
```

`usage["images"]` кинув би `KeyError`. Беріть квадратні дужки, коли ключ має бути, щоб помилка була гучною, і `get`, коли його може не бути. Словник пам'ятає порядок, у якому додавали ключі.

`|` об'єднує два словники; перемагає правий:

```python
defaults = {"temperature": 0.2, "top_p": 1}
print(defaults | {"temperature": 0.9})
```

```text
{'temperature': 0.9, 'top_p': 1}
```

## Підрахунок і групування

Два помічники з `collections` замінюють звичне «а чи є вже такий ключ?»:

```python
from collections import Counter, defaultdict

words = "the cat and the dog and the bird".split()
counts = Counter(words)
print(counts["the"], counts["fish"], counts.most_common(2))

by_length = defaultdict(list)
for word in words:
    by_length[len(word)].append(word)
print(dict(by_length))
```

```text
3 0 [('the', 3), ('and', 2)]
{3: ['the', 'cat', 'and', 'the', 'dog', 'and', 'the'], 4: ['bird']}
```

Обережно: навіть **читання** відсутнього ключа `defaultdict` додає його. Якщо хочете лише подивитися, беріть `.get()` або `in`.

## Множини

**Множина** зберігає унікальні елементи без порядку. Вона швидко відповідає на два питання: «чи я це вже бачив?» і «що спільного в цих груп?».

```python
liked = {"doc-1", "doc-2", "doc-3"}
found = {"doc-2", "doc-3", "doc-9"}
print(sorted(liked & found), sorted(liked - found), len(liked | found))
print({"doc-2"} <= found, len(set([1, 1, 2])))
```

```text
['doc-2', 'doc-3'] ['doc-1'] 4
True 2
```

`{}` — це порожній **словник**, а порожня множина — `set()`. Порядок множини може змінюватися від запуску до запуску, тож сортуйте її, перш ніж виводити чи порівнювати тексти. Щоб прибрати дублікати й зберегти порядок, пишіть `list(dict.fromkeys(items))`.

## Що може бути ключем

Ключі словника та елементи множини мають бути **хешовними**. Числа, рядки та кортежі з них такі; списки, словники й множини — ні, бо можуть змінюватися. Щоб кешувати за кількома значеннями, беріть кортеж: `cache[(model, prompt)]`.

| Вам потрібно | Беріть |
| --- | --- |
| порядок, дублікати, доступ за позицією | `list` |
| невеликий сталий запис | `tuple` або dataclass |
| значення за ключем | `dict` |
| унікальність, швидкий `in` | `set` |
| черга | `collections.deque` |
