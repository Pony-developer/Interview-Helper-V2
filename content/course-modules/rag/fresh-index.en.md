The demo works, everybody is happy. A month later the assistant confidently gives prices that are a month old. An index is a copy of the documents, and a copy goes stale. Keeping it fresh is half of the work in a real system.

## What can change

- a document has been **added**: it has to be processed;
- it's been **changed**: the old chunks have to disappear and the new ones appear;
- it's been **deleted**: everything made from it has to disappear;
- the **rights** or other metadata have changed: the text is the same, and the vectors don't have to be recomputed;
- **your own code** has changed: another way of cutting or another model. Then everything has to be redone.

People remember about the first, usually about the second, and only after a complaint about the third.

## Comparing by hash

Processing everything every night is simple but dear. A hash of the content tells what has changed:

```python
import hashlib

def fingerprint(text):
    return hashlib.sha256(text.encode()).hexdigest()[:8]

index = {"rules": fingerprint("Returns: 14 days."), "faq": fingerprint("We're in Lviv."), "old": fingerprint("30 days.")}
source = {"rules": "Returns: 14 days.", "faq": "We're in Kyiv.", "price": "Aurora: 1200 UAH."}

print("new:    ", sorted(source.keys() - index.keys()))
print("deleted:", sorted(index.keys() - source.keys()))
print("changed:", [name for name in source if name in index and fingerprint(source[name]) != index[name]])
```

```text
new:     ['price']
deleted: ['old']
changed: ['faq']
```

The same trick works at the level of chunks. If the identifier of a chunk is made from its text, then after inserting a paragraph at the beginning only that one is computed, and the others stay as they were.

## How to learn about changes

| Way | Delay | When |
| --- | --- | --- |
| by schedule: compare everything | hours | a good start for most |
| by an event: the system calls you | seconds | a wiki, a store of files, your own app |
| in the same transaction | none | documents and vectors in one database |

Even with events, keep a full comparison once a day: some event will be lost sooner or later.

## Rules of a safe update

1. **First compute, then change.** If the embedding service fails in the middle, the index must stay whole. Replace the chunks of one document in one transaction.
2. **A repeat is harmless.** The same event may come twice, so the result of processing mustn't depend on it.
3. **Protection against an empty source.** The wiki didn't answer, the list of documents is empty, and a diligent program deletes the whole index. If more than, say, a tenth or a half would be deleted, stop and call a person.
4. **A queue and retries** for documents that couldn't be processed, and a list of them in plain sight. Otherwise nobody will know that 200 files have never got into the index.

## A new version of the index

Changing the model or the way of cutting requires a complete recomputation. Do it next to the working one:

1. create a new table or collection, `chunks_v2`;
2. fill it, while the old one is serving users;
3. compare both on a set of questions;
4. switch the reading over: with a view, an alias or a setting;
5. keep the old one for several days in case you need to go back.

Write down with every row or with the whole index: the model, its size, the version of the cutting rules. When something breaks, this is the first thing you'll look for.

## What to watch

- the **age**: how much time passes between a change of a document and its appearance in the search;
- how many documents are in the source and how many in the index;
- how many haven't been processed, and why;
- the share of questions for which nothing was found: a sudden growth means that something has fallen off.
