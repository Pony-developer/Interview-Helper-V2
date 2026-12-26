Зберіть конвеєр, який бере сиру таблицю з пропусками й категоріями та дає навчену модель, що не боїться нових значень.

- `build(numbers, categories)`: ненавчений конвеєр із двох кроків, `ColumnTransformer` та `LogisticRegression()`. Для числових стовпців: пропуски замінює медіана, потім стандартизація. Для категорій: пропуски замінює `"unknown"`, потім one-hot, де значення, якого не було в навчанні, дає нулі. Для цього `SimpleImputer` має стратегію `"constant"`;
- `feature_names(model)`: список назв після підготовки, спершу числа, потім категорії, без префіксів: `age`, `city_Kyiv`. `ColumnTransformer` має параметр `verbose_feature_names_out`;
- `strongest(model, n)`: назви `n` ознак із найбільшими за модулем вагами.

Ваги тут можна порівнювати, бо числа в одному масштабі.

## Очікуваний результат

```text
features: ['age', 'income', 'city_Kyiv', 'city_Lviv', 'city_Odesa', 'city_unknown', 'plan_free', 'plan_pro']
scaled: True | size: (450, 8)
better than always one answer: True
an unknown city and gaps: (2, 2)
strongest: ['age', 'city_Lviv']
the order of columns doesn't matter: True
```
