Дані рідко лежать в одній таблиці. Замовлення в одній, клієнти в іншій, товари в третій. Їх поєднує **ключ**: стовпець, який є в обох.

```python
import pandas as pd

orders = pd.DataFrame({"order": [1, 2, 3], "customer": [10, 20, 99], "amount": [50, 70, 30]})
customers = pd.DataFrame({"customer": [10, 20, 30], "name": ["Anna", "Ivan", "Olha"]})

for how in ("inner", "left", "outer"):
    print(how)
    print(orders.merge(customers, on="customer", how=how))
```

```text
inner
   order  customer  amount  name
0      1        10      50  Anna
1      2        20      70  Ivan
left
   order  customer  amount  name
0      1        10      50  Anna
1      2        20      70  Ivan
2      3        99      30   NaN
outer
   order  customer  amount  name
0    1.0        10    50.0  Anna
1    2.0        20    70.0  Ivan
2    NaN        30     NaN  Olha
3    3.0        99    30.0   NaN
```

| `how` | Що лишається |
| --- | --- |
| `inner` (типово) | лише рядки, що мають пару |
| `left` | усі рядки лівої таблиці |
| `right` | усі рядки правої |
| `outer` | усі рядки обох |

Типовий `inner` тихо втратив замовлення на 30. Для аналізу зазвичай безпечніший `left`: головна таблиця лишається цілою, а відсутні пари видно. Якщо ключі називаються по-різному, пишіть `left_on="customer_id", right_on="id"`.

## Головна пастка: рядки множаться

А якщо ключ трапляється праворуч кілька разів? Кожен збіг створює рядок:

```python
import pandas as pd

orders = pd.DataFrame({"order": [1, 2], "amount": [100, 50]})
items = pd.DataFrame({"order": [1, 1, 1, 2], "product": ["pen", "ink", "pad", "pen"]})

joined = orders.merge(items, on="order")
print(joined)
print("true revenue:", orders["amount"].sum(), "| after the join:", joined["amount"].sum())
```

```text
   order  amount product
0      1     100     pen
1      1     100     ink
2      1     100     pad
3      2      50     pen
true revenue: 150 | after the join: 350
```

Сума зросла більш ніж удвічі, і ніхто не поскаржився. Це найдорожча помилка в аналітиці, і в SQL вона така сама. Захистів два.

**Скажіть, чого чекаєте.** `validate` перевіряє ключі:

```python
import pandas as pd

orders = pd.DataFrame({"order": [1, 2], "customer": [10, 20]})
customers = pd.DataFrame({"customer": [10, 10, 20], "name": ["Anna", "Anna K.", "Ivan"]})
try:
    orders.merge(customers, on="customer", how="left", validate="many_to_one")
except pd.errors.MergeError as error:
    print("MergeError:", str(error).split("\n")[0])
```

```text
MergeError: Merge keys are not unique in right dataset; not a many-to-one merge
```

`many_to_one` означає «праворуч кожен ключ трапляється щонайбільше раз». Є також `one_to_one` та `one_to_many`.

**Агрегуйте до з'єднання.** Якщо потрібна кількість позицій у замовленні, спершу порахуйте їх, а потім поєднуйте рядок з рядком.

І завжди порівнюйте `len` до й після.

## Що не збіглося

`indicator=True` додає стовпець, який каже, звідки рядок:

```python
import pandas as pd

a = pd.DataFrame({"key": ["x", "y", "z"]})
b = pd.DataFrame({"key": ["y", "z", "w"]})
both = a.merge(b, on="key", how="outer", indicator=True)
print(both)
print(both["_merge"].value_counts().to_dict())
```

```text
  key      _merge
0   w  right_only
1   x   left_only
2   y        both
3   z        both
{'both': 2, 'left_only': 1, 'right_only': 1}
```

Якщо пари немає в занадто багатьох рядків, причина майже завжди в самих ключах: пробіли, регістр літер, `"001"` проти `1`, кирилична «А» замість латинської «A». Очистьте ключі з обох боків перед з'єднанням.

## Одне значення: `map`

Щоб додати єдиний стовпець із таблиці «ключ → значення», коротший `map`, і він не може помножити рядки:

```python
import pandas as pd

orders = pd.DataFrame({"order": [1, 2, 3], "country": ["UA", "PL", "XX"]})
names = pd.Series({"UA": "Ukraine", "PL": "Poland"})
print(orders.assign(country=orders["country"].map(names).fillna("other")))
```

```text
   order  country
0      1  Ukraine
1      2   Poland
2      3    other
```

## Одна під одною: `concat`

Таблиці з однаковими стовпцями, як-от файли за різні місяці, складають одну під одну:

```python
import pandas as pd

months = {"jan": pd.DataFrame({"id": [1, 2], "sum": [5, 6]}), "feb": pd.DataFrame({"id": [3], "total": [7]})}
print(pd.concat(months, names=["month"]).reset_index(level="month"))
```

```text
  month  id  sum  total
0   jan   1  5.0    NaN
1   jan   2  6.0    NaN
0   feb   3  NaN    7.0
```

Погляньте: у лютому стовпець перейменували, тож замість помилки маємо пропуски. Порівнюйте назви стовпців, перш ніж складати файли. І не викликайте `concat` у циклі: зберіть таблиці у список і складіть один раз.
