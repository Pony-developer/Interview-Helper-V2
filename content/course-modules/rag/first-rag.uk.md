Напишіть маленький, але повний RAG для магазину «Lampa». Пошук поки що за словами; упродовж курсу ви його покращите.

**У `__init__`** порахуйте, у скількох фрагментах трапляється кожне слово (скористайтеся `words`). Слова, що трапляються **більш ніж у половині** фрагментів, — це `common`: про тему вони нічого не кажуть.

**`search(question)`** повертає щонайбільше `k` пар `(id, score)`, спершу найкращі; рівні зберігають свій порядок. Оцінка — сума `1 / (кількість фрагментів зі словом)` за словами, спільними для питання й фрагмента, без поширених. Тож рідкісне слово важить більше за часте. Фрагменти з оцінкою 0 не повертаються.

**`ask(question)`** повертає `Trace`:

- якщо нічого не знайдено, відповідь — `NOT_FOUND`, промпт порожній, а модель **не питають**;
- інакше складіть промпт через `make_prompt` зі знайдених фрагментів у порядку пошуку й запитайте модель;
- `sources` — ідентифікатори у квадратних дужках із відповіді, без повторів, по порядку. Ті, яких не було в промпті, відкиньте: модель може їх вигадати.

Зараз трасування здається зайвим, але саме його ви відкриєте першим, коли відповідь виявиться неправильною.

## Очікуваний результат

```text
common words: ['lamp', 'the']
rare words weigh more: [('delivery', 1.5), ('returns', 0.5)]
['delivery'] ['delivery'] The delivery costs 80 UAH. [delivery]
['warranty'] ['warranty'] The warranty on every lamp lasts 24 months from the day of purchase. [warranty]
['bulbs'] ['bulbs'] The lamp Aurora takes E27 bulbs up to 60 W. [bulbs]
[] [] The documents don't say. '' | requests: 3
found, but it isn't about that: ['returns', 'delivery'] ['returns'] The customer can return a lamp within 14 days. [returns]
a source that wasn't given: ['delivery']
only k chunks: 1
```
