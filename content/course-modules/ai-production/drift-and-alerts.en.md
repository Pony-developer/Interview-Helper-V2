An ordinary service either works or doesn't. A service with a model can work without a single error and be wrong more and more often. You'll have to look after both.

## Quality without right answers

In real work nobody tells you whether the answer was right. But there are **indirect signs**, which cost nothing:

- the length of the answers and of the questions;
- the share of "I don't know" and refusals;
- the share of answers of the wrong form;
- how often the client repeats the question in other words or asks for a person;
- which topics they ask about, and how many questions fit none of them.

Not one of these numbers says "bad", but a sharp change says "go and look". Besides them, every day give a judge a hundred random answers, and give a person twenty: it's the only way to know the quality itself.

## Is it a change or chance?

Yesterday there were 6% refusals, today 9%. Is it time to worry? It depends on how many requests there were:

```python
from math import sqrt

def change(before, now):
    """How many standard errors separate two shares: (bad, total)."""
    (a, n), (b, m) = before, now
    common = (a + b) / (n + m)
    return (b / m - a / n) / sqrt(common * (1 - common) * (1 / n + 1 / m))

for n in (100, 1000, 10_000):
    print(f"{n:>6} requests a day: {change((n * 6 // 100, n), (n * 9 // 100, n)):.1f}")
```

```text
   100 requests a day: 0.8
  1000 requests a day: 2.5
 10000 requests a day: 8.1
```

Up to 2 is most likely chance, more than 3 is most likely a change. The same difference with a hundred requests means nothing, and with ten thousand it can't be ignored. But if you check fifty numbers every day, several of them will "change" by chance, so set the threshold for them higher.

The reasons are looked for in this order: did **we** release something, did the model's provider change something, did the **questions** change (a holiday, an advertisement, a new city), did the data go bad (the menu stopped updating).

## A promise to clients

An **SLO** (*service level objective*) is a promise with a number: "99% of the answers are without errors and faster than 8 seconds, over 30 days". From it follows an **error budget**: 1% of the requests are *allowed* to be bad. While there's something left in the budget, we release boldly. When it's been used up, we deal only with reliability. That's how an eternal argument, "faster or safer", turns into arithmetic.

For an assistant it's worth having several: availability, time to the first word, the share of answers which the judge has considered good.

## An alert that wakes a person

Everybody begins with the rule "more than 5% of errors in a minute, so call". Within a week there are twenty calls, nineteen of them for nothing: at night 2 requests came, and one failed, so that's 50%. Then the sound is turned off, and the twentieth is missed.

A better rule asks: **how fast is the budget burning?**

> the speed of burning = the share of errors / the allowed share

With a speed of 1 the budget will be enough for exactly the 30 days, and at 14.4 two per cent of it disappears **in an hour**. Such an alert is counted over two windows at once:

| How serious | The long window | The short one | The speed |
|---|---|---|---|
| wake somebody up | 1 hour | 5 minutes | 14.4 |
| wake somebody up | 6 hours | 30 minutes | 6 |
| a task for tomorrow | 1 day | 2 hours | 3 |

The long window protects against chance, and the short one turns the alert off when everything's already fine. And where there are few requests, demand a minimum number of them too: otherwise two failures at night look like a disaster.

## Rules for alerts

- **An alert demands an action.** If there's nothing to do, it's a graph and not an alert.
- Watch what the client feels (errors, waiting) and not the causes (the load of the processor).
- Each has a link to an instruction: what to look at, how to roll back.
- An alert for **money** too: spending in an hour three times higher than usual is either a success or an endless loop.
- An alert for **silence**: no requests for 10 minutes in the daytime is worse than errors.
- Once a month, throw away those that nobody did anything about.
