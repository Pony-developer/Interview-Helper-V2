«Чи піде клієнт: так чи ні?» Лінійна регресія могла б відповісти 1,4 або −0,2. **Логістична регресія** додає один крок: пропускає суму крізь **сигмоїду**, яка перетворює будь-яке число на ймовірність від 0 до 1.

```text
z = w₁x₁ + w₂x₂ + … + b          p = 1 / (1 + e⁻ᶻ)
```

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression

rng = np.random.default_rng(0)
n = 2000
df = pd.DataFrame({"days_silent": rng.uniform(0, 60, n), "tickets": rng.integers(0, 5, n)})
z = -4 + 0.08 * df["days_silent"] + 0.7 * df["tickets"]
left = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int)

model = LogisticRegression().fit(df, left)
print("weights:", dict(zip(df.columns, model.coef_[0].round(2).tolist())), "base:", model.intercept_.round(1))

two = pd.DataFrame({"days_silent": [5, 50], "tickets": [0, 3]})
print("probabilities [stays, leaves]:", model.predict_proba(two).round(2).tolist())
print("answers:", model.predict(two))
```

```text
weights: {'days_silent': 0.08, 'tickets': 0.67} base: [-3.8]
probabilities [stays, leaves]: [[0.97, 0.03], [0.12, 0.88]]
answers: [0 1]
```

`predict_proba` дає ймовірність кожного класу, а `predict` порівнює її з 0,5. Беріть імовірності всюди, де можна: 0,51 і 0,99 — це однаково «піде», але діяли б ви по-різному.

Попри назву, логістична регресія — це модель для класифікації.

## Що кажуть ваги

Сума `z` — це логарифм **шансів** (odds), `p / (1 − p)`. Тож вага каже, у скільки разів зміняться шанси, коли ознака зросте на одиницю:

```python
import numpy as np

for name, weight in (("one more ticket", 0.7), ("one more silent day", 0.08), ("ten more silent days", 0.8)):
    print(f"{name}: the odds are multiplied by {np.exp(weight):.2f}")
for p in (0.02, 0.5, 0.95):
    odds = p / (1 - p) * 2
    print(f"twice the odds: {p} -> {odds / (1 + odds):.2f}")
```

```text
one more ticket: the odds are multiplied by 2.01
one more silent day: the odds are multiplied by 1.08
ten more silent days: the odds are multiplied by 2.23
twice the odds: 0.02 -> 0.04
twice the odds: 0.5 -> 0.67
twice the odds: 0.95 -> 0.97
```

Шанси щоразу зростають удвічі, а ймовірність — по-різному: сильно посередині й ледь-ледь на краях. Це розумно: того, хто піде з імовірністю 95%, навряд чи можна підштовхнути ще.

## Навчання

Модель мінімізує **крос-ентропію** (log loss), знайому вам із курсу математики: найдорожче коштує впевнена неправильна відповідь. Прямої формули немає, тож ваги шукають крок за кроком, різновидом градієнтного спуску.

Регуляризація у scikit-learn увімкнена **типово**. Її параметр `C` працює навпаки: мале `C` — це сильний штраф. Тож спершу масштабуйте ознаки, а якщо бачите попередження `ConvergenceWarning`, найчастіше винен саме масштаб.

## Кілька класів

Для трьох і більше класів модель має окремі ваги для кожного, а замість сигмоїди — **softmax**: імовірності в сумі дають 1.

```python
from sklearn.datasets import load_wine
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0, stratify=y)
model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X_train, y_train)
print("accuracy:", round(model.score(X_test, y_test), 3), "| weights:", model[-1].coef_.shape)
print(model.predict_proba(X_test[:2]).round(3).tolist())
```

```text
accuracy: 1.0 | weights: (3, 13)
[[0.001, 0.001, 0.997], [0.867, 0.132, 0.001]]
```

Якщо приклад може мати кілька міток одразу («оплата» і «скарга»), це інша задача: окрема модель «так чи ні» для кожної мітки.

## Де її використовують

Логістична регресія ділить простір прямою (площиною), тож без додаткових ознак не бачить складних форм. Зате вона швидка, дає пристойні ймовірності, а її рішення можна пояснити. Поверх добрих ознак її важко перевершити: наприклад, на **ембедингах** текстів із мовної моделі. «Ембединги + логістична регресія» — поширений і дешевий спосіб розкладати листи за темами.

Останній шар нейронної мережі, який обирає клас, — це теж логістична регресія, тільки ознаки для неї створили попередні шари.
