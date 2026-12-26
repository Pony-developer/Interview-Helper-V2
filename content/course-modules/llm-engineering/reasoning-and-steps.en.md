Ask a person to multiply 347 by 28 and answer at once, and they'll make a mistake. Give them a sheet of paper, and they'll manage. It's the same with models: for a model the paper is the text it writes.

## Let it think

A model without room for reasoning has to guess the answer in the very first token. There are two ways to give it room:

- **Built-in reasoning.** Many current models think before they answer, and you set only how much: an *effort* level or something similar. Describe the goal and the conditions, but not each step: such a model usually finds a better plan than the one you'd dictate.
- **Reasoning in the answer.** With a model that doesn't have it, ask: "First explain in `<thinking>` which rule applies and why, then give the verdict in `<answer>`." Your code takes only the second part.

The order matters: reasoning **before** the verdict. If the verdict comes first, the explanation will just defend it.

And an important warning: a written explanation isn't a record of how the model really came to the answer. It's useful, but it doesn't prove that the answer is right.

It isn't always worth paying for thinking. For "which of five categories" measure whether it helps at all.

## One request or several

Suppose you need to answer a customer's letter: find the facts, check the order, choose the tone, write the text. All of this fits into one prompt, and you should **start with one**. Divide it when:

- a step can be **checked in code**: does such an order exist?
- a step is needed only **sometimes**: an apology is for angry letters;
- different steps need **different models**: a cheap one sorts, a strong one writes;
- the single prompt has become so long that the model forgets part of the rules.

Such a sequence is called a **prompt chain**. The order of the steps is decided by your code; if it's decided by the model, that's already an agent, and there's a separate course about them.

## The price of a chain

Errors add up:

```python
step = 0.95
for n in (1, 3, 5, 10):
    with_retry = 1 - (1 - step) ** 2
    print(f"{n:>2} steps: {step**n:.1%} without checks, {with_retry**n:.1%} if a bad step is noticed and repeated once")
```

```text
 1 steps: 95.0% without checks, 99.8% if a bad step is noticed and repeated once
 3 steps: 85.7% without checks, 99.3% if a bad step is noticed and repeated once
 5 steps: 77.4% without checks, 98.8% if a bad step is noticed and repeated once
10 steps: 59.9% without checks, 97.5% if a bad step is noticed and repeated once
```

Two conclusions follow: make fewer steps, and put a check after each one that can be checked. A repeat is useful only when you **notice** the error.

## How to repeat

If you just send the same request again, you may well get the same mistake. Show the model its answer and say exactly what's wrong:

> Your previous answer: `{"order": 1024}`
> Problem: the letter has no order 1024.
> Fix the problem and answer again.

An error message for a model is written like one for a person: what's wrong, where, and what was expected. Two or three attempts are enough; if they don't help, the fault is in the task or the data, and it's time for a person.

## Parallel steps

If steps don't depend on each other, run them at the same time: a contract is checked for deadlines, sums and signatures by three requests at once. The user waits only for the slowest one.

## A model checks a model

You can ask a second request: "Here are the documents and the answer. Which statements in the answer aren't supported by the documents?" This finds some of the mistakes, especially if the checker has a **narrow question** and doesn't see the reasoning of the first one. "Is this a good answer?" finds almost nothing: models tend to praise.

But if something can be checked with ordinary code (a sum, a date, whether a number exists), check it with code. It's free, instant and never in a good mood.
