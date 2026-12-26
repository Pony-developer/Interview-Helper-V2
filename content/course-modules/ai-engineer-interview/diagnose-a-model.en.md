"Here are the numbers. What's wrong, and what will you do?" Write a program that reasons the way it's expected at an interview.

`learning_curve(make, x, y, x_val, y_val, sizes)`: for each size train a new model `make()` on the first `size` rows and return a list of triples `(size, accuracy on these rows, accuracy on validation)`, with 3 decimal places. Models have `fit` and `score`.

`more_data_helps(curve)`: whether the validation result has grown by at least 0.01 between the last two points.

`diagnose(train, validation, baseline, production=None, target=0.85, gap=0.05)`: a list of conclusions, in this order:

- `"leak?"`: the validation is at least 0.995;
- `"no better than the baseline"`: the validation is less than `baseline + 0.02`;
- `"overfitting"`: `train - validation` is greater than `gap`;
- `"underfitting"`: the training result is below `target`;
- `"works worse in production"`: `production` is given, and `validation - production` is greater than `gap`;
- `"fine"`: only if there's nothing of the above.

`advice(problems, curve)`: a list of actions without repetitions, in the order of the problems: for `"leak?"`: `"check the features and the split"`; for the baseline: `"start from the data, not from the model"`; for overfitting: `"collect more data"` if it helps, otherwise `"simplify the model"`; for underfitting: `"a stronger model or better features"`; for production: `"compare the features with the training ones"`; for `"fine"`: `"release to a small share"`.

The checks train real models, one of which has been given a feature with the answer.

## Expected output

```text
['overfitting'] ['underfitting'] ['fine'] ['no better than the baseline']
['leak?', 'works worse in production'] ['fine'] ['no better than the baseline', 'overfitting', 'underfitting']
True False
a tree: validation [0.781, 0.801, 0.839], train 1.0, production 0.864
    ['overfitting'] -> ['collect more data']
a stump: validation [0.694, 0.663, 0.658], train 0.682, production 0.686
    ['underfitting'] -> ['a stronger model or better features']
a line: validation [0.724, 0.717, 0.739], train 0.726, production 0.719
    ['underfitting'] -> ['a stronger model or better features']
a tree of depth 7: validation [0.771, 0.811, 0.837], train 0.91, production 0.847
    ['overfitting'] -> ['collect more data']
a forest: validation [0.79, 0.879, 0.906], train 0.962, production 0.811
    ['overfitting', 'works worse in production'] -> ['collect more data', 'compare the features with the training ones']
with the answer: validation [1.0, 1.0, 1.0], train 1.0, production 0.517
    ['leak?', 'works worse in production'] -> ['check the features and the split', 'compare the features with the training ones']
```
