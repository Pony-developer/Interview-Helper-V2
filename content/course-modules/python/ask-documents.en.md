The final project brings the course together: a small assistant that answers from your documents, the idea behind RAG.

1. **`Answer`** is a Pydantic model: `text` isn't empty, unknown fields are forbidden.
2. **`split(documents, size)`** is a generator of `Chunk`s, each with at most `size` words of one document, in order.
3. **`Index.search(query, k)`** returns at most `k` chunks that share the most different words with the query (use `words`). Equal chunks keep their order; chunks without common words are left out.
4. **`ask(question, index, model, timeout=…, attempts=2)`**:
   - if nothing was found, return `UNKNOWN` without asking the model;
   - otherwise send `build_prompt(question, chunks)`. The reply must come within `timeout` seconds, be a valid `Answer` and name only sources from the chunks found;
   - if not, try again, `attempts` times in all; then return `UNKNOWN`.
5. **`ask_many`** answers all the questions at the same time, in their order.

The fake model in the checks answers with plain text, hangs and invents a source, just as real ones do.

## Expected output

```text
generator Chunk(source='tokens.md', text='A token is a piece of')
9 [('tokens.md', 'A token is a piece of'), ('tokens.md', 'words. One word is often several')]
[]
What is a token? -> text='A piece of text.' sources=['tokens.md']
What is RAG? -> text='Search plus a model.' sources=['rag.md']
What is the GIL? -> text='A lock.' sources=['gil.md']
Who reads tokens? -> text="I don't know." sources=[]
Quantum physics! -> text="I don't know." sources=[]
requests: 7
Answer in JSON with text and sources.
[tokens.md] A token is a piece of
[tokens.md] words. One word is often several
[gil.md] Python code at a time.
Question: What is a token?
```
