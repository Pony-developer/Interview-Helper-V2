Модель пише план як дані, а ваш код перевіряє його, виконує і просить новий, коли втручається життя.

Крок — це словник: `{"name": "band", "tool": "book", "needs": ["date"]}`.

`problems(plan, tools, done=())` перевіряє план до запуску й повертає список текстів, у такому порядку:

- для кожного кроку, по черзі: `band: the name is repeated` (така назва вже була в цьому плані або є в `done`), `band: no tool fly`, `band: needs dates, but there's no such step` (для кожного відсутнього; крок із `done` вважається наявним);
- якщо цих проблем немає, а в плані є коло: `a circle: a, b` (назви кроків, які ніколи не зможуть початися, за абеткою).

`execute(goal, make_plan, tools, attempts=2, replans=2)`:

- `make_plan(goal, done, failure)` повертає план. Першого разу `done` — порожній словник, а `failure` — `None`;
- якщо план має проблеми, це теж невдача: `failure` — це `bad plan: ` і проблеми, з'єднані через `; `. Попросіть інший план;
- виконуйте кроки: щоразу беріть **перший** у плані, який не зроблено і для якого є все потрібне. `tools[step["tool"]](step["name"], inputs)` повертає результат, де `inputs` — словник результатів кроків із `needs`. Запишіть його в `done`;
- якщо крок кинув виняток, повторюйте його, усього до `attempts` спроб. Якщо не допомогло, `failure` — це `band: <текст останньої помилки>`, і просіть новий план для решти. **Зроблене лишається зробленим**;
- повторно викликати `make_plan` можна не більш як `replans` разів. Після цього поверніть `("for a person", done, failure)`;
- усе зроблено: `("done", done, None)`.

Давайте `make_plan` копію `done`, щоб він не міг її зіпсувати.

## Очікуваний результат

```text
[]
['a: no tool fly', "a: needs b, but there's no such step", 'a: the name is repeated', "a: needs x, but there's no such step", "a: needs y, but there's no such step"]
['a circle: a, b, c']
[] ['hall: the name is repeated']
--- all is well
done | None
   done: {'date': 'ask()', 'hall': 'book(date=ask())', 'band': 'book(date=ask())', 'poster': 'ask(band=book(date=ask()), hall=book(date=ask()))'}
   calls: ['date', 'hall', 'band', 'poster']
--- it helped to repeat
done | None
   done: {'date': 'ask()', 'hall': 'book(date=ask())', 'band': 'book(date=ask())', 'poster': 'ask(band=book(date=ask()), hall=book(date=ask()))'}
   calls: ['date', 'hall', 'hall', 'band', 'poster']
--- the band is ill
done | None
   done: {'date': 'ask()', 'hall': 'book(date=ask())', 'dj': 'book(date=ask())', 'poster': 'ask(dj=book(date=ask()), hall=book(date=ask()))'}
   calls: ['date', 'hall', 'band', 'band', 'dj', 'poster']
   a new plan was asked for: (['date', 'hall'], 'band: attempt 2: nobody answers')
--- a bad plan
done | None
   done: {'hall': 'book()'}
   calls: ['hall']
   a new plan was asked for: ([], 'bad plan: hall: no tool fly')
--- nothing helps
for a person | hall: attempt 6: nobody answers
   done: {'date': 'ask()'}
   calls: ['date', 'hall', 'hall', 'hall', 'hall', 'hall', 'hall']
   a new plan was asked for: (['date'], 'hall: attempt 2: nobody answers')
   a new plan was asked for: (['date'], 'hall: attempt 4: nobody answers')
```
