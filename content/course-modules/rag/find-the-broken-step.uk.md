Асистент відповідає неправильно, а команда сперечається: «Візьмімо кращу модель!», «Ні, кращу базу!» Завершіть суперечку фактами: для кожного питання знайдіть крок, на якому загубився потрібний факт.

Факт «є в тексті», якщо `normal(fact)` міститься в `normal(text)`.

`diagnose(case)` повертає:

- якщо відповідь правильна: `fine`, коли фрагмент із фактом був серед `given`, інакше `lucky guess`: модель відповіла з пам'яті, і наступного разу їй може не пощастити;
- якщо неправильна — перше, що підходить:
  1. `no document`: факту немає в жодному документі;
  2. `cut in two`: у документі він є, але в жодному окремому фрагменті немає;
  3. `model missed it`: фрагмент із фактом був у промпті;
  4. `ranked too low`: такий фрагмент є серед `ranked`, але не серед `given`;
  5. `not found`: пошук його взагалі не повернув.

`report(cases)` повертає рядки про проблеми (без `fine`), спершу найчастіші, рівні — у порядку появи: `2 of 8: not found -> improve the search`. Поради — у `ADVICE`.

## Очікуваний результат

```text
When does the money come?    fine
Who's the director?          no document
How many days to return?     cut in two
How long is the guarantee?   not found
And the warranty?            ranked too low
Is the warranty two years?   model missed it
What's the warranty?         lucky guess
Is a year covered?           not found
2 of 8: not found -> improve the search
1 of 8: no document -> write the document or answer that there's no data
1 of 8: cut in two -> change the chunking
1 of 8: ranked too low -> add reranking or give more chunks
1 of 8: model missed it -> improve the prompt or take a stronger model
1 of 8: lucky guess -> check it: the answer wasn't in the prompt
[] []
```
