The model answers with markers: "The money comes back within 5 days [2]." Check each sentence before showing the answer. The functions for splitting and finding markers are ready.

**`supported(sentence, text)`** is true if all the `numbers` of the sentence are in the text, and at least half of its `long_words` are there too.

**`check(answer, passages)`** returns a `Review`. If the model honestly answered `NOT_FOUND`, there's nothing to check. Otherwise for each sentence:

1. each marker without a passage is a problem `no such source 7: …`, and it's removed from the text. The passages are numbered from 1;
2. a sentence with no markers at all is a problem `no source: …`;
3. a sentence that has no existing sources left isn't shown;
4. if the texts of all its sources together don't confirm it, it's a problem `not confirmed: …`, and the sentence isn't shown;
5. the rest is shown. Number the sources anew in the order they appear in the shown text: a user shouldn't see `[2]` without `[1]`. The markers stand before the full stop: `… 5 days [1].`

In the problems, write the sentence without markers (`bare`). `sources` are the pairs (new number, address). If nothing is left, the text is `NOT_FOUND`.

It's a coarse check: it doesn't understand meaning. But a wrong number won't get past it.

## Expected output

```text
True False False
The money comes back within 5 days [1]. A clean lamp can be returned within 14 days [2]. The money goes to the card [1].
   sources: [(1, 'rules.md#money'), (2, 'rules.md#returns')]
The box isn't necessary [1].
   sources: [(1, 'rules.md#returns')]
   ! not confirmed: A lamp can be returned within 30 days.
   ! no source: We wish you a nice day.
Courier delivery is free from 2000 UAH [1].
   sources: [(1, 'price.md')]
   ! no such source 7: Courier delivery is free from 2000 UAH.
   ! no such source 9: The warranty lasts 24 months.
The lamp can be returned, and the money comes back within 5 days [1][2].
   sources: [(1, 'rules.md#returns'), (2, 'rules.md#money')]
The documents don't say.
   sources: []
   ! not confirmed: Lamps are returned within 30 days.
   ! no source: We love our customers.
The documents don't say.
   sources: []
```
