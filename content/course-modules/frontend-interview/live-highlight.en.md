A search page highlights the text the user typed. Write `highlight(text, query)`, which splits the text into parts `{ text, match }`:

- the search ignores the case, but the parts keep the original letters;
- the query is plain text: `.` or `+` in it mean themselves, not a regular expression;
- there are no empty parts;
- for an empty query (or only spaces) the whole text is one part without a match.

The parts are then rendered as `<mark>` or plain text, with no `innerHTML`, so a query can't inject markup.

**Hint:** `split` with a capturing group keeps the separators: `"a-b".split(/(-)/)` gives `["a", "-", "b"]`.

Expected output:

```text
[React]| and |[react]|-dom
Price: |[5.00]| (or 5000)
[C++]| or C#?
b|[ana]|na
Nothing here
Empty query
```
