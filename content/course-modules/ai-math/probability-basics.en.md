A model doesn't know, it estimates: "cat 0.7, dog 0.2, fox 0.1". Probability is the language for speaking about it precisely.

A probability is a number from 0 (impossible) to 1 (certain). You can read it as a share, "in 7 cases out of 10", or as a degree of confidence. The probabilities of all possible outcomes add up to 1.

## Three rules

```text
P(not A)   = 1 − P(A)
P(A or B)  = P(A) + P(B) − P(A and B)
P(A and B) = P(A) · P(B)                    only if A and B are independent
```

**Independent** means that one event says nothing about the other. The first and the third rule together answer the question "at least once":

```python
p_error = 0.01                        # one request in a hundred fails
for requests in (1, 10, 100, 500):
    print(requests, "requests: at least one error with probability", round(1 - (1 - p_error) ** requests, 3))
```

```text
1 requests: at least one error with probability 0.01
10 requests: at least one error with probability 0.096
100 requests: at least one error with probability 0.634
500 requests: at least one error with probability 0.993
```

The same arithmetic explains why long chains are fragile: an agent whose every step is right in 95% of cases gets through 10 steps without a mistake in only 60%.

Independence is an assumption, and often a wrong one. If the provider's data center is down, all your requests fail together.

## Conditional probability

`P(A | B)` is the probability of A **if we know** that B has happened. We look only at the cases with B:

```text
P(A | B) = P(A and B) / P(B)
```

```python
# 200 support tickets: (urgent, mentions "refund")
tickets = {(True, True): 24, (True, False): 16, (False, True): 36, (False, False): 124}
total = sum(tickets.values())

p_urgent = (24 + 16) / total
p_refund = (24 + 36) / total
print("P(urgent) =", p_urgent)
print("P(urgent | refund) =", 24 / (24 + 36))
print("P(refund | urgent) =", 24 / (24 + 16))
```

```text
P(urgent) = 0.2
P(urgent | refund) = 0.4
P(refund | urgent) = 0.6
```

The word "refund" doubles the chances that a ticket is urgent, so the events are dependent. And notice: `P(urgent | refund)` and `P(refund | urgent)` are **different numbers**. All dogs are animals, but not all animals are dogs.

## The chain of a language model

From the definition it follows that `P(A and B) = P(A) · P(B | A)`, with no assumption about independence. Apply it to a text word by word:

```text
P("the cat sat") = P("the") · P("cat" | "the") · P("sat" | "the cat")
```

That's exactly what a **language model** is: a function that gives the probability of the next token if it knows the previous ones.

```python
import math

steps = {"the": 0.05, "cat": 0.01, "sat": 0.2}        # P(token | the tokens before it)
print("probability:", math.prod(steps.values()))
print("log probability:", round(sum(math.log(p) for p in steps.values()), 3))
```

```text
probability: 0.0001
log probability: -9.21
```

The number is small even for an ordinary sentence, because there are so many possible ones. It's useful for **comparison**: which of two continuations is more likely. And it's about how usual a text is, not about whether it's true.

## The rule of total probability

If the cases B and "not B" cover everything, add up both ways to get A:

```text
P(A) = P(A | B)·P(B) + P(A | not B)·P(not B)
```

You need it in the next lecture, where we turn conditions around.
