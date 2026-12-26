People forgive a slow answer if they see that something's happening. They don't forgive silence. So with speed there are two tasks: to really be faster, and to **seem** faster. The second is often cheaper.

## Divide the time beforehand

Promise a number, for example, "the first word within 2 seconds for 95%", and divide it among the parts:

| A part | The budget |
|---|---|
| The network and checks of the input | 0.2 s |
| The search in documents | 0.3 s |
| The queue and reading of the prompt | 1.2 s |
| Reserve | 0.3 s |

Now the conversation "the search has become slower" has a measure. And when somebody wants to add one more check, it's clear what it'll have to be paid for with.

## Tails add up

If an answer depends on several calls, the whole waits for the slowest:

```python
import random

random.seed(4)

def call():
    return random.uniform(0.2, 0.4) if random.random() < 0.95 else random.uniform(2, 4)

def p95(values):
    return sorted(values)[int(len(values) * 0.95)]

N = 20_000
print(f"one call:               p95 {p95([call() for _ in range(N)]):.1f} s")
print(f"five in parallel:       p95 {p95([max(call() for _ in range(5)) for _ in range(N)]):.1f} s")
hedged = [first if (first := call()) < 0.45 else min(first, 0.45 + call()) for _ in range(N)]
print(f"one with a second try:  p95 {p95(hedged):.1f} s, extra requests: {sum(value > 0.45 for value in hedged) / N:.0%}")
five = [max(first if (first := call()) < 0.45 else min(first, 0.45 + call()) for _ in range(5)) for _ in range(N)]
print(f"five with a second try: p95 {p95(five):.1f} s")
```

```text
one call:               p95 2.1 s
five in parallel:       p95 3.6 s
one with a second try:  p95 0.4 s, extra requests: 5%
five with a second try: p95 0.8 s
```

Each of the calls is slow only in one case out of twenty, but with five of them almost a quarter of the answers wait. The last lines show a trick called **hedging**: if there's no answer for longer than usual, we send a second request and take whichever arrives first. The price is a few per cent of extra requests, and the tail almost disappears. It's suitable only for what can safely be done twice: a search, yes; a refund, no. And turn it off when the service is overloaded.

## Where to take the time from

In order of benefit:

1. **Show it at once**: streaming, "I'm looking at your order…", a skeleton of the answer.
2. **Do less**: is this call needed at all? The second model that "improves the style" often gives nothing.
3. **Do it in parallel**: the search, the client's data and the check of the question don't depend on each other.
4. **Do it in advance**: what's known before the question (the order, the menu) is loaded when the chat is opened.
5. **A shorter answer**: the time of writing is proportional to the number of tokens. "Up to 60 words" speeds things up better than a change of server.
6. **A cache of the beginning of the prompt**: it both saves money and brings the first word closer.
7. **A smaller model or lower effort**, if the set of cases allows it.

## Caching answers

The same question means the same answer, so why ask the model again? With exact matching it's simple. With a **semantic cache**, a similar question is looked for by embeddings, and there are dangers:

- "Where's my order?" is identical for everybody, and the answers are different. Only what doesn't depend on the client can be stored in common;
- "with nuts" and "without nuts" are almost identical for embeddings;
- yesterday's answer about opening hours is wrong today: store it with a term and remove it when the source changes.

So begin with a list of permitted topics, and not with "we'll cache everything". Somebody else's address given to a client from the cache costs more than a year of savings.

## Faster isn't always needed

A nightly report, sorting of letters, preparing of descriptions: nobody is waiting there. Move it to batches and queues, and leave the fast road free for those who are looking at the screen.
