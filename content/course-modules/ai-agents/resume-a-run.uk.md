Сервер, на якому працює агент, може вимкнутися будь-якої миті. Напишіть запуск, який продовжує з журналу й не робить двічі того, що вже зроблено.

`journal` — список подій, що переживає аварію. Є три види:

- `{"type": "model", "content": [...], "stop_reason": …}`: відповідь моделі;
- `{"type": "started", "id": "t1"}`: зараз виконаємо виклик;
- `{"type": "result", "id": "t1", "content": …, "is_error": …}`: виклик завершився.

Подія додається до журналу **одразу після** того, як сталася, а `started` — просто **перед** викликом.

`rebuild(task, journal)` повертає повідомлення для моделі: завдання від користувача, далі для кожної події `model` її вміст від асистента і, якщо є результати її викликів, **одне** повідомлення користувача з блоками `tool_result` у порядку викликів (а не в порядку завершення).

`pending(journal)` повертає блоки `tool_use` **останньої** відповіді моделі, які ще не мають результату, по порядку.

`resume(task, model, tools, journal)` доводить запуск до кінця, хоч порожній журнал, хоч ні:

1. є незавершені виклики: виконайте їх один за одним. Якщо виклик має подію `started`, але не має результату, ми не знаємо, чи його виконано:
   - інструмент є в `SAFE_TO_REPEAT`: просто викличте його знову (не пишіть `started` удруге);
   - інакше **не викликайте його**, а запишіть результат із `"is_error": True` і текстом `UNKNOWN`;
2. інакше, якщо остання відповідь має причину `end_turn`, поверніть її текст;
3. інакше спитайте модель відновленими повідомленнями і запишіть її відповідь.

Інструменти викликаються як `tools[name](**input)`. Помилка (`ToolError`) стає результатом із `"is_error": True`. Решту винятків пропускайте: у перевірках `Crash` грає роль вимкненого світла.

## Очікуваний результат

```text
no crash: The last result: paid 4000
   attempts: 1 | requests to the model: 3 | done: ['read bill.txt', 'read old.txt', 'pay 4000']
   ['model', 'started t1', 'result t1', 'started t2', 'result t2', 'model', 'started t3', 'result t3', 'model']
   user Pay the bill
   assistant [('tool_use', None), ('tool_use', None)]
   user [('tool_result', 'the hall, 4000 UAH'), ('tool_result', 'no file old.txt')]
a crash while reading: The last result: paid 4000
   attempts: 2 | requests to the model: 3 | done: ['read bill.txt', 'read old.txt', 'read old.txt', 'pay 4000']
a crash after the payment: The last result: The work was interrupted, and it isn't known whether this call was carried out. Check before repeating it.
   attempts: 2 | requests to the model: 3 | done: ['read bill.txt', 'read old.txt', 'pay 4000']
a crash before the payment: The last result: The work was interrupted, and it isn't known whether this call was carried out. Check before repeating it.
   attempts: 2 | requests to the model: 3 | done: ['read bill.txt', 'read old.txt']
pending: ['a', 'b'] | nothing yet: []
in the order of the calls: ['a', 'b', 'c']
already finished: The last result: paid 4000 | requests: 0
```
