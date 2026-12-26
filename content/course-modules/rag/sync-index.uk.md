Щоночі документи магазину порівнюють з індексом. Напишіть синхронізацію, яка обчислює лише нове й нічого не ламає, якщо щось пішло не так.

**`Index.sync(documents, most)`** отримує **всі** документи, які є зараз, `{name: (text, meta)}`.

1. Поділіть кожен текст через `split`. Ідентифікатор — `chunk_id(name, part)`, а метадані — це метадані документа плюс `"place"`, номер частини від 0. Якщо та сама частина трапляється в документі двічі, потрібна лише перша.
2. Захист: якщо зникла більша за `most` частка документів, відомих індексу, — `RuntimeError("2 of 2 documents have disappeared")`, і нічого не змінюється.
3. Обчисліть вектори лише для нових фрагментів, одним викликом. Якщо таких немає, не викликайте `embed`. Якщо він зазнав невдачі, випустіть помилку назовні: індекс має лишитися таким, як був.
4. Лише тепер змінюйте рядки: видаліть зайве, додайте нове, а там, де змінилися тільки метадані, оновіть їх без нового вектора.
5. Поверніть кількості: `{"added": …, "changed": …, "deleted": …, "same": …}`.

**`moved(index, embed, check)`** робить новий `Index` із тими самими фрагментами й векторами іншої моделі. Старий не повинен змінитися: метадані теж скопіюйте. Якщо `check(new)` істинне, поверніть новий, інакше — старий.

## Очікуваний результат

```text
the first time: {'added': 5, 'changed': 0, 'deleted': 0, 'same': 0} [5]
nothing has changed: {'added': 0, 'changed': 0, 'deleted': 0, 'same': 5} [5]
a paragraph on top and an edit: {'added': 2, 'changed': 2, 'deleted': 1, 'same': 2} [5, 2]
deleted, new rights: {'added': 0, 'changed': 1, 'deleted': 1, 'same': 4} [5, 2]
[('Where are you? In Lviv.', 0), ('Rules of the shop.', 0), ('Returns: 14 days.', 1), ("The box isn't necessary.", 2), ('The money comes in 3 days.', 3)]
{'lang': 'en', 'groups': ['staff'], 'place': 0}
the source is empty: RuntimeError: 2 of 2 documents have disappeared | the index is whole: True
the embeddings failed: ConnectionError: no answer | the index is whole: True
on purpose: {'added': 0, 'changed': 0, 'deleted': 5, 'same': 0} 0
another model: True [5] 5 {3} | the old one still works: {2}
the check failed: True
they don't share anything: en
```
