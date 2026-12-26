Агент хоче заплатити, а керівник відповість лише завтра. Зробіть схвалення, які живуть у базі, старіють, і їх не можна використати для чогось іншого чи двічі.

`Approvals(store)` працює зі словником `store`, який між запусками зберігається як JSON. Записи лежать під ключами `a1`, `a2`, …

`propose(tool, args, by, day)` створює запис зі статусом `waiting` і повертає його ключ. `by` — людина, для якої працює агент. Якщо **точно така сама** дія (інструмент і аргументи) для цієї людини вже чекає й не прострочена, поверніть її ключ і не створюйте другої картки.

`card(key)` повертає текст для людини, яка схвалює, зроблений **з аргументів**: перший рядок — `pay?`, далі рядок для кожного аргументу за назвою `  amount: 9000`. Два попередження, якщо доречні: `  ! more than 5000: only the head can approve` (для `amount` понад `LIMIT`) і `  ! outside the company: band@example.com` (для `to`, що не закінчується на `HOME`).

`decide(key, person, verdict, day, args=None)`: вердикт — `approve` або `deny`. Повертає текст. Перевіряйте по черзі:

1. такого ключа немає: `no such request`;
2. статус не `waiting`: `already approved` (або `denied`, `done`, `expired`);
3. минуло понад `DAYS` днів: статус стає `expired`, поверніть `expired`;
4. людина — та сама, що `by`: `you can't approve your own request`. Відхилити власне можна;
5. схвалюється понад `LIMIT` (за **новими** аргументами, якщо їх передано), а людини немає в `HEADS`: `only the head can approve this`;
6. запишіть статус `approved` або `denied` і людину в `who`. Якщо під час схвалення передано `args`, замініть аргументи запису й поставте `changed` у `True`. Поверніть статус.

`execute(key, tool, args, day, run)`:

- `done`: поверніть збережений результат, не викликайте `run` знову;
- не `approved`: `not approved: waiting` (або інший статус; невідомий ключ — `not approved: no such request`);
- прострочено від дня `propose`: статус стає `expired`, `not approved: expired`;
- інструмент або аргументи не збігаються із записом: `not approved: this isn't what was approved`, і нічого не змінюється;
- інакше `run(**args)`, збережіть результат як текст, статус — `done`, поверніть результат.

## Очікуваний результат

```text
a1 a2 | the same again: a1 | for another person: a3
pay?
  amount: 9000
  to: band@example.com
  ! more than 5000: only the head can approve
  ! outside the company: band@example.com
pay?
  amount: 900
  to: light@agency.ua
--- decisions
too early: not approved: waiting
you can't approve your own request | only the head can approve this | approved | already approved | no such request
another sum: not approved: this isn't what was approved
another tool: not approved: this isn't what was approved
right: paid 9000 to band@example.com
twice: paid 9000 to band@example.com | paid: [(9000, 'band@example.com')] | done
--- a correction
only the head can approve this | approved
not approved: this isn't what was approved | paid 800 to light@agency.ua
{'args': {'amount': 800, 'to': 'light@agency.ua'}, 'changed': True, 'status': 'done', 'who': 'taras'}
--- time and refusal
expired expired | True
approved | not approved: expired | expired
denied | not approved: denied | not approved: no such request
paid in all: [(9000, 'band@example.com'), (800, 'light@agency.ua')]
```
