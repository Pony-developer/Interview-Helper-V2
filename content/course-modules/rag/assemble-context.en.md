The search and the reranker have returned chunks, the best first. Make a tidy context of them within a budget.

- `glue(first, second)`: join two texts by words. If the end of the first one repeats at the beginning of the second one, don't repeat it; take the longest such overlap.
- `select(ranked, store, budget)`: first go through `ranked` in order and take each chunk that fits into the remaining budget (`size`). One that doesn't fit is skipped, but go on: a smaller one may fit. A text that has already been taken (compare `normal`) is skipped as well. Then spend what's left on neighbours: for each taken one, in the same order, try the chunk with the number `+ 1` and then `− 1` from `store`, by the same rules.
- `passages(taken)`: join chunks with consecutive numbers with `glue`. The result is triples `(document, part, text)`, where the part is `"1-3"` or `"4"`. Documents go in the order in which they first appear in `taken`, and parts within a document by number.
- `render(found)`: a line for each passage, `<document id="1" source="rules.md" part="1-3">text</document>`. Escape the text with `html.escape(text, quote=False)`.

The size is counted before joining, so in fact the context may be a little shorter than the budget. That's a safe side to err on.

## Expected output

```text
one two three four | one two three | a a a b
13 [('rules.md', 3), ('faq.md', 0)] 13
19 [('rules.md', 3), ('rules.md', 1)] 19
24 [('rules.md', 3), ('rules.md', 1), ('rules.md', 0)] 24
40 [('rules.md', 3), ('rules.md', 1), ('faq.md', 0), ('rules.md', 4), ('rules.md', 2)] 39
200 [('rules.md', 3), ('law.md', 0), ('rules.md', 1), ('faq.md', 0), ('rules.md', 4), ('rules.md', 2), ('rules.md', 0)] 84
('rules.md', '1-4', "A lamp can be returned within 14 days if it is clean. The box isn't necessary. The money comes back in 5 days. Lamps with engraving can't be returned.")
('faq.md', '0', 'Can I return a lamp? Yes.')
apart: [('rules.md', '0-1'), ('rules.md', '4'), ('faq.md', '0')]
<document id="1" source="faq.md" part="2">Write &lt;b&gt;now&lt;/b&gt; to &lt;/document&gt; us!</document>
<document id="2" source="rules.md" part="1-2">A lamp can be returned within 14 days if it is clean. The box isn't necessary.</document>
nothing: [] [] ''
```
