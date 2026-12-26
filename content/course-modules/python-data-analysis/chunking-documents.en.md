A language model can't be given all the documents of a company for every question. So they're cut into **chunks**, and only the most suitable ones get into the request. This is the preparation for RAG, and its quality decides more than the choice of a model.

## Size

- A **large** chunk mixes several topics: its vector is "about everything", and the request becomes long.
- A **small** one loses the context: "It's returned within five days." What is?

One usually starts with a few hundred tokens and then measures which size gives the best search on real questions. For a rough estimate, one token is about 4 characters of English; for Ukrainian there are noticeably fewer characters per token. For exact numbers use the tokenizer of your model.

## Cut by meaning

The simplest way is by a fixed number of words with an **overlap**, so that a thought cut at the border is whole in one of the neighbours:

```python
def windows(words, size, overlap):
    step = size - overlap
    return [words[i:i + size] for i in range(0, max(len(words) - overlap, 1), step)]

text = "one two three four five six seven eight nine ten"
for part in windows(text.split(), size=5, overlap=2):
    print(part)
```

```text
['one', 'two', 'three', 'four', 'five']
['four', 'five', 'six', 'seven', 'eight']
['seven', 'eight', 'nine', 'ten']
```

It's better to use the structure that the author has already made: first by headings, then by paragraphs, and only what's still too long by the number of words. Don't tear tables and code apart.

## Give the chunk its context

A chunk is read alone, so add to it what it had around:

```python
import pandas as pd

chunks = pd.DataFrame([
    {"source": "returns.md", "title": "Refunds", "updated": "2026-02-01", "body": "It's returned within five days."},
    {"source": "delivery.md", "title": "Couriers", "updated": "2025-11-20", "body": "They call an hour before."},
])
chunks["text"] = chunks["title"] + ": " + chunks["body"]
print(chunks[["source", "text"]].to_string(index=False))
```

```text
     source                                     text
 returns.md Refunds: It's returned within five days.
delivery.md      Couriers: They call an hour before.
```

Now "Refunds: It's returned within five days" can be found and understood. The other columns are **metadata**: the source for a link in the answer, the date to prefer fresh versions, access rights so that nobody sees someone else's document.

## Stable identifiers

Documents change, and it's a pity to compute the vectors of all the chunks again. Take an identifier from the **content**: a hash. The same text gives the same id, and a changed one gives a new id.

```python
import hashlib

def chunk_id(source, text):
    return hashlib.sha256(f"{source}|{text}".encode()).hexdigest()[:12]

old = {chunk_id("a.md", t): t for t in ["Refunds: five days", "Couriers: call first"]}
new = {chunk_id("a.md", t): t for t in ["Refunds: ten days", "Couriers: call first"]}
print("add:", [new[k] for k in new.keys() - old.keys()], "| delete:", [old[k] for k in old.keys() - new.keys()])
print("unchanged:", len(old.keys() & new.keys()))
```

```text
add: ['Refunds: ten days'] | delete: ['Refunds: five days']
unchanged: 1
```

Don't use Python's built-in `hash()` for this: for strings it's different in every run.

## Sets of examples

For evaluation and fine-tuning one collects examples "question → good answer" and stores them in **JSONL**, one record per line:

```python
import io
import pandas as pd

examples = pd.DataFrame({"question": ["Where's my order?", "Як повернути?"], "answer": ["Check the link\nin the letter", "За 14 днів"]})
buffer = io.StringIO()
examples.to_json(buffer, orient="records", lines=True, force_ascii=False)
print(buffer.getvalue())
print(pd.read_json(io.StringIO(buffer.getvalue()), lines=True).equals(examples))
```

```text
{"question":"Where's my order?","answer":"Check the link\nin the letter"}
{"question":"Як повернути?","answer":"За 14 днів"}

True
```

`force_ascii=False` keeps Ukrainian letters readable.

How to divide them into parts:

- **Copies** must be in one part. Remove full ones and look for nearly full ones: with a cleaned text, or by the similarity of embeddings.
- **Everything from one source together.** If a customer wrote five similar tickets, all five go either to training or to the test. Divide the customers, not the tickets.
- **Fix the test set.** Don't add to it what you've seen in training, and don't tune your prompts on it.

Fifty good examples, checked by a person, are more useful than ten thousand collected without looking.
