«Скільки продає кожен регіон?», «Яка середня оцінка кожної моделі?» Будь-яке питання зі словом **кожен** — це групування. Воно має три кроки: поділити рядки на групи, обчислити щось у кожній і поєднати результати.

```python
import pandas as pd

calls = pd.DataFrame({
    "model": ["small", "large", "small", "small", "large"],
    "tokens": [100, 900, 150, 50, 700],
    "ok": [True, True, False, True, True],
})
print(calls.groupby("model")["tokens"].sum())
```

```text
model
large    1600
small     300
Name: tokens, dtype: int64
```

Назви груп стали індексом. Із `as_index=False` вони лишаються звичайним стовпцем, і це зазвичай зручніше.

## Кілька чисел одразу

`agg` з іменами дає готовий звіт. Кожен рядок каже: нова назва = (стовпець, функція).

```python
import pandas as pd

calls = pd.DataFrame({
    "model": ["small", "large", "small", "small", "large"],
    "tokens": [100, 900, 150, 50, 700],
    "ok": [True, True, False, True, True],
})
report = calls.groupby("model", as_index=False).agg(
    calls=("tokens", "size"),
    total=("tokens", "sum"),
    median=("tokens", "median"),
    success=("ok", "mean"),
)
print(report.round(2))
```

```text
   model  calls  total  median  success
0  large      2   1600   800.0     1.00
1  small      3    300   100.0     0.67
```

Корисні функції: `size` (рядки), `count` (заповнені значення), `nunique` (різні значення), `sum`, `mean`, `median`, `min`, `max`, `std`, `first` або власна функція від Series, наприклад `lambda s: s.quantile(0.95)`. Власні повільніші.

Пам'ятайте: середнє з `True` та `False` — це частка.

## Результат для кожного рядка

Іноді число групи потрібне **поруч із кожним рядком**: частка від суми, відхилення від середнього групи. `transform` повертає стовпець тієї самої довжини:

```python
import pandas as pd

df = pd.DataFrame({"team": ["a", "a", "b", "b"], "player": ["x", "y", "z", "w"], "points": [30, 10, 5, 15]})
total = df.groupby("team")["points"].transform("sum")
print(df.assign(share=df["points"] / total, rank=df.groupby("team")["points"].rank(ascending=False)))
```

```text
  team player  points  share  rank
0    a      x      30   0.75   1.0
1    a      y      10   0.25   2.0
2    b      z       5   0.25   2.0
3    b      w      15   0.75   1.0
```

## Найкращі в кожній групі

Відсортуйте й візьміть перші рядки кожної групи:

```python
import pandas as pd

df = pd.DataFrame({"team": ["a", "a", "a", "b", "b"], "player": ["x", "y", "v", "z", "w"], "points": [30, 10, 20, 5, 15]})
print(df.sort_values("points", ascending=False).groupby("team").head(1))
print(df.loc[df.groupby("team")["points"].idxmax(), "player"].tolist())
```

```text
  team player  points
0    a      x      30
4    b      w      15
['x', 'w']
```

## Пастки

```python
import pandas as pd

df = pd.DataFrame({"city": ["Kyiv", "Lviv", None, "Kyiv"], "amount": [10, 20, 100, 30]})
print("whole sum:", df["amount"].sum(), "| over groups:", df.groupby("city")["amount"].sum().sum())
print(df.groupby("city", dropna=False)["amount"].sum())
```

```text
whole sum: 160 | over groups: 60
city
Kyiv     40
Lviv     20
NaN     100
Name: amount, dtype: int64
```

- **Відсутні ключі зникають.** 100 зі 160 пропали без жодного слова. Пишіть `dropna=False` або заповніть ключ заздалегідь.
- **Середнє середніх — не середнє.** Група з 10 рядків і група з 10 000 важили б однаково. Додайте суми й кількості, і лише потім діліть.
- **Малі групи шумлять.** Найвищі й найнижчі середні майже завжди в групах із двох-трьох рядків. Показуйте поруч із середнім розмір групи.
- **Кілька ключів** дають багаторівневий індекс. `as_index=False` або `reset_index()` повертає звичайну таблицю.
