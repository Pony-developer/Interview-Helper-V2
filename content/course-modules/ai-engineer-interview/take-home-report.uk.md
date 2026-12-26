Частина домашнього завдання, яку більшість пропускає: чесне порівняння двох версій.

Результати лежать у файлі, де кожен рядок — JSON: `{"id": …, "category": …, "a": true, "b": false}`: чи правильно відповіли версії `a` і `b`.

`load(lines)`: повертає пару `(cases, problems)`. Порожні рядки пропускаються. Рядок проблемний, якщо це не JSON, не об'єкт, немає одного з чотирьох полів, `a` або `b` не `true`/`false` або такий `id` уже був. Проблема — це рядок `"line <number>: <reason>"`, де номери рахуються від 1, а причини такі: `"not JSON"`, `"not an object"`, `"no <field>"` (перше, якого бракує, у порядку `id, category, a, b`), `"<field> isn't true or false"`, `"repeated id <id>"`. Перевіряються в цьому порядку.

`score(cases)`: словник: категорія → `{"n": …, "a": …, "b": …}`, де `a` і `b` — частки з 2 знаками; за абеткою, а наприкінці `"total"` для всіх.

`sign_test(cases)`: трійка `(better, worse, p)`: у скількох випадках права лише `b`, права лише `a` і двобічне p-значення тесту знаків: за `n = better + worse` це `2 * sum(comb(n, i) for i in range(min(better, worse) + 1)) / 2**n`, щонайбільше 1, 3 знаки; якщо відмінностей немає, це 1.0.

`conclusion(cases)`: `"B is better"` або `"A is better"`, якщо `p < 0.05`, інакше `"not enough evidence"`. Якщо це не `"A is better"` і в якійсь категорії щонайменше з 5 випадками `b` гірша за `a` на 0,2 або більше, додайте ще `", but B is worse in: <категорії через кому й пробіл>"`.

`report(lines)`: текст у Markdown точно такий, як в очікуваному результаті: заголовок, таблиця, речення про відмінності, висновок і перелік пропущених рядків, якщо вони є.

## Очікуваний результат

```text
cases: [1, 6]
line 3: not JSON
line 4: not an object
line 5: no category
line 6: a isn't true or false
line 7: repeated id 1
line 8: b isn't true or false
small: (1, 0, 1.0) -> not enough evidence
large: (30, 11, 0.004) -> B is better, but B is worse in: allergens
worse: (2, 14, 0.004) -> A is better
the same: (0, 0, 1.0) -> not enough evidence
# Comparison of A and B

| category | cases | A | B |
|---|---|---|---|
| allergens | 10 | 90% | 50% |
| menu | 55 | 76% | 89% |
| price | 90 | 71% | 90% |
| rare | 2 | 100% | 50% |
| total | 157 | 75% | 87% |

Corrected by B: 30, spoiled by B: 11 (p = 0.004).

**Conclusion:** B is better, but B is worse in: allergens.

Skipped lines: 2
- line 158: not JSON
- line 159: not an object
# Comparison of A and B

| category | cases | A | B |
|---|---|---|---|
| menu | 11 | 82% | 91% |
| price | 9 | 89% | 89% |
| total | 20 | 85% | 90% |

Corrected by B: 1, spoiled by B: 0 (p = 1.0).

**Conclusion:** not enough evidence.
```
