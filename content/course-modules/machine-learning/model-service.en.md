Turn a trained pipeline into a service that isn't afraid of strange requests.

- `problems(row)`: a list of what's wrong with a request, first the numbers in the order of `NUMBERS`, then the texts:
  - no field or `None`: `"age: missing"`;
  - for numbers, not an `int` or `float`, a `bool` or NaN: `"age: not a number"`; outside the allowed range: `"age: out of range"`;
  - for texts, not a string or an empty one: `"plan: not a text"`;
- `save(model, version)`: bytes with a dictionary of `model`, `version` and `sklearn` (the version of the library). `joblib.dump` can write to `io.BytesIO()`;
- `Service(package, limit)`: loads the bytes. If the version of scikit-learn is another one, raise `ValueError("trained with scikit-learn X")`;
- `answer_many(rows)`: the answers in the same order. Good rows go to the model in **one** call, the fields in the right order and without extra ones. `decision` is `"call"` if the chance is at least the limit, otherwise `"skip"`. Count good and rejected requests in `counters`.

A plan that wasn't in training isn't an error: the pipeline can deal with it.

## Expected output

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
