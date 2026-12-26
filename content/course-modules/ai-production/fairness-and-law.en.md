A model decides who may pay after delivery. It's right on average, and yet people over 60 are refused twice as often. Nobody wrote such a rule. Is it an error, an injustice or just statistics? You have to be able to look into it, and in many cases the law requires it as well.

## Where injustice comes from

- **History.** The model has learned from people's former decisions, along with their prejudices.
- **Substitutes.** Age was removed from the features, but the district, the model of the phone and the time of orders remained, and age is easy to guess from them. So "we don't use age" proves nothing.
- **Few examples.** For a small group the model is simply worse, and the average hides it.
- **The wrong goal.** We predict not "will this person pay?" but "did an operator approve this person before?"

## How to measure

| The question | The measure |
|---|---|
| Are they approved equally often? | the share of approved in each group |
| Are **deserving** people approved equally often? | recall by group (TPR) |
| Are the undeserving approved equally often? | the share of false approvals (FPR) |

A rough first test is the **four-fifths rule**: the lowest share of approvals divided by the highest shouldn't be lower than 0.8. It comes from American hiring practice, and it isn't a verdict but a reason to look into it.

These measures can't all be made equal at once if the groups differ: this is mathematics and not laziness. So first decide which mistake is worse for a person, and write down why you chose that one.

```python
groups = {"18-59": (1000, 0.90), "60+": (1000, 0.60)}       # how many, how many of them will pay
caught, false = 0.9, 0.2                                    # the model works equally well for both

for name, (n, good) in groups.items():
    print(f"{name}: approved {good * caught + (1 - good) * false:.0%}, of the honest {caught:.0%}, of the others {false:.0%}")
low, high = (g * caught + (1 - g) * false for g in (0.60, 0.90))
print(f"four fifths: {low / high:.2f}")
```

```text
18-59: approved 83%, of the honest 90%, of the others 20%
60+: approved 62%, of the honest 90%, of the others 20%
four fifths: 0.75
```

The model makes mistakes equally often in both groups, but the shares of approvals differ and don't pass the test. Which of the two is "fair" isn't decided by a formula.

## The law

This is an overview at the end of 2026 and not legal advice; dates and details change, so check the current text.

The European **AI Act** divides systems by risk:

- **prohibited**: for example, the assessment of people's "trustworthiness" by their social behaviour. In force since February 2025;
- **high risk**: selection of CVs, assessment in education, credit scoring, medical devices. There are the most requirements here: documentation, quality of data, a log, human oversight. After the postponement of 2026, they'll apply from December 2027, and for products with built-in AI from August 2028;
- **transparency**: a person has to know that they're talking to a machine, and generated content has to be marked. It applies since August 2026;
- **minimal risk**: everything else, such as sorting of complaints or forecasts of demand.

Our support assistant is most likely in the third group: a line "You're being answered by an AI assistant" and a way to call a person. The assessment of solvency may already be in the second. The law also works outside the EU if the clients are there. And it demands that the employees who work with AI understand it well enough.

The GDPR is also in force: a person has the right not to be subject to a fully automatic decision with serious consequences, and to demand that a human reviews it.

## What to do in practice

1. A **register**: which models we have, what they decide, who's responsible.
2. A **model card**: what it was trained on, where it's weak, for whom it hasn't been tested, what it mustn't be used for.
3. An audit by group before a release and once a quarter.
4. An honest explanation of a refusal and a button "ask a person to review it".
5. **Real** human oversight: if a person approves 500 decisions a day and agrees with 99.9%, that's a decoration and not a check.
