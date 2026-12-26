## Стовпці й рядки

```python
import pandas as pd

df = pd.DataFrame(
    {"name": ["Anna", "Ivan", "Olha", "Petro"], "age": [31, 45, 28, 61], "city": ["Kyiv", "Lviv", "Kyiv", "Odesa"]},
    index=[10, 20, 30, 40],
)
print(df["age"].tolist())                       # one column: a Series
print(df[["name", "city"]].shape)               # a list of columns: a DataFrame
print(df.loc[20, "name"], "|", df.iloc[0, 0])   # by label | by position
print(df.loc[20:30, "name":"age"])
```

```text
[31, 45, 28, 61]
(4, 2)
Ivan | Anna
    name  age
20  Ivan   45
30  Olha   28
```

- `loc[рядки, стовпці]` шукає **мітки**. Зріз містить свій кінець, на відміну від решти Python;
- `iloc[рядки, стовпці]` рахує **позиції** від 0, як список.

Різницю видно після сортування або фільтрування, коли мітки вже не 0, 1, 2. Якщо мітки нічого не означають, перенумеруйте рядки через `reset_index(drop=True)`.

## Фільтри

Умова дає Series із `True` та `False`, який вибирає рядки:

```python
import pandas as pd

df = pd.DataFrame({"name": ["Anna", "Ivan", "Olha", "Petro"], "age": [31, 45, 28, 61], "city": ["Kyiv", "Lviv", "Kyiv", "Odesa"]})
print(df[(df["age"] > 30) & (df["city"] != "Lviv")])
print(df[df["city"].isin(["Kyiv", "Lviv"])]["name"].tolist())
print(df[df["age"].between(28, 45)]["name"].tolist())
print(df.query("age > 40 and city != 'Kyiv'")["name"].tolist())
print("share from Kyiv:", (df["city"] == "Kyiv").mean())
```

```text
    name  age   city
0   Anna   31   Kyiv
3  Petro   61  Odesa
['Anna', 'Ivan', 'Olha']
['Anna', 'Ivan', 'Olha']
['Ivan', 'Petro']
share from Kyiv: 0.5
```

Як і в NumPy, пишіть `&`, `|`, `~` та дужки. Пропущене значення не задовольняє жодної умови, крім `!=`, тож рядки можуть зникнути непомітно: порівнюйте їхню кількість до й після.

## Сортування

```python
import pandas as pd

df = pd.DataFrame({"name": ["Anna", "Ivan", "Olha"], "team": ["b", "a", "b"], "score": [7, 9, 8]})
print(df.sort_values(["team", "score"], ascending=[True, False]))
print(df.nlargest(2, "score")["name"].tolist())
```

```text
   name team  score
1  Ivan    a      9
2  Olha    b      8
0  Anna    b      7
['Ivan', 'Olha']
```

## Нові стовпці

```python
import pandas as pd

df = pd.DataFrame({"item": ["pen", "book"], "price": [2.0, 15.0], "count": [10, 1]})
df["total"] = df["price"] * df["count"]
print(df)
better = df.assign(vat=df["total"] * 0.2).rename(columns={"item": "product"}).drop(columns=["count"])
print(better)
print(df.columns.tolist())
```

```text
   item  price  count  total
0   pen    2.0     10   20.0
1  book   15.0      1   15.0
  product  price  total  vat
0     pen    2.0   20.0  4.0
1    book   15.0   15.0  3.0
['item', 'price', 'count', 'total']
```

`df["total"] = …` змінює таблицю. А `assign`, `rename`, `drop`, `sort_values` і більшість інших методів повертають **нову**, тож їх можна з'єднувати в ланцюжок, а результат треба зберегти.

Для умов беріть `np.where` та `np.select` із попереднього модуля, для замін за словником — `df["code"].map({"UA": "Ukraine"})`. Уникайте `df.apply(f, axis=1)`: це прихований цикл по рядках.

## Змінити деякі рядки

Правильний спосіб — один виклик `loc`: які рядки, який стовпець.

```python
import pandas as pd

df = pd.DataFrame({"name": ["Anna", "Ivan"], "age": [31, 450]})

wrong = df[df["age"] > 120]          # a new table
wrong["age"] = 45                    # it changes only this new table
print("after the wrong way:", df["age"].tolist())

df.loc[df["age"] > 120, "age"] = 45
print("after loc:", df["age"].tolist())
```

```text
after the wrong way: [31, 450]
after loc: [31, 45]
```

У pandas 3 будь-яка вибірка поводиться як копія (це називається **copy-on-write**), тож її зміна ніколи не зачіпає оригінал. У pandas 2 той самий код то працював, то давав знамените `SettingWithCopyWarning`. Із `loc` усе працює всюди.

## Рядки зіставляються за мітками

```python
import pandas as pd

a = pd.Series([1, 2], index=["x", "y"])
b = pd.Series([10, 20], index=["y", "z"])
print(a + b)
```

```text
x     NaN
y    12.0
z     NaN
dtype: float64
```

pandas додає за мітками, а не за порядком. Це захист від переплутаних рядків, але якщо ви на це не чекали, стовпець раптом заповнюється `NaN`. Тоді перевірте індекси обох частин.
