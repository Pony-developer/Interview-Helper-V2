pandas тримає всю таблицю в пам'яті, а операції роблять копії, тож пам'яті потрібно в кілька разів більше, ніж займає таблиця. Для більшості робіт цього вистачає. Коли ні, ідіть цим списком і зупиніться, щойно допоможе.

## 1. Не завантажуйте зайвого

Стовпці — через `usecols`, рядки — через `WHERE` у запиті, місяці — окремими файлами. І тримайте дані в Parquet, а не в CSV.

## 2. Оберіть менші типи

```python
import numpy as np
import pandas as pd

n = 100_000
rng = np.random.default_rng(0)
df = pd.DataFrame({
    "city": rng.choice(["Kyiv", "Lviv", "Odesa"], n),
    "age": rng.integers(18, 80, n),
    "score": rng.random(n),
}).astype({"age": "int64"})
small = df.astype({"city": "category", "age": "int8", "score": "float32"})
ratio = df.memory_usage(deep=True).sum() / small.memory_usage(deep=True).sum()
print("at least 3 times smaller:", ratio > 3)
print(small.dtypes.astype(str).to_dict())
print(small["city"].cat.categories.tolist(), small["city"].cat.codes.head(3).tolist())
```

```text
at least 3 times smaller: True
{'city': 'category', 'age': 'int8', 'score': 'float32'}
['Kyiv', 'Lviv', 'Odesa'] [2, 1, 1]
```

`category` зберігає кожен текст один раз, а в рядках — мале число. Це вигідно, коли різних значень небагато. `int8` вміщує лише −128…127: спершу перевірте діапазон, бо значення, яке не вміщується, зіпсується. `df.memory_usage(deep=True)` показує, скільки займає кожен стовпець.

## 3. Уникайте повільного коду

Цикли по рядках (`iterrows`, `apply(axis=1)`) — звична причина того, що «pandas повільний». Замініть їх операціями над стовпцями, `map` і `merge`, і пів години перетвориться на секунди.

## 4. Читайте частинами

Якщо результат малий, уся таблиця одразу не потрібна:

```python
import io
import pandas as pd

file = io.StringIO("city,amount\n" + "Kyiv,10\nLviv,5\nKyiv,1\n" * 1000)

total = pd.Series(dtype="int64")
for part in pd.read_csv(file, chunksize=700):
    total = total.add(part.groupby("city")["amount"].sum(), fill_value=0)
print(total.astype("int64").to_dict())
```

```text
{'Kyiv': 11000, 'Lviv': 5000}
```

Суми й кількості можна додавати за частинами. Середні — ні: тримайте суму та кількість. А медіану так не скласти взагалі.

## 5. Візьміть інший рушій

**DuckDB** (SQL) і **Polars** (бібліотека, схожа на pandas) читають файли частинами, використовують усі ядра процесора й завантажують лише потрібні стовпці.

```python
import polars as pl

orders = pl.DataFrame({"city": ["Kyiv", "Lviv", "Kyiv", "Odesa"], "amount": [10, 40, 25, 3]})
query = (
    orders.lazy()
    .filter(pl.col("amount") > 5)
    .group_by("city")
    .agg(pl.col("amount").sum().alias("total"), pl.len().alias("orders"))
    .sort("total", descending=True)
)
print(query.collect().to_dicts())
```

```text
[{'city': 'Lviv', 'total': 40, 'orders': 1}, {'city': 'Kyiv', 'total': 35, 'orders': 2}]
```

`lazy()` лише записує план, а `collect()` його виконує. Бачачи весь план, Polars переносить фільтр у саме читання файлу. Для файлу починають із `pl.scan_parquet("orders/*.parquet")`.

Обидва легко обмінюються даними з pandas. Звичне поєднання: важке фільтрування й групування в DuckDB або Polars, а потім мала таблиця в pandas для графіків і моделей.

## 6. Багато комп'ютерів

**Spark** і хмарні сховища на кшталт BigQuery чи Snowflake — для терабайтів. Вони коштують грошей і ускладнюють життя, а один звичайний комп'ютер із DuckDB дає раду десяткам гігабайтів.

## Вимірюйте

Перш ніж щось прискорювати, з'ясуйте, що саме повільне: `time.perf_counter()` довкола кроків або `%timeit` у ноутбуці. Зазвичай 90% часу забирає один крок, і не той, про який ви думали.
