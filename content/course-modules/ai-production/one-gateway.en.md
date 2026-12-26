There's one application with a model, then five, then twenty. Each has its own key, its own retries, its own log or none at all. At the end of the month a bill arrives, and nobody can say whose it is. It's time for a **gateway**.

## What it is

An AI gateway is a service of your own through which **all** requests to models go. The applications know only it, and it knows the providers.

| It does | So that |
|---|---|
| Keeps the providers' keys | they aren't scattered over twenty repositories |
| Recognizes the application and the team | it's clear who's spending |
| Counts limits and budgets | one cycle at night doesn't use up the money of everyone |
| Chooses the model and a spare one | a change of the provider doesn't touch the applications |
| Keeps a log of the same form | all questions have one place for an answer |
| Applies common rules | personal data is masked for all at once |

You can write one yourself or take a ready one: LiteLLM, Portkey, Kong AI Gateway, Cloudflare AI Gateway, as well as those built into cloud platforms.

## Names of tasks and not of models

An application asks for `chat-default` or `cheap-classifier`, and the gateway decides which model that is today. Then the transition to a new version is one line in one place. But not a quiet one: owners of the applications have to learn about it and launch **their** sets of cases, since a "better" model may answer in a different form.

And don't make the common interface poorer than necessary. Providers have different features: caching, thinking, tools of their own. A gateway which has reduced them all to "text in, text out" takes away half the benefits.

## Limits of three kinds

1. **Speed**: requests and tokens per minute, so that one doesn't take everything away from the others.
2. **Money**: a budget of a team for a month, with a warning at 80%.
3. **A single request**: the maximum of input and output tokens.

The price of a request becomes known only **after** the answer. So before it the largest possible one is **reserved**: the input plus the whole `max_tokens`. After the answer the superfluous part is returned:

```python
def price(tokens_in, tokens_out, dear=(4, 20)):          # for a million tokens
    return (tokens_in * dear[0] + tokens_out * dear[1]) / 1_000_000

left = 0.10
for number, real in enumerate((300, 500, 200, 450), 1):
    reserve = price(2000, 2000)
    if reserve > left:
        print(f"request {number}: refused, {reserve:.3f} is needed, {left:.3f} is left")
        continue
    left -= price(2000, real)
    print(f"request {number}: reserved {reserve:.3f}, spent {price(2000, real):.3f}, {left:.3f} is left")
```

```text
request 1: reserved 0.048, spent 0.014, 0.086 is left
request 2: reserved 0.048, spent 0.018, 0.068 is left
request 3: reserved 0.048, spent 0.012, 0.056 is left
request 4: reserved 0.048, spent 0.017, 0.039 is left
```

Without the reservation, a hundred simultaneous requests would each see "there's money" and together overspend the budget many times over.

## When there isn't enough for everyone

The provider's limit has been reached. Whom should be refused? Not whoever came later but whoever **can wait**:

- a client in the chat goes first;
- an internal report goes second;
- processing of the archive goes last, and it's the first to be refused.

It's called **load shedding**. For it to work, each request carries its priority, and that has to be agreed on beforehand: in the middle of an outage everyone considers themselves the most important.

## The dark side

The gateway is now a single point of failure: when it falls, everyone falls. So it has to be simple, with several copies, and without long logic inside. It adds a few milliseconds of delay, and it sees **all** the texts, which means that it's protected no worse than a database with personal data.

While you have one application, a gateway isn't needed: a common module in the code is enough. Remember it when the second team comes with the question "how do we get a key?"
