A network works with numbers, and a text consists of words. How do you turn one into the other so that the meaning isn't lost?

## From a word to a vector

First the text is cut into **tokens** (words or their parts), and each gets a number in the vocabulary. The number itself means nothing: token 501 isn't "larger" than token 500. So each token is given a **vector**, a row of a table:

```python
import numpy as np

vocabulary = {"the": 0, "cat": 1, "dog": 2, "sleeps": 3}
rng = np.random.default_rng(0)
table = rng.normal(size=(4, 3)).round(1)                 # 4 words, 3 numbers each

ids = [vocabulary[word] for word in "the cat sleeps".split()]
print(ids)
print(table[ids])
one_hot = np.eye(4)[ids]
print("the same as a multiplication:", np.allclose(one_hot @ table, table[ids]))
```

```text
[0, 1, 3]
[[ 0.1 -0.1  0.6]
 [ 0.1 -0.5  0.4]
 [-1.3 -0.6  0. ]]
the same as a multiplication: True
```

This is the **embedding layer**. At first the table is random, and then its numbers are trained together with all the other weights: the gradient comes only to those rows that were in the batch.

```python
embed = nn.Embedding(num_embeddings=50_000, embedding_dim=768)
embed(torch.tensor([[0, 1, 3]])).shape                   # torch.Size([1, 3, 768])
```

## Where the meaning comes from

"You shall know a word by the company it keeps." In place of the gap in "the ___ sleeps on the sofa" both "cat" and "dog" are suitable, so their vectors become similar.

**Word2vec** (2013) turned this into a task: by a word guess its neighbours (**skip-gram**). There's no labelling, the text itself gives the answers. This is called **self-supervised learning**, and language models learn in the same way.

To compare with all 50 000 words each time is expensive. **Negative sampling** simplifies the question to "yes or no": is this pair from a real text, or a random one? You'll write this in the practice.

The simplest way to see the idea without training is to count neighbours and compress the table with an SVD:

```python
import numpy as np

text = ("the cat sleeps . the dog sleeps . the cat eats . the dog eats . the cat runs . the dog runs . "
        "a car stops . a bus stops . a car turns . a bus turns . a car drives . a bus drives .").split()
words = sorted(set(text) - {"."})
counts = np.zeros((len(words), len(words)))
for a, b in zip(text, text[1:]):
    if "." not in (a, b):
        counts[words.index(a), words.index(b)] += 1
        counts[words.index(b), words.index(a)] += 1
U, S, _ = np.linalg.svd(counts)
vectors = U[:, :4] * S[:4]
vectors /= np.linalg.norm(vectors, axis=1, keepdims=True)
similarity = lambda a, b: (vectors[words.index(a)] @ vectors[words.index(b)]).round(2) + 0.0
for a, b in (("cat", "dog"), ("car", "bus"), ("cat", "bus"), ("sleeps", "eats")):
    print(a, b, similarity(a, b))
```

```text
cat dog 1.0
car bus 1.0
cat bus 0.0
sleeps eats 1.0
```

"Cat" and "dog" never stood next to each other, but their neighbours are the same.

## What such vectors can do

- **Closeness** is measured by the cosine: search, recommendations, clusters.
- **Directions** have meaning: king − man + woman ≈ queen. It works for bright examples and isn't a law.
- **Prejudices** of the texts get into the vectors too: "nurse" turns out closer to "she". Remember this when selecting candidates with their help.

## One word, several meanings

In word2vec "bank" has one vector for both the river and the money. And opposites are close, since "hot" and "cold" stand in the same places.

Transformers solve the first: the embedding layer gives a starting vector, and then each layer changes it, looking at the whole sentence. The result is a **contextual** vector.

If you need a vector of a **whole text** (for search in documents, for example), don't take the vectors of words from any model. There are special ones for this, trained on pairs of similar texts: sentence-transformers and embedding APIs. This will be the topic of a separate course on RAG.

## Not only words

Anything with a list of values can get an embedding: a user, a product, a city, a day of the week. A recommender learns that people who bought one also buy the other, and puts them side by side. For a network this is a better way than one-hot when there are thousands of values.
