The assistant works, but the bill is growing and the users are waiting. Begin not with a cheaper model but with a look at where the money and the time go.

## Where the money goes

```python
# Prices in relative units: a token of output is usually about 5 times dearer than one of input.
request = {"system prompt and tools": (4000, 1), "history": (6000, 1), "question": (100, 1), "reasoning": (900, 5), "answer": (400, 5)}
total = sum(tokens * price for tokens, price in request.values())
for name, (tokens, price) in request.items():
    print(f"{name:<24} {tokens:>5} tokens, {tokens * price / total:4.0%} of the price")
```

```text
system prompt and tools   4000 tokens,  24% of the price
history                   6000 tokens,  36% of the price
question                   100 tokens,   1% of the price
reasoning                  900 tokens,  27% of the price
answer                     400 tokens,  12% of the price
```

In this example the question of the user is less than one per cent. Most is taken by what repeats in each request, and by reasoning. Your proportions will be different, so **count from the usage in the responses**: for each feature separately, on real requests.

## A cache of the beginning

The provider can remember the processed beginning of a request. The next request with **the same** beginning reads it from the cache: several times cheaper and faster.

```python
import anthropic

RULES = "You are the assistant of the shop Lampa..."   # several thousand tokens

client = anthropic.Anthropic()
response = client.messages.create(
    model="claude-opus-5-6", max_tokens=2000,
    system=[{"type": "text", "text": RULES, "cache_control": {"type": "ephemeral"}}],
    messages=[{"role": "user", "content": "Where is order 1042?"}],
)
print(response.usage.cache_creation_input_tokens, response.usage.cache_read_input_tokens)
```

With Claude, writing to the cache costs 1.25 of the price of input, reading 0.1 or less, and the record lives for 5 minutes after the last reading. Some providers do this automatically, others need a mark, as here. Is it worthwhile?

```python
def price(requests, tokens=4000, write=1.25, read=0.1):
    return tokens * requests, tokens * (write + read * (requests - 1))

for requests in (1, 2, 10, 100):
    plain, cached = price(requests)
    print(f"{requests:>3} requests: {plain:>6} without a cache, {cached:>6.0f} with it")
```

```text
  1 requests:   4000 without a cache,   5000 with it
  2 requests:   8000 without a cache,   5400 with it
 10 requests:  40000 without a cache,   8600 with it
100 requests: 400000 without a cache,  44600 with it
```

From the second request it pays off. If there's only one within 5 minutes, you lose a quarter.

**The main rule: only an identical beginning works.** One changed character, and everything after it is counted anew. So the order is from the stable to the changing:

1. tools, always in the same order;
2. the system prompt, without the time and the name of the user;
3. long documents;
4. the history, to which one only adds;
5. the new question with the date and other facts.

What quietly breaks a cache: `datetime.now()` at the beginning, a random identifier, JSON with keys in a different order, a set of tools that depends on the user. And a prompt that's too short isn't saved at all: the minimum is from several hundred to several thousand tokens, depending on the model. Check with the usage: if there's always 0 in "read", something is wrong.

## Where the time goes

- **Output.** Tokens are written one after another, so an answer half as long comes nearly twice as fast. Ask for a short answer, a code instead of a sentence, only the changed lines instead of the whole file.
- **Reasoning.** This is output too. For simple tasks lower the effort.
- **Steps.** Each call of a tool is one more request. Combine tools, ask for several at once.
- **The queue.** Independent requests go in parallel.

```python
steps = {"category": 1.2, "language": 0.8, "search for the order": 0.5, "answer": 4.0}
one_by_one = sum(steps.values())
in_parallel = max(steps["category"], steps["language"], steps["search for the order"]) + steps["answer"]
print(f"one by one {one_by_one:.1f} s, the first three in parallel {in_parallel:.1f} s")
```

```text
one by one 6.5 s, the first three in parallel 5.2 s
```

And there's **perceived** time: a stream shows the beginning at once. A long input affects speed much less than a long output, though with tens of thousands of tokens it's noticeable, and a cache helps here too.

## Batches: half the price for patience

If nobody is waiting for the answer at the screen (marking up an archive, a nightly report, a run of a test), send the requests as a batch. It's usually about half the price, and the results come within a day, often within an hour. They may come in **any order**, so give each request its own identifier.

## An order of work

1. Measure: the price and time of each feature, and of the dearest requests.
2. Remove what's superfluous: unused tools, old results in the history, long answers that nobody reads.
3. Turn on the cache and check that it works.
4. Move to batches what can wait.
5. Try lower effort, then a smaller model, each time with the test of quality.
6. Set limits: tokens per request, money per user per day, an alert for the whole app. One endless loop at night can cost more than a month of work.

Steps 2–4 don't change the quality of answers, so begin with them. And don't optimise what costs little: an hour of your time is also in the bill.

There's one more cache: **of ready answers**. If the same question was asked an hour ago, the answer can be given again without the model. Do this only for identical questions without personal data: "similar" questions may need different answers.
