Напишіть градієнтний бустинг для регресії й отримайте ті самі числа, що й scikit-learn.

- `rmse(y, predicted)`: звичайне число;
- `Boosting.fit(X, y)`: `base` — середнє `y`, і перша відповідь для всіх рядків — `base`. Потім `n_trees` разів повторіть: навчіть `DecisionTreeRegressor(max_depth=depth, random_state=0)` на помилках, що лишилися, `y − answer`, і додайте до відповіді `rate ·` його передбачення. Зберігайте дерева у списку `trees`. Поверніть `self`;
- `staged_predict(X)`: генератор передбачень після 1, 2, 3, … дерев;
- `predict(X)`: передбачення всіх дерев;
- `best_number(errors, patience)`: рання зупинка. `errors[i]` — помилка на валідації після `i + 1` дерев. Ідіть по порядку, пам'ятайте найкращу й зупиніться, щойно `patience` дерев поспіль не дали покращення. Поверніть, скільки дерев лишити. У прикладі до помилки 1.0 у самому кінці справа так і не дійде.

Перевірка з кроком 1.0 і глибокими деревами показує, як бустинг вивчає шум: він ідеальний на навчанні й гірший на тесті.

## Очікуваний результат

```text
trees: 100 | base is the mean: True
test error after 0, 10, 100 trees: [2.75, 1.32, 0.42]
the last step is the prediction: True
as in scikit-learn: True
a step of 1.0 has learned the noise: True True
early stopping: 5 3
```
