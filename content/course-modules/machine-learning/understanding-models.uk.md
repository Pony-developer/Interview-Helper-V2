«0,89 на тесті» — це одне число про тисячі різних випадків. Перед запуском треба знати, де модель помиляється, на що спирається і чи можна вірити її ймовірностям.

## Подивіться на помилки

Візьміть п'ятдесят неправильних відповідей і прочитайте. Поруч із кожною запишіть причину: хибна мітка, замало інформації, рідкісний випадок, бракує ознаки. За годину матимете план робіт, упорядкований за користю.

Потім порахуйте якість **за групами**: за містом, мовою, типом клієнта, довжиною тексту.

```python
import numpy as np
import pandas as pd

rng = np.random.default_rng(0)
language = rng.choice(["en", "uk", "pl"], 2000, p=[0.8, 0.15, 0.05])
right = rng.random(2000) < pd.Series(language).map({"en": 0.93, "uk": 0.85, "pl": 0.55})
print("overall:", right.mean().round(2))
print(right.groupby(language).agg(["size", "mean"]).round(2))
```

```text
overall: 0.91
    size  mean
en  1588  0.93
pl   100  0.62
uk   312  0.86
```

91% загалом приховує, що на польські листи неправильна більш ніж третина відповідей. Мала група ледь зсуває середнє, тож лишиться непоміченою, доки ви не порахуєте її окремо.

Якщо групи — це люди (стать, вік, регіон), це ще й питання справедливості, а часто й закону. Модель учиться на історії разом із її упередженнями, і викинути стовпець «стать» не допоможе: на неї натякають інші.

## На що спирається модель

**Важливість за перестановкою**: перемішайте значення одного стовпця в тестових даних і подивіться, наскільки гіршою стала модель. Працює для будь-якої моделі.

```python
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance

rng = np.random.default_rng(0)
n = 1500
income, age, noise = rng.normal(size=n), rng.normal(size=n), rng.normal(size=n)
y = (income + 0.4 * age + rng.normal(0, 0.5, n) > 0).astype(int)
X = np.c_[income, age, noise]
model = RandomForestClassifier(100, random_state=0).fit(X[:1000], y[:1000])
result = permutation_importance(model, X[1000:], y[1000:], n_repeats=10, random_state=0)
for name, drop in zip(["income", "age", "noise"], result.importances_mean):
    print(f"{name}: the accuracy falls by {drop:.2f}")
```

```text
income: the accuracy falls by 0.32
age: the accuracy falls by 0.08
noise: the accuracy falls by 0.00
```

- Рахуйте її на **тестових** даних. На навчальних важливим здається навіть шум.
- Дві схожі ознаки замінюють одна одну, і обидві можуть показати нуль.
- Вбудована в ліси `feature_importances_` перебільшує важливість стовпців із багатьма різними значеннями.

Важливість каже, наскільки ознакою користується **модель**, а не чи є вона причиною в житті.

**Часткова залежність** (`PartialDependenceDisplay`) показує, як змінюється середня відповідь, коли змінюється одна ознака. Це добрий спосіб помітити безглуздя: ціна падає, коли площа росте.

Для одного конкретного рішення («чому мені відмовили?») беруть **SHAP**: він ділить передбачення на внески ознак. Для лінійної моделі внески — це просто вага × значення, як у вашій практиці про квартири.

## Чи можна вірити ймовірностям

Якщо модель каже 0,8, це має справджуватися у 80% випадків. Таку модель називають **відкаліброваною**. Багато які такими не є:

```python
import numpy as np
from sklearn.calibration import CalibratedClassifierCV
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB

X, y = make_classification(20000, 20, n_informative=2, n_redundant=16, class_sep=0.6, random_state=0)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)
for name, model in {"naive Bayes": GaussianNB(), "calibrated": CalibratedClassifierCV(GaussianNB(), method="isotonic")}.items():
    p = model.fit(X_train, y_train).predict_proba(X_test)[:, 1]
    sure = p > 0.9
    print(f"{name}: promised {p[sure].mean():.2f}, came true {y_test[sure].mean():.2f}")
```

```text
naive Bayes: promised 0.99, came true 0.83
calibrated: promised 0.98, came true 0.98
```

Калібрування важливе, коли з імовірностями **рахують**: очікувані втрати, поріг за ціною помилок, черга «спершу ті, у кого 90%». Якщо важливий лише порядок, воно не потрібне. Псують його дублювання рідкісних прикладів і `class_weight`, а виправляє на окремих даних `CalibratedClassifierCV`.

Мовні моделі мають ту саму хворобу: «я впевнений на 95%» у їхньому тексті — не виміряна ймовірність.

## Сторінка про модель

Наприкінці напишіть **картку моделі** (model card): для чого вона і для чого ні, на яких даних навчена, метрики загалом і за групами, відомі слабкості, хто відповідає. За пів року вона заощадить вам тиждень.
