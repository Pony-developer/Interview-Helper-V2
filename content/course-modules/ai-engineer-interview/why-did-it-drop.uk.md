«Якість упала. Чому?» Напишіть програму, яка розділяє дві причини: змінилися **питання** чи погіршали **відповіді**.

Рядок — словник із полями запиту (`topic`, `language`, `version`) і `good` (True або False). Є два списки: `before` і `after`.

`rates(rows, field)`: словник: значення поля → пара `(share, quality)`: частка рядків із цим значенням і частка добрих серед них. Без округлення, ключі відсортовані.

`explain(before, after, field)`: поділіть зміну загальної якості на дві частини:

- `mix`: сума за всіма значеннями `(нова частка − стара частка) * стара якість`: що дала зміна суміші питань;
- `answers`: сума `нова частка * (нова якість − стара якість)`: що дала зміна відповідей.

Якщо значення раніше не було, візьміть за його стару якість стару загальну; якщо його більше немає, його нова частка 0. Поверніть `{"total": …, "mix": …, "answers": …}`, кожне з 3 знаками. До округлення `mix + answers` дорівнює `total`: перевірте це.

`suspect(before, after, fields)`: у якій групі запитів шукати причину? Серед усіх полів і значень візьміть групи, чий внесок `нова частка * (нова якість − стара якість)` пояснює щонайменше 70% загального падіння, а з них — ту, чия власна якість упала найбільше: вона найвужча. Поверніть трійку `(field, value, нова якість − стара якість)`, число з 3 знаками. За рівних — перша за порядком полів, потім за значенням. Якщо таких груп немає або загальна якість упала менш як на 0,02, поверніть `None`.

`conclusion(before, after, fields)`: `"no change"`, якщо загальна якість упала менш як на 0,02; `"other questions: <field>"`, якщо для одного з полів `mix` пояснює щонайменше 70% падіння (перше таке поле); інакше `"worse answers: <field>=<value>"` за підозрюваним, а якщо його немає — `"worse answers: everywhere"`.

## Очікуваний результат

```text
rates: {'delivery': (0.8, 0.9), 'refund': (0.2, 0.7)}

the same: no change
   topic: {'total': -0.005, 'mix': 0.0, 'answers': -0.005}
   language: {'total': -0.005, 'mix': 0.0, 'answers': -0.005}
   version: {'total': -0.005, 'mix': 0.0, 'answers': -0.005}
   suspect: None

a sale: other questions: topic
   topic: {'total': -0.08, 'mix': -0.08, 'answers': 0.0}
   language: {'total': -0.08, 'mix': 0.0, 'answers': -0.08}
   version: {'total': -0.08, 'mix': 0.0, 'answers': -0.08}
   suspect: ('language', 'uk', -0.08)

a new version: worse answers: version=2
   topic: {'total': -0.078, 'mix': 0.0, 'answers': -0.078}
   language: {'total': -0.078, 'mix': 0.0, 'answers': -0.078}
   version: {'total': -0.078, 'mix': 0.0, 'answers': -0.078}
   suspect: ('version', 2, -0.207)

a new topic: worse answers: topic=warranty
   topic: {'total': -0.131, 'mix': -0.0, 'answers': -0.131}
   language: {'total': -0.131, 'mix': -0.0, 'answers': -0.131}
   version: {'total': -0.131, 'mix': 0.0, 'answers': -0.131}
   suspect: ('topic', 'warranty', -0.46)

a spoiled translation: worse answers: language=en
   topic: {'total': -0.109, 'mix': 0.0, 'answers': -0.109}
   language: {'total': -0.109, 'mix': 0.0, 'answers': -0.109}
   version: {'total': -0.109, 'mix': 0.0, 'answers': -0.109}
   suspect: ('language', 'en', -0.44)

everywhere: worse answers: everywhere
adds up: True
```
