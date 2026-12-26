A language model can classify letters, estimate a risk and extract fields without any training. Is what you've learned in this course still needed? Yes, and the two work best side by side.

## Who's stronger where

| Task | Begin with |
| --- | --- |
| a table: churn, fraud, demand, price | a classic model |
| millions of the same short decisions a day | a classic model |
| text, few examples, topics that change every week | a language model |
| write, summarize, converse, reason about a document | a language model |
| the decision must be explained and repeated exactly | a classic model or a rule |

On numeric tables a language model is weak: it doesn't see your history of ten thousand customers. In text it's the other way round: it already knows that "parcel" and "package" are the same.

## Count the price

```python
letters, tokens, price_per_million = 2_000_000, 400, 0.50      # an imaginary price in dollars
per_day = letters * tokens / 1_000_000 * price_per_million
print(f"a language model for each letter: {per_day:.0f} dollars a day, {per_day * 365:,.0f} a year")
print(f"only for the 10% that are hard:   {per_day * 0.1:.0f} dollars a day")
```

```text
a language model for each letter: 400 dollars a day, 146,000 a year
only for the 10% that are hard:   40 dollars a day
```

A logistic regression does the same on one ordinary server, and answers in a millisecond and not in a second. Real prices differ and change, so put in the current ones, but the way of counting is the same.

## A cascade

A cheap model answers when it's sure. The rest goes to an expensive one or to a person:

```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_digits(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=300, random_state=0, stratify=y)
cheap = make_pipeline(StandardScaler(), LogisticRegression(C=0.1)).fit(X_train, y_train)
chance = cheap.predict_proba(X_test)
right = chance.argmax(axis=1) == y_test
print(f"the cheap one alone: {right.mean():.3f}")
for limit in (0.5, 0.7, 0.9):
    sure = chance.max(axis=1) >= limit
    print(f"limit {limit}: decides {sure.mean():.0%} itself, is right in {right[sure].mean():.3f}")
```

```text
the cheap one alone: 0.924
limit 0.5: decides 90% itself, is right in 0.969
limit 0.7: decides 75% itself, is right in 0.989
limit 0.9: decides 38% itself, is right in 0.998
```

This works only if the probabilities are honest, and the limit is chosen on validation. A language model can't replace the cheap one here: its "I'm 90% sure" in the text isn't measured by anything.

## How they help each other

- **Embeddings + logistic regression.** A language model turns a text into a vector once, and then an ordinary classifier learns in a second. A few dozen examples per class are often enough.
- **A language model labels, a small one learns.** Have a few thousand examples labelled, let people check a sample, and train a cheap model on them. First check the terms of the provider: some forbid training competing models on the answers.
- **Classic models around an assistant**: which request to which model (a router), spam and abuse before the prompt, ranking found passages, noticing unusual sessions.
- **A model as a tool.** An agent calls `churn_risk(customer_id)` and explains the number in words. The number is counted by the model, and the text is written by the language model.

## What's common to both

Everything that this course was about besides the algorithms:

- a baseline and a metric before the first line of code;
- a check set that hasn't been seen during tuning. A prompt can be **overfitted** to twenty examples just like a model;
- leaks: the test questions may have been in the training data of the language model;
- mistakes by groups, thresholds by price, monitoring after the launch.

An engineer who's able to measure is useful with any model, including those that don't exist yet.
