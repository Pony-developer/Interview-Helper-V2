Збудуйте таблицю лідерів гри. `createLeaderboard()` повертає:

- `addScore(player, delta)`: додайте `delta` (може бути від'ємним) до рахунку гравця; нові гравці починають із 0.
- `top(n)`: перші `n` записів у вигляді `<rank>. <player> <score>`.
- `rank(player)`: `<player>: rank <r> of <total>, score <s>` або `<player>: not ranked` для невідомого гравця.
- `around(player, k)`: записи від `k` місць вище до `k` місць нижче гравця (менше на краях), у вигляді `<player> <score>`.

Порядок: рахунок за спаданням, потім ім'я гравця за зростанням. Ранги — за **стандартним спортивним ранжуванням**: гравці з однаковим рахунком мають спільний ранг, а наступний ранг відповідно пропускається (`1, 2, 2, 2, 5`).

У продакшені це впорядкована множина Redis (`ZINCRBY`, `ZREVRANK`, `ZREVRANGE`); тут досить сортування.

## Очікуваний вивід

```text
top 4:
  1. eve 300
  2. ann 250
  2. bob 250
  2. cid 250
eve: rank 1 of 6, score 300
fay: rank 2 of 6, score 250
dan: rank 6 of 6, score 50
zed: not ranked
around cid: bob 250, cid 250, fay 250
around eve: eve 300, ann 250, bob 250
```
