Search by meaning and search by words make **different** mistakes. If both are run and the results are merged, one covers for the other. This is hybrid search, and of all the improvements to a simple RAG it's usually the most profitable: it costs little, and codes, names and rare terms begin to be found.

## How to merge

The scores can't simply be added: the cosine lies between 0 and 1, BM25 may give 3 or 30, and the scale changes from question to question. There are two ways.

**By places: Reciprocal Rank Fusion.** Each list gives a document `1 / (k + place)`, and the sum decides:

```python
def rrf(*rankings, k=60):
    scores = {}
    for ranking in rankings:
        for place, id in enumerate(ranking, 1):
            scores[id] = scores.get(id, 0) + 1 / (k + place)
    return sorted(scores.items(), key=lambda pair: -pair[1])

meaning = ["refund", "exchange", "delivery", "e-4071"]
words = ["e-4071", "refund"]
for id, score in rrf(meaning, words):
    print(f"{id:<9} {score:.4f}")
```

```text
refund    0.0325
e-4071    0.0320
exchange  0.0161
delivery  0.0159
```

What both searches liked rises to the top. The constant 60 smooths the difference between the first places: with `k = 0` the first place would weigh twice as much as the second, and with 60 only slightly more. There's almost nothing to tune, and it works well straight away.

**By scaled scores.** The scores of each list are brought to the range 0–1 and added with weights: `alpha · words + (1 − alpha) · meaning`. This keeps the information that the first result is **much** better than the second. But one outlier spoils the scale, and `alpha` has to be chosen on marked-up questions.

Begin with RRF. Move to scores if you have a hundred or more questions with known answers and the measurements show a gain.

## In one SQL query

```sql
WITH meaning AS (
  SELECT id, row_number() OVER (ORDER BY embedding <=> $1) AS place
  FROM chunks ORDER BY embedding <=> $1 LIMIT 40
), found AS (
  SELECT id, row_number() OVER (ORDER BY ts_rank_cd(words, query) DESC) AS place
  FROM chunks, websearch_to_tsquery('english', $2) AS query
  WHERE words @@ query
  ORDER BY ts_rank_cd(words, query) DESC LIMIT 40
)
SELECT id, coalesce(1.0 / (60 + meaning.place), 0) + coalesce(1.0 / (60 + found.place), 0) AS score
FROM meaning FULL JOIN found USING (id)
ORDER BY score DESC
LIMIT 10;
```

Filters (language, rights, current version) have to stand in **both** parts. A forgotten one is a leak through the second half of the search.

Many vector databases do this themselves. There you only choose the way of merging.

## Details that decide

- **Take more candidates than you need**: 30–50 from each search for 5–10 in the prompt. A document in 25th place in both lists may become the first in the sum.
- **Weights.** If your users mostly look for articles, give the words more weight. If a question is a single code, the search by meaning may be skipped altogether.
- **Diversity.** After merging, half of the results may be neighbouring chunks of one document. Limit the number from one document or join the neighbours; we'll return to this in the module about context.
- **Run them in parallel**: then a hybrid search is no slower than the slower of the two.

## Sparse vectors

There are models that predict which words **suit** a text, including those that aren't in it, with weights: SPLADE and similar ones. The result is a sparse vector, where nearly all the numbers are zeros. This is a middle way: words as in BM25, but with synonyms. pgvector has the type `sparsevec` for this. Try it if ordinary hybrid search with reranking isn't enough, and check that the model knows your language.
