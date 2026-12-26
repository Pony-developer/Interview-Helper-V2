Ноутбук чудовий для досліджень: шматок коду, таблиця, наступний шматок. Але за місяць ніхто не пам'ятає, у якому порядку запускали клітинки і який файл правили вручну. Результат, що знадобиться знову, має створювати **конвеєр** (pipeline): код, який сам іде від сирих даних до готового набору.

## Кроки — це функції

```python
import pandas as pd

def drop_tests(df):
    return df[~df["email"].str.endswith("@test.com")]

def add_total(df, vat):
    return df.assign(total=(df["price"] * df["count"] * (1 + vat)).round(2))

def log(df, name):
    print(f"{name}: {len(df)} rows")
    return df

raw = pd.DataFrame({"email": ["a@x.com", "bot@test.com", "b@x.com"], "price": [10, 1, 20], "count": [2, 1, 1]})
result = (
    raw.pipe(log, "raw")
    .pipe(drop_tests)
    .pipe(log, "without tests")
    .pipe(add_total, vat=0.2)
)
print(result)
```

```text
raw: 3 rows
without tests: 2 rows
     email  price  count  total
0  a@x.com     10      2   24.0
2  b@x.com     20      1   24.0
```

Кожна функція бере таблицю, повертає **нову** й робить щось одне. Такі функції можна перевірити на трьох рядках. `pipe` складає їх у читабельний ланцюжок, а журнал показує, на якому кроці зникають рядки.

## Теки

```text
data/raw/2026-05-01.csv        як прийшло, ніколи не правимо
data/clean/2026-05-01.parquet  результат очищення
data/features/…                готове для моделі
```

Усе, крім `raw`, можна видалити й обчислити знову. Дані зазвичай не тримають у git: вони великі й можуть бути приватними. У git лежить код, а дані — у сховищі, з версіями.

## Щоразу той самий результат

- **Випадковість** із фіксованим seed: `df.sample(100, random_state=0)`.
- **Порядок**: сортуйте, перш ніж узяти «перші 100» або пронумерувати рядки. База віддає рядки в будь-якому порядку.
- **Версії** бібліотек у lock-файлі. Між pandas 2 і 3 змінився навіть тип текстових стовпців.
- **Параметри** в одному місці, а не розкидані по коду: пороги, дати, шляхи.
- **Час**: передавайте дату параметром. Із `datetime.now()` усередині вчорашній день уже не перерахувати.

```python
import pandas as pd

def report(orders, day):
    """Knows nothing about today: the day is a parameter."""
    chosen = orders[orders["date"] == pd.Timestamp(day)]
    return {"day": day, "orders": len(chosen), "sum": int(chosen["amount"].sum())}

orders = pd.DataFrame({"date": pd.to_datetime(["2026-05-01", "2026-05-02", "2026-05-02"]), "amount": [5, 7, 8]})
print(report(orders, "2026-05-02"), report(orders, "2026-05-01"))
```

```text
{'day': '2026-05-02', 'orders': 2, 'sum': 15} {'day': '2026-05-01', 'orders': 1, 'sum': 5}
```

## Безпечно запустити знову

Конвеєри падають: мережа, диск, чиясь описка. Після цього природно запустити їх ще раз, і це не має нашкодити. Такий конвеєр називають **ідемпотентним**.

```python
from pathlib import Path

def append(day, rows):                       # dangerous
    with open("log.txt", "a") as file:
        file.writelines(f"{day},{r}\n" for r in rows)

def replace(day, rows):                      # safe: one file for each day
    temporary = Path(f"{day}.tmp")
    temporary.write_text("".join(f"{day},{r}\n" for r in rows))
    temporary.replace(f"{day}.txt")

for attempt in range(2):                     # the second time after a failure
    append("may-1", [10, 20])
    replace("may-1", [10, 20])
print(len(Path("log.txt").read_text().splitlines()), "rows after append,",
      len(Path("may-1.txt").read_text().splitlines()), "rows after replace")
```

```text
4 rows after append, 2 rows after replace
```

- Замінюйте цілу частину (день, місяць), а не дописуйте. У базі це «видалити день і вставити» в одній транзакції або upsert за ключем.
- Пишіть у тимчасовий файл і перейменовуйте. Якщо програма загине посередині, недописаного результату не буде.
- Обробляйте лише нове, але майте спосіб перерахувати будь-який день.

## Хто його запускає

Спершу вистачить `cron` або запланованого завдання в GitHub Actions. Коли конвеєрів десятки й вони чекають один на одного, беруть оркестратор: Airflow, Dagster чи Prefect. Він запускає завдання в правильному порядку, повторює невдалі й показує історію. Але правил вище він не замінює: повторюване завдання має бути безпечним для повторення.
