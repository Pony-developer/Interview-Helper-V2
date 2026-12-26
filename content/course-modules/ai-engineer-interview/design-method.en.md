"Design an assistant for the support of an online shop. You have 45 minutes." The task is unclear on purpose, and there's no right answer. They look at whether you can turn a wish into a system: ask, count, choose, and admit the weak spots.

## The order of 45 minutes

1. **Clarify, 5–7 minutes.** Who uses it and what for? What does it cost to be wrong? How many requests, in which languages, how fast? What's there already? What does success look like in one number?
2. **Count, 3–5 minutes.** Requests a second, tokens, money, the size of an index. Roughly, but aloud.
3. **The simplest scheme, 8–10 minutes.** The path of one request from the button to the answer. Five or six boxes, no more.
4. **Go deeper, 15 minutes.** Into one or two places that are the most important here. The interviewer often chooses for you; if not, offer it yourself.
5. **How we'll know it works, 5 minutes.** A set of cases before the release, metrics after it.
6. **What will break, 5 minutes.** Failures, attacks, growth tenfold. What you'd do in the second version.

The most common mistake is to begin with the third step, and with the words "we'll take a vector database".

## Questions that change the design

| The question | Why it changes everything |
|---|---|
| Does it only answer, or act too? | rights, confirmations, a log |
| What does a mistake cost? | whether a person is needed in the middle |
| How often does the data change? | how the index is updated |
| Is an answer needed at once? | streaming, or batches at half the price |
| May the data leave the company? | a provider or your own model |
| What's done now by hand? | with what to compare the result |

## Numbers in two minutes

```python
conversations, turns = 50_000, 4                          # a day
requests = conversations * turns
print(f"requests: {requests:,} a day, {requests / 86_400:.1f} a second, {5 * requests / 86_400:.0f} at the peak")

def month(tokens_in, tokens_out, price_in, price_out, cached=0.0, price_cached=0.0):
    paid = tokens_in * (1 - cached) * price_in + tokens_in * cached * price_cached + tokens_out * price_out
    return requests * paid / 1e6 * 30

simple = month(3000, 300, 3, 15)
with_cache = month(3000, 300, 3, 15, cached=0.7, price_cached=0.3)
small = month(3000, 300, 0.3, 1.5, cached=0.7, price_cached=0.03)
print(f"everything to a large model: ${simple:,.0f} a month, ${simple / 30 / conversations:.3f} for a conversation")
print(f"with a cache: ${with_cache:,.0f}")
print(f"and 60% of requests to a small one: ${0.4 * with_cache + 0.6 * small:,.0f}")
```

```text
requests: 200,000 a day, 2.3 a second, 12 at the peak
everything to a large model: $81,000 a month, $0.054 for a conversation
with a cache: $46,980
and 60% of requests to a small one: $21,611
```

The prices here are taken as an example, and that's how you should say it: "let's say, 3 dollars for a million input tokens". From three lines an important conclusion follows: there are only about a dozen requests a second, so the load isn't the difficulty here, and money and quality are.

## A scheme is a story about one request

Draw and speak as if you were following a letter: "A client writes. We check who it is and mask the phone number. A small model decides the topic. If it's a question, we search in the rules and answer with a reference. If it's about an order, we call a tool with the client's rights. We check the answer with code. If we aren't sure, we pass it to a person together with the history."

And separately the path "in advance": documents → cleaning → chunks → an index. And a third one: every answer goes into a log, from which cases for the evaluation are taken.

## The language of trade-offs

At each choice, name what you give up:

> "I'd take a ready model through an API: we'll start in a week. The price is dependence and money with growth. If the volume increases tenfold, or the data mustn't leave the company, I'll look towards our own one."

If you hear "and what if…?", that isn't an attack. They're checking whether the design can bend.
