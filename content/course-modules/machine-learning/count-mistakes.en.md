Write the main metrics of classification yourself, so that you never mix them up again.

- `confusion(y, predicted)`: a dictionary with the number of `tp` (found), `fp` (false alarm), `fn` (missed) and `tn`, for classes 1 and 0;
- `scores(y, predicted)`: `precision`, `recall` and `f1`, rounded to 3 digits. Where you'd have to divide by zero, put 0.0;
- `macro_f1(y, predicted)`: for any classes. Compute F1 for each class "this one against the rest", and take the mean. Classes are all that occur in `y` or in `predicted`;
- `auc(y, chance)`: take all the pairs of an example of class 1 and an example of class 0. The answer is the share of pairs where the chance of class 1 is larger; an equal chance counts as half. Round to 3 digits.

The checks compare the last two with scikit-learn. Notice that dividing all the chances by 100 doesn't change the AUC: only the order matters.

## Expected output

```text
{'tp': 3, 'fp': 2, 'fn': 1, 'tn': 4}
{'precision': 0.6, 'recall': 0.75, 'f1': 0.667}
nothing found: {'precision': 0.0, 'recall': 0.0, 'f1': 0.0}
macro F1: 0.722 as in scikit-learn: True
AUC: 0.938 as in scikit-learn: True
order is all that matters: True
all equal: 0.5
```
