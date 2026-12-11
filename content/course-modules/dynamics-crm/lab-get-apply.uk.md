Скільки угод відкрито, виграно й програно, і на яку суму? Дізнайтеся одним запитом із `$apply`:

```
$apply=groupby((column),aggregate(column with sum as alias,$count as alias))
```

Згрупуйте за `statecode`; поверніть суму `estimatedvalue` та кількість, у цьому порядку. Псевдоніми — на ваш розсуд.
