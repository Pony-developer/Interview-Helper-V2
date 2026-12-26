Свої ваги модель знаходить сама. А глибину дерева, силу регуляризації й темп навчання задаєте ви, ще до навчання. Це **гіперпараметри**, і їх шукають перебором.

## По одному

Погляньте, як якість залежить від одного параметра:

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import validation_curve
from sklearn.tree import DecisionTreeClassifier

X, y = load_digits(return_X_y=True)
depths = [2, 5, 10, 20]
train, check = validation_curve(DecisionTreeClassifier(random_state=0), X, y, param_name="max_depth", param_range=depths, cv=5)
for depth, a, b in zip(depths, train.mean(axis=1), check.mean(axis=1)):
    print(f"depth {depth:2}: training {a:.2f}, check {b:.2f}")
```

```text
depth  2: training 0.32, check 0.31
depth  5: training 0.72, check 0.63
depth 10: training 0.99, check 0.79
depth 20: training 1.00, check 0.79
```

Спершу зростають обидві, потім навчальна йде далі, а перевірка зупиняється. Місце, де вона зупинилася, нам і потрібне. Якщо найкраще значення на **краю** діапазону, розширте його.

## Сітка

`GridSearchCV` пробує всі поєднання, кожне з крос-валідацією:

```python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0, stratify=y)
search = GridSearchCV(
    make_pipeline(StandardScaler(), SVC()),
    {"svc__C": [0.1, 1, 10, 100], "svc__gamma": [0.001, 0.01, 0.1]},
    cv=5,
).fit(X_train, y_train)
print("trainings:", len(search.cv_results_["params"]) * 5, "| best:", search.best_params_)
print("on cross-validation:", round(search.best_score_, 3), "| on the test:", round(search.score(X_test, y_test), 3))
```

```text
trainings: 60 | best: {'svc__C': 100, 'svc__gamma': 0.001}
on cross-validation: 0.988 | on the test: 0.958
```

Зверніть увагу на дві речі. Обидва найкращі значення на краю сітки, тож наступний крок — розширити її. І тест дав менше, ніж крос-валідація: про це нижче.

Назва параметра всередині конвеєра — `крок__параметр`, із двома підкресленнями. Після пошуку об'єкт і сам є моделлю, навченою ще раз на всіх навчальних даних із найкращими налаштуваннями.

## Випадковий пошук

У сітці кількість спроб множиться: 5 параметрів по 5 значень — це 3125 поєднань. **Випадковий пошук** бере стільки, скільки ви можете собі дозволити:

```python
from scipy.stats import loguniform, randint
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import RandomizedSearchCV

X, y = load_breast_cancer(return_X_y=True)
search = RandomizedSearchCV(
    HistGradientBoostingClassifier(max_iter=30, random_state=0),
    {"learning_rate": loguniform(0.01, 0.5), "max_leaf_nodes": randint(4, 32), "min_samples_leaf": randint(5, 50)},
    n_iter=8, cv=3, random_state=0,
).fit(X, y)
print("trials:", len(search.cv_results_["params"]), "| above 0.93:", search.best_score_ > 0.93)
print({name: type(value).__name__ for name, value in search.best_params_.items()})
```

```text
trials: 8 | above 0.93: True
{'learning_rate': 'float64', 'max_leaf_nodes': 'int', 'min_samples_leaf': 'int'}
```

Зазвичай важать лише один-два параметри. Сітка 5 × 5 перевірить 5 значень важливого, а 25 випадкових спроб — 25.

Сили й темпи беруть у **логарифмічному масштабі** (`loguniform`): між 0,01 і 0,1 різниця така сама важлива, як між 1 і 10.

Розумніші методи, як-от бібліотека **Optuna**, обирають наступну спробу, дивлячись на попередні, і рано зупиняють безнадійні. Це має сенс, коли навчання триває хвилинами.

## Переможцю пощастило

Ви спробували 200 налаштувань і взяли найкраще. Його оцінка завищена: серед 200 вимірювань із шумом найбільше — те, якому ще й пощастило. Тож:

- остаточне число беруть лише з **тесту**, який не брав участі в пошуку;
- різниці, менші за розкид між частинами, нічого не означають;
- з майже рівних беріть **найпростішу**: правило «однієї стандартної похибки» радить обрати найпростішу модель, оцінка якої в межах однієї похибки від найкращої.

## На що витрачати час

Налаштування дає відсоток-два. Нова ознака, виправлена мітка чи прибрані копії часто дають більше. Розумний порядок: добра перевірка, дані, ознаки, інший тип моделі й лише тоді тонке налаштування. Почніть із широкого й грубого пошуку на частині даних, а потім звужуйте.
