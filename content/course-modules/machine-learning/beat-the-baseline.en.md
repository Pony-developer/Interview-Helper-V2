The dataset built into scikit-learn describes 569 tumours: 30 measurements of cells and the diagnosis, where 1 means benign. Before you're glad about the accuracy of a model, find out what the simplest solutions give.

- `split(X, y)`: divide with `train_test_split`: a quarter goes to the test, `stratify=y` keeps equal shares of the classes, `random_state=0`;
- `majority_score(y_train, y_test)`: take the most frequent class **of the training part** and return the share of the test rows where it's right, an ordinary `float`;
- `one_rule(train_values, y_train, test_values, y_test)`: the rule "class 1 if the value is less than `cut`". Try each training value as `cut`, take the one with the best accuracy on the **training** part (the smallest of equal ones), and return the pair `(cut, accuracy on the test)`;
- `train(X_train, y_train)`: a `DecisionTreeClassifier` with `max_depth=3` and `random_state=0`, trained.

Look at the result: how much does a model with 30 features add to a single condition?

## Expected output

```text
(426, 30) (143, 30)
share of class 1: 0.627 0.629
majority: 0.629
one rule: class 1 if the radius is below 16.84 -> 0.902
model: 0.916 | depth 3
majority on other data: 0.25
```
