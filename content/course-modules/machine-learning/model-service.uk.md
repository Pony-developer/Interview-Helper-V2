Перетворіть навчений конвеєр на сервіс, який не боїться дивних запитів.

- `problems(row)`: список того, що не так із запитом, спершу числа в порядку `NUMBERS`, потім тексти:
  - поля немає або там `None`: `"age: missing"`;
  - для чисел: не `int` чи `float`, а також `bool` або NaN: `"age: not a number"`; поза дозволеними межами: `"age: out of range"`;
  - для текстів: не рядок або порожній: `"plan: not a text"`;
- `save(model, version)`: байти зі словником із `model`, `version` та `sklearn` (версія бібліотеки). `joblib.dump` уміє писати в `io.BytesIO()`;
- `Service(package, limit)`: завантажує байти. Якщо версія scikit-learn інша, киньте `ValueError("trained with scikit-learn X")`;
- `answer_many(rows)`: відповіді в тому самому порядку. Добрі рядки йдуть у модель **одним** викликом, поля в правильному порядку й без зайвих. `decision` — `"call"`, якщо ймовірність не менша за поріг, інакше `"skip"`. Рахуйте добрі й відхилені запити в `counters`.

Тариф, якого не було в навчанні, — не помилка: конвеєр дасть йому раду.

## Очікуваний результат

```text
[]
['age: out of range', 'orders: missing', 'plan: not a text']
['age: not a number', 'orders: not a number']
['age: not a number', 'orders: out of range', 'plan: not a text']
bytes: True | fields: ['model', 'sklearn', 'version']
{'ok': True, 'decision': 'call', 'version': '2026-05-01'} True
{'ok': False, 'errors': ['orders: missing', 'plan: missing']}
the order and extra fields don't matter: True
a new plan isn't an error: True
batch as one by one: True
counters: {'ok': 13, 'rejected': 3}
ValueError: trained with scikit-learn 0.1
```
