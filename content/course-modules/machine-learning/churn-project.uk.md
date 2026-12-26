Підсумковий проєкт: від брудної таблиці до рішення, порахованого в грошах. Компанія хоче дзвонити клієнтам, які збираються піти. Дзвінок такому клієнту приносить у середньому 100, а кожен дзвінок коштує 20.

- `prepare(raw)`: один рядок на клієнта (є копії), тарифи малими літерами без пробілів по краях. Лишіть тільки `month`, `NUMBERS`, `CATEGORIES` і `left`, відсортуйте за `customer`, індекс від 0. Погляньте на `cancel_reason`: чому він не має потрапити в ознаки?
- `split(table)`: останні два місяці — тест, два перед ними — валідація, решта — навчання;
- `fit_all(train)`: три навчені конвеєри в такому порядку: `baseline` (`DummyClassifier()`), `logistic` (`LogisticRegression()`), `boosting` (`HistGradientBoostingClassifier(learning_rate=0.05, max_iter=100, random_state=0)`). У кількості візитів є пропуски;
- `chances(model, table)`: імовірність класу 1;
- `choose(scores, tolerance)`: перша модель, оцінка якої не нижча за `найкраща − tolerance`. Моделі йдуть від простої до складної;
- `profit(y, chance, limit)`: дзвонимо всім, чия ймовірність не менша за `limit`;
- `project(raw)`: усе разом. Оберіть модель за `average_precision_score` на валідації з допуском 0,01, потім поріг із `LIMITS` за прибутком **на валідації**. Тест відкривають один раз, наприкінці. У результаті: `model`, `limit`, `pr_auc`, `profit` і `call everyone` — прибуток на тесті, якщо дзвонити всім.

За чесних імовірностей дзвінок окупається від 20 / 100 = 0,2. Подивіться, чи близько до цього знайдений поріг.

## Очікуваний результат

```text
rows: 4000 | columns: ['month', 'visits', 'days_silent', 'tickets', 'plan', 'left'] | plans: ['free', 'pro', 'team']
months: [(1, 6), (7, 8), (9, 10)] | all rows: True
models: ['baseline', 'logistic', 'boosting'] | both beat the baseline by far: True
simple first: b c
profit: 60
chosen: True | limit near 20 / 100: True
on new months better than calling everyone or no one: True
an honest score: True
```
