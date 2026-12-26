Code fails loudly: an exception, a red test. Data fails silently. The supplier renames a column, a sensor sends zeros, half of a file is lost, and the report is still made, only it's wrong. So data needs **tests** too, which run every time new data comes.

## What to check

| Check | Question |
| --- | --- |
| schema | are all the columns there, with the right types? |
| completeness | how many gaps are in the important columns? |
| uniqueness | is the key repeated? |
| validity | is the age from 0 to 120, is the status in the list? |
| consistency | is the sum equal to the parts, does each order have a customer? |
| volume | is the number of rows similar to yesterday's? |
| freshness | when is the latest record from? |

```python
import pandas as pd

orders = pd.DataFrame({"id": [1, 2, 2], "amount": [10.0, -5.0, 7.0], "customer": [1, 2, 9]})
customers = {1, 2, 3}

checks = {
    "id is unique": not orders["id"].duplicated().any(),
    "amount is positive": bool((orders["amount"] > 0).all()),
    "customer exists": bool(orders["customer"].isin(customers).all()),
    "at least one row": len(orders) > 0,
}
for name, ok in checks.items():
    print("ok  " if ok else "FAIL", name)
```

```text
FAIL id is unique
FAIL amount is positive
FAIL customer exists
ok   at least one row
```

There are ready libraries, Pandera and Great Expectations. But a dozen lines like these, which are run every day, are better than a library that you're going to install some day.

## Stop or warn

If every little thing stops the pipeline, people will soon switch the checks off. Divide them into levels:

- **error**: the result would be wrong. Stop, or put the bad rows aside into a separate table with the reason (a "quarantine");
- **warning**: strange, but possible. Go on, and tell a person.

Limits are part of a rule: "up to 1% of gaps is a warning, more is an error".

## Records from outside

When data comes one record at a time, from an API or from a language model, check it at the entrance with **Pydantic**, as in the Python course:

```python
from pydantic import BaseModel, Field, ValidationError

class Ticket(BaseModel):
    id: int
    text: str = Field(min_length=3)
    priority: int = Field(ge=1, le=5)

good, bad = [], []
for record in [{"id": 1, "text": "No access", "priority": 2}, {"id": "x", "text": "?", "priority": 9}]:
    try:
        good.append(Ticket(**record))
    except ValidationError as error:
        bad.append({"record": record["id"], "fields": [e["loc"][0] for e in error.errors()]})
print(good)
print(bad)
```

```text
[Ticket(id=1, text='No access', priority=2)]
[{'record': 'x', 'fields': ['id', 'text', 'priority']}]
```

For a table with a million rows this is slow: there check whole columns.

## Drift

Data may be formally right and still **different** from before: a new group of users came, or the season changed. A model trained on the old data becomes worse, without any error.

Compare the distributions of the inputs in two periods. For categories shares are enough. For numbers a simple measure is popular, the **population stability index**:

```text
PSI = Σ (new share − old share) · ln(new share / old share)
```

The sum goes over intervals of values. A common rule of thumb: below 0.1 there's almost no change, above 0.25 it's large. It's a signal to look, not a verdict.

```python
import numpy as np
import pandas as pd

old = pd.Series(["pay", "pay", "login", "other"] * 25)
new = pd.Series(["pay", "login", "login", "other", "voice"] * 20)
shares = pd.DataFrame({"old": old.value_counts(normalize=True), "new": new.value_counts(normalize=True)}).fillna(0)
print(shares)
print("new categories:", sorted(set(new) - set(old)))
```

```text
        old  new
login  0.25  0.4
other  0.25  0.2
pay    0.50  0.2
voice  0.00  0.2
new categories: ['voice']
```

If something is new, such as `voice` here, no model has seen it, and that's more important than any index.

## Say it to people

Put a short description next to each dataset: where it's from, what one row is, what the columns mean, which period it covers, what's known to be wrong with it, who's responsible. For sets on which models are trained this is called a **data card**. The one who'll thank you for it is most often you yourself, half a year later.
