An embeddings API accepts several texts per request, but limits their total size. Write the generator `batches(texts, *, limit)`:

- it yields lists of neighbouring texts, in the original order, with at most `limit` words in total;
- put as many texts into a batch as fit;
- a text that is longer than the limit on its own goes into a batch alone;
- never yield an empty list;
- stay lazy: `texts` may be endless. Read only as far as you need to know that a batch is full.

## Expected output

```text
3 ['one two', 'three']
3 ['four five six']
8 ['a very long text of eight words here']
3 ['seven', 'eight nine']
[['text 1', 'text 2'], ['text 3', 'text 4']]
text 6
[]
```
