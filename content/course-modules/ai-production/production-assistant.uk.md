Останній проєкт: виведіть асистента підтримки в продакшн. Модель тут — функція, а все довкола неї ваше: версії, кеш, бюджет, захист від збоїв, журнал і рішення про реліз.

`Service(models, clock, settings)`; `models` — словник функцій: `"old"`, `"new"`, `"spare"`. Функція отримує питання й повертає `(text, price)` або кидає виняток. `clock()` повертає секунди.

`service.ask(user, question)` повертає `Reply(id, text, source, version, price)`. `id` — номер запиту, від 1. Кроки:

1. `service.on` дорівнює `False`: `source="off"`, текст — `SORRY`.
2. Версія: `bucket(user) < service.share` дає `"new"`, інакше `"old"` (`bucket` готова).
3. Питання маскується функцією `mask` (готова). Усе далі працює з маскованим текстом.
4. **Кеш**: лише для питань, для яких `public(question)` дорівнює `True` (готова). Ключ — версія й питання малими літерами. Збережена відповідь, не старша за `settings.ttl` секунд: `source="cache"`, ціна 0.
5. **Бюджет клієнта**: якщо сьогодні вже витрачено `settings.daily` або більше (день — це `int(clock() // 86400)`): `source="limit"`, `SORRY`.
6. **Модель** цієї версії. У кожної власний запобіжник: після `settings.failures` невдач поспіль її не викликають `settings.pause` секунд, а потім пробують знову (ще одна невдача, і її знову не викликають той самий час). Якщо вона не впоралася або її не викликають, питають `spare` (теж із запобіжником). `source` — `"model"` або `"spare"`. Якщо не впоралися обидві: `source="failed"`, `SORRY`.
7. **Перевірка**: `safe(text)` (готова) повернула `False`: `source="person"`, текст — `HANDOVER`; за відповідь усе одно заплачено. У кеш потрапляє лише перевірена відповідь основної моделі.

Для кроків без моделі ціна 0. У разі `"off"` версія — `None`.

`service.log` — список словників: `id`, `user` (`alias(user)`, готова), `version`, `source`, `price`, `seconds` (скільки тривала відповідь), `good` (`None`, доки немає відгуку). Текстів у журналі немає.

`service.feedback(id, good)` записує відгук у журнал.

`service.report()`: словник за версіями (`"new"`, `"old"`, ті, що є в журналі): `requests`, `bad` (частка, де `source` — `failed` або `person`, або `good is False`; 2 знаки), `spare` (частка відповідей запасної моделі, 2), `price` (середня, 3), `p95` часу (елемент із номером `ceil(0.95 * n) - 1`, 1).

`service.decide()` викликають час від часу, і вона змінює `service.share`. Вона бере журнал від попередньої **зміни** частки:

- частка 0 або 100: `"nothing to decide"`;
- в одній із версій менш як `settings.need` запитів: `"wait"`;
- `bad` **або** `spare` у нової більша, ніж у старої, більш як на 0,05 (запасна модель ховає збої від клієнтів, але не від вас), або ціна більша понад 1,5 раза: частка 0, `"rollback"`;
- інакше наступна сходинка зі `STAGES`: `"25%"`.

Порівнюйте неокруглені числа. Пишіть проєкт частинами: запускайте перевірки після кожного кроку й дивіться, які рядки змінилися.

## Очікуваний результат

```text
--- one request after another
Reply(id=1, text='old: 40 minutes', source='model', version='old', price=1.0)
Reply(id=2, text='old: 40 minutes', source='model', version='old', price=1.0)
Reply(id=3, text='old: 40 minutes', source='cache', version='old', price=0) | calls: 2
the cache is old: model
Reply(id=5, text="I'm passing this on to an operator.", source='person', version='old', price=1.0)
Reply(id=6, text="The assistant isn't available. Call us or write.", source='off', version=None, price=0)
the model saw: ["Where's my order? My number is [phone]"] | a line of the log: [{'id': 1, 'user': '5ed4b3be', 'version': 'old', 'source': 'model', 'price': 1.0, 'seconds': 2.0, 'good': None}]
no texts and names: True
--- the budget
['model', 'model', 'model', 'limit', 'limit'] model
the next day: model
--- failures
['model', 'spare', 'spare', 'failed', 'spare', 'spare', 'spare', 'spare', 'spare', 'model', 'model', 'model'] | calls: 9 8
{'old': {'requests': 12, 'bad': 0.08, 'spare': 0.58, 'price': 1.5, 'p95': 3.0}}
--- a good version
['wait', 'wait', 'wait', '25%', '50%', '100%', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide'] | the share: 100
{'new': {'requests': 2747, 'bad': 0.1, 'spare': 0.0, 'price': 1.2, 'p95': 1.5}, 'old': {'requests': 2053, 'bad': 0.11, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}}
--- a dear version
['wait', 'wait', 'wait', 'rollback', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide'] | the share: 0
{'new': {'requests': 79, 'bad': 0.06, 'spare': 0.0, 'price': 2.0, 'p95': 2.0}, 'old': {'requests': 4721, 'bad': 0.1, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}}
--- a version that's often wrong
['wait', 'wait', 'wait', 'rollback', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide'] | the share: 0
{'new': {'requests': 79, 'bad': 0.28, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}, 'old': {'requests': 4721, 'bad': 0.1, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}}
--- a version that falls
['wait', 'wait', 'wait', 'rollback', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide', 'nothing to decide'] | the share: 0
{'new': {'requests': 79, 'bad': 0.06, 'spare': 1.0, 'price': 1.4, 'p95': 2.5}, 'old': {'requests': 4721, 'bad': 0.1, 'spare': 0.0, 'price': 1.0, 'p95': 2.0}}
```
