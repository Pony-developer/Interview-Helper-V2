Генератор пише, критик оцінює, а коли зупинитися, вирішує ваш код. Без добрих умов зупинки ця пара шліфуватиме текст вічно.

`improve(task, write, rules, judge, good, rounds)`:

- `write(task, draft, feedback)` повертає нову чернетку. Першого разу `draft` і `feedback` — порожні рядки;
- `rules(draft)` — безплатна перевірка кодом. Вона повертає список проблем. Якщо він непорожній, чернетка отримує оцінку 0, зауваження — це проблеми, з'єднані через `; `, а **критика не викликають**: немає сенсу платити за оцінку тексту, який однаково не годиться;
- `judge(draft)` повертає `(оцінка від 0 до 10, зауваження)`.

Після кожної чернетки перевіряйте причини зупинитися в такому порядку:

1. точно така сама чернетка вже була: `going in circles`. Це перевіряють **до** оцінювання, тож повтор не отримує ні оцінки, ні місця в історії;
2. оцінка не менша за `good`: `good enough`;
3. дві чернетки поспіль не перевершили найкращої оцінки: `no progress`. Чернетки, що не пройшли правил, теж рахуються;
4. написано `rounds` чернеток: `out of rounds`.

Поверніть `Outcome(best, score, reason, history)`. `best` — чернетка з найвищою оцінкою, найраніша, якщо таких кілька, а **не остання**: виправлення може зіпсувати текст. `history` — список оцінок.

Наступну чернетку завжди пишуть з останньої та її зауваження.

## Очікуваний результат

```text
good at once: Outcome(best='Come on Friday at 7 pm', score=9, reason='good enough', history=[9])
    drafts: 1 | judged: 1
    the first request: ('', '')
better and better: Outcome(best='Concert on Friday at 7 pm', score=9, reason='good enough', history=[3, 6, 9])
    drafts: 3 | judged: 3
    the third request: ('Concert on Friday', 'why not 10: Concer')
against the rules: Outcome(best='Concert on Friday at 7 pm', score=9.5, reason='good enough', history=[0, 9.5])
    drafts: 2 | judged: 1
    the second request: ('Come to the best concert of your whole life!!!', '46 characters, 40 at most; no exclamation marks')
a correction may spoil: Outcome(best='Concert on Friday', score=7, reason='no progress', history=[7, 4, 7])
    drafts: 3 | judged: 3
in circles: Outcome(best='two', score=6, reason='going in circles', history=[5, 6])
    drafts: 3 | judged: 2
out of rounds: Outcome(best='c', score=3, reason='out of rounds', history=[1, 2, 3])
    drafts: 3 | judged: 3
never fit: Outcome(best='No!', score=0, reason='no progress', history=[0, 0, 0])
    drafts: 3 | judged: 0
```
