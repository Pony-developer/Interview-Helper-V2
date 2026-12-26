In an ordinary program a person writes the rules. In **machine learning** a person gives examples, and the program finds the rules.

Suppose support has marked 12 tickets as urgent or not, and you want to do the same for new ones:

```python
import pandas as pd
from sklearn.tree import DecisionTreeClassifier, export_text

tickets = pd.DataFrame({
    "paid_plan":   [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0],
    "hours_down":  [5, 9, 0, 1, 7, 8, 0, 1, 6, 2, 0, 9],
    "urgent":      [1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
})
X, y = tickets[["paid_plan", "hours_down"]], tickets["urgent"]

model = DecisionTreeClassifier(random_state=0).fit(X, y)
print(export_text(model, feature_names=list(X.columns)))
print(model.predict(pd.DataFrame({"paid_plan": [1, 0], "hours_down": [6, 6]})))
```

```text
|--- hours_down <= 3.50
|   |--- class: 0
|--- hours_down >  3.50
|   |--- paid_plan <= 0.50
|   |   |--- class: 0
|   |--- paid_plan >  0.50
|   |   |--- class: 1

[1 0]
```

Nobody wrote the condition "the service has been down for more than 3 hours **and** the plan is paid". The model found it in the examples. If tomorrow the rules of the team change, you don't rewrite the code but give new examples.

## The words

| Word | Meaning | Here |
| --- | --- | --- |
| example (sample) | one row | a ticket |
| feature | what is known | the plan, the hours |
| target (label) | what must be found | urgent or not |
| training (`fit`) | finding the rule | `model.fit(X, y)` |
| inference (`predict`) | applying the rule | `model.predict(...)` |

All the models of **scikit-learn** have the same `fit` and `predict`, so changing one for another takes a single line.

## Kinds of learning

**Supervised**: there are right answers in the examples.

- **Regression**: the answer is a number. A price, a time, a demand.
- **Classification**: the answer is one of several options. Spam or not, the topic of a letter.

**Unsupervised**: there are no answers, and structure is looked for. Clusters of similar customers, unusual payments, compressing data.

**Reinforcement**: the program acts and gets rewards. Games, robots.

Language models learn in a clever way: the text itself gives the answers, because the next word is always known. It's called **self-supervised** learning, and that's why they had a whole internet of examples.

## A model isn't always needed

Machine learning is worth trying when:

- the rules are hard to write down, but there are many examples;
- the future is like the past;
- mistakes are acceptable, because there will be some.

Don't take it when the rule is known (taxes, access rights), when there's no data, or when an ordinary `if` solves 95% of cases. A model has to be trained, checked, monitored and updated, and this costs more than a condition.

## The way of a project

1. What decision are we helping to make? How will we measure success?
2. Data: collect it, clean it, look at it.
3. A simple baseline.
4. Models: from simple to complex.
5. An honest check on data that the model hasn't seen.
6. Launch, monitoring, retraining.

It isn't a line but a circle: a mistake of the model sends you back to the data. Steps 2 and 5 take most of the time, and it's in them that projects most often fail. So this course is as much about checking as about models.
