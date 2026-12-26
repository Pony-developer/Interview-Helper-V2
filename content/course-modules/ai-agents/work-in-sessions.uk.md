Завдання завелике для одного запуску. Напишіть організатора, який ділить його на короткі сесії, кожна з чистим контекстом, і передає знання між ними через нотатки.

`state` — словник, що між сесіями лежить у файлі: `{"goal": …, "parts": [{"name", "done", "failures"}], "log": [...]}`.

`begin(goal, names)` створює його: нічого не зроблено, невдач немає, журнал порожній.

`choose(state)` повертає першу частину, яка не зроблена й має менше за `MAX_FAILURES` невдач, або `None`.

`brief(state, part)` повертає промпт сесії, рядки з'єднані через `\n`:

```text
Goal: a jazz evening on 7 May
Done: 1 of 3
Do only this part: music
Lately:
- hall: done. The Green hall is booked
- music: failed. The band asks for 9000
```

Після `Lately:` ідуть останні `LOG` рядків журналу. Якщо журнал порожній, цього розділу немає.

`run(state, session, check, save, limit)` проводить щонайбільше `limit` сесій:

- оберіть частину; якщо її немає, зупиніться;
- `session(prompt)` повертає текст нотатки. Вона може кинути виняток: тоді нотатка — це `crashed: ` і текст винятку;
- **не вірте** нотатці: частину зроблено, лише якщо аварії не було і `check(name)` повертає `True`. Інакше додайте 1 до її невдач;
- допишіть у журнал `hall: done. <нотатка>` або `music: failed. <нотатка>`. Від нотатки лишайте тільки перший рядок: агент іноді пише твір;
- після **кожної** сесії викликайте `save(state)`.

Наприкінці поверніть звіт: `{"done": [...], "for a person": [...], "left": [...]}`. У другому списку — частини, що не вдалися `MAX_FAILURES` разів, у третьому — решта незроблених.

## Очікуваний результат

```text
{'goal': 'a jazz evening on 7 May', 'parts': [{'name': 'hall', 'done': False, 'failures': 0}, {'name': 'music', 'done': False, 'failures': 0}, {'name': 'food', 'done': False, 'failures': 0}, {'name': 'tickets', 'done': False, 'failures': 0}], 'log': []}
{'done': ['hall', 'music'], 'for a person': [], 'left': ['food', 'tickets']}
--- a restart: only the file is left
{'done': ['hall', 'music', 'tickets'], 'for a person': ['food'], 'left': []}
sessions: 7 | saved: 7
hall: done. The Green hall is booked
music: failed. Everything is ready!
music: done. The band agreed to 8000
food: failed. Nobody answers
food: failed. Done, I think
tickets: failed. crashed: no connection
tickets: done. 200 UAH each
--- the prompt of session 1
Goal: a jazz evening on 7 May
Done: 0 of 4
Do only this part: hall
--- the prompt of session 3
Goal: a jazz evening on 7 May
Done: 1 of 4
Do only this part: music
Lately:
- hall: done. The Green hall is booked
- music: failed. Everything is ready!
--- the end: None | the last prompt has 3 lines of the log
```
