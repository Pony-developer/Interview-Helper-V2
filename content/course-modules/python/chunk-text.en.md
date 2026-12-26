Before documents go into a search index, they're cut into **chunks**. Neighbouring chunks overlap, so a sentence cut in half in one is whole in the other. Write `chunk_text`:

- `size` (8 by default) and `overlap` (2 by default) are **keyword-only** parameters;
- the text is split into words; each chunk has at most `size` words joined by single spaces, and starts with the last `overlap` words of the previous one;
- stop as soon as a chunk reaches the end of the text: no extra chunk that only repeats the overlap;
- an empty text gives an empty list;
- if `overlap` isn't smaller than `size`, the loop would never move forward: `raise ValueError("overlap (3) must be smaller than size (3)")` with the real numbers.

## Expected output

```text
one two three four five
four five six seven eight
seven eight nine ten eleven
['just three words']
[]
10
ValueError: overlap (3) must be smaller than size (3)
```
