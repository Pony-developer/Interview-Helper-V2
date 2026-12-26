Here's the whole course on one page: a list to go through before a launch, and the questions that are often asked at interviews.

## Before a launch

**Quality**

- a set of cases with slices, and a threshold agreed on before the results;
- a judge that has been compared with people;
- failures from real work get into the set every week.

**Release**

- the prompt, the model, the data and the code have versions, and it's clear what's working now;
- a gate, a canary with numbers, and a rollback that has been rehearsed.

**Reliability**

- a timeout on every call, retries in one place, a breaker, a spare model;
- it's known what the client will see if everything has gone down.

**Observation**

- a trace with an identifier for each request, without personal data;
- alerts for errors, quality, money, and silence, each with a runbook.

**Money and speed**

- the price of a solved question; ceilings for a request, a client, a month;
- p95 to the first word, and a budget of time by parts.

**Security and the law**

- a model of threats; the worst outcome is impossible outside the model;
- the path of the data has been drawn, there's a term of deletion;
- people know that they're talking to a machine, and may call a person.

If there's no name against an item, consider that it isn't done.

## Short questions

**How do you know that a new prompt is better?** By the same cases with the old one, in pairs: how many were fixed and how many broke, separately for the critical ones. Then a canary and real metrics.

**What's the difference between data drift and concept drift?** In the first the questions have changed, in the second the right answers to the same questions have.

**A model is down. What does the client see?** The ladder: a spare model, a saved answer, a rule, honest words with a way out. And the order goes through in any case.

**How would you halve the bill?** First by feature and by model. Then the leaks: the cache, the length of the prompt, retries. Then batches for what isn't urgent, and after that a cascade or a smaller model, with a check on the cases.

**Why isn't it enough to look at the average time?** Because it hides those who wait for half a minute. Percentiles are needed, and by version.

**How do you protect yourself from prompt injection?** I don't rely on the prompt. The rights are the client's, dangerous actions need confirmation, the output is checked, and there's a red team.

**API or your own model?** I count the load, the requirements for data, and the people who'll look after it. I usually begin with an API and return to the question when the bill or the law makes me.

## A task at the board

"Design a support assistant for 50 thousand questions a day." An order in which it's convenient to answer:

1. **Clarify**: what counts as success, what mustn't be got wrong, which data, how fast, what budget.
2. **Count**: how many requests a second there are at the peak, how many tokens, how much it costs.
3. **Draw the simplest version** which solves the task, from the client to the answer.
4. **Walk through the failures**: what if the model is silent, is wrong, has been deceived?
5. **Say how you'll find out** that it's working: cases, metrics, alerts.
6. **Name what you're leaving out**, and when you'd add it.

```python
from math import ceil

questions, peak_share, calls = 50_000, 0.15, 2.5            # 15% of the questions come in the busiest hour
per_second = questions * peak_share / 3600 * calls
tokens = 3500 * per_second * 60
print(f"at the peak: {per_second:.1f} calls to the model a second, {tokens / 1e6:.1f} million tokens a minute")
print(f"at 4 s for a call there are {ceil(per_second * 4)} of them at once")
```

```text
at the peak: 5.2 calls to the model a second, 1.1 million tokens a minute
at 4 s for a call there are 21 of them at once
```

Three lines of such arithmetic say more about you than ten names of tools. In the project you'll put the main parts together with your own hands.
