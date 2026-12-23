A table has many pages, but only a few numbers fit under it. Write `pageItems(current, total, siblings = 1)`, which returns an array of page numbers and `"…"`:

- the first page, the last page and the current page are always shown;
- `siblings` pages are shown on each side of the current one;
- a longer gap becomes one `"…"`;
- if the gap would hide **exactly one** page, show that page: `"…"` takes the same space and tells less.

**What the interviewer looks at:** the edges (one page, the first and the last page) and whether you find a simple rule instead of a chain of `if`s.

Expected output:

```text
1
1 2 3 4 5
1 2 … 10
1 … 4 5 6 … 10
1 2 3 4 5 … 10
1 … 9 10
1 … 8 9 10 11 12 … 20
```
