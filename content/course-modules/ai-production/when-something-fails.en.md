Your system depends on somebody else's: the model's provider, a database, a map service. Each of them breaks down now and then. The question isn't "will it fail?" but "what will the client see at that moment?"

## Dependencies multiply

```python
def together(*shares):
    result = 1
    for share in shares:
        result *= share
    return result

everything = together(0.999, 0.995, 0.998, 0.997)
print(f"four services one after another: {everything:.2%}, that's {(1 - everything) * 30 * 24:.1f} hours of failures a month")
print(f"a model with a spare one: {1 - (1 - 0.995) * (1 - 0.99):.3%}")
```

```text
four services one after another: 98.90%, that's 7.9 hours of failures a month
a model with a spare one: 99.995%
```

Four good services make up a mediocre one. A spare, on the contrary, improves things greatly, if the two don't fail **for the same reason**: two models of one provider often go down together.

## A timeout on everything

A request without a time limit is the most common cause of large outages. One slow service holds a hundred of your connections, the hundred is used up, and now everything is down, even what doesn't depend on it.

- Set a limit for each call, and **a common one for the whole answer**: if 8 seconds out of 10 have been spent, the third attempt with a limit of 10 makes no sense.
- With streaming, look at the pause between the pieces and not at the total time: a long answer isn't a failure, and silence is.

## Retries that finish things off

You wrote retries with growing pauses in the LLM Engineering course. In a large system there's one more danger. The provider is overloaded, everyone repeats a request three times, and the load on it triples exactly when it's hardest. This is a **retry storm**.

- Repeat in **one** place. If each of three layers makes three attempts, that's 27 requests instead of one.
- Give retries a budget: no more than 10% of all requests. Once it's used up, don't repeat.
- Spread them in time by a random addition.
- Don't repeat what won't change: "wrong key", "the request is too long".

## A circuit breaker

If a service has failed ten times in a row, there's no point in asking it an eleventh time and making the client wait for a timeout. A **circuit breaker** remembers this. It has three states:

- **closed**: everything's fine, requests go through;
- **open**: there have been too many failures; we refuse at once, without a request;
- **half-open**: after a pause we let one request through as a test. If it's successful, we close it again; if not, we wait once more.

The client gets an answer in a millisecond, and the service that's fallen gets time to get up. You'll write this in the practice.

## What to give instead of an answer

Think up a **ladder** in advance, from the best to the simplest:

1. the main model;
2. a spare one: another provider, or a smaller one of the same;
3. a saved answer to the same question;
4. a rule or a template: "The usual delivery time is 40–60 minutes";
5. honest words and a way out: "The assistant isn't available. Call us or write, we'll answer within an hour."

Each step has to be **tested in advance**. A prompt written for one model may work badly with another, so the spare one also goes through the set of cases. And write to the log which step answered: if a third of the answers come from the spare one, and nobody knows about it, then you have a hidden failure.

And the main thing: **the order must go through without the assistant**. Artificial intelligence that has fallen shouldn't take the shop down with it.

## Rehearse

Turn off the provider on purpose, in a test environment, on a working day, with everybody present: put in a wrong address, or a delay of 30 seconds. You'll find out within an hour what would otherwise be found out on Friday evening.
