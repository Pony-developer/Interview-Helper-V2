Оцінка моделі — це вимірювання, і в неї теж є похибка. Погляньте, що отримує та сама модель, коли змінюється лише випадковий поділ:

```python
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_breast_cancer(return_X_y=True)
X, y = X[:200], y[:200]
model = make_pipeline(StandardScaler(), LogisticRegression())
scores = []
for seed in range(20):
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=seed)
    scores.append(model.fit(X_train, y_train).score(X_test, y_test))
print("from", min(scores), "to", max(scores), "| mean", round(np.mean(scores), 3))
```

```text
from 0.9 to 1.0 | mean 0.955
```

Коли в тесті 40 рядків, сама лише удача зсуває результат аж на десять відсотків. Якби ви порівнювали дві моделі на різних поділах, то порівнювали б удачу.

## Крос-валідація

Поділіть дані на `k` частин. Навчайте на всіх, крім однієї, перевіряйте на тій, що лишилася, і повторюйте, доки кожна частина не побуде перевіркою раз:

```text
поділ 1:  [перевірка] [навчання] [навчання] [навчання] [навчання]
поділ 2:  [навчання] [перевірка] [навчання] [навчання] [навчання]
…
поділ 5:  [навчання] [навчання] [навчання] [навчання] [перевірка]
```

```python
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

X, y = load_breast_cancer(return_X_y=True)
for name, model in {
    "logistic regression": make_pipeline(StandardScaler(), LogisticRegression()),
    "tree": DecisionTreeClassifier(random_state=0),
}.items():
    s = cross_val_score(model, X, y, cv=5, scoring="roc_auc")
    print(f"{name}: {s.mean():.3f} ± {s.std():.3f}")
```

```text
logistic regression: 0.995 ± 0.004
tree: 0.916 ± 0.014
```

Тепер є середнє й розкид. Різниця між моделями, набагато менша за розкид, нічого не доводить. Зазвичай `k` — це 5 або 10; більше частин означає більше навчань.

Для класифікаторів `cv=5` зберігає частки класів у кожній частині (`StratifiedKFold`). Для регресії рядки беруться **по порядку**, тож якщо таблиця відсортована, перемішайте її: `cv=KFold(5, shuffle=True, random_state=0)`.

## Три частини, три ролі

- **Навчальна** (train): модель вивчає ваги.
- **Валідаційна** (або крос-валідація): ви обираєте модель, ознаки, поріг. Сюди можна дивитися багато разів.
- **Тестова**: останнє вимірювання, один раз, коли все вже вирішено.

Якщо обирати найкращу з багатьох моделей за тестом, він перестає бути чесним: переможцю частково просто пощастило саме на цих рядках.

## Коли випадковий поділ бреше

Спитайте: **що буде новим у роботі?** Те саме має бути новим і в перевірці.

**Групи.** Кілька рядків належать одній людині, документу чи пристрою. У роботі приходять нові люди, тож усі рядки людини мають бути в одній частині:

```python
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import GroupKFold, KFold, cross_val_score

rng = np.random.default_rng(0)
person = np.repeat(np.arange(60), 10)                       # 60 people with 10 records each
habits = rng.normal(size=(60, 5))[person] + rng.normal(0, 0.1, (600, 5))
sick = rng.integers(0, 2, 60)[person]                       # the illness has nothing to do with the habits
model = RandomForestClassifier(50, random_state=0)
print("rows at random:", cross_val_score(model, habits, sick, cv=KFold(5, shuffle=True, random_state=0)).mean().round(2))
print("new people:    ", cross_val_score(model, habits, sick, cv=GroupKFold(5), groups=person).mean().round(2))
```

```text
rows at random: 1.0
new people:     0.56
```

Ознаки тут узагалі не пов'язані з відповіддю! За випадкового поділу модель просто впізнавала людей, яких уже бачила. Чесний результат — приблизно підкидання монети.

**Час.** Якщо ви передбачаєте майбутнє, навчайте на минулому й перевіряйте на тому, що пізніше. Кілька таких кроків робить `TimeSeriesSplit`:

```python
import numpy as np
from sklearn.model_selection import TimeSeriesSplit

for train, test in TimeSeriesSplit(n_splits=3).split(np.arange(8)):
    print("train", train.tolist(), "-> check", test.tolist())
```

```text
train [0, 1] -> check [2, 3]
train [0, 1, 2, 3] -> check [4, 5]
train [0, 1, 2, 3, 4, 5] -> check [6, 7]
```

**Копії.** Однаковий текст чи фото в обох частинах — та сама пастка. Прибирайте дублікати до поділу.

## Скільки віддати тесту

Важлива кількість рядків, а не відсоток. Похибка частки приблизно `√(p(1−p)/n)`: на 100 рядках це ±3–5 відсотків, на 10 000 — менше за пів відсотка. Для мільйонів рядків тесту цілком вистачить 1%. І простежте, щоб прикладів рідкісного класу там було хоча б кілька десятків.
