Напишіть програму, яка каже, які питання повторити сьогодні, щоб пам'ятати їх у день співбесіди.

Кожне питання живе в коробці від 0 до 4. Що вища коробка, то довша пауза: `PAUSES = [1, 2, 4, 8, 16]` днів.

`Deck(questions, interview)`: `questions` — словник: питання → його важливість (число), `interview` — номер дня співбесіди. На початку всі в коробці 0, і черга всіх настає в день 1.

`deck.today(day, limit)`: список питань, чия черга настала (`due <= day`), щонайбільше `limit`. Порядок: спершу важливіші, потім ті, у яких нижча коробка, потім ті, що чекають довше (менший `due`), потім за абеткою.

`deck.answer(question, good, day)`: добра відповідь піднімає коробку на 1 (щонайбільше 4), погана повертає в 0. Наступний раз — `day + PAUSES[нова коробка]`. Але все треба повторити до співбесіди: якщо час випадає на день співбесіди або пізніше, він стає `interview - 1`; а якщо це вже не пізніше за `day`, питання завершено, `due` дорівнює `None`, і воно більше не з'являється.

`deck.known()`: частка важливості (а не кількості), що лежить у коробках від 2 і вище, 2 знаки.

`deck.weak(n=3)`: `n` питань із найбільшою кількістю поганих відповідей, лише ті, де є хоча б одна; за рівної — за абеткою.

`prepare(deck, person, limit)`: проходить дні від 1 до `interview - 1`; щодня один раз бере `today` і відповідає на всі ці питання, де `person(question, day)` повертає `True` або `False`. Повертає список із кількістю питань за кожен день.

## Очікуваний результат

```text
day 1: ["What's RAG?", "Why isn't accuracy enough?", "What's a KV cache?"]
day 1: ["Why isn't accuracy enough?"]
day 2: ["Why isn't accuracy enough?", "What's the GIL?"]
day 3: ["Why isn't accuracy enough?", "What's RAG?", "What's a KV cache?", "What's the GIL?"]
known: 0.0 | weak: ["What's the GIL?"]
known: 0.33 | the next time for RAG: [15]
before the interview: [19]
finished: True
5 a day: known 88%, answers 140, the first and the last week: [5, 5, 5, 5, 5, 5, 5] [5, 5, 5, 5, 5, 5, 5]
10 a day: known 94%, answers 219, the first and the last week: [10, 10, 10, 10, 10, 10, 10] [5, 2, 7, 6, 1, 2, 10]
20 a day: known 98%, answers 224, the first and the last week: [20, 20, 20, 20, 18, 8, 6] [0, 2, 2, 0, 0, 0, 20]
two days before: [40, 40] 0.54 ['question 08', 'question 09']
```
