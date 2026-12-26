Some companies now give an AI assistant to everyone at one of the stages: "work as you work every day". It seems easier. In fact the bar is higher, since the assistant writes the code, and you're assessed on everything else.

## What they look at

- **How you set the task.** In parts, with examples and conditions, and not "write the whole solution".
- **Do you read what you've been given?** Code accepted without looking is the most common reason for a refusal at such a stage.
- **Do you find mistakes?** They're often there on purpose: an existing program with an error is given.
- **Do you hold the design in your own hands?** You decide what the parts are, and it fills them in.
- **Can you explain any line?** "The assistant wrote it that way" isn't an answer.

## A working order

1. Read the task and the existing code yourself. Say what you've understood.
2. Write down the plan and the **tests**: they'll check any code, no matter whose it is.
3. Ask for one part at a time. Name the edges: "an empty list, equal values, a broken line".
4. Read the result aloud: "it sorts here, takes the first k here; and what about equal ones?"
5. Run the tests, and only then take the next part.

## What to check in somebody else's code

An assistant's code looks tidy, so mistakes in it are harder to notice. A list worth going through every time:

- **the edges**: empty, one element, all the same, `k` greater than the length;
- **does it change the input data** (`sort()` instead of `sorted()`);
- **the last element**: a group which ends together with the list is often lost;
- **equality**: `>` or `>=`;
- **silent errors**: `except` that returns zero, `.get(key, 0)` where there should be an error;
- **an invented function** or an old version of a library;
- **the complexity**: is there a hidden loop inside a loop?

```python
def best(scores, k):                       # what the assistant has written
    scores.sort(reverse=True)
    return scores[:k]

def average_top(scores, k):
    return sum(best(scores, k)) / k

scores = [0.2, 0.9, 0.4]
print("looks right:", average_top(scores, 2))
print("the input after the call:", scores)
print("fewer than k:", average_top([0.6], 3))
try:
    print(average_top([], 0))
except ZeroDivisionError as error:
    print("nothing:", error)
```

```text
looks right: 0.65
the input after the call: [0.9, 0.4, 0.2]
fewer than k: 0.19999999999999998
nothing: division by zero
```

The first line is right, and it's exactly the one that people usually check. The other three cases show changed data, a wrong average (0.6 divided by 3 and not by 1) and a crash. Four tests of one line each find all this in a minute.

## If it's forbidden

Then turn it off completely, along with suggestions in the editor, and say so. And train without it: people who've been writing with an assistant for a year are often surprised that they've forgotten how to open a file. Once a week, write something small from beginning to end with your own hands.
