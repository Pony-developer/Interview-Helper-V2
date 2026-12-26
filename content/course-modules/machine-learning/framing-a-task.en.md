"Let's use AI to keep our customers" is a wish. A model can't be trained on it. Before any code the wish has to become a precise task, and mistakes made here can't be fixed by a better model.

## Six questions

Take the wish "keep customers":

| Question | Answer |
| --- | --- |
| What decision depends on it? | to whom we send a discount |
| When is the prediction made? | on the 1st of each month |
| What is one example? | a customer on the 1st of a month |
| What exactly is predicted? | no orders during the next 60 days |
| What is known at that moment? | everything before the 1st |
| What do mistakes cost? | an extra discount 50 UAH, a lost customer 900 UAH |

"Left us" had to be defined with a number of days. With 30 days those who are on holiday will be "lost", with 180 you'll learn about it half a year too late. Such a choice is made together with those who'll use the result.

## The moment of prediction

It's the most important line of the table. Features may use only what was known **before** the moment, and the target is what happened **after** it:

```text
──────── past: features ────────┤ moment ├──── future: target ────▶
orders, visits, tickets            1 March      bought within 60 days?
```

In the history everything is known at once, so it's easy to take a feature from the future by accident: "the number of complaints", when half of them came after the customer left. Such a model is brilliant in tests and useless at work. It's called a **data leak**, and we'll come back to it several times.

One customer gives several examples: on the 1st of February, of March, of April. This way you get more data, but the examples of one person are similar, so they have to be in one part when you split.

## A baseline first

Before training a model, find out what you get without it:

```python
import numpy as np
from sklearn.dummy import DummyClassifier
from sklearn.metrics import accuracy_score

rng = np.random.default_rng(0)
days_silent = rng.integers(0, 100, 1000)
left = (rng.random(1000) < np.where(days_silent > 60, 0.6, 0.05)).astype(int)

X, y = days_silent.reshape(-1, 1), left
always_no = DummyClassifier(strategy="most_frequent").fit(X, y)
rule = (days_silent > 60).astype(int)
print("share of those who left:", y.mean())
print("always 'stays':", accuracy_score(y, always_no.predict(X)))
print("silent for 60 days:", accuracy_score(y, rule))
```

```text
share of those who left: 0.289
always 'stays': 0.711
silent for 60 days: 0.808
```

The answer "nobody leaves" is right for seven customers out of ten, though it's useless: it finds none of those we want to keep. And a condition that a manager would name in a minute is already decent. If a model adds one per cent to it, it may not be worth the trouble.

Good baselines: the most frequent class, the mean, "like yesterday", the rule used now, one feature.

## What to measure

There are three levels, and they shouldn't be mixed up:

- the **loss**, which the model minimizes during training;
- the **metric** by which you compare models: precision, error in hryvnias;
- the **business result**: how many customers stayed. It's known only after the launch, from an experiment.

A model with a better metric doesn't always give a better result, so choose a metric that's close to the cost of mistakes.

## Is the data suitable?

- Are there enough examples, above all of the rare class? A hundred examples of leaving is little.
- Where do the labels come from? If tickets were marked by five people in five ways, the model will learn the disagreement.
- Is the history like the future? Data from before a change of prices may be of no use.
- May it be used? Decisions about loans, jobs and health are subject to law, and a model repeats the injustice that's in the history.

Write the answers on one page and show it to the team. It's the cheapest moment to find a mistake.
