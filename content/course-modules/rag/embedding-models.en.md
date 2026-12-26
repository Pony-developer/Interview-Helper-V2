An embedding turns a text into a list of numbers so that texts with a similar meaning get close vectors. You may have seen how such models are trained in the course on deep learning, and what a cosine is in the course on mathematics. Here we'll look at them as tools: which one to take and how not to spoil everything.

## In code

```python
import voyageai

client = voyageai.Client()   # the key is in the environment variable VOYAGE_API_KEY
chunks = ["A lamp can be returned within 14 days.", "The courier calls an hour before."]
documents = client.embed(chunks, model="voyage-4", input_type="document").embeddings
question = client.embed(["How do I send a lamp back?"], model="voyage-4", input_type="query").embeddings[0]
```

With OpenAI it looks alike:

```python
from openai import OpenAI

client = OpenAI()
response = client.embeddings.create(model="text-embedding-3-small", input=["A lamp can be returned within 14 days."])
vector = response.data[0].embedding   # 1536 numbers
```

There are also open models that run on your own machine through the library `sentence-transformers`. Not every provider of language models has embeddings: Anthropic, for example, doesn't make its own and in its documentation refers to Voyage AI. That's normal: the model that searches and the model that answers don't have to be from the same company.

## What to look at when choosing

- **Languages.** Is there Ukrainian among the texts? Will a question in one language find a document in another? This is the first thing to check, on your own examples.
- **The maximum length** of the input. What's longer is cut off, sometimes silently.
- **Dimensions**: from 256 to 3072. More dimensions mean more accuracy and more memory.
- **Where it runs**: may your documents be sent to this provider?
- **Price and speed.** Indexing is paid for once, a query every time, but both are usually cheap compared with the answer of a language model.
- **Specialization**: there are models for code, law, finance.

Public ratings, such as MTEB, give a list of candidates. Choose by your own questions: 50 pairs "question, needed chunk" will show more than any table. You'll learn to measure this in the module about quality.

## Rules that are easy to break

1. **One model for documents and questions.** Vectors of different models can't be compared, even if they're of the same length. There'll be no error, only nonsense in the results. So keep the name of the model next to the vector.
2. **Tell the role.** Many models distinguish a query from a document and add a different hint to each. If you forget, everything works, just worse.
3. **Normalize**, if the provider doesn't: then the cosine is simply a dot product.
4. **Send in batches.** One request with a hundred texts is many times faster than a hundred requests. But there are limits on the number of texts and on the tokens in a request.
5. **Keep what you've computed.** If you use the hash of the text as a key, an unchanged chunk isn't paid for twice. The model and the role belong in the key as well.

## Shorter vectors

Some models are trained so that the most important is at the beginning of the vector (*Matryoshka embeddings*, after the nesting doll). Such a vector can be cut:

```python
import numpy as np

vector = np.array([0.7, -0.5, 0.4, 0.2, -0.2, 0.1, 0.1, 0.0])
short = vector[:4]
print("the length after cutting:", round(float(np.linalg.norm(short)), 3))
short = short / np.linalg.norm(short)
print("normalized again:", short.round(3), round(float(np.linalg.norm(short)), 3))

for dims in (3072, 1024, 256):
    print(f"{dims:>4} numbers: {1_000_000 * dims * 4 / 1e9:.1f} GB for a million chunks")
```

```text
the length after cutting: 0.97
normalized again: [ 0.722 -0.516  0.413  0.206] 1.0
3072 numbers: 12.3 GB for a million chunks
1024 numbers: 4.1 GB for a million chunks
 256 numbers: 1.0 GB for a million chunks
```

After cutting, **normalize again**. Usually it's simpler to ask the provider for the needed size with a parameter (`output_dimension`, `dimensions`). If a model hasn't been trained this way, its vectors mustn't be cut.

## What to embed

Not necessarily the bare chunk. "It's returned within five days" on its own is about nothing, so the title of the document and the section are added to the text for the embedding. And the text for the model may be longer than the text for the search. We'll return to this in the next module.

An embedding isn't encryption: a text can be partly restored from its vector. Protect vectors the same way as the documents they were made from.
