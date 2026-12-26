Моделі беруть таблицю чисел. Життя дає пропуски, міста, дати й тексти. Підготовка часто вирішує більше, ніж вибір моделі.

## Категорії

Лінійна модель множить значення на вагу, тож «Київ = 0, Львів = 1, Одеса = 2» означало б, що Одеса — це два Львови. Кодування **one-hot** створює окремий стовпець для кожного значення:

```python
import pandas as pd
from sklearn.preprocessing import OneHotEncoder

train = pd.DataFrame({"city": ["Kyiv", "Lviv", "Odesa", "Kyiv"]})
encoder = OneHotEncoder(handle_unknown="ignore", sparse_output=False).set_output(transform="pandas")
print(encoder.fit_transform(train))
print("a new city:", encoder.transform(pd.DataFrame({"city": ["Paris"]})).to_numpy())
```

```text
   city_Kyiv  city_Lviv  city_Odesa
0        1.0        0.0         0.0
1        0.0        1.0         0.0
2        0.0        0.0         1.0
3        1.0        0.0         0.0
a new city: [[0. 0. 0.]]
```

`handle_unknown="ignore"` важливий: рано чи пізно надійде значення, якого не було в навчанні, і сервіс не має через це впасти. Чому не `pd.get_dummies`? Він не пам'ятає навчальних стовпців, тож для нової таблиці створив би інші.

Якщо категорії мають порядок («малий», «середній», «великий»), беріть `OrdinalEncoder` із цим порядком. Якщо їх тисячі, дивіться наступну лекцію.

## Масштаб

Моделі, які вимірюють відстані або обмежують ваги, плутаються через різні одиниці:

```python
import numpy as np
from sklearn.datasets import load_wine
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)
print("the largest feature:", X.max(), "| the smallest:", X.max(axis=0).min())
print("neighbours as is:      ", cross_val_score(KNeighborsClassifier(), X, y).mean().round(2))
print("neighbours with scaling:", cross_val_score(make_pipeline(StandardScaler(), KNeighborsClassifier()), X, y).mean().round(2))
```

```text
the largest feature: 1680.0 | the smallest: 0.66
neighbours as is:       0.69
neighbours with scaling: 0.95
```

Без масштабування відстань визначає одна ознака, яка вимірюється тисячами. `StandardScaler` робить середнє 0, а відхилення 1. Якщо є викиди, кращий `RobustScaler`, а для довгих хвостів спершу візьміть логарифм. Деревам і лісам масштабування не потрібне.

## Усе в одному конвеєрі

Для різних стовпців кроки різні. `ColumnTransformer` збирає їх докупи, а `Pipeline` поєднує підготовку з моделлю:

```python
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

df = pd.DataFrame({
    "age": [25, 40, np.nan, 31, 58, 45, 22, 36],
    "city": ["Kyiv", "Lviv", "Kyiv", "Odesa", "Lviv", "Kyiv", "Odesa", "Kyiv"],
    "bought": [0, 1, 0, 0, 1, 1, 0, 0],
})
prepare = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), ["age"]),
    ("cat", OneHotEncoder(handle_unknown="ignore"), ["city"]),
])
model = make_pipeline(prepare, LogisticRegression()).fit(df[["age", "city"]], df["bought"])
print(model[0].get_feature_names_out().tolist())
print(model.predict(pd.DataFrame({"age": [np.nan, 60], "city": ["Paris", "Lviv"]})))
```

```text
['num__age', 'cat__city_Kyiv', 'cat__city_Lviv', 'cat__city_Odesa']
[0 1]
```

Чому це краще за окремі кроки:

1. **Без витоків.** Під час крос-валідації медіана, масштаб і список міст вивчаються наново на кожній навчальній частині.
2. **Те саме в роботі.** Сервіс отримує сирий рядок, і конвеєр готує його точно так, як під час навчання. Дві копії коду підготовки, одна для навчання й одна для сервісу, завжди розходяться.
3. **Один об'єкт**, який зберігають, переносять і налаштовують.

## Пропуски

- `SimpleImputer(strategy="median")` для чисел; `add_indicator=True` додає стовпець «тут бракувало значення».
- Для категорій — окреме значення, «unknown».
- Градієнтний бустинг (`HistGradientBoosting…`) приймає пропуски як є.

## Перевірте, що вийшло

Після підготовки подивіться на розмір і назви стовпців. Якщо 5 стовпців перетворилися на 40 000, один із них, мабуть, був ідентифікатором. А ідентифікатор — не ознака: модель запам'ятає людей, а не закономірності.
