З **лінійною регресією** ви зустрічалися в курсі математики: передбачення — це сума ознак, помножених на ваги, а ваги обирають так, щоб сума квадратів помилок була найменшою. Тепер погляньмо на неї як на робочий інструмент.

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(0)
n = 400
flats = pd.DataFrame({"area": rng.uniform(30, 120, n), "km": rng.uniform(0, 15, n)})
flats["price"] = 20 + 1.2 * flats["area"] - 3 * flats["km"] + rng.normal(0, 8, n)      # thousand dollars

X_train, X_test, y_train, y_test = train_test_split(flats[["area", "km"]], flats["price"], random_state=0)
model = LinearRegression().fit(X_train, y_train)
print("weights:", dict(zip(X_train.columns, model.coef_.round(2).tolist())), "base:", round(model.intercept_, 1))
print("a flat of 60 m², 4 km from the centre:", model.predict(pd.DataFrame({"area": [60], "km": [4]})).round(1))
```

```text
weights: {'area': 1.19, 'km': -3.14} base: 21.3
a flat of 60 m², 4 km from the centre: [80.2]
```

Модель майже відновила числа, з яких зроблено дані: 20, 1,2 та −3. У справжніх даних істинних вам ніхто не скаже.

## Читаємо ваги

«За однакової відстані кожен додатковий квадратний метр додає приблизно 1200 доларів». Слова **за однакової відстані** важливі: вага показує вплив ознаки, коли решта незмінні. Тому:

- якщо дві ознаки майже однакові (площа в метрах і у футах), ваги діляться між ними випадково, і читати кожну окремо немає сенсу;
- ваги в різних одиницях не порівняти: 1,2 за метр і −3 за кілометр не означає, що відстань важливіша;
- вага — не причина. Якщо перенести центр міста, ціни можуть і не послухатися формули.

## Наскільки вона помиляється

```python
import numpy as np
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error

y = np.array([100, 120, 80, 200])
usual = np.array([110, 110, 90, 190])
one_miss = np.array([100, 120, 80, 160])
for name, p in (("always by 10", usual), ("once by 40", one_miss)):
    print(f"{name:13} MAE {mean_absolute_error(y, p):.0f}  RMSE {root_mean_squared_error(y, p):.0f}  R² {r2_score(y, p):.2f}")
```

```text
always by 10  MAE 10  RMSE 10  R² 0.95
once by 40    MAE 10  RMSE 20  R² 0.81
```

- **MAE**, середня абсолютна помилка, — в одиницях цільової змінної: «у середньому помиляємося на 10 тисяч». Людям кажіть саме її.
- **RMSE** сильніше карає за великі помилки. Дві моделі з однаковим MAE різняться саме нею.
- **R²** — частка поясненої дисперсії. 1 — ідеально, 0 — як завжди відповідати середнім, а нижче нуля — гірше за середнє.
- **MAPE**, помилка у відсотках, зручна, але ламається, коли справжні значення близькі до нуля.

Завжди ставте поруч помилку базового рішення: «MAE 10» нічого не каже, доки не відомо, що відповідь «середня ціна» дає 28.

## Подивіться на помилки

Помилки (**залишки**, residuals) доброї моделі схожі на шум. Якщо в них є закономірність, модель щось пропустила:

```python
import numpy as np
from sklearn.linear_model import LinearRegression

rng = np.random.default_rng(3)
x = rng.uniform(0, 10, 300)
y = x**2 + rng.normal(0, 2, 300)                       # the relation is curved
line = LinearRegression().fit(x.reshape(-1, 1), y)
error = y - line.predict(x.reshape(-1, 1))
for low, high in ((0, 2), (2, 8), (8, 10)):
    print(f"x from {low} to {high}: mean error {error[(x >= low) & (x < high)].mean():+.1f}")

curve = LinearRegression().fit(np.c_[x, x**2], y)
print("R²:", round(line.score(x.reshape(-1, 1), y), 3), "->", round(curve.score(np.c_[x, x**2], y), 3))
```

```text
x from 0 to 2: mean error +7.9
x from 2 to 8: mean error -4.4
x from 8 to 10: mean error +7.8
R²: 0.937 -> 0.995
```

На краях пряма занизька, посередині зависока: ознака кривої. Її виправляє ознака `x²`. Модель лишається лінійною за **вагами**, а ознаки можуть бути будь-якими: квадрати, логарифми, добутки.

Якщо в цільової змінної довгий хвіст, як у цін і зарплат, часто навчають на логарифмі: `np.log1p(y)`, а відповідь повертають через `np.expm1`. Тоді помилки рахуються у відносному вимірі.

## Навіщо така проста модель

Лінійна регресія навчається за мілісекунди, її легко пояснити й важко зламати. Це ідеальна перша модель і мірка для складних. Її межі: вона не бачить кривих і поєднань ознак, доки ви їх не додасте, чутлива до викидів і впевнено продовжує пряму там, де даних не було.
