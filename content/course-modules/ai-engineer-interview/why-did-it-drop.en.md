"The quality has fallen. Why?" Write a program that separates two causes: the **questions** have changed, or the **answers** have become worse.

A row is a dictionary with the fields of a request (`topic`, `language`, `version`) and `good` (True or False). There are two lists: `before` and `after`.

`rates(rows, field)`: a dictionary: a value of the field → a pair `(share, quality)`: the share of rows with this value and the share of good ones among them. Not rounded, the keys sorted.

`explain(before, after, field)`: divide the change of the general quality into two parts:

- `mix`: the sum over all the values of `(new share − old share) * old quality`: what a change of the mixture of questions gave;
- `answers`: the sum of `new share * (new quality − old quality)`: what a change of the answers gave.

If a value didn't exist before, take the old general quality as its old one; if it no longer exists, its new share is 0. Return `{"total": …, "mix": …, "answers": …}`, 3 decimal places each. Before rounding, `mix + answers` is equal to `total`: check it.

`suspect(before, after, fields)`: in which group of requests should the cause be looked for? Among all the fields and values take the groups whose contribution `new share * (new quality − old quality)` explains at least 70% of the general fall, and out of these the one whose own quality has fallen the most: it's the narrowest. Return a triple `(field, value, new quality − old quality)`, the number with 3 decimal places. If equal, the first by the order of the fields, then by the value. If there are no such groups, or the general quality has fallen by less than 0.02, return `None`.

`conclusion(before, after, fields)`: `"no change"` if the general quality has fallen by less than 0.02; `"other questions: <field>"` if for one of the fields the `mix` explains at least 70% of the fall (the first such field); otherwise `"worse answers: <field>=<value>"` by the suspect, and if there isn't one, `"worse answers: everywhere"`.

## Expected output

```text
rates: {'delivery': (0.8, 0.9), 'refund': (0.2, 0.7)}

the same: no change
   topic: {'total': -0.005, 'mix': 0.0, 'answers': -0.005}
   language: {'total': -0.005, 'mix': 0.0, 'answers': -0.005}
   version: {'total': -0.005, 'mix': 0.0, 'answers': -0.005}
   suspect: None

a sale: other questions: topic
   topic: {'total': -0.08, 'mix': -0.08, 'answers': 0.0}
   language: {'total': -0.08, 'mix': 0.0, 'answers': -0.08}
   version: {'total': -0.08, 'mix': 0.0, 'answers': -0.08}
   suspect: ('language', 'uk', -0.08)

a new version: worse answers: version=2
   topic: {'total': -0.078, 'mix': 0.0, 'answers': -0.078}
   language: {'total': -0.078, 'mix': 0.0, 'answers': -0.078}
   version: {'total': -0.078, 'mix': 0.0, 'answers': -0.078}
   suspect: ('version', 2, -0.207)

a new topic: worse answers: topic=warranty
   topic: {'total': -0.131, 'mix': -0.0, 'answers': -0.131}
   language: {'total': -0.131, 'mix': -0.0, 'answers': -0.131}
   version: {'total': -0.131, 'mix': 0.0, 'answers': -0.131}
   suspect: ('topic', 'warranty', -0.46)

a spoiled translation: worse answers: language=en
   topic: {'total': -0.109, 'mix': 0.0, 'answers': -0.109}
   language: {'total': -0.109, 'mix': 0.0, 'answers': -0.109}
   version: {'total': -0.109, 'mix': 0.0, 'answers': -0.109}
   suspect: ('language', 'en', -0.44)

everywhere: worse answers: everywhere
adds up: True
```
