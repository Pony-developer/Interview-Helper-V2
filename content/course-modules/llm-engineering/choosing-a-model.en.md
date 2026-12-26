There are dozens of models, and new ones appear every month. Lists of "the best" go out of date quickly, so it's worth learning a way of choosing rather than names.

## Do you need an LLM at all?

- A rule or a regular expression: the number of an order, a date in a fixed format.
- A small classifier from the machine learning course: if there are thousands of marked-up examples and the categories are stable. It's thousands of times cheaper and answers in milliseconds.
- An LLM: free text, few examples, requirements that change, an answer in words.

Often they're combined: a rule catches 60% of the cases, and the model gets the rest.

## What models differ in

| Property | Question |
| --- | --- |
| quality | does it cope with **your** task? |
| price | of the input, the output, the cache, a batch |
| speed | the time to the first token and tokens per second |
| input | text, images, PDF, sound; the length of the context |
| abilities | tools, output by a schema, reasoning |
| language | how well does it write Ukrainian? |
| data | where are they processed, how long are they kept? |

Providers usually have a family: a small, a middle and a large model. The difference in price between the neighbours is several times, so the choice within a family matters more than between providers.

## Hosted or open

**A hosted model** through an API: the best quality, nothing to maintain, you pay for tokens. But the data go to a provider, and the provider may retire a version.

**An open model** (*open weights*) on your own or rented server: the data stay with you, the version doesn't change, it can be trained further. But you pay for a graphics card around the clock, and speed, updates and failures are your concern.

With a small load an API is nearly always cheaper: a rented card costs the same at night when nobody is asking. The usual reasons for your own server are the law, data that can't leave, or a really large constant flow. There's also a middle way: open models are offered through an API too, and closed ones through the clouds where your data already are.

## Choose by your own test

Public ratings compare models on other people's tasks, and some of these may have got into the training data. They're good for making a shortlist of 3–4 candidates. After that:

1. Take 30–100 real cases, including difficult ones, with right answers.
2. Run every candidate with a prompt that suits it.
3. Compare **quality, price and time** together.

You already know how to test prompts, and a model is tested the same way.

## Count the price of a finished task

A cheap model that makes mistakes may be the most expensive:

```python
def per_1000_tasks(requests, right, correction):
    """The price of 1000 requests plus the corrections of the mistakes by a person."""
    return requests + 1000 * (1 - right) * correction

for correction in (0.02, 0.5):
    small, large = per_1000_tasks(1, 0.85, correction), per_1000_tasks(20, 0.97, correction)
    print(f"a mistake costs {correction}: the small model {small:.0f}, the large one {large:.0f}")
```

```text
a mistake costs 0.02: the small model 4, the large one 21
a mistake costs 0.5: the small model 76, the large one 35
```

If a mistake costs almost nothing (a tag for an article), take the small one. If a person spends time on every mistake, the difference in the price of tokens hardly matters. And if a mistake is dangerous, the price isn't the first question at all.

The same goes for the **reasoning effort**: a strong model with low effort is sometimes better and cheaper than a weaker one with high effort. This is one more setting to run through the test.

## Several models at once

- **Routing**: a simple request goes to a small model, a difficult one to a large one. The decision is made by a rule or by a small model itself.
- **A cascade**: the small one answers first, and if a check isn't satisfied, the large one does. It works when the check is reliable: a schema, a quote, a database.
- **A spare one**: if a provider is down, ask another. The prompts have to be tested for both beforehand.

Don't begin with this. One good model with a cache is simpler to write, test and fix. Add a second one when you see from the bill what it'll save.

## When a new version comes out

- In the code, the name of the model lies in one place, in the settings.
- Read the migration guide: parameters may disappear, and tokens may be counted differently.
- Run the test. "Newer" is usually better on average, but not on each of your cases.
- Look at the prompt anew: the shouting and tricks written for an old model may harm a new one.
- Know the date when the old version will be switched off: providers publish them.
