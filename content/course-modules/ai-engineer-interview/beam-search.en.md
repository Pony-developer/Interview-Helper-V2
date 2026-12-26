Another favourite task: how a text is made from the probabilities of the next token.

The model is a function `model(tokens)`: it takes a tuple of the tokens which are already there, and returns a dictionary: the next token → its probability. The text ends with the token `END`.

`greedy(model, limit)`: the most probable token at each step (if equal, the first by the alphabet), until `END` or until there are `limit` tokens. Returns a pair: the tokens (with `END`, if it was chosen) and the logarithm of the probability of the whole text.

`beam(model, width, limit, penalty=0.0)`: at every step continue each of the live variants with all the tokens which have a non-zero probability, and keep `width` best by the sum of the logarithms. A variant with `END` is finished: it goes to the list of finished ones and **occupies a place** among those `width`, that is, fewer live ones remain. The search ends when there are no live ones or there are `limit` tokens; the live ones that remain are considered finished then. The result: a list of pairs `(tokens, score)` by decreasing score, where `score = the sum of logarithms / length ** penalty`. If equal, by the tokens.

`nucleus(probabilities, p)`: top-p for a dictionary: the smallest set of the most probable tokens whose sum is at least `p` (forgive an error of 1e-9), with the probabilities recalculated so that the sum is 1. If equal, by the alphabet.

Think how to answer: "Why isn't beam search used in chats?"

## Expected output

```text
greedy: ['a cat . -2.254'] ['a -0.693']
beam 1: ['a cat . -2.254']
beam 2: ['the cat sleeps . -1.127', 'a cat . -2.254']
beam 3: ['the cat sleeps . -1.127', 'a dog . -1.802', 'a cat . -2.254']
with a limit: ['the cat -1.022', 'a cat -1.743']
penalty 0.0: ['. -1.204', 'yes that . -1.273', 'yes it is . -1.298']
penalty 1.0: ['yes it is . -0.325', 'yes that . -0.424', '. -1.204']
top-p 0.5: {'cat': 1.0}
top-p 0.8: {'cat': 0.625, 'dog': 0.375}
top-p 0.9: {'cat': 0.556, 'dog': 0.333, 'ant': 0.111}
top-p 1.0: {'cat': 0.5, 'dog': 0.3, 'ant': 0.1, 'bird': 0.1}
```
