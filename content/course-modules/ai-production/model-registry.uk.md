Напишіть реєстр моделей із мітками, відкатом, захистом від підміни та відповіддю на питання «хто працював того дня?».

`Version` зберігає `number`, `run`, `content` (вміст файлу, `bytes`), `sha` (SHA-256 вмісту, повний `hexdigest`) і `checks` (словник: назва перевірки → `True`/`False`).

Методи `Registry(required)`, де `required` — назви обов'язкових перевірок:

- `register(name, content, run)` створює наступну версію моделі й повертає її номер, починаючи з 1. Якщо остання версія має такий самий вміст, не створюйте нової, а поверніть її номер;
- `check(name, number, title, ok)` записує результат перевірки;
- `promote(name, number, day, who)` робить версію `champion`. Якщо якихось обов'язкових перевірок немає або їх не пройдено, киньте `NotReady` з текстом `eta/2: load, bias` (у порядку `required`). Якщо вона вже champion, нічого не робіть;
- `rollback(name, day, who)` повертає мітку версії, яка була champion **перед поточною**, і повертає її номер. Повторний відкат іде далі в минуле, а не туди-сюди. Якщо йти нікуди, `NotReady` з текстом `eta: nothing to return to`. Перевірки тут не потрібні: ця версія вже працювала;
- `load(ref)` повертає вміст за `eta@champion` або `eta/2`. Перш ніж повернути, звірте SHA; якщо не збігається, киньте `Tampered` із текстом `eta/2`. Якщо такої версії чи мітки немає, `KeyError` з `ref`;
- `on(name, day)` повертає номер версії, яка була champion наприкінці того дня, або `None`;
- `journal(name)` повертає рядки `day 3: olha promoted 2` і `day 5: taras rolled back to 1`.

Подумайте, якою має бути історія відкатів: після champion 1 → 2 → 3 і двох відкатів має лишитися 1. А якщо потім випустити версію 4, то відкат від неї веде до 1.

## Очікуваний результат

```text
numbers: [1, 2, 2, 3] 1
NotReady: eta/1: quality, load, bias
NotReady: eta/2: bias | KeyError: eta@champion
--- releases
b'boosting' b'trees 6' KeyError: eta/7 KeyError: tea/1
back: 2 1 NotReady: eta: nothing to return to
by days: {0: None, 1: 1, 2: 1, 3: 2, 5: 2, 6: 3, 7: 1, 9: 1}
a new one: b'a new feature' | back: 1 b'trees 6'
day 1: olha promoted 1
day 3: olha promoted 2
day 6: olha promoted 3
day 7: taras rolled back to 2
day 7: taras rolled back to 1
day 10: olha promoted 4
day 11: olha rolled back to 1
--- a substitution
Tampered: eta/1 | b'trees 8' | another model: None []
```
