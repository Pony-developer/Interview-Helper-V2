Що складніша модель, то краще вона підходить до даних, на яких навчалася. Але потрібна вона для інших даних.

```python
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import root_mean_squared_error as rmse
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler

rng = np.random.default_rng(1)
x = np.sort(rng.uniform(0, 6, 60)).reshape(-1, 1)
y = np.sin(x).ravel() + rng.normal(0, 0.3, 60)
train, test = np.arange(60) % 3 == 0, np.arange(60) % 3 != 0         # only 20 points to learn from

for degree in (1, 4, 15):
    model = make_pipeline(PolynomialFeatures(degree), StandardScaler(), LinearRegression()).fit(x[train], y[train])
    print(f"degree {degree:2}: training error {rmse(y[train], model.predict(x[train])):.2f}, test error {rmse(y[test], model.predict(x[test])):.2f}")
```

```text
degree  1: training error 0.49, test error 0.46
degree  4: training error 0.30, test error 0.27
degree 15: training error 0.10, test error 7.30
```

- Степінь 1 надто простий: помилки великі всюди. Це **недонавчання** (underfitting).
- Степінь 4 приблизно те, що треба: помилка на тесті близька до шуму, який є в даних (0,3).
- Степінь 15 чудовий на навчанні й значно гірший на тесті. Разом із кривою він вивчив шум: це **перенавчання** (overfitting).

Ознака перенавчання — **розрив** між помилкою на навчанні й на тесті. За самою лише навчальною помилкою ви обрали б найгіршу модель.

## Ціна за великі ваги

Перенавчену модель видають величезні ваги: щоб пройти крізь кожну точку, їй доводиться різко хитатися. **Регуляризація** додає до помилки штраф за розмір ваг:

```text
Ridge (L2):  Σ помилка² + α · Σ w²
Lasso (L1):  Σ помилка² + α · Σ |w|
```

```python
import numpy as np
from sklearn.linear_model import Lasso, LinearRegression, Ridge
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(0)
X = StandardScaler().fit_transform(rng.normal(size=(40, 8)))
y = 5 * X[:, 0] - 3 * X[:, 1] + rng.normal(0, 3, 40)                 # the other six features are useless
for model in (LinearRegression(), Ridge(alpha=20), Lasso(alpha=1)):
    print(f"{type(model).__name__:17}", model.fit(X, y).coef_.round(1) + 0.0)
```

```text
LinearRegression  [ 4.7 -3.2  0.  -0.6 -0.2 -0.4 -0.1  0.2]
Ridge             [ 3.  -2.   0.2 -0.6 -0.2  0.  -0.4  0.3]
Lasso             [ 3.9 -2.2  0.   0.   0.   0.   0.   0. ]
```

**Ridge** зменшує всі ваги. **Lasso** робить непотрібні точно нульовими, тобто сам добирає ознаки. Натомість обидва трохи зменшують і корисні ваги: модель навмисно трохи помиляється, щоб бути стійкішою. Поєднання обох називається `ElasticNet`.

## Спершу масштаб

Штраф порівнює ваги між собою, тож ознаки мають бути в одному масштабі. Якщо площа у квадратних міліметрах, її вага крихітна, і штраф її не помічає. Тому перед Ridge і Lasso стоїть `StandardScaler`: він віднімає середнє й ділить на відхилення.

## Наскільки сильна

`alpha` не вивчається з даних: це **гіперпараметр**, який задаєте ви. За 0 це звичайна регресія, за нескінченності всі ваги нульові й відповідь — середнє. Найкраще значення десь посередині, і його шукають, пробуючи на даних, що не брали участі в навчанні:

```python
import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.linear_model import RidgeCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler

X, y = load_diabetes(return_X_y=True)
model = make_pipeline(PolynomialFeatures(2), StandardScaler(), RidgeCV(alphas=[0.1, 1, 10, 100, 1000]))
model.fit(X[:300], y[:300])
print("features:", model[1].n_features_in_, "| chosen alpha:", model[-1].alpha_, "| test R²:", round(model.score(X[300:], y[300:]), 2))
```

```text
features: 66 | chosen alpha: 100.0 | test R²: 0.48
```

## Інші способи спростити

Регуляризація — це не лише штраф. Більше даних, менше ознак, мілкіше дерево, раніша зупинка навчання, dropout у нейронних мережах: усе це обмежує свободу моделі вчити шум. Коли модель добра на навчанні й погана на тесті, обирайте з цього списку.

А якщо вона погана **в обох** випадках, регуляризація лише зашкодить. Тоді потрібна гнучкіша модель або кращі ознаки.
