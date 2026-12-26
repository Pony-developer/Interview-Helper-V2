Ті самі дані можна розкласти в таблиці по-різному. Для комп'ютера один зі способів значно кращий.

## Охайні дані

В **охайній** (tidy) таблиці:

- кожен **стовпець** — це одна властивість;
- кожен **рядок** — одне спостереження;
- кожна клітинка — одне значення.

Люди люблять **широкі** таблиці, з роками чи товарами у стовпцях. Для аналізу вони незручні: рік сховано в назві стовпця, тож за ним не відфільтрувати, не згрупувати й не покласти його на графік.

## Із широкої в довгу: `melt`

```python
import pandas as pd

wide = pd.DataFrame({"city": ["Kyiv", "Lviv"], "2025": [120, 50], "2026": [150, 45]})
long = wide.melt(id_vars="city", var_name="year", value_name="users")
print(long)
print(long["year"].dtype, "->", long.astype({"year": "int64"})["year"].dtype)
```

```text
   city  year  users
0  Kyiv  2025    120
1  Lviv  2025     50
2  Kyiv  2026    150
3  Lviv  2026     45
str -> int64
```

- `id_vars` — стовпці, що лишаються;
- усі інші згортаються у два: назва (`var_name`) та значення (`value_name`).

Назви стовпців були текстом, тож і рік — текст: перетворіть його.

## Із довгої в широку: `pivot`

Для звіту чи теплової карти зробіть навпаки:

```python
import pandas as pd

long = pd.DataFrame({
    "city": ["Kyiv", "Kyiv", "Lviv", "Lviv", "Lviv"],
    "year": [2025, 2026, 2025, 2026, 2026],
    "users": [120, 150, 50, 40, 5],
})
try:
    long.pivot(index="city", columns="year", values="users")
except ValueError as error:
    print("pivot:", error)
print(long.pivot_table(index="city", columns="year", values="users", aggfunc="sum", margins=True))
```

```text
pivot: Index contains duplicate entries, cannot reshape
year  2025  2026  All
city                 
Kyiv   120   150  270
Lviv    50    45   95
All    170   195  365
```

- `pivot` лише переставляє значення. Якщо на одну клітинку претендують два, він відмовляється, і це корисно: можливо, ви знайшли дублікати;
- `pivot_table` поєднує їх функцією, типово **середнім**. Завжди пишіть `aggfunc` явно;
- `margins=True` додає підсумки.

## Підрахунок пар

Як часто зустрічаються дві категорії? Відповідає `crosstab`, зокрема й у частках:

```python
import pandas as pd

plan = pd.Series(["free", "paid", "free", "paid", "free", "free"], name="plan")
left = pd.Series(["yes", "no", "yes", "no", "no", "yes"], name="left")
print(pd.crosstab(plan, left))
print(pd.crosstab(plan, left, normalize="index").round(2))
```

```text
left  no  yes
plan         
free   1    3
paid   2    0
left    no   yes
plan            
free  0.25  0.75
paid  1.00  0.00
```

Із `normalize="index"` кожен рядок у сумі дає 1: 75% безплатних користувачів пішли, а з платних — ніхто.

## Списки в клітинках

Дані з API часто мають у клітинці список. `explode` дає кожному елементу власний рядок:

```python
import pandas as pd

docs = pd.DataFrame({"doc": ["a", "b"], "tags": [["sql", "python"], ["python"]]})
flat = docs.explode("tags")
print(flat)
print(flat["tags"].value_counts().to_dict())
```

```text
  doc    tags
0   a     sql
0   a  python
1   b  python
{'python': 2, 'sql': 1}
```

А вкладені словники розгортає `pd.json_normalize(records)`: ключ `{"user": {"id": 1}}` стає стовпцем `user.id`.

Після `explode` рядок — це вже не документ, а пара «документ і тег». Якщо тепер скласти довжини документів, деякі порахуються двічі. Спитайте знову: що таке один рядок?
