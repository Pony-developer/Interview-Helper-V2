The final project: from a dirty table to a decision counted in money. The company wants to call customers who are about to leave. A call to such a customer brings 100 on average, and every call costs 20.

- `prepare(raw)`: one row per customer (there are copies), plans in small letters without spaces around. Leave only `month`, `NUMBERS`, `CATEGORIES` and `left`, sort by `customer`, index from 0. Look at `cancel_reason`: why must it not get into the features?
- `split(table)`: the last two months are the test, the two before them the validation, the rest training;
- `fit_all(train)`: three trained pipelines in this order: `baseline` (`DummyClassifier()`), `logistic` (`LogisticRegression()`), `boosting` (`HistGradientBoostingClassifier(learning_rate=0.05, max_iter=100, random_state=0)`). The number of visits has gaps;
- `chances(model, table)`: the probability of class 1;
- `choose(scores, tolerance)`: the first model whose score isn't lower than `best − tolerance`. The models go from simple to complex;
- `profit(y, chance, limit)`: we call everyone whose chance is at least `limit`;
- `project(raw)`: everything together. Choose the model by `average_precision_score` on the validation with a tolerance of 0.01, then the limit from `LIMITS` by the profit **on the validation**. The test is opened once, at the end. In the result: `model`, `limit`, `pr_auc`, `profit` and `call everyone`, the profit on the test if everyone is called.

With honest probabilities a call pays off from a chance of 20 / 100 = 0.2. See whether the limit you've found is near it.

## Expected output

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
