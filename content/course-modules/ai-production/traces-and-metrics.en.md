A client writes: "Your assistant was silent for a minute yesterday and then talked nonsense." To answer, you need to find **that very** request and see everything that happened inside it. And to find out about it before the client does, you need numbers over all the requests. These are two different tools.

## Three kinds of signals

| | What it answers | An example |
|---|---|---|
| **Metrics** | how are things in general? | 2.1% of errors in the last 5 minutes |
| **Traces** | what happened in this request? | the search took 0.2 s, the model 14 s, there were 3 attempts |
| **Logs** | what exactly was here? | "the restaurant's menu wasn't found, id 77" |

The path is usually this: a metric wakes you, a trace shows where, and a log explains why. For this to work, all three have to be connected by one **identifier of the request**. Give it to the client too, in small print next to the error: then a complaint turns into an exact address.

## A trace

A **trace** consists of **spans**, that is, pieces of work with a beginning and an end. Spans are nested in each other:

> **answer** 6.4 s → **search** 0.3 s → **model** 1.9 s → **tool: order** 0.2 s → **model** 3.8 s

A span has attributes. There's a common standard for them, **OpenTelemetry**, and it has a part about generative AI: `gen_ai.request.model`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`. At the end of 2026 this part is still being developed and the names may change, but it's better to take them than to invent your own: many tools for viewing traces already understand them.

What's worth writing for a call to a model: the name and version of the model, the version of the prompt, tokens (the cached ones separately), the reason for stopping, the number of attempts, the time to the first token, the price.

## Texts are the most valuable and the most dangerous

Without the text of the question and the answer it's often impossible to understand what went wrong. But there are addresses, telephone numbers and complaints about health in it. Therefore:

- mask personal data **before** writing and not afterwards;
- keep the texts separately from the metrics, for a short time (say, 30 days) and with separate access;
- write down who's looked at them;
- keys and passwords never get into the log, not even "temporarily".

## You don't have to keep everything

With a million requests a day it's expensive to keep all the traces. But if you keep a random 1%, you'll lose the rare failures, that is, just what's needed. So the decision is made **at the end** of the request (*tail sampling*): all with errors, all the slow ones, all with a thumbs down, and one per cent of the rest. And metrics are counted over **all** the requests, before the selection, otherwise it'll look as if half of them are errors.

## The average lies

```python
from math import ceil

times = [1.2] * 90 + [2.0] * 5 + [30.0] * 5            # seconds for a hundred requests

def percentile(values, p):
    return sorted(values)[ceil(p * len(values)) - 1]

print("average:", sum(times) / len(times))
for p in (0.5, 0.9, 0.95, 0.99):
    print(f"p{p * 100:.0f}: {percentile(times, p)}")
one = 0.05
print(f"a person with 10 messages meets a slow one: {1 - (1 - one) ** 10:.0%}")
```

```text
average: 2.68
p50: 1.2
p90: 1.2
p95: 2.0
p99: 30.0
a person with 10 messages meets a slow one: 40%
```

Nobody waited for 2.7 seconds: the majority got an answer in a little more than a second, and every twentieth waited for half a minute. Look at p50 ("how is it usually?") and at p95 or p99 ("how bad does it get?"). And percentiles **can't be averaged**: the p95 of two servers together isn't the average of their p95.

## The minimum for the first day

1. Requests, errors, time (p50, p95), all by version and by feature.
2. Tokens and money.
3. The share of answers from the spare model, from the cache, and refusals.
4. The share of handovers to a person and of thumbs down.
5. A trace for each failed request.

And put the version of the prompt and the model on **each** graph: "it's got worse since version 9" is an answer that otherwise takes days to look for.
