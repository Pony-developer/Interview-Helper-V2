You already know how to put together a test set, grade answers by code and by a model. In production three new questions appear: does the set resemble real life, how far can the number be trusted, and who checks the one who checks.

## The set grows old

A set gathered before the launch contains what you **thought** clients would ask. After a month they're asking about something else. So:

- every week add several real failures and several new topics;
- mark each case with labels: the topic, the language, the importance, where it came from;
- remove what's no longer true: the rules have changed, and so has the right answer;
- keep the versions of the set. "It was 91%, it's 88% now" means nothing if the set was a different one.

And look at the labels **separately**. An average hides a group for which everything is bad:

```python
cases = {"where is my order": (450, 0.96), "change the address": (40, 0.90), "allergies": (10, 0.40)}   # how many, the share of right ones
total = sum(n for n, _ in cases.values())
print(f"on average: {sum(n * share for n, share in cases.values()) / total:.1%}")
for name, (n, share) in cases.items():
    print(f"{name:<20} {share:.0%} of {n}")
```

```text
on average: 94.4%
where is my order    96% of 450
change the address   90% of 40
allergies            40% of 10
```

The report says that everything's fine. Meanwhile the assistant gives wrong answers about allergies more often than right ones, and that's the most dangerous topic of all.

## Proportions of the set and of life

Rare but important topics are deliberately put into a set in greater numbers than they occur: otherwise there would be one question about allergies there. So the plain average over the set **isn't** the quality that clients see. If you need the latter, weigh the topics by their share in the real traffic. You'll do it in the practice.

## How much a number is worth

9 out of 10 and 900 out of 1,000 are both 90%, but the first may well be 60% in reality. Next to a share always show an **interval**:

```python
from math import sqrt

def wilson(good, n, z=1.96):
    p = good / n
    middle, half = p + z * z / (2 * n), z * sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return (middle - half) / (1 + z * z / n), (middle + half) / (1 + z * z / n)

for n in (10, 50, 200, 1000):
    low, high = wilson(round(0.9 * n), n)
    print(f"{round(0.9 * n):>3} of {n:<4} -> from {low:.0%} to {high:.0%}")
```

```text
  9 of 10   -> from 60% to 98%
 45 of 50   -> from 79% to 96%
180 of 200  -> from 85% to 93%
900 of 1000 -> from 88% to 92%
```

This is the **Wilson interval**: it doesn't go beyond 0 and 1 and works even with small numbers. A practical conclusion: fifty cases will show that something has broken, but not that it's become better by 2%.

## Who judges the judge

A model as a judge (*LLM as a judge*) grades thousands of answers cheaply. But first compare it with people on a hundred examples, and look at two numbers separately:

- **what share of the bad answers it caught**;
- **how often it called a good one bad**.

Overall agreement deceives when nearly all the answers are good. And even an imperfect judge is useful if you know its errors: from them one can work out the real share of bad answers. You'll do this in the practice as well.

The known weaknesses of judges:

- they prefer the answer that stands **first** (swap the places and ask twice);
- they like long and confident answers;
- they're indulgent to texts in their own style, so take another model as the judge if possible;
- they change together with the version of the model: write it down and check the judge again after an update.

## Two kinds of evaluation

**Offline**: on the set, before the release. Quick, repeatable, but only what you've foreseen.

**Online**: on real requests, after the release. A judge looks at a random sample, and next to it are the signals of the clients themselves: a repeated question, a request for a person, "not useful".

One can't replace the other. Offline protects from releasing something bad, and online tells what's missing from the set.
