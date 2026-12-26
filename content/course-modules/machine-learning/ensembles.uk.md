Одне дерево нестабільне. Багато дерев разом — серед найкращих моделей для таблиць. Поєднати їх можна двома способами.

## Випадковий ліс: спитати багатьох і усереднити

Якщо сто людей угадують вагу бика, середнє їхніх здогадів краще майже за кожен окремий, якщо вони помиляються **незалежно**. Щоб дерева були різними, кожне отримує:

- власну випадкову вибірку рядків із повтореннями (**бутстреп**);
- для кожного питання — лише випадкову частину ознак.

```python
from sklearn.datasets import load_digits
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier

X, y = load_digits(return_X_y=True)
print("one tree: ", cross_val_score(DecisionTreeClassifier(random_state=0), X, y).mean().round(3))
for n in (5, 30, 150):
    forest = RandomForestClassifier(n, random_state=0)
    print(f"{n:3} trees:", cross_val_score(forest, X, y).mean().round(3))
```

```text
one tree:  0.786
  5 trees: 0.869
 30 trees: 0.929
150 trees: 0.939
```

Більше дерев не веде до перенавчання, лише до повільнішої роботи, і з якогось моменту виграшу вже немає. Ліс добрий «із коробки»: налаштовувати майже нічого. Кожне дерево не бачило приблизно третини рядків, тож ліс може перевірити себе на них: `oob_score=True`.

## Бустинг: виправляти помилки

У **градієнтному бустингу** дерева йдуть одне за одним. Перше дає грубу відповідь, друге вивчає **помилки** першого, третє — те, що лишилося після обох. Кожен крок малий:

```text
відповідь = середнє + 0.1 · дерево₁ + 0.1 · дерево₂ + 0.1 · дерево₃ + …
```

Дерева мілкі, і їх сотні. 0,1 — це **темп навчання** (learning rate): що він менший, то більше дерев потрібно і то плавніший результат. Це той самий градієнтний спуск, тільки кожен крок — нове дерево.

```python
import numpy as np
from sklearn.ensemble import HistGradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error

rng = np.random.default_rng(0)
X = rng.uniform(0, 1, (3000, 6))
y = 10 * np.sin(np.pi * X[:, 0] * X[:, 1]) + 20 * (X[:, 2] - 0.5) ** 2 + 10 * X[:, 3] + rng.normal(0, 1, 3000)
X[rng.random(X.shape) < 0.05] = np.nan                                  # boosting isn't afraid of gaps
filled = np.where(np.isnan(X), 0.5, X)

print("linear  ", round(mean_absolute_error(y[2000:], LinearRegression().fit(filled[:2000], y[:2000]).predict(filled[2000:])), 2))
print("forest  ", round(mean_absolute_error(y[2000:], RandomForestRegressor(100, random_state=0).fit(filled[:2000], y[:2000]).predict(filled[2000:])), 2))
print("boosting", round(mean_absolute_error(y[2000:], HistGradientBoostingRegressor(random_state=0).fit(X[:2000], y[:2000]).predict(X[2000:])), 2))
```

```text
linear   2.14
forest   1.4
boosting 1.24
```

## Коли зупинитися

На відміну від лісу, бустинг перенавчається, якщо дерев забагато: коли закономірність вичерпано, він починає виправляти шум. Тож частину даних відкладають, і навчання зупиняють, коли помилка на ній більше не зменшується. Це **рання зупинка** (early stopping):

```python
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import train_test_split

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, stratify=y, random_state=0)
model = HistGradientBoostingClassifier(max_iter=1000, learning_rate=0.05, early_stopping=True, n_iter_no_change=20, random_state=0)
model.fit(X_train, y_train)
print("allowed 1000 trees, stopped by itself:", model.n_iter_ < 300, "| accuracy above 0.9:", model.score(X_test, y_test) > 0.9)
```

```text
allowed 1000 trees, stopped by itself: True | accuracy above 0.9: True
```

Головні налаштування: `learning_rate` разом із кількістю дерев, `max_leaf_nodes` або глибина, `min_samples_leaf`. Поставте темп 0,05–0,1, а кількість дерев довірте ранній зупинці.

## Бібліотеки

**XGBoost**, **LightGBM** і **CatBoost** — відомі версії градієнтного бустингу. `HistGradientBoosting…` у scikit-learn працює за тією самою ідеєю, що й LightGBM, і для початку його досить. CatBoost особливо зручний, коли багато категорій.

## Що обрати

| Дані | Спробуйте спершу |
| --- | --- |
| даних мало або потрібне пояснення | лінійна або логістична регресія |
| таблиця на десятки тисяч рядків | градієнтний бустинг |
| немає часу налаштовувати | випадковий ліс |
| тексти, зображення, звук | попередньо навчена нейронна мережа |

На звичайних таблицях бустинг досі змагається з нейронними мережами, а навчається за секунди й без відеокарти. Але завжди починайте з лінійної моделі: якщо бустинг кращий на 0,2%, мабуть, варто лишити просту.
