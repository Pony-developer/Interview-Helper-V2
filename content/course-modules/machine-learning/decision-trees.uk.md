**Дерево рішень** ставить питання про ознаки, одне за одним, доки не дійде до відповіді. Люди вирішують так само: «Тариф платний? Не працює давно? Тоді це терміново».

```python
from sklearn.datasets import load_wine
from sklearn.tree import DecisionTreeClassifier, export_text

data = load_wine()
tree = DecisionTreeClassifier(max_depth=2, random_state=0).fit(data.data, data.target)
print(export_text(tree, feature_names=data.feature_names))
```

```text
|--- proline <= 755.00
|   |--- od280/od315_of_diluted_wines <= 2.11
|   |   |--- class: 2
|   |--- od280/od315_of_diluted_wines >  2.11
|   |   |--- class: 1
|--- proline >  755.00
|   |--- flavanoids <= 2.17
|   |   |--- class: 2
|   |--- flavanoids >  2.17
|   |   |--- class: 0
```

Це одна з небагатьох моделей, які можна прочитати вголос клієнту чи юристу.

## Як обирають питання

Добре питання робить групи **чистішими**: в ідеалі після нього ліворуч один клас, а праворуч інший. Нечистоту вимірює **індекс Джині**: імовірність, що два випадкові приклади з групи мають різні класи.

```text
Gini = 1 − Σ (частка класу)²
```

```python
def gini(*counts):
    return 1 - sum((c / sum(counts)) ** 2 for c in counts)

print("pure:", gini(10, 0), "| half and half:", gini(5, 5))
before = gini(50, 50)
for left, right in (((45, 5), (5, 45)), ((30, 25), (20, 25))):
    n = sum(left) + sum(right)
    after = sum(left) / n * gini(*left) + sum(right) / n * gini(*right)
    print(f"{left} and {right}: {before:.2f} -> {after:.2f}")
```

```text
pure: 0.0 | half and half: 0.5
(45, 5) and (5, 45): 0.50 -> 0.18
(30, 25) and (20, 25): 0.50 -> 0.49
```

Алгоритм пробує кожну ознаку й кожен поріг, бере питання, яке найбільше знижує нечистоту, і робить те саме з кожною половиною. Вибір жадібний: він ніколи не повертається, щоб передумати щодо першого питання.

У регресії питання такі самі, але знижують дисперсію, а відповідь листка — середнє його прикладів.

## Якщо не зупинити

Дерево може питати далі, доки в кожному листку не лишиться один приклад:

```python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import cross_validate
from sklearn.tree import DecisionTreeClassifier

X, y = load_breast_cancer(return_X_y=True)
for depth in (1, 3, 5, None):
    r = cross_validate(DecisionTreeClassifier(max_depth=depth, random_state=0), X, y, cv=10, return_train_score=True)
    print(f"depth {depth}: training {r['train_score'].mean():.3f}, check {r['test_score'].mean():.3f}")
```

```text
depth 1: training 0.924, check 0.893
depth 3: training 0.970, check 0.910
depth 5: training 0.992, check 0.928
depth None: training 1.000, check 0.917
```

На навчанні воно доходить до 100%, а на нових даних кращим уже не стає. Свободу обмежують `max_depth`, `min_samples_leaf` (наприклад, щонайменше 20 прикладів у листку) або обрізання, `ccp_alpha`.

## Добре й погано

**Добре:** не потрібне масштабування; числа з будь-яким розподілом; саме знаходить поєднання ознак («платний **і** давно не працює»); легко пояснити.

**Погано:**

- воно **нестабільне**: приберіть десяток рядків, і може змінитися перше питання, а з ним і все дерево;
- його відповідь складається зі сходинок, тож плавні зв'язки воно описує погано;
- воно **не екстраполює**: поза навчальними даними відповідь — та, що в крайньому листку.

```python
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeRegressor

year, users = np.arange(2015, 2025).reshape(-1, 1), np.arange(100, 1100, 100)
for model in (LinearRegression(), DecisionTreeRegressor(random_state=0)):
    print(type(model).__name__, "for 2030:", model.fit(year, users).predict([[2030]]).round())
```

```text
LinearRegression for 2030: [1600.]
DecisionTreeRegressor for 2030: [1000.]
```

Одне дерево рідко буває найкращою моделлю. Але перші дві вади зникають, коли дерев сотні, і про це наступна лекція.
