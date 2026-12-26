A language model predicts the next token from the previous ones. Build the smallest one: it predicts a **character** from only one previous character, and it's trained by counting.

The dot marks the beginning and the end, so the text "ivan" gives the transitions `.→i`, `i→v`, `v→a`, `a→n`, `n→.`.

- `fit(texts)`: count the transitions in a table where the row is the previous character and the column the next one. Add 1 to every cell, then divide each row by its sum;
- `loss(texts)`: the mean of `−log P` over **all** the transitions in all the texts, as a `float`.

The perplexity on the training names is about half the number of characters: the model has learned something. On new names it's higher, as it should be. And compare the losses of "anna" and "nnaa", which have the same letters.

## Expected output

```text
12 (12, 12) True
after n: [('a', 0.333), ('n', 0.185), ('.', 0.074)]
after the start: [('i', 0.208), ('a', 0.125), ('d', 0.125)]
anna loss 1.456
nnaa loss 1.926
rrrr loss 2.549
perplexity: 5.2 of 12 characters
new names: 6.92
```
