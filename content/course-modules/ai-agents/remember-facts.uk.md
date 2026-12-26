Напишіть пам'ять агента про одного користувача. Головне тут не як записати, а як дати раду суперечностям, старінню й секретам.

`remember(key, value, source, day, days=None, always=False)` зберігає `Fact` і повертає, що сталося. `source` — це `"user"` або `"agent"`; `days` — скільки днів факт чинний. Перевіряйте в такому порядку:

1. `is_secret(value)`: нічого не зберігайте, `refused: looks like a secret`;
2. факт із цим ключем того дня живий і має те саме значення: оновіть його день і термін, `confirmed`. Якщо користувач підтверджує здогадку агента, джерелом стає `user`; навпаки — лишається `user`. `always` лишається, якщо було раніше або передане зараз;
3. живий факт, сказаний користувачем, агент замінити не може: `kept: the user said <value>`;
4. такий ключ є (навіть застарілий): перенесіть старий факт у `self.past`, збережіть новий, `replaced`;
5. інакше `saved`.

`alive(fact, day)`: факт без терміну живий завжди, а з терміном — поки `day - fact.day < fact.days`.

`recall(question, day, limit)` повертає рядки на зразок `- diet: allergic to nuts (user, 90 days ago)`:

- лише живі факти;
- спершу **всі** факти з позначкою `always`, за ключем, навіть якщо їх більше за `limit`;
- далі, поки рядків менше за `limit`, решта за оцінкою. Оцінка — скільки різних слів питання трапляється в ключі або значенні (`words`), плюс свіжість `0.5 ** (вік / 30)`. Фактів без спільних слів не беруть. За рівних — за ключем.

`forget(key)` видаляє факт **і все про нього в `self.past`**. Повертає, скільки записів видалено.

## Очікуваний результат

```text
diet = 'the son is allergic to nuts' (user, day 1): saved
budget = '8000 UAH for a party' (user, day 10): saved
budget = '12000 UAH for a party' (user, day 60): replaced
budget = '5000 UAH for a party' (agent, day 70): kept: the user said 12000 UAH for a party
music = 'likes quiet jazz' (agent, day 20): saved
music = 'likes quiet jazz' (user, day 80): confirmed
music = 'likes loud rock' (agent, day 81): kept: the user said likes quiet jazz
holiday = 'away, no calls' (user, day 85): saved
card = '4111 1111 1111 1111' (user, day 85): refused: looks like a secret
hall = 'liked the Attic for a small party' (agent, day 40): saved
past: [('budget', '8000 UAH for a party')]
'Which music for the party?', day 90:
   - diet: the son is allergic to nuts (user, 89 days ago)
   - hall: liked the Attic for a small party (agent, 50 days ago)
   - budget: 12000 UAH for a party (user, 30 days ago)
'Order a cake', day 90:
   - diet: the son is allergic to nuts (user, 89 days ago)
   - budget: 12000 UAH for a party (user, 30 days ago)
   - hall: liked the Attic for a small party (agent, 50 days ago)
'Can we have calls today?', day 90:
   - diet: the son is allergic to nuts (user, 89 days ago)
   - holiday: away, no calls (user, 5 days ago)
'Can we have calls today?', day 95:
   - diet: the son is allergic to nuts (user, 94 days ago)
'a party', day 90:
   - diet: the son is allergic to nuts (user, 89 days ago)
holiday = 'away, no calls' (agent, day 95): replaced
diet = 'the son is allergic to nuts' (agent, day 96): confirmed
still always: True user | the second holiday: agent
forget: 2 0 | ['diet', 'hall', 'holiday', 'music'] ['holiday']
```
