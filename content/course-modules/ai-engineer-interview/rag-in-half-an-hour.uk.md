Завдання на пів години: зробіть невеликий RAG без бібліотек і покажіть, що він працює.

`words(text)` готова: слова в нижньому регістрі, без найпоширеніших і без `s` множини.

`chunks(docs)`: `docs` — словник: джерело → текст. Список пар `(source, paragraph)`; абзаци розділено порожніми рядками, їх може бути кілька поспіль; пробіли по краях прибираються, порожні пропускаються.

`Index(pairs)` з методом `search(question, k)`: пошук TF-IDF з косинусною схожістю. Вага слова в тексті — `count * idf`, де `idf = ln((1 + N) / (1 + df)) + 1`, `N` — кількість чанків, а `df` — кількість чанків із цим словом. Слова питання, яких немає в жодному чанку, не враховуються. Поверніть список трійок `(score, source, paragraph)` за спаданням оцінки, лише з оцінкою, більшою за 0, щонайбільше `k`; за рівної — у порядку чанків. Оцінка не округлюється.

`answer(question, index, model, k=2, threshold=0.2)`: словник `{"text": …, "sources": […]}`.

- Якщо нічого не знайдено або найкраща оцінка нижча за `threshold`, поверніть відмову `{"text": "I don't know", "sources": []}`, не викликаючи моделі.
- Промпт складає готова функція `prompt(question, passages)`.
- Модель має посилатися на уривки як `[1]`, `[2]`. Якщо у відповіді немає посилань або є номер, якого не існує, поверніть відмову.
- `sources`: джерела уривків, на які є посилання, у порядку появи, без повторень.

`evaluate(cases, index, model, k=2)`: `cases` — пари `(question, source)`, де `source` дорівнює `None`, якщо в документах відповіді немає. Словник із 2 знаками: `search` — частка питань із джерелом, для яких воно є серед `k` знайдених; `answers` — частка тих самих питань, для яких воно є в `sources` відповіді; `refusals` — частка питань без джерела, на які була відмова. Якщо таких питань немає, `None`.

## Очікуваний результат

```text
chunks: 5 ['delivery.md', 'delivery.md', 'refunds.md', 'refunds.md', 'bonuses.md']
How much does delivery cost? [(0.414, 'delivery.md', 'The courier calls wh'), (0.378, 'refunds.md', 'If the order is late')]
The dish is cold [(0.433, 'refunds.md', 'If a dish is cold or')]
zebra []
limits: 1 2
How much does delivery cost? -> {'text': 'The courier calls when the order is at the door. Delivery costs 60 hryvnias. [1]', 'sources': ['delivery.md']} | the model was called: True
Where do I send a photo if the order is cold? -> {'text': "If a dish is cold or spoiled, send a photo within two hours, and we'll return the money for it. [1] See also [2] and [1].", 'sources': ['refunds.md', 'delivery.md']} | the model was called: True
Can I change bonuses for money? -> {'text': "I don't know", 'sources': []} | the model was called: True
Are bonuses valid for a year? -> {'text': "I don't know", 'sources': []} | the model was called: True
Do you sell flowers? -> {'text': "I don't know", 'sources': []} | the model was called: False
evaluation: {'search': 1.0, 'answers': 0.83, 'refusals': 0.67}
one passage: {'search': 1.0, 'answers': 0.83, 'refusals': 0.67} {'search': 1.0, 'answers': 1.0, 'refusals': None}
```
