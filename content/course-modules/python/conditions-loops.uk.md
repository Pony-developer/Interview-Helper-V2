## Умови

```python
tokens = 5200

if tokens > 8000:
    size = "too long"
elif tokens > 4000:
    size = "long"
else:
    size = "fine"

print(size, "| in range:", 1000 < tokens <= 8000)
print("cheap" if tokens < 1000 else "not cheap")
```

```text
long | in range: True
not cheap
```

Порівняння можна сполучати в ланцюжок, як у математиці. Однорядкова форма `a if condition else b` — це вираз, тож вона вміщається в присвоєння чи виклик.

## Що вважається хибним

`False`, `None`, нуль і кожен **порожній** контейнер (`""`, `[]`, `{}`, `set()`) хибні, а все інше істинне. Тож `if items:` означає «якщо список не порожній».

`and` та `or` повертають один зі своїх операндів, і це не обов'язково `bool`:

```python
print("" or "anonymous", 0 or 10, "a" and "b")
```

```text
anonymous 10 b
```

`value or default` — коротко, але так заміниться й цілком коректний `0` чи `""`. Якщо вони допустимі, пишіть `default if value is None else value`.

## for іде по значеннях

Цикл `for` у Python проходить по елементах будь-чого ітерованого. Індекс потрібен рідко, а коли потрібен, попросіть його в `enumerate`. `zip` іде по кількох послідовностях разом:

```python
models = ["small", "medium", "large"]
prices = [1, 3, 15]

for i, model in enumerate(models, start=1):
    print(i, model)

for model, price in zip(models, prices, strict=True):
    print(model, "costs", price)

print(list(range(3)), list(range(2, 10, 3)))
```

```text
1 small
2 medium
3 large
small costs 1
medium costs 3
large costs 15
[0, 1, 2] [2, 5, 8]
```

Без `strict=True` функція `zip` мовчки зупиняється на найкоротшій послідовності, і так можна не помітити втрату даних.

## while, break, continue, else

`while` повторюється, доки виконується умова; `break` виходить із циклу, `continue` переходить до наступного кроку. Цикл може мати гілку `else`, яка виконується, лише якщо `break` не було:

```python
for attempt in range(1, 4):
    answer = "error" if attempt < 3 else "ok"
    if answer == "ok":
        print("Succeeded on attempt", attempt)
        break
else:
    print("Gave up")
```

```text
Succeeded on attempt 3
```

## match

`match` порівнює значення зі **зразками** й бере перший, що підходить. Він уміє зазирнути всередину списку чи словника й назвати їхні частини:

```python
def describe(event):
    match event:
        case {"type": "text", "text": text}:
            return f"text: {text}"
        case {"type": "tool", "name": name, "args": [first, *_]}:
            return f"{name} starts with {first}"
        case str() | int():
            return "a plain value"
        case _:
            return "something else"

print(describe({"type": "text", "text": "Hi", "id": 7}))
print(describe({"type": "tool", "name": "add", "args": [2, 3]}))
print(describe(42), "|", describe(None))
```

```text
text: Hi
add starts with 2
a plain value | something else
```

Зразок-словник ігнорує зайві ключі, `*_` забирає решту списку, а гілка може мати умову: `case [x] if x > 0`. Звичайне ім'я у зразку **захоплює** значення, а не порівнює його зі змінною з таким іменем.
