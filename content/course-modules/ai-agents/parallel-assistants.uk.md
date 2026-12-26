Головний агент поділив дослідження на теми. Розішліть помічників так, щоб вони працювали одночасно, одна невдача не псувала всього, а бюджет тримався.

`await worker(topic)` повертає `{"summary": …, "sources": [...], "tokens": …}`.

`await research(topics, worker, limits)` повертає `Report`:

- **Теми.** Приберіть повтори: порівнюйте без огляду на регістр і пробіли на краях, лишайте першу такою, як її написано (без пробілів). Візьміть не більш як `limits.topics`; решта йде в `missing` із причиною `too many topics`.
- **Одночасно** працює не більш як `limits.at_once` помічників. Скористайтеся `asyncio.Semaphore`.
- **Бюджет.** Перевіряйте його, коли помічникові настала черга починати (він отримав місце в семафорі): якщо токени завершених уже досягли `limits.tokens`, не запускайте його, причина — `no budget left`. Ті, що вже працюють, продовжують.
- **Час.** Кожен має `limits.seconds` (`asyncio.wait_for`). Причина — `too long`.
- **Невдача.** Будь-який інший виняток дає причину `failed: ` і свій текст. Не повторюйте.
- **Результат.** `findings` — пари `(тема, підсумок)` **у порядку тем**, а не завершення. Підсумок, довший за `limits.summary` символів, обріжте й додайте `...`. `sources` — усі посилання без повторів, у порядку тем. `missing` — пари `(тема, причина)`, теж у порядку тем; зайві теми наприкінці. `tokens` — сума для завершених.

`answer(report)` повертає текст для головного агента: рядок `- тема: підсумок` для кожної знайденої, а наприкінці, якщо чогось бракує, `Couldn't find out: light (too long), food (failed: 404)`.

## Очікуваний результат

```text
--- different speeds: at once 3, tokens 6000
- hall: the Green hall is free
- music: the band asks for 9000 UAH
- light: included in the price of the hall
sources: ['a.ua/halls', 'b.ua'] | finished: ['music', 'light', 'hall']
--- repeated and superfluous: at once 3, tokens 30
- hall: free
- Music: 9000
- light: included
Couldn't find out: food (too many topics), tickets (too many topics)
sources: [] | finished: ['hall', 'Music', 'light']
--- failures: at once 3, tokens 3000
- hall: free
Couldn't find out: light (too long), food (failed: 404)
sources: ['a.ua'] | finished: ['hall']
--- one at a time: at once 1, tokens 3
- a: A
- b: B
- c: C
sources: [] | finished: ['a', 'b', 'c']
--- the budget is over: at once 2, tokens 1800
- a: A
- b: B
- c: C
Couldn't find out: d (no budget left)
sources: [] | finished: ['a', 'b', 'c']
--- an essay: at once 1, tokens 1
- a: Long ago, when the agency had ...
sources: [] | finished: ['a']
--- nothing: at once 0, tokens 0

sources: [] | finished: []
```
