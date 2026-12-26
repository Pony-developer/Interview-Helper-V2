Every night the documents of the shop are compared with the index. Write a synchronization that computes only the new and doesn't break anything if something goes wrong.

**`Index.sync(documents, most)`** gets **all** the documents that exist now, `{name: (text, meta)}`.

1. Divide each text with `split`. The identifier is `chunk_id(name, part)`, and the metadata are those of the document plus `"place"`, the number of the part from 0. If the same part occurs in a document twice, only the first is needed.
2. Protection: if more than the share `most` of the documents known to the index has disappeared, `RuntimeError("2 of 2 documents have disappeared")`, and nothing changes.
3. Compute vectors only for new chunks, in one call. If there are none, don't call `embed`. If it fails, let the error out: the index must stay as it was.
4. Only now change the rows: delete the unnecessary, add the new, and where only the metadata have changed, update them without a new vector.
5. Return the counts: `{"added": …, "changed": …, "deleted": …, "same": …}`.

**`moved(index, embed, check)`** makes a new `Index` with the same chunks and the vectors of another model. The old one must not change: copy the metadata too. If `check(new)` is true, return the new one, otherwise the old one.

## Expected output

```text
the first time: {'added': 5, 'changed': 0, 'deleted': 0, 'same': 0} [5]
nothing has changed: {'added': 0, 'changed': 0, 'deleted': 0, 'same': 5} [5]
a paragraph on top and an edit: {'added': 2, 'changed': 2, 'deleted': 1, 'same': 2} [5, 2]
deleted, new rights: {'added': 0, 'changed': 1, 'deleted': 1, 'same': 4} [5, 2]
[('Where are you? In Lviv.', 0), ('Rules of the shop.', 0), ('Returns: 14 days.', 1), ("The box isn't necessary.", 2), ('The money comes in 3 days.', 3)]
{'lang': 'en', 'groups': ['staff'], 'place': 0}
the source is empty: RuntimeError: 2 of 2 documents have disappeared | the index is whole: True
the embeddings failed: ConnectionError: no answer | the index is whole: True
on purpose: {'added': 0, 'changed': 0, 'deleted': 5, 'same': 0} 0
another model: True [5] 5 {3} | the old one still works: {2}
the check failed: True
they don't share anything: en
```
