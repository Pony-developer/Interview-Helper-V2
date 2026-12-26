Embeddings understand meaning but are helpless before "error E-4071". Search by words is the opposite: it doesn't know that "refund" and "return of money" are the same thing, but it'll find a rare code exactly. This technology is half a century older than language models, and it's still needed.

## An inverted index

Instead of looking for a word in each document, a list is made in advance: a word → the documents where it occurs.

```python
from collections import defaultdict

documents = {"returns": "return the lamp within 14 days", "delivery": "delivery within 3 days", "error": "error e-4071 lamp offline"}
index = defaultdict(list)
for id, text in documents.items():
    for word in dict.fromkeys(text.split()):
        index[word].append(id)
print(index["days"], index["e-4071"], index["sofa"])
```

```text
['returns', 'delivery'] ['error'] []
```

A search goes only through the lists of the words in the question, so it's fast even with millions of documents.

## BM25: which document is better

The score of a document is a sum over the words of the question. Three ideas:

1. **A rare word is more important** (IDF). "Lamp" in the documents of a lamp shop says nothing, "E-4071" says everything.
2. **Repeats count less and less.** Five mentions are better than one, but not five times better.
3. **A long document is punished.** It has more words by chance.

```text
score = Σ idf(w) · n · (k1 + 1) / (n + k1 · (1 − b + b · length / average length))
idf(w) = ln(1 + (N − n_w + 0.5) / (n_w + 0.5))
```

Here `n` is how many times the word occurs in the document, `n_w` in how many documents it occurs, `N` how many documents there are. `k1` (1.2–2) decides how quickly repeats lose their value, `b` (usually 0.75) how strong the penalty for length is. The default values suit nearly everyone.

```python
def weight(n, k1=1.5):
    return n * (k1 + 1) / (n + k1)

print([round(weight(n), 2) for n in (1, 2, 5, 20, 100)])
```

```text
[1.0, 1.43, 1.92, 2.33, 2.46]
```

The hundredth repeat adds practically nothing: the ceiling is `k1 + 1`.

## What counts as a word

The quality of search by words is decided before any formulas, when the text is divided into words:

- **case**: `Lamp` and `lamp` are the same;
- **endings**: "lamp", "lamps". English has a simple stemmer. In Ukrainian a word has dozens of forms («лампа», «лампи», «лампою»), and here a dictionary is needed, such as `pymorphy3` or a Hunspell dictionary;
- **codes**: `E-4071` mustn't fall apart into `e` and `4071`;
- **stop words**: "the", "and", "is". BM25 gives them a small weight by itself, so removing them is mostly a matter of size;
- **typos**: "lmap" won't be found. Trigrams help, or a dictionary of corrections.

Documents and questions must be processed **in the same way**, otherwise the words simply won't meet.

## In PostgreSQL

```sql
ALTER TABLE chunks ADD COLUMN words tsvector
  GENERATED ALWAYS AS (to_tsvector('english', body)) STORED;
CREATE INDEX ON chunks USING gin (words);

SELECT id, ts_rank_cd(words, query) AS score
FROM chunks, websearch_to_tsquery('english', 'lamp return -bulb') AS query
WHERE words @@ query
ORDER BY score DESC
LIMIT 20;
```

`websearch_to_tsquery` takes the raw text of a user and never fails: quotation marks mean a phrase, a minus excludes a word.

Three things to remember:

- by default the words are joined with **and**: a long question "how do I return a lamp if I've lost the receipt" may find nothing. For RAG join the words with "or" yourself and rely on the order;
- `ts_rank` and `ts_rank_cd` **aren't BM25**: they don't take into account how rare a word is. For real BM25 there are extensions for PostgreSQL, as well as Elasticsearch and OpenSearch;
- there's no ready configuration for **Ukrainian**. `simple` only changes the case. Either install a dictionary, or bring the words to their base form in your code before writing them.

## When words are enough

If users search by articles, numbers of contracts and names, and the documents use the same terms as the questions, BM25 alone gives a decent result without any models. And in any case it's a good starting point for comparison: if embeddings don't beat BM25 on your questions, something is wrong with them.
