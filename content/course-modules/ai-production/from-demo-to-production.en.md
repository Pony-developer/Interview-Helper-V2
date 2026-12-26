A demo works when it worked **once**, on an example that you chose. Production works when it works for strangers, on Monday morning, with the provider overloaded, and somebody finds out about a failure before the clients do. This course is about the road from the first to the second.

We'll take a food delivery service with two systems. A model **predicts the time of delivery** from the distance, the hour and the restaurant. An **assistant in the chat** answers clients with the help of a language model. The first is classic machine learning, the second an LLM application. You'll see that they need almost the same things.

## What's different from ordinary programs

| | Ordinary code | A system with a model |
|---|---|---|
| Breaks | with an error | silently: the answer is there, but it's wrong |
| Changes when | you've released a version | the data, the clients or the provider's model have changed |
| Is tested by | right or wrong | a share of right ones on a set of cases |
| Costs | almost the same each time | depends on each request |

So on top of everything that ordinary programs need, there appear four questions which have to be answered **by numbers**: how good are the answers, what do they cost, what's the version that gave them, and what has changed since yesterday.

## MLOps and LLMOps

**MLOps** is the set of habits and tools that make models work reliably: versions of the data, training as a pipeline, a registry, releases, monitoring. **LLMOps** is the same for applications based on language models. The difference is mostly in what changes:

- in classic ML you train the model yourself, and the main asset is **data**;
- with an LLM the model usually belongs to somebody else, and the assets are **prompts, tools, documents and a set of tests**.

The words matter less than the cycle that's common to both:

> evaluate → version → release carefully → watch → collect failures → evaluate again

Each module of this course is a part of this cycle.

## Agree on what "works" means

Before you improve anything, write down the promises, together with those who'll be asked about them:

- **quality**: 90% of answers are right on our set, and no invented refunds at all;
- **speed**: the first words within 2 seconds for 95% of requests;
- **availability**: 99.5% of requests get an answer, even if it's a simplified one;
- **price**: no more than 1 UAH for a solved question.

Such a promise with a number and a period is called an **SLO** (*service level objective*). It has a useful consequence: the **error budget**.

```python
def budget(requests, promise):
    return round(requests * (1 - promise))

for promise in (0.99, 0.995, 0.999):
    allowed = budget(300_000, promise)
    print(f"{promise:.1%}: {allowed:>5} bad requests a month are allowed, a day of failures at 10% eats {10_000 * 0.10 / allowed:.0%}")
```

```text
99.0%:  3000 bad requests a month are allowed, a day of failures at 10% eats 33%
99.5%:  1500 bad requests a month are allowed, a day of failures at 10% eats 67%
99.9%:   300 bad requests a month are allowed, a day of failures at 10% eats 333%
```

While there's something left in the budget, release boldly. When it's been spent, stop the new features and repair. The argument "is it bad enough already?" is replaced by arithmetic. And 100% isn't promised by anyone: the last fractions of a per cent cost more than all the others.

## Where to begin

Not with a platform and Kubernetes. A reasonable order for a small team:

1. a log of requests with versions;
2. fifty cases and a script that checks them;
3. a switch that turns off the feature or returns the old version;
4. a chart of errors, time and price, and one alert;
5. everything else, when you feel the lack of it.

With these five points you're already ahead of a good half of the projects that are proudly called "AI in production".
