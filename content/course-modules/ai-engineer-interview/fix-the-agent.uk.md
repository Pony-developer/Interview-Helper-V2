Вам дали код агента: «На показі працює, а зі справжніми клієнтами кояться дивні речі. З'ясуйте чому». Знайдіть помилки, читаючи, і виправте їх.

Модель — функція `model(messages)`, яка повертає словник `{"text": …, "calls": […]}`; виклик — це `{"id": …, "name": …, "args": {…}}`. `tools` — словник: назва → функція. Повідомлення:

- `{"role": "user", "text": …}`;
- `{"role": "assistant", "text": …, "calls": […]}`;
- `{"role": "tool", "id": …, "text": …}`.

Як має поводитися `run(model, tools, history, question, approve, limit=5)`:

- розмова починається з `history` (списку повідомлень, який **не можна змінювати**), далі йде питання користувача;
- відповідь моделі з викликами додається до повідомлень перед результатами; виконуються **всі** виклики, по порядку;
- невідомий інструмент — це не падіння, а результат: `"error: there's no tool <name>, use: <назви, відсортовані, через кому й пробіл>"`;
- виняток в інструменті — теж не падіння: `"error: <текст винятку>"`;
- інструменти з `DANGEROUS` виконуються, лише якщо `approve(name, args)` повернула `True`; інакше результат `"error: a person has refused"`;
- якщо точно такий самий виклик (назва й аргументи) у цьому запуску вже був, удруге він не виконується: `"error: you've already done this, see the result above"`;
- модель викликається щонайбільше `limit` разів; якщо вона так і не завершила, текст — `"I couldn't finish, I'm passing you to a person"`.

Поверніть словник: `text`, `steps` (скільки разів викликали модель) і `messages` (усі, разом із фінальною відповіддю).

## Очікуваний результат

```text
simple: "It's being cooked.", steps 2, done ['order 17']
   results: ['cooking, 250 hryvnias'] | the history is the same: True
   roles: ['user', 'assistant', 'user', 'assistant', 'tool', 'assistant'] | the model saw its own call: True
two calls: 'Done.', steps 2, done ['order 17', 'refund 60']
   results: ['cooking, 250 hryvnias', 'returned'] | the history is the same: True
no such order: "I can't find it.", steps 2, done ['order 99']
   results: ["error: '99'"] | the history is the same: True
no such tool: "I can't do that.", steps 2, done []
   results: ["error: there's no tool cancel, use: order, refund"] | the history is the same: True
wrong arguments: "It's being cooked.", steps 3, done ['order 17']
   results: ["error: order() got an unexpected keyword argument 'id'", 'cooking, 250 hryvnias'] | the history is the same: True
a large refund: 'A person will look at it.', steps 2, done []
   results: ['error: a person has refused'] | the history is the same: True
a repetition: "It's being cooked.", steps 3, done ['order 17']
   results: ['cooking, 250 hryvnias', "error: you've already done this, see the result above"] | the history is the same: True
in circles: "I couldn't finish, I'm passing you to a person", steps 5, done ['order 17']
   results: ['cooking, 250 hryvnias', "error: you've already done this, see the result above", "error: you've already done this, see the result above", "error: you've already done this, see the result above", "error: you've already done this, see the result above"] | the history is the same: True
the limit: "I couldn't finish, I'm passing you to a person", steps 1, done ['order 17']
   results: ['cooking, 250 hryvnias'] | the history is the same: True
just enough: "It's being cooked.", steps 2, done ['order 17']
   results: ['cooking, 250 hryvnias'] | the history is the same: True
```
