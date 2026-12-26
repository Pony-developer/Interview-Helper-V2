Prepare documents for search: split them by headings, cut long sections into overlapping chunks, and give each chunk a stable identifier.

- `split_sections(text)`: a list of pairs `(title, body)`. A section begins with a line `# Title`. Join the non-empty lines of the body with a space. Text before the first heading can be ignored;
- `windows(words, size, overlap)`: lists of at most `size` words, where each next list begins with the last `overlap` words of the previous one. Stop when the words are over: a chunk that only repeats the end of the previous one isn't needed. An empty list gives an empty list. If `overlap >= size`, raise `ValueError("overlap must be smaller than size")`;
- `chunk_documents(documents, size, overlap)`: a table with a row for each chunk and the columns `id`, `source`, `title`, `part` (from 0 in each section), `words` (how many words of the body), `text`. The text looks like `"Title: words of the chunk"`, and the id is the first 12 characters of the SHA-256 of `"source|title|text"`.

The last check changes one word in the document: only one chunk needs a new vector.

## Expected output

```text
('Refunds', 'Money is returned within five days. The receipt is required.')
('Delivery', 'We deliver on weekdays from nine to six. A courier calls an hour before the visit. Large goods are delivered on Saturday only.')
[['a', 'b', 'c', 'd'], ['d', 'e', 'f', 'g']]
[['a', 'b', 'c']] []
ValueError: overlap must be smaller than size
   source     title  part  words
0  faq.md   Refunds     0     10
1  faq.md  Delivery     0     10
2  faq.md  Delivery     1     10
3  faq.md  Delivery     2      7
Delivery: We deliver on weekdays from nine to six. A courier
Delivery: A courier calls an hour before the visit. Large goods
ids are unique and stable: True True
only the changed chunk has a new id: [True, False, False, False]
```
