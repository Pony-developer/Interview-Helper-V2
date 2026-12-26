Тест знаходить 95% хворих (це його **чутливість**) і помилково лякає 5% здорових (**частота хибних тривог**). Результат позитивний. Наскільки варто хвилюватися?

- `posterior(prior, sensitivity, false_positive_rate)` повертає `P(хворий | позитивний)`;
- `update(prior, sensitivity, false_positive_rate, results)` проходить кілька незалежних результатів. Після позитивного скористайтеся `posterior`. Для негативного діє та сама формула з іншими правдоподібностями: хворий отримує негативний результат з імовірністю `1 − sensitivity`, а здоровий — `1 − false_positive_rate`;
- `flagged(total, share, sensitivity, false_positive_rate)` рахує тексти, як у лекції: скільки позначено текстів ШІ, скільки людських і яка частка всіх позначених справді від ШІ, у відсотках. Округліть усі три через `round`.

Перш ніж запускати, вгадайте перше число.

## Очікуваний результат

```text
rare disease: 0.161
common one: 0.95
useless test: 0.3
two positives: 0.785
three positives: 0.986
positive, negative: 0.01
no results: 0.01
2% of texts by AI: (180, 490, 27)
30% of texts by AI: (2700, 350, 89)
```
