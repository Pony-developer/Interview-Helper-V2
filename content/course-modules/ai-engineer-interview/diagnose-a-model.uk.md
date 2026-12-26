«Ось числа. Що не так і що ви робитимете?» Напишіть програму, яка міркує так, як цього чекають на співбесіді.

`learning_curve(make, x, y, x_val, y_val, sizes)`: для кожного розміру навчіть нову модель `make()` на перших `size` рядках і поверніть список трійок `(size, точність на цих рядках, точність на валідації)`, 3 знаки після коми. У моделей є `fit` і `score`.

`more_data_helps(curve)`: чи зріс результат на валідації щонайменше на 0,01 між двома останніми точками.

`diagnose(train, validation, baseline, production=None, target=0.85, gap=0.05)`: список висновків, у такому порядку:

- `"leak?"`: валідація щонайменше 0,995;
- `"no better than the baseline"`: валідація менша за `baseline + 0.02`;
- `"overfitting"`: `train - validation` більше за `gap`;
- `"underfitting"`: результат на навчальних даних нижчий за `target`;
- `"works worse in production"`: `production` задано, і `validation - production` більше за `gap`;
- `"fine"`: лише якщо немає нічого з наведеного вище.

`advice(problems, curve)`: список дій без повторень, у порядку проблем: для `"leak?"`: `"check the features and the split"`; для базового рішення: `"start from the data, not from the model"`; для перенавчання: `"collect more data"`, якщо це допомагає, інакше `"simplify the model"`; для недонавчання: `"a stronger model or better features"`; для продакшену: `"compare the features with the training ones"`; для `"fine"`: `"release to a small share"`.

Перевірки навчають справжні моделі, одній із яких дали ознаку з відповіддю.

## Очікуваний результат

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
