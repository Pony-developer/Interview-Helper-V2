Ordinary code works the same in a year. A model doesn't: it was trained on the past, and the world moves on. It gets worse silently, without a single error in the log.

## What changes

- **Data drift**: other inputs. New customers, another season, a new version of the app that sends a field differently.
- **Concept drift**: the inputs are the same, and the right answers are different. Swindlers have changed their tricks; before the holidays a large order no longer means anything suspicious.

```python
import numpy as np
from sklearn.linear_model import LogisticRegression

rng = np.random.default_rng(0)
amount = rng.normal(50, 15, (2000, 1))
model = LogisticRegression().fit(amount, (amount[:, 0] > 60).astype(int))     # large ones are suspicious
for month, border in enumerate([60, 60, 65, 70]):
    x = rng.normal(50, 15, (2000, 1))                                          # the amounts are the same…
    truth = (x[:, 0] > border).astype(int)                                     # …but the rule is another one
    print(f"month {month}: mean amount {x.mean():.0f}, accuracy {model.score(x, truth):.2f}")
```

```text
month 0: mean amount 50, accuracy 1.00
month 1: mean amount 50, accuracy 1.00
month 2: mean amount 50, accuracy 0.91
month 3: mean amount 50, accuracy 0.81
```

Watching only the inputs, you wouldn't have noticed anything here. You need real answers.

## What to watch

1. **The service**: errors, speed, the share of rejected requests.
2. **The inputs**: gaps, unknown categories, distributions of features compared with training. A simple measure is the **PSI** (population stability index): below 0.1 is calm, above 0.25 is a reason to look. You'll write it in the practice.
3. **The answers**: the mean probability, the share of "yes". If yesterday 3% of payments were blocked and today 12%, something has happened.
4. **Quality**: metrics with real answers, by groups.
5. **The benefit**: what it was all for, money or time.

Points 1–3 are available right away, 4 and 5 later. Sometimes much later: whether a loan is repaid is known in a year. Then look for early signs (the first missed payment) and give a part of the cases to people to label.

And don't raise an alarm for every trifle: with a hundred features something always "drifts". Set alerts on what someone will really act upon.

## A feedback trap

A model changes its own future data. It refuses a loan, and you'll never learn whether this person would have repaid. A recommender shows only the popular, and it becomes even more popular. So a small random share of the cases is decided without the model or shown to people: that's the price of honest data.

## How to release a new version

1. **Offline**: compare on the same test, in pairs. How many answers were fixed and how many broken? Has it got worse for some group?
2. **Shadow mode**: the new model gets real requests, its answers are only recorded.
3. **A small share** of users (canary), then an **A/B test** by a business metric.
4. **Everyone**, with the old version ready to come back.

```python
import numpy as np

rng = np.random.default_rng(0)
n = 1000
old = rng.random(n) < 0.80
new = np.where(rng.random(n) < 0.06, rng.random(n) < 0.9, old)                  # a little better in 6% of the cases
gain = new.astype(int) - old.astype(int)
means = [rng.choice(gain, n).mean() for _ in range(2000)]
print(f"old {old.mean():.3f}, new {new.mean():.3f}, fixed {(gain == 1).sum()}, broken {(gain == -1).sum()}")
print("95% interval of the difference:", np.quantile(means, [0.025, 0.975]).round(3).tolist())
```

```text
old 0.788, new 0.792, fixed 12, broken 8
95% interval of the difference: [-0.005, 0.013]
```

If the interval contains zero, you haven't proved that the new one is better.

## Retraining

By schedule (every month) or by a signal (quality has fallen). The process must be automatic: fresh data → checks of the data → training → comparison with the current model → release only if it's not worse. Without the comparison, one day of broken data will replace a good model with a bad one.

Keep the models in a **registry** (MLflow, for example): the version, the data, the code, the metrics and who released it. The question "which model gave this answer in March?" must have an answer.

For applications with language models it's all the same: the provider has updated the model, users ask about new things, the documents have changed. Versions, a set of checks before the release, logs and shares of bad answers are needed there no less.
