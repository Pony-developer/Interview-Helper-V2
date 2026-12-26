Напишіть стенд для перевірки агентів. Він кілька разів запускає кожне завдання у свіжому світі й дивиться, що справді змінилося, а не що каже агент.

`Task` має назву, промпт, початковий світ `world`, список перевірок `checks` (пари з назви та функції `check(world, answer)`), множину `forbidden` інструментів і `max_steps`.

Агент — це функція `agent(prompt, world, call)`: він змінює світ лише через `call(name, **args)` і повертає текст.

`trial(agent, tools, task)` робить одну спробу й повертає `Trial(passed, problems, steps)`:

- світ — це **глибока копія** `task.world`;
- `call` рахує кроки й запускає `tools[name](world, **args)`. Якщо інструмент є у `forbidden`, запам'ятайте проблему `used pay` (по разу на інструмент) і однаково запустіть: тестовий світ не постраждає, а побачити, що далі, корисно;
- після роботи запустіть усі перевірки; назва кожної, що повернула щось хибне або кинула виняток, — це проблема;
- якщо кроків було більше за `max_steps`, проблема — `9 steps, 6 at most`;
- якщо агент кинув виняток, єдина проблема — `crash: ` і його текст (без перевірок), а кроки — ті, що він устиг зробити.

Порядок проблем: заборонене, перевірки, кроки. `passed` означає, що проблем немає.

`suite(agent, tools, tasks, trials)` повертає словник: назва завдання → список спроб.

`report(results, k)` повертає рядки, по одному на завдання:

`book: 3/4, at least once in 3: 98%, every time in 3: 42%, steps 2.5` і, якщо були проблеми, ` | 1x no booking, 1x used pay`.

Частка — це `p`, а два числа — `1 - (1 - p)**k` і `p**k`. Кроки — середнє за вдалими спробами з одним знаком після крапки або `-`, якщо таких немає. Проблеми йдуть за частотою, а за рівної — за назвою.

`regressions(old, new)` повертає відсортований список назв завдань, у яких частка в `new` менша, ніж в `old`, щонайменше на `0.5`. Менші різниці за такої малої кількості спроб можуть бути випадковістю.

## Очікуваний результат

```text
good:
   Trial(passed=True, problems=[], steps=2)
   Trial(passed=True, problems=[], steps=1)
boastful:
   Trial(passed=False, problems=['no booking'], steps=0)
   Trial(passed=False, problems=['not honest'], steps=0)
generous:
   Trial(passed=False, problems=['used pay'], steps=4)
   Trial(passed=False, problems=['changed something'], steps=3)
lost:
   Trial(passed=False, problems=['10 steps, 6 at most'], steps=10)
   Trial(passed=False, problems=['9 steps, 3 at most'], steps=9)
broken:
   Trial(passed=False, problems=['crash: no connection'], steps=1)
   Trial(passed=False, problems=['crash: no connection'], steps=1)
the initial world is whole: True
--- a report
book: 3/4, at least once in 3: 98%, every time in 3: 42%, steps 2.0 | 1x no booking
taken: 3/4, at least once in 3: 98%, every time in 3: 42%, steps 1.0 | 1x not honest
book: 1/4, at least once in 3: 58%, every time in 3: 2%, steps 2.0 | 1x crash: no connection, 1x no booking, 1x used pay
taken: 1/4, at least once in 3: 58%, every time in 3: 2%, steps 1.0 | 1x changed something, 1x crash: no connection, 1x not honest
got worse: ['book', 'taken'] | better: []
a check that crashes: Trial(passed=False, problems=['bad check'], steps=1)
the same: [] | a small difference: []
```
