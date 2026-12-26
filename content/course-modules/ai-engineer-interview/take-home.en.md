"Make a small assistant over these documents. It'll take about four hours." This is the closest stage to real work, and the one where people lose most often because of the wrong things.

## Before you begin

- **Clarify**: how much time is expected, what may be used, who pays for the API, in what form to hand it in, whether there'll be a discussion.
- **Set yourself a limit** of time and keep to it. If they ask for four hours and you've spent twenty, write that honestly or cut it down.
- **Refuse politely** if they ask for free work: a week-long project on their real data. It's normal to offer a shorter version or a paid one.

## What they'll look at

In the order in which they usually open it:

1. **README**: is it clear in two minutes what this is and how to run it?
2. **Does it run** with one or two commands on a clean computer?
3. **The evaluation**: do you know how well it works? Most candidates lack this, so here it's the easiest to stand out.
4. **The code**: understandable names, small functions, handling of errors, a few tests.
5. **The decisions**: why this way, what you tried, what you left out.

A simple solution with an evaluation wins over a complex one without it, almost always.

## How to divide four hours

- 30 minutes: read, look at the data with your own eyes, write 15–20 test cases;
- 45 minutes: the simplest version that works from beginning to end;
- 90 minutes: measure, find the weakest place, improve, measure again;
- 45 minutes: errors, tests, cleaning up;
- 30 minutes: the README and running it from scratch in a new folder.

Notice: the cases are written **before** the code, and half an hour is left for the README.

## Be honest with small numbers

```python
from math import sqrt

def interval(good, n, z=1.96):
    """Wilson's interval: where the real share is, with a confidence of 95%."""
    p = good / n
    centre = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z * sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return centre - half, centre + half

for good, n in ((17, 20), (18, 20), (170, 200), (180, 200)):
    low, high = interval(good, n)
    print(f"{good} of {n}: {good / n:.0%}, really from {low:.0%} to {high:.0%}")
```

```text
17 of 20: 85%, really from 64% to 95%
18 of 20: 90%, really from 70% to 97%
170 of 200: 85%, really from 79% to 89%
180 of 200: 90%, really from 85% to 93%
```

"I improved the accuracy from 85% to 90%" on twenty cases is one more right answer. Write it like this: "17 → 18 of 20; it's too early to say whether it's better; the three wrong ones are below". Such a sentence makes a stronger impression than a beautiful percentage.

## The README: a frame

- **What it is**, one or two sentences.
- **How to run it**: commands that can be copied.
- **How it works**: a scheme or five lines.
- **Results**: a table, the number of cases, examples of mistakes.
- **Decisions**: what I chose and what I gave up.
- **What I'd do next**, if there were a week.

## What spoils everything

- a key to an API in the repository. Even a deleted one stays in the history;
- "it works on my computer": no list of dependencies with versions;
- code by an assistant which you can't explain: at the discussion they'll ask about exactly that place;
- ten features, half of which don't work;
- silence about weaknesses. They'll be found anyway, so it's better if you name them.

## The discussion afterwards

They'll ask to change something on the spot, or "what if there are a million documents?". Before the meeting, run the project again, reread your code, and prepare an answer to three questions: what's the weakest place, what would you do differently, how would you release it to real users?
