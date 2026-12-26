На курсах дані приходять охайним CSV. На роботі вони в базах, у хмарних сховищах, за API та в чиїйсь електронній таблиці.

## База даних

`pd.read_sql` виконує запит і повертає таблицю. Ось SQLite, вбудований у Python; для PostgreSQL відрізняється лише підключення:

```python
import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")
pd.DataFrame({
    "city": ["Kyiv", "Lviv", "Kyiv", "Odesa"], "amount": [100, 40, 60, 80], "status": ["paid", "paid", "new", "paid"],
}).to_sql("orders", db, index=False)

query = "SELECT city, SUM(amount) AS total FROM orders WHERE status = ? GROUP BY city ORDER BY total DESC"
print(pd.read_sql(query, db, params=("paid",)))
```

```text
    city  total
0   Kyiv    100
1  Odesa     80
2   Lviv     40
```

Два правила:

1. **Значення йдуть у `params`**, а не в f-рядок. Інакше значення на кшталт `' OR 1=1 --` стане частиною команди: це SQL-ін'єкція.
2. **Нехай працює база.** Фільтруйте, групуйте й обирайте стовпці в запиті. `SELECT *` по таблиці на сто мільйонів рядків заповнить вашу пам'ять і сповільнить сайт, що користується тією самою базою.

Що краще писати на SQL, а що на pandas? Вибірка, з'єднання й підсумки великих таблиць — це SQL. Очищення тексту, зміна форми, статистика, графіки й ознаки для моделі — це pandas.

## SQL по власних таблицях

**DuckDB** — аналітична база всередині вашої програми. Вона бачить DataFrame за іменами змінних і читає файли, не завантажуючи їх повністю:

```python
import duckdb
import pandas as pd

calls = pd.DataFrame({"model": ["small", "large", "small"], "ms": [200, 900, 300]})
print(duckdb.sql("SELECT model, count(*) AS n, avg(ms) AS mean_ms FROM calls GROUP BY model ORDER BY model").df())
```

```text
   model  n  mean_ms
0  large  1    900.0
1  small  2    250.0
```

З файлами це виглядає так: `duckdb.sql("SELECT … FROM 'logs/*.parquet'")`. Це добрий спосіб працювати з даними, більшими за пам'ять.

## Формати файлів

| Формат | Добре | Погано |
| --- | --- | --- |
| CSV | відкривається всюди | без типів, повільний, суперечки про роздільники |
| JSON, JSONL | вкладені дані, журнали, дані для моделей | великий, повільний |
| Excel | саме його надсилають люди | оформлення замість структури, псує дати |
| Parquet | малий, швидкий, зберігає типи | оком не прочитати |

Дані для власної роботи найкраще зберігати в **Parquet**:

```python
import os
import pandas as pd
import pyarrow          # the library that pandas uses for Parquet

df = pd.DataFrame({"day": pd.date_range("2026-01-01", periods=5000, freq="h"), "zip": ["01001", "79000"] * 2500})
df.to_csv("data.csv", index=False)
df.to_parquet("data.parquet")
print("Parquet is at least twice as small:", os.path.getsize("data.csv") > 2 * os.path.getsize("data.parquet"))
print("csv:    ", pd.read_csv("data.csv").dtypes.astype(str).to_dict())
print("parquet:", pd.read_parquet("data.parquet").dtypes.astype(str).to_dict())
print(pd.read_parquet("data.parquet", columns=["zip"]).shape)
```

```text
Parquet is at least twice as small: True
csv:     {'day': 'str', 'zip': 'int64'}
parquet: {'day': 'datetime64[us]', 'zip': 'str'}
(5000, 1)
```

Після CSV дата стала текстом, а поштові індекси — числами. Parquet зберіг обидва, а ще вміє читати лише потрібні стовпці.

## API

Сервіси повертають сторінки вкладеного JSON. Схема завжди однакова: зібрати записи з усіх сторінок, а потім розгорнути.

```python
import pandas as pd

pages = [                                     # as if from GET /tickets?page=1, 2
    {"items": [{"id": 1, "user": {"name": "Anna", "plan": "pro"}, "tags": ["bug"]}], "next": 2},
    {"items": [{"id": 2, "user": {"name": "Ivan"}, "tags": []}], "next": None},
]
records = [item for page in pages for item in page["items"]]
print(pd.json_normalize(records))
```

```text
   id   tags user.name user.plan
0   1  [bug]      Anna       pro
1   2     []      Ivan       NaN
```

Збережіть сирі відповіді у файл до обробки. Якщо завтра у вашому коді знайдеться помилка, не доведеться завантажувати все знову.

## Перш ніж узяти дані

- Чи можна ними користуватися? Це обмежують персональні дані, ліцензії та договори з клієнтами.
- Наскільки вони свіжі, і як часто оновлюються?
- Хто знає, що означають стовпці? `status = 3` з таблиці не вгадати.
