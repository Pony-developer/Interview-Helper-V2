Пошук повернув кандидатів у грубому порядку. Напишіть другу стадію.

**`rerank(question, found, model, k, minimum, batch)`**

- `model(question, texts)` повертає оцінку для кожного тексту, але приймає щонайбільше `batch` текстів за раз. Надсилайте їх у порядку пошуку.
- Результати з оцінкою, меншою за `minimum`, відкиньте. Решту впорядкуйте за оцінкою, спершу найкращі, а рівні — за `place`. Поверніть щонайбільше `k` об'єктів `Found` із заповненим `score` (`dataclasses.replace` робить копію зі зміненим полем).
- Якщо модель кидає `TimeoutError`, поверніть перші `k` такими, як були: без переранжувача сервіс має працювати далі.

**`mmr(query, vectors, k, balance)`** обирає номери векторів по одному. Усі вони мають довжину 1. На кожному кроці беріть той, у якого найбільше значення

`balance · (схожість із запитом) − (1 − balance) · (найбільша схожість із уже вибраними)`

Першого немає з чим порівнювати, тож друга частина дорівнює 0. З рівних беріть того, чий номер менший.

Наприкінці перевірки відповідають на питання «скільки кандидатів давати переранжувачу?» на 300 випадкових пошуках.

## Очікуваний результат

```text
one 4 -> 1 1.0
bulbs 5 -> 2 1.0
box 3 -> 3 0.75
separate 2 -> 4 0.65
requests: [3, 3, 1]
only useful ones: ['one', 'bulbs']
nothing fits: [] []
the reranker is down: [('dimmer', '1 -> 1', None), ('separate', '2 -> 2', None)]
balance 1.0 [0, 1, 2]
balance 0.5 [0, 3, 1]
balance 0.0 [0, 4, 3]
more than there is: 5
 3 candidates: the best document is in the first three in 62% of the cases
10 candidates: the best document is in the first three in 89% of the cases
30 candidates: the best document is in the first three in 95% of the cases
```
