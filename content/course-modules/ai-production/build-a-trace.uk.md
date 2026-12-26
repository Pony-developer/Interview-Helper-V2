Напишіть невеликий трейсер: вкладені спани, ціни, маскування персональних даних і вибір, які трейси зберігати.

У `Span` є `name`, `start`, `end`, `attributes` (словник), `children` (список), `status` (`"ok"` або `"error: TimeoutError"`) і метод `set(**attributes)`, який додає атрибути.

`Tracer(clock)`; `clock()` повертає секунди. `tracer.roots` — список завершених трейсів.

`tracer.span(name, **attributes)` використовують у `with`, і він дає `Span`. Якщо в цю мить відкрито інший спан, новий стає його дитиною; інакше він корінь і потрапляє в `roots`, **коли завершується**. Виняток усередині записує статус і йде далі. Кінець записується в будь-якому разі.

Усі атрибути (і зі `span`, і з `set`) проходять через `clean(key, value)`:

- ключі з `SECRET` стають `"***"`;
- у рядках адреси пошти стають `[email]`, а номери телефонів `[phone]` (шаблони готові);
- усе інше без змін.

Назви атрибутів із крапкою, як-от `gen_ai.request.model`, передають так: `**{MODEL: "big"}`.

Функції для завершеного спана:

- `walk(span)`: усі спани дерева, спершу батько, потім його діти, по порядку;
- `own_time(span)`: його тривалість без тривалостей **прямих** дітей;
- `cost(span)`: ціна всіх спанів дерева, у яких є `MODEL`: `(input * price_in + output * price_out) / 1_000_000`. Відсутні токени — це 0;
- `bottleneck(span)`: назва спана дерева з найбільшим `own_time` (за рівного — перший);
- `render(span)`: рядки на зразок `model 1.9 s`, два пробіли відступу на кожен рівень; помилка додає ` ! error: TimeoutError`;
- `keep(span, identifier, share)`: `True`, якщо десь у дереві є помилка, або корінь триває понад 5 секунд, або його атрибут `feedback` дорівнює `"down"`, або `int(sha256(identifier).hexdigest(), 16) % 100 < share`.

## Очікуваний результат

```text
traces: 1
answer 4.1 s
  search 0.3 s
  model 0.9 s
  tool: order 1.3 s
    database 1.1 s
  model 1.5 s
{'question': 'My number is [phone], order 1042', 'answer': "We'll write to [email] or call [phone]"}
the key: ['***'] | found: [3]
own time: {'answer': 0.1, 'search': 0.3, 'model': 1.5, 'tool: order': 0.2, 'database': 1.1} | model
cost: 0.0212
--- a failure
TimeoutError | the end is written: [True, True, True, True, True]
answer 2.6 s ! error: TimeoutError
  search 0.3 s
  model 0.9 s
  tool: order 1.3 s ! error: TimeoutError
    database 1.1 s ! error: TimeoutError
a new root: after the failure 3
--- what to keep
[False, True, True, True, False]
of 1000 ordinary ones: [0, 16, 100, 1000]
```
