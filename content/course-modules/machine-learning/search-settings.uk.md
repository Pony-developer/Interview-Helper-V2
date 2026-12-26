Напишіть те, що робить `GridSearchCV`, і додайте правило, якого в ньому немає: обрати найпростіше з однаково добрих.

- `grid(options)`: усі поєднання значень, список словників. Найшвидше змінюється остання назва (саме так іде `itertools.product`);
- `sample_log(rng, low, high)`: випадкове число, **логарифм** якого розподілено рівномірно. Перевірки переконуються, що 0,001–0,01 випадає так само часто, як 100–1000;
- `search(model, variants, X, y)`: для кожного словника налаштувань зробіть копію моделі (`clone`), застосуйте налаштування (`set_params`) і порахуйте `cross_val_score` із `cv=5`. Поверніть список словників із `settings`, `mean` та `error`, стандартною похибкою середнього: `std(ddof=1) / √5`;
- `best(table)`: рядок із найбільшим середнім, з рівних — перший;
- `simplest(table)`: варіанти йдуть від простого до складного. Поверніть перший, чиє середнє не нижче за `найкраще середнє − похибка найкращого`.

Для логістичної регресії менше `C` означає сильнішу регуляризацію, тобто простішу модель.

## Очікуваний результат

```text
[{'depth': 2, 'rate': 0.1}, {'depth': 2, 'rate': 0.3}, {'depth': 4, 'rate': 0.1}, {'depth': 4, 'rate': 0.3}]
within the limits: True
each order of magnitude gets its share: True
{'logisticregression__C': 0.001} 0.883 ± 0.026
{'logisticregression__C': 0.01} 0.913 ± 0.016
{'logisticregression__C': 0.1} 0.923 ± 0.011
{'logisticregression__C': 1} 0.923 ± 0.010
{'logisticregression__C': 10} 0.917 ± 0.005
as in scikit-learn: True True
the simplest of the equally good: {'logisticregression__C': 0.01}
the model wasn't changed: 1.0
```
