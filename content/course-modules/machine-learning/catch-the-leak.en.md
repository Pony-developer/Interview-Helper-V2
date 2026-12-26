Reproduce the most famous leak and write three checks that will help you find others.

- `dishonest_score(X, y, k)`: choose the `k` best features with `SelectKBest(f_classif, k=k)` on **all** the data, then return the mean accuracy of `cross_val_score` with `cv=5` for `LogisticRegression()` on the chosen features;
- `honest_score(X, y, k)`: the same steps in one pipeline, so that the features are chosen anew inside each fold;
- `suspicious(table, y, limit)`: for each column compute the ROC AUC of the raw values as if they were a prediction. If it's at least `limit` or at most `1 − limit`, the column separates the classes almost by itself. Return the names in the order of the table;
- `shared(train, test, column)`: how many rows of the test have a value that's also in the training part, if letter case and spaces around aren't counted.

The features in the first check are pure noise, so any result noticeably above one half is a lie.

## Expected output

```text
noise, features chosen on all the data: True
noise, features chosen inside each fold: True
suspicious: ['farewell_letters', 'refund_id']
shared emails: 1 | shared texts: 2
```
