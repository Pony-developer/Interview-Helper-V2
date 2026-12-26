A prompt isn't a spell but a task description. Most bad answers come not from a weak model but from a task that even a person would misunderstand.

## A new colleague

Imagine giving the prompt to a clever colleague on their first day. They know a lot about the world but nothing about your company, and they can't ask questions. Will they manage?

> Summarize the customer's letter.

How long? For whom? Do we need the emotions or only the facts? The model will answer something average. Compare:

> Summarize the customer's letter for a support operator, who'll read it in five seconds before a call.
> Write one or two sentences: what happened and what the customer wants. Include the order number if there is one.
> Don't evaluate the customer's tone; the operator will hear it.

There's no trick here. We said **what** to do, **for whom and why**, **what a finished answer looks like** and **what isn't needed**.

## Parts of a good prompt

1. **The task** in one sentence.
2. **The context**: what it's for, who'll read it, what the words "active customer" mean at your company.
3. **Rules**, if any: a numbered list, each about one thing.
4. **The format**: length, structure, language. An example is better than a description.
5. **What to do in unclear cases**: no answer in the data, a letter in another language, two orders at once.
6. **The data** itself, marked clearly.

The fifth point is forgotten most often. If you don't leave a way out, the model invents an answer, because it was asked to answer. "If the letter has no order number, write `none`" removes a whole class of inventions.

## Explain why

A bare ban is followed literally, while a reason is generalized:

- weak: "NEVER use ellipses!!!";
- strong: "The answer will be read aloud by a speech program that can't pronounce ellipses, so don't use them."

Having understood the reason, the model will also avoid abbreviations and emoji, though you didn't mention them. And say **what to do**, not only what not to do: "write in plain paragraphs" works better than "no Markdown".

Capital letters and "very important" made sense for older models. Newer ones follow instructions closely, and from shouting they begin to apply the rule even where it isn't needed.

## The system prompt and the user's message

In the **system** prompt goes what's the same for all requests: the role, rules, format. In the **user's** message goes what changes: the data and the question.

```python
SYSTEM = """You help the support operators of an online lamp shop.
Summarize a customer's letter in one or two sentences: what happened and what the customer wants.
Include the order number; if there is none, write "no number"."""

def message(letter):
    return {"role": "user", "content": f"<letter>\n{letter.strip()}\n</letter>"}

print(message("  Order 1042 came broken. I'd like a new one.\n")["content"])
```

```text
<letter>
Order 1042 came broken. I'd like a new one.
</letter>
```

This is convenient for the code, cheaper (the unchanging beginning can be cached) and clearer to the model.

## Does a role help?

"You help the operators of a lamp shop" is useful: it gives context and tone. "You're the world's best expert with an IQ of 180" adds no knowledge. A role should describe a **situation**, not praise the model.

## How to improve a prompt

1. Collect 10–20 real inputs, including unpleasant ones.
2. Run them and read **all** the answers with your eyes.
3. Look for what the failures have in common, and ask yourself: what doesn't the model know?
4. Change one thing and run everything again.

Don't patch each failure with a separate rule: after thirty patches the rules contradict one another. It's better to rewrite the instruction so that the general idea is clear. And from time to time try deleting a rule: maybe it hasn't been needed for a long time.
