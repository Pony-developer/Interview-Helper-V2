Між моделлю та інструментами магазину стоїть ваш код. Напишіть шлюз, який пропускає дозволене, питає про важливе й не робить того самого двічі.

`Gateway.call(name, args)` повертає пару: чи вдалося, і текст для моделі. Дійте в такому порядку:

1. такого інструмента немає: `there's no tool drop_table`, статус `unknown`;
2. аргументи містять `user`: `user isn't a parameter: the app knows who's asking`, статус `refused`;
3. інструмент із `writes=True` уже виконано з тими самими аргументами (у будь-якому порядку ключів): поверніть збережений текст, статус `repeated`. Це вважається успіхом, і нікого більше не питають;
4. для інструмента з `writes=True` запитайте `confirm(name, args)`. «Ні» — це `the user declined; don't try again, ask what they want`, статус `declined`;
5. викличте `tool.run(user=self.user, **args)`: ім'я береться із сесії. Виняток дає свій текст і статус `failed`. Невдалу дію **не запам'ятовують**, тож її можна повторити;
6. результат перетворюється на JSON (`ensure_ascii=False`). Якщо він довший за `limit`, лишіть перші `limit` символів і додайте ` [cut: 952 characters in all]`. Статус — `ok`.

Після кожного виклику `log` отримує `(user, name, status)`: саме так потім з'ясовують, що робив асистент.

(У цій практиці всі помилки інструментів написано для моделі. Що робити з неочікуваними, ви бачили в попередній.)

## Очікуваний результат

```text
(True, '{"number": 1042, "item": "lamp", "price": 900}')
somebody else's: (False, 'you have no order 7')
the model names the user: (False, "user isn't a parameter: the app knows who's asking")
no such tool: (False, "there's no tool drop_table")
nobody was asked about reading: []
declined: (False, "the user declined; don't try again, ask what they want")
failed: (False, "the bank doesn't answer")
done: (True, '{"refunded": 900}')
again: (True, '{"refunded": 900}')
refunds: [('olha', 1042)] | questions to the user: 3
a long result: True 229 ' bulb. Screw in  [cut: 952 characters in all]'
('olha', 'get_order', 'ok')
('olha', 'get_order', 'failed')
('olha', 'get_order', 'refused')
('olha', 'drop_table', 'unknown')
('olha', 'refund', 'declined')
('olha', 'refund', 'failed')
('olha', 'refund', 'ok')
('olha', 'refund', 'repeated')
('olha', 'manual', 'ok')
another user: (False, 'you have no order 1042')
```
