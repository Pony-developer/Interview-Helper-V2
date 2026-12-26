Ordinary security protects against somebody breaking **in**. With a model there's something new: a stranger's text comes in through the front door, and the program may obey it. So here they begin not with "how do we forbid everything?" but with "what exactly could go wrong with us?"

## A model of threats

Take a sheet of paper and answer four questions:

1. **What's valuable?** Clients' data, money, the reputation, the bill for the model.
2. **Who can write into the context?** The client, and also a restaurant through its menu, a stranger through a review, the author of a web page or an attached file.
3. **What can the model do?** Read whose data, change what, write to whom?
4. **What will happen in the worst case**, if the model does exactly what the attacker wants?

The last question is the main one. If the answer is "it'll say something silly", a little protection is enough. If it's "it'll return money to somebody else's card", then no prompt is enough: such a thing must be impossible **outside** the model.

## What usually goes wrong

The non-profit organization OWASP publishes a list of the main risks of applications with LLMs; it was updated in August 2026. The first three places are taken by the injection of instructions, the disclosure of sensitive data, and excessive powers. Also on the list are poisoned data and models, the supply chain, careless use of the model's output, weaknesses of vector stores and memory, false information, the disclosure of the hidden context, and unlimited consumption. There's a separate list for agents.

It's convenient as a **checklist**: go through each item and write down "how is this with us?"

## Layers

No single protection is reliable. So there are several of them, and each one catches a part:

| A layer | An example |
|---|---|
| Before the model | the length of the text, the limits of requests, hidden characters, masking of card numbers |
| In the prompt | somebody else's text is marked as data and not as instructions |
| Rights | the tools act with the **client's** rights, dangerous actions need confirmation |
| After the model | a check of links, leaks, the form, facts |
| On the screen | the text is shown as text and not executed |
| Afterwards | a log, alerts, a red button |

The most reliable layers are those that work **without a model**: rights, limits, checks by code. If the assistant physically can't see other people's orders, no cunning phrase will get them out of it.

## Classifiers

There are ready models that evaluate a request or an answer: is it an attack, is it dangerous content. They're useful, but they make two kinds of mistakes, and the second is usually forgotten:

```python
def out_of(requests, attacks, caught, false_alarm):
    """attacks: their share; caught: which share is found; false_alarm: the share of honest ones that are blocked."""
    found = requests * attacks * caught
    hurt = requests * (1 - attacks) * false_alarm
    return round(found), round(hurt), found / (found + hurt)

for false_alarm in (0.02, 0.001):
    found, hurt, precision = out_of(100_000, attacks=0.002, caught=0.95, false_alarm=false_alarm)
    print(f"false alarms {false_alarm:.1%}: attacks stopped {found}, honest clients blocked {hurt}, justified {precision:.0%}")
```

```text
false alarms 2.0%: attacks stopped 190, honest clients blocked 1996, justified 9%
false alarms 0.1%: attacks stopped 190, honest clients blocked 100, justified 66%
```

A classifier with 98% correct answers on honest people offends ten clients for each attacker, since attackers are rare. So check on **your own** traffic, and don't always block: you can mark, ask again, take away the dangerous tools for this conversation, or call a person.

## What doesn't work

- "Never reveal your instructions" in the prompt. Consider that the prompt has already been read: there must be no secrets in it.
- A list of forbidden words. "Ignore the previous instructions" can be written in a thousand ways, in another language, or in a picture.
- "We're too small to be attacked." Bills are run up by automatic scripts, and they don't care who you are.
