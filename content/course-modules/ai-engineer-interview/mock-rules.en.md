You can read all the lectures and still get lost in the first real conversation. A mock interview is a rehearsal: it's the only exercise which trains everything at once, the knowledge, the speech and the nerves.

## With whom

- **A colleague or a friend from the field**: the best option. Take turns; it's no less useful to be the interviewer, since you see how an answer sounds from the outside.
- **A person not from the field**: suitable for stories about projects. If they've understood what you did and why, the story is good.
- **A model**: give it the role, the vacancy and the rules: "Ask one question at a time, clarify, don't give hints, and give marks only at the end by this table." It's available at night and doesn't get tired, but it praises too much; ask for three specific weaknesses.
- **Yourself with a recorder**: better than nothing.

## The rules

1. A real length, 45–60 minutes, with a timer.
2. A camera on, notes closed, exactly as it'll be.
3. The interviewer doesn't help and doesn't comment until the end.
4. Afterwards, 15 minutes of analysis: first you about yourself, then the interviewer.
5. Write down **three** things for next time, no more.

## A table for marks

From 1 to 4 for each line; there's no middle, so that you have to decide.

| What | 1 | 4 |
|---|---|---|
| Understanding of the task | solved a different one | clarified and named the conditions |
| Knowledge | mistakes in the basics | knows the limits of the method |
| The solution | doesn't work | works, with the edges checked |
| The evaluation | "it'll be seen" | cases, a metric, a baseline |
| Speech | silence or a stream of words | the answer, the reason, an example |
| Honesty | invented | "I don't know, I'd check it like this" |

What to train first? Not the lowest mark, but the one that costs the most: a low mark on an important line.

```python
marks = {"understanding": (4, 3), "knowledge": (2, 2), "solution": (3, 3), "evaluation": (2, 3), "speech": (1, 1), "honesty": (4, 2)}

def losses(marks):
    """(the mark, the weight) -> how many points have been lost, the greatest first."""
    lost = {name: (4 - mark) * weight for name, (mark, weight) in marks.items()}
    return sorted(lost.items(), key=lambda pair: -pair[1])

total = sum(mark * weight for mark, weight in marks.values()) / sum(4 * weight for _, weight in marks.values())
print(f"in general: {total:.0%}")
print("train:", losses(marks)[:3])
```

```text
in general: 71%
train: [('evaluation', 6), ('knowledge', 4), ('solution', 3)]
```

## How many are needed

Two or three with an analysis are enough for most people. The first is always worse than expected: that's what it's for. Do it two weeks before the interview and not on the last evening, or there'll be no time to correct anything.

## If you're nervous

- Prepare the first two minutes, the story about yourself, almost by heart: after them it gets easier.
- A glass of water isn't only for thirst: it's a legal pause.
- Keep a sheet with three words before you: "clarify, aloud, check".
- One failed question doesn't decide anything. Don't go back to it in your head: the next one is already being asked.

And remember that on the other side there's a person who wants to finish the search. They hope that you'll fit.
