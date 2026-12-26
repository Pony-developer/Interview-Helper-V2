**Векторизований** код каже, що зробити з цілим масивом, а цикл виконується всередині NumPy, у скомпільованому коді. Він коротший, а на великих даних у десятки разів швидший.

```python
import numpy as np

celsius = np.array([18.0, 21.5, 30.0])
print(celsius * 9 / 5 + 32)
print(np.sqrt(celsius).round(2), np.maximum(celsius, 20))
```

```text
[64.4 70.7 86. ]
[4.24 4.64 5.48] [20.  21.5 30. ]
```

## Уздовж осі

`sum`, `mean`, `min`, `max`, `std` працюють з усім масивом або вздовж однієї осі. `axis=0` іде вниз рядками й дає результат для кожного **стовпця**; `axis=1` — для кожного **рядка**.

```python
import numpy as np

sales = np.array([[5, 1, 3], [2, 4, 6]])         # shops × days
print("all:", sales.sum(), "| per day:", sales.sum(axis=0), "| per shop:", sales.sum(axis=1))
print("best day of each shop:", sales.argmax(axis=1))
print("share of the shop's total:")
print((sales / sales.sum(axis=1, keepdims=True)).round(2))
```

```text
all: 21 | per day: [7 5 9] | per shop: [ 9 12]
best day of each shop: [0 2]
share of the shop's total:
[[0.56 0.11 0.33]
 [0.17 0.33 0.5 ]]
```

Останній рядок ділить масив `(2, 3)` на масив `(2, 1)`: менший розтягується до більшого. Це **broadcasting**; докладно його пояснює курс «Математика для ШІ».

## `if` для масиву

```python
import numpy as np

score = np.array([35, 72, 90, 51])
print(np.where(score >= 60, "pass", "fail"))
print(np.select([score >= 85, score >= 60], ["A", "B"], default="C"))
print(np.clip(score, 40, 80))
print(np.array(["low", "middle", "high"])[np.digitize(score, [50, 80])])
```

```text
['fail' 'pass' 'pass' 'fail']
['C' 'B' 'A' 'C']
[40 72 80 51]
['low' 'middle' 'high' 'middle']
```

- `np.where(умова, так, ні)` обирає з двох;
- `np.select` перевіряє кілька умов по черзі;
- `np.clip` обрізає значення до діапазону;
- `np.digitize` дає номер проміжку, а масив назв перетворює номери на слова.

Останній прийом, масив, індексований масивом чисел, замінює словник і цикл.

## Пошук і підрахунок

```python
import numpy as np

city = np.array(["Kyiv", "Lviv", "Kyiv", "Odesa", "Kyiv"])
names, counts = np.unique(city, return_counts=True)
order = np.argsort(-counts, kind="stable")
print(names[order], counts[order])
print(np.isin(city, ["Lviv", "Odesa"]), np.flatnonzero(city == "Kyiv"))
```

```text
['Kyiv' 'Lviv' 'Odesa'] [3 1 1]
[False  True False  True False] [0 2 4]
```

## Наскільки швидше

```python
import time
import numpy as np

x = np.random.default_rng(0).normal(size=300_000)
values = x.tolist()

start = time.perf_counter()
a = sum(v * v for v in values)
loop = time.perf_counter() - start

start = time.perf_counter()
b = (x ** 2).sum()
vector = time.perf_counter() - start
print("same result:", np.isclose(a, b), "| at least 5 times faster:", loop > 5 * vector)
```

```text
same result: True | at least 5 times faster: True
```

Цикл повільний через роботу Python на кожному кроці: узяти об'єкт, перевірити тип, створити новий об'єкт. Якщо перебирати поелементно масив, буде ще повільніше, ніж зі списком.

## Коли цикл доречний

- елементів кілька сотень;
- кожен крок залежить від попереднього, а готової функції немає;
- час іде на щось інше, як-от запит у мережу.

І не платіть пам'яттю: `x[:, None] - y[None, :]` для двох масивів по 100 000 створює 10 мільярдів чисел. Таке обробляйте частинами.

## Випадкові числа

```python
import numpy as np

rng = np.random.default_rng(42)
print(rng.integers(1, 7, size=5), rng.permutation(5))
print(np.random.default_rng(42).integers(1, 7, size=5))
```

```text
[1 5 4 3 3] [0 3 4 1 2]
[1 5 4 3 3]
```

Той самий **seed** дає ті самі числа. Створіть один генератор на початку програми й передавайте його функціям: тоді експеримент можна повторити. Старіший `np.random.seed()` змінює глобальний стан для всього коду одразу, тож його краще уникати.
