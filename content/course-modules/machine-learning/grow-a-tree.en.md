Write a decision tree for classification from scratch and compare its first question with that of scikit-learn.

- `gini(labels)`: `1 − Σ (share of the class)²`;
- `best_cut(values, labels)`: the best question "value ≤ cut" for one feature. The candidates are halfway between neighbouring different values. The impurity of a question is the mean of `gini` of the two sides, weighted by the number of examples. Return `(cut, impurity)` as ordinary numbers; of equal ones take the smallest cut. If all the values are the same, there's nothing to cut: `(None, gini(labels))`;
- `best_split(X, y)`: `(feature number, cut, impurity)`, the best over all the features, the first of equal ones. Skip features with nothing to cut;
- `grow(X, y, depth)`: the tree. A leaf is simply the most frequent label (an `int`, the smallest of equal ones). A node is a tuple `(feature, cut, left, right)`, where `left` is grown on the rows with `value <= cut`. Make a leaf when `depth` is 0, all the labels are the same, or there's nothing to cut;
- `ask(tree, row)`: go from the root to a leaf.

Because of rounding, treat impurities that differ by less than 1e-12 as equal.

## Expected output

```text
0.0 0.5 0.625
(6.5, 0.0)
nothing to cut: None 0.444
first question: feature 12 <= 755.0 | impurity 0.407 instead of 0.658
as in scikit-learn: True True
depth 0: accuracy 0.399
depth 1: accuracy 0.697
depth 3: accuracy 0.978
7
```
