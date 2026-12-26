A **decision tree** asks questions about features, one after another, until it comes to an answer. People decide the same way: "Is the plan paid? Has it been down for long? Then it's urgent."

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

It's one of the few models that can be read aloud to a customer or a lawyer.

## How a question is chosen

A good question makes the groups **purer**: ideally after it there's one class on the left and another on the right. Impurity is measured by the **Gini index**: the chance that two random examples from a group have different classes.

```text
Gini = 1 − Σ (share of the class)²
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

The algorithm tries every feature and every threshold, takes the question that lowers the impurity the most, and does the same with each half. The choice is greedy: it never comes back to reconsider the first question.

In regression there are the same questions, but the variance is lowered, and the answer of a leaf is the mean of its examples.

## If it isn't stopped

A tree can go on asking until every leaf has a single example:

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

In training it reaches 100%, and on new data it doesn't get any better. The freedom is limited by `max_depth`, `min_samples_leaf` (at least 20 examples in a leaf, for example) or by pruning, `ccp_alpha`.

## Good and bad

**Good:** no scaling needed; numbers of any distribution; finds combinations of features by itself ("paid **and** down for long"); is easy to explain.

**Bad:**

- it's **unstable**: remove a dozen rows, and the first question may change, and with it the whole tree;
- its answer is made of steps, so smooth relations are described poorly;
- it **doesn't extrapolate**: beyond the training data the answer is that of the last leaf.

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

One tree is seldom the best model. But the first two shortcomings disappear when there are hundreds of trees, and that's the next lecture.
