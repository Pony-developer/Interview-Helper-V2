Напишіть невеликий трекер експериментів. Він має відповідати на три питання: що найкраще, чим відрізняються два запуски і чи цього ще не пробували.

`fingerprint(value)` повертає перші 8 символів SHA-256 від тексту JSON цього значення з відсортованими ключами (`sort_keys=True`).

`with tracker.run(name, params, data, code) as run:` починає запуск. Усередині `run.log(metric, value, step=None)` зберігає метрику. Запуск — це запис у списку `tracker.runs` з полями:

- `id`: `run-1`, `run-2`…, `name`, `params` (**копія**, щоб пізніші зміни словника на неї не вплинули), `code`;
- `data`: відбиток даних, а не самі дані;
- `metrics`: **останнє** записане значення кожної метрики;
- `history`: `{metric: [(step, value), ...]}` лише для значень із кроком;
- `status`: `running`, після вдалого завершення `finished`, а якщо всередині був виняток, `failed`; тоді `error` — текст винятку. Сам виняток має піти далі;
- `repeat_of`: `id` першого **завершеного** (`finished`) запуску з тими самими параметрами, даними й кодом або `None`.

Щоб було простіше, `Run` уже описано як dataclass, тож поля — це атрибути.

`tracker.best(metric, data, lower=False)` повертає завершений запуск із найкращою метрикою серед тих, що мають **ті самі дані** (`data` — самі дані). З `lower=True` найкраще найменше. За рівних — раніший. Немає відповідних: `None`.

`tracker.diff(a, b)` для двох id повертає словник відмінностей: `{"depth": (6, 8), "code": ("a1", "b2")}`. Порівнюйте параметри (відсутній — це `None`), `code` і `data`. Ключі впорядковано: спершу параметри за назвою, потім `code`, потім `data`.

`tracker.table(metric)` повертає рядки для всіх запусків: `run-2 deeper trees: 4.1 (finished)`; без метрики на місці числа стоїть `-`, а повтор має наприкінці ` = run-1`.

## Очікуваний результат

```text
True 8 True
went further: the table didn't fit
run-1 trees: 4.6 (finished)
run-2 deeper trees: 4.1 (finished)
run-3 a big one: 5.0 (failed)
run-4 more data: 3.9 (finished)
run-5 once more: 4.6 (finished) = run-1
run-6 again too big: 4.1 (finished)
run-7 new code: 4.1 (finished)
run-1 {'depth': 6, 'seed': 7} finished None {'minutes': 4.6, 'rows': 2} {'minutes': [(1, 6.0), (2, 5.0), (3, 4.6)]}
run-2 {'depth': 8, 'seed': 7} finished None {'minutes': 4.1, 'rows': 2} {'minutes': [(1, 5.5), (2, 4.4), (3, 4.1)]}
run-3 {'depth': 30, 'seed': 7} failed the table didn't fit {'minutes': 5.0} {'minutes': [(1, 5.0)]}
the best: run-2 (deeper trees) | with more data: run-4 (more data)
the greatest: run-1 (trees) | no such metric: None | no such data: None
{'depth': (6, 8)} {}
{'loss': (None, 'mae'), 'seed': (7, None), 'code': ('a1', 'b2')} ['loss', 'seed', 'code', 'data']
```
