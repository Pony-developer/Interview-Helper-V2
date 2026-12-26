You have a hybrid search, reranking, tidy context and measurements. For most tasks that's enough. Here are the directions in which people go further, and the signs that it's time to.

## Agentic RAG: the model searches by itself

In an ordinary RAG there's one search before the answer. But "is the warranty on the lamp I bought last year still valid?" needs the date of the order, then the warranty period of that model, and only then a conclusion. Give the model the search as a **tool**, and it'll call it as many times as necessary, changing the words:

```python
documents = {"order 100234": "Aurora, bought on 2025-11-20", "aurora warranty": "24 months from the day of purchase"}

def search(query):
    return documents.get(query, "No results found.")

plan = iter(["order 100234", "warranty", "aurora warranty", None])   # what a model might ask for
notes, limit = [], 5
for step in range(1, limit + 1):
    query = next(plan)
    if query is None:
        break
    notes.append(search(query))
    print(step, query, "->", notes[-1])
print("then the model answers from", len([n for n in notes if n != "No results found."]), "passages")
```

```text
1 order 100234 -> Aurora, bought on 2025-11-20
2 warranty -> No results found.
3 aurora warranty -> 24 months from the day of purchase
then the model answers from 2 passages
```

The second query failed, and the model corrected it. That's the strength of the approach. The price is several requests to the model instead of one, seconds instead of a second, and less predictable behaviour. Limit the number of steps, and write the description of the tool as instructions: what's in it, how to word a query, what filters there are. Rights are still checked by your code, not by the model.

A sensible compromise: simple questions go the ordinary way, and only complicated ones are given to the agent.

## Questions about everything at once

"What do customers complain about the most?" isn't in any one chunk. Search is powerless here, and there are other ways:

- process **all** the documents in advance: a model gives each one a topic and a tone, and the counting is done by a database;
- make summaries at several levels: of a document, a section, the whole collection, and search among them too;
- **GraphRAG**: a model extracts entities and links between them ("Vesna Ltd supplies the wire for Aurora"), and the search goes along the links. It helps when an answer is scattered over many documents, but building the graph is dear, and it has to be updated together with the documents.

## Tables and databases

Don't make text from numbers. If the data are in a database, let the model write a query to it (*text-to-SQL*), but:

- the connection is **read-only**, with a limit on time and number of rows;
- access only to the needed tables or views, taking the user's rights into account;
- give the model the schema with explanations of the columns and a few examples;
- show the query to the user or keep it in the log.

## Images, schemes and scans

Two ways. The first is to turn them into text: a vision model describes the image once, and the search goes over the description. The second is a multimodal embedding, where an image and a text have a common space. The first is simpler and can be checked, the second doesn't lose what's hard to put into words. In both cases give the model the image itself for the answer, if it matters.

## Fine-tuning

- **The embedding model** on pairs "question, needed chunk", if your field has its own language and you have thousands of pairs.
- **The reranker**: the same, usually with a quicker effect.
- **The model that answers**: for style and format, not for knowledge.

Do this last, when there's a golden set and it's clear that simpler things have been exhausted.

## In what order to improve

1. Documents: complete, current, cleanly extracted.
2. Measurements: a golden set and traces.
3. Chunks with headings.
4. Hybrid search.
5. Reranking.
6. Rewriting questions in a chat.
7. Everything on this page.

The higher in the list, the cheaper it is and the more it usually gives. And stop when the quality is enough: each added step is one more thing that has to be maintained.
