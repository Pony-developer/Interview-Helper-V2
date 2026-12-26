"We spent 80 thousand on the model this month." Is that a lot? The question has no answer until you say **what for**. If the assistant closed 100 thousand questions, it's almost nothing. If it closed two hundred, it's a disaster.

## Count per solved question

The price of a request is easy to find out, and almost useless. A cheap model may answer in such a way that the client asks three more times and then calls the operator anyway. So count everything that a **result** cost:

```python
def per_question(model_price, solved, person_price=40):
    """The model tries first; what it hasn't solved goes to a person."""
    return model_price + (1 - solved) * person_price

for name, price, solved in (("without a model", 0, 0), ("small model", 0.4, 0.55), ("big model", 1.8, 0.70)):
    print(f"{name:<16} {price:>4} for a question, solves {solved:.0%} -> {per_question(price, solved):.1f} in all")
```

```text
without a model     0 for a question, solves 0% -> 40.0 in all
small model       0.4 for a question, solves 55% -> 18.4 in all
big model         1.8 for a question, solves 70% -> 13.8 in all
```

The big model is more than four times dearer, and yet it saves money, since the dearest thing here is a person's work. In another task, where a mistake costs nothing, the conclusion would be the opposite. That's why it's **your** arithmetic that decides, and not a price list.

## Whose money it is

The bill comes in one line, so attach labels to each request: the feature, the team, the version, the environment. Then you can ask:

- which feature costs the most, and is it needed that much?
- how much do tests and experiments take? (often a surprisingly large part)
- which 1% of the clients spend a third of everything?
- what has grown since last week, the number of requests or the price of each?

The last question is the most useful one. **Spending = requests × the price of a request**, and these are two different conversations: the first is with those who deal with the product, the second is with the engineers.

## Where the money usually leaks

| The leak | How to notice it |
|---|---|
| The system prompt has grown to 8 thousand tokens | input tokens per request |
| The cache is broken: a date at the beginning of the prompt | the share of cached tokens fell to zero |
| The whole history of the conversation in each request | the price grows with the number of the message |
| Retries after errors | requests to the model for one question |
| An agent in a loop | the maximum number of steps in a trace |
| Urgent work that isn't urgent | a report that's made at night could go through batches at half the price |

First fix the leaks, and only then change the model: they often give more, and the quality doesn't suffer from it.

## A cascade

Most questions are simple. Let a **small** model answer first, and the big one only when the small one isn't sure. The whole trick is in how to find out that it isn't sure:

- a check by code: the form is wrong, there's no quotation, the number wasn't found;
- the probability, if the model or a classifier gives it;
- a separate cheap classifier of difficulty **before** the answer (this is called *routing*);
- the topic: refunds and health always go to the big one.

"How sure are you, from 1 to 10?" is a weak sign: models tend to praise themselves. Whichever sign you've chosen, its threshold is picked on labelled cases, and you'll do so in the practice.

There's a trap too: a difficult question is paid for **twice**, so if more than half go upwards, the cascade may cost more than the big model alone. And there's another choice, a single strong model with a lower level of effort: it's simpler to look after, so try it first.

## Budgets

- A ceiling for a request: `max_tokens`, and the number of steps for an agent.
- A ceiling for a client per day: one person with a script shouldn't spend everyone's money.
- A ceiling for a team per month, with a warning at 80%.
- And decide in advance what happens at 100%: a small model, a queue, or a refusal. Not "we'll see".
