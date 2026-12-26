An assistant answers with quotations. Highlight in the document the places it relied on. Behind this ordinary task there are two favourite techniques: merging of intervals and a sliding window.

An interval is a pair `(start, end)`, where `end` isn't included, as in slices.

`spans(text, quotes)`: a sorted list of the intervals of **all** the occurrences of all the quotes, without regard to case, including those which overlap ("ana" occurs in "banana" twice). Empty quotes are skipped; repetitions are removed.

`merge(spans, gap=0)`: merge the intervals that overlap or are no more than `gap` characters apart (with `gap=0` those that touch are merged too). The input isn't necessarily sorted, and it mustn't change.

`highlight(text, spans)`: the text in which each merged interval is surrounded by `**`.

`coverage(text, spans)`: the share of characters of the text which are covered, 2 decimal places; an empty text gives 0.0.

`best_window(spans, length, size)`: a fragment of `size` characters is needed for a preview of a document of `length` characters. Return the smallest `start` with which the window from `start` to `start + size` contains the **most** covered characters. The window doesn't go beyond the text (if the text is shorter, it's 0). A solution in O(length) is expected: count how the sum changes when the window moves by one character.

## Expected output

```text
spans: [(1, 4), (3, 6), (7, 10), (11, 14), (13, 16)]
merge: [(1, 7), (8, 10), (15, 18)] [(1, 10), (15, 18)] [(1, 18)] []
the input is the same: [(8, 10), (1, 3), (2, 6), (6, 7), (15, 18), (3, 4)]
You can **return an order within an hour**. If **the order is late, we return the money**. **Drinks** aren't returned.
coverage: 0.7 0.0 0.0 0.75
window: 43 'the order is late, we return the money. Drink'
small ones: 12 20 0 0
a long document: 100902 | quickly: True
```
