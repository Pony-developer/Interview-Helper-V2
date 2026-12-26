Інтерв'юери люблять короткі програми із сюрпризом. Прикрийте вивід і вгадайте, перш ніж дивитися.

## Один список на всіх

```python
def add(item, items=[]):
    items.append(item)
    return items

print(add(1), add(2))
```

```text
[1, 2] [1, 2]
```

Типове значення створюється **один раз**, під час визначення функції, тож обидва результати — той самий список. Пишіть `items=None` і створюйте список усередині.

```python
rows = [[0] * 2] * 2
rows[0][0] = 1
print(rows)
```

```text
[[1, 0], [1, 0]]
```

`* 2` повторив посилання, а не список. Пишіть `[[0] * 2 for _ in range(2)]`.

## Імена та значення

```python
a = [1, 2]
b = a
a += [3]
print(b)
a = a + [4]
print(b, a is b)
```

```text
[1, 2, 3]
[1, 2, 3] False
```

Для списку `+=` змінює його на місці, а `a + [4]` створює новий.

```python
x = 10

def show():
    print(x)
    x = 20

try:
    show()
except UnboundLocalError as error:
    print(type(error).__name__)
```

```text
UnboundLocalError
```

Присвоєння будь-де у функції робить ім'я локальним у **всій** функції.

## Порівняння

```python
print(1 < 3 < 2, (1 < 3) < 2)
print(True + True, isinstance(True, int))
print([] == False, bool([]), not [])
print(0.1 + 0.2 == 0.3, round(2.5), round(3.5))
print({1: "a", 1.0: "b", True: "c"})
```

```text
False True
2 True
False False True
False 2 4
{1: 'c'}
```

- `a < b < c` означає `a < b and b < c`;
- `bool` — різновид `int`, а `1`, `1.0` і `True` рівні й мають рівні хеші, тож це один ключ;
- порожній список в умові хибний, але не дорівнює `False`;
- `round` рівно посередині округлює до найближчого **парного** числа.

## Зміна під час циклу

```python
numbers = [2, 4, 6, 7]
for n in numbers:
    if n % 2 == 0:
        numbers.remove(n)
print(numbers)
```

```text
[4, 7]
```

Після видалення решта зсувається ліворуч, і цикл один елемент пропускає. Словник у такій ситуації кидає `RuntimeError`.

## Порядок виконання

```python
def f():
    try:
        return "try"
    finally:
        print("finally")

print(f())
print([n for n in range(3)], (n for n in range(3)).__class__.__name__)
print("a" or 1 / 0, [] or "default", 0 and 1 / 0)
```

```text
finally
try
[0, 1, 2] generator
a default 0
```

`or` повертає перший істинний операнд, `and` — перший хибний, а те, що далі, взагалі не обчислюється.

## Найдивніше

```python
t = ([1],)
try:
    t[0] += [2]
except TypeError as error:
    print(error)
print(t)
```

```text
'tuple' object does not support item assignment
([1, 2],)
```

`+=` спершу змінив список, а потім спробував покласти його назад у кортеж. Тож помилка є, **і** список змінився.

На співбесіді міркуйте вголос: які об'єкти існують, які імена на них указують і коли виконується код. Це цінніше за вгадану відповідь.
