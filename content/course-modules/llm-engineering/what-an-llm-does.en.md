In the previous course you built a small language model. Now you'll use large ones through an API, so what matters is not how the layers are arranged but how the whole thing behaves.

## One token at a time

A request is a text. The model returns a probability for every possible next **token**, one is chosen and added to the text, and everything repeats:

```python
import random

NEXT = {
    "The": {"order": 0.7, "parcel": 0.3},
    "order": {"is": 0.6, "was": 0.4},
    "parcel": {"is": 1.0},
    "is": {"late": 0.5, "here": 0.5},
    "was": {"late": 1.0},
    "late": {"<end>": 1.0},
    "here": {"<end>": 1.0},
}

def answer(seed, max_tokens=10):
    pick, text = random.Random(seed), ["The"]
    for _ in range(max_tokens):
        options = NEXT[text[-1]]
        token = pick.choices(list(options), list(options.values()))[0]
        if token == "<end>":
            return " ".join(text), "end_turn"
        text.append(token)
    return " ".join(text), "max_tokens"

for seed in range(4):
    print(answer(seed))
print(answer(0, max_tokens=1))
```

```text
('The parcel is late', 'end_turn')
('The order was late', 'end_turn')
('The parcel is late', 'end_turn')
('The order is late', 'end_turn')
('The parcel', 'max_tokens')
```

This toy already has three properties of a real service:

- the same request gives **different answers**;
- the answer ends either because the model decided to stop or because it ran into **your limit**. An API tells you which: this is the *stop reason*, and you must look at it;
- nobody checks whether the parcel is really late. The model continues the text plausibly, and that isn't the same as truthfully.

## What the model doesn't have

**Memory.** Between two requests it remembers nothing. If it "remembers" the beginning of a chat, that's because the app sent the whole conversation again.

**Fresh knowledge.** What it knows ends at the date of its training data, the *knowledge cutoff*. It doesn't know today's date, your prices or yesterday's news unless you write them in the request.

**Access to anything.** By itself it only writes text. To read a file, open a page or send a letter, it needs a **tool**: your code that does it and returns the result.

**A feeling of doubt you could rely on.** A wrong answer is written in the same confident tone as a right one.

So the main question of the whole course is: *what should be in the request so that the right answer becomes the most natural continuation?*

## What a request consists of

| Part | What's in it | Who writes it |
| --- | --- | --- |
| system prompt | the role, rules, format | you |
| tools | what the model may ask your code for | you |
| history | the earlier messages of both sides | the user and the model |
| data | documents, search results, an order from the database | your code |
| question | what's needed now | the user |

All of it becomes one long text. The parts are marked, and the model is trained to trust the system prompt more than the rest, but this is a habit, not a wall. We'll come back to it when we talk about attacks.

## Models that think first

Many modern models write out their **reasoning** before the answer: they plan, try and check themselves. Usually the app doesn't see it in full, but these are the same tokens: they take time, they're paid for as output and they need room under the limit. How much a model should think is often set by a parameter such as *effort*. For sorting letters by topic, little is enough; for a tricky calculation it's worth paying for more.

## What follows for a developer

1. Put everything the model needs into the request; expect nothing to be "known".
2. Always check why the answer ended.
3. Treat the answer as data from outside: check it before you use it.
4. Test not on one example but on dozens: one good answer proves nothing.

An ordinary function either works or has a bug. An LLM feature works in 93% of cases, and your job is to know this number, raise it and decide what happens in the other 7%.
