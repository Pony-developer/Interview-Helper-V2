Cut a document by its own structure. A heading is a line with one or more `#` and a space; a piece of code stands between lines `~~~`, and there `#` isn't a heading.

**`sections(text)`**: pairs (path, text) in order. The path is the headings above the text, joined by ` > `: a heading of a level removes those of the same or a deeper level. Before the first heading the path is empty. Skip sections without text.

**`blocks(text)`**: paragraphs separated by empty lines. A table is one block by itself. Code is also one block, even with empty lines inside.

**`split(text, source, limit)`**: chunks with `id` in the form `rules.md#0`, numbered through the whole document.

1. a block longer than `limit` words is divided: a **table** by rows, with its two header lines repeated in each part (they count too); a **paragraph** by sentences (after `.`, `!` or `?` and a space); **code** isn't divided, even if it's too long;
2. neighbouring rows, sentences and blocks are joined while the result has at most `limit` words: rows with a line break, sentences with a space, blocks with an empty line;
3. text from different sections never gets into the same chunk.

`size` is ready. A sentence or a row longer than the limit stays as it is.

## Expected output

```text
['', 'Returns', 'Returns > Money', 'Lamps', 'Lamps > Returns']
[38, 11]
[rules.md#0]  (6)
   The rules of the shop Lampa.
[rules.md#1] Returns (16)
   A lamp can be returned within 14 days. It must be clean. The box isn't necessary.
[rules.md#2] Returns > Money (18)
   The money comes back to the card.
   
   It takes up to 5 days. A bank may be slower.
[rules.md#3] Lamps (22)
   | lamp | bulb | power |
   | --- | --- | --- |
   | Aurora | E27 | 60 W |
[rules.md#4] Lamps (22)
   | lamp | bulb | power |
   | --- | --- | --- |
   | Luna | E14 | 40 W |
[rules.md#5] Lamps (22)
   | lamp | bulb | power |
   | --- | --- | --- |
   | Sol | GU10 | 7 W |
[rules.md#6] Lamps (11)
   ~~~
   # this isn't a heading
   
   lamp.connect(address="192.168.0.7", password="write yours here")
   ~~~
[rules.md#7] Lamps > Returns (2)
   See above.
---
12 [6, 12, 4, 7, 11, 22, 22, 22, 11, 2]
1000 [6, 16, 18, 49, 2]
the sentences stay whole: ['One two three four.', 'Five six seven. Eight nine.']
for the search: 'Returns > Money\nThe money comes back to the card.\n\nIt takes up to 5 days. A bank may be slower.'
```
