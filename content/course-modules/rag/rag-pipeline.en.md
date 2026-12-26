A RAG system has two halves that work at different times.

**Indexing**, in advance and in the background:

1. **load** the documents: files, a wiki, letters, a database;
2. **clean** them: extract the text, remove menus and repeated headers;
3. **cut** them into chunks;
4. compute the **embedding** of each chunk;
5. **save** the text, the vector and the metadata: the source, the date, the rights.

**Answering**, while the user is waiting:

1. **prepare** the question: take the conversation into account, correct it;
2. **search**: by meaning, by words, with filters;
3. **rerank**: leave the best few of several dozen;
4. **build the context** within a budget of tokens;
5. **answer** with links to the sources;
6. **check** and write down what happened.

Not all the steps are necessary from the first day. But it's useful to keep them as separate functions: then any of them can be replaced and measured on its own.

## The first version

Begin with the simplest that works from end to end:

- a few dozen documents that matter the most, not the whole archive;
- cutting by headings and paragraphs;
- one embedding model, and exact search without a special database;
- the 5 best chunks in the prompt;
- **30–50 real questions with right answers**.

This is built in a couple of days, and the questions will show what to do next. A complicated system built without them is improved blindly.

## A chain is as strong as all its links together

```python
steps = {"the fact is in the documents": 0.95, "it's whole in a chunk": 0.95, "the search found it": 0.85, "it got into the prompt": 0.95, "the model used it": 0.95}
share = 1.0
for name, p in steps.items():
    share *= p
    print(f"{name:<30} {p:.0%}  so far {share:.0%}")
```

```text
the fact is in the documents   95%  so far 95%
it's whole in a chunk          95%  so far 90%
the search found it            85%  so far 77%
it got into the prompt         95%  so far 73%
the model used it              95%  so far 69%
```

Each step is good on its own, but nearly a third of the answers fail. It's visible as well where it's worth working: raising the search from 85% to 95% gives more than anything else.

## Where it breaks

| What happened | How it looks | What helps |
| --- | --- | --- |
| there's no such document | an invention or "I don't know" | write the document |
| the fact was cut in two | half of the answer | other chunking, overlap |
| the search didn't find it | an answer about something similar | hybrid search, a better question |
| found, but in 12th place | the same | reranking, more chunks |
| an outdated version was found | a confident old answer | dates, deleting the old |
| the model ignored the passage | the fact is in the prompt but not in the answer | the prompt, fewer superfluous passages |

The first question when analysing a failure is always the same: **was the needed passage in the prompt?** It divides all the failures into "the search is to blame" and "the model is to blame", and they're treated differently.

To answer it, for each request write down: the question, what was searched for, the identifiers and scores of what was found, what got into the prompt, the answer, the versions of the index and the prompt, the time of each step. Mind privacy: such a log contains the users' questions, so limit access to it and the time it's kept.

## Who does it all

There are ready frameworks, such as LlamaIndex, LangChain and Haystack, and services where you upload files and get answers. They speed up the start. But the default settings suit nobody's data in particular, and to change them you have to understand each step. That's why we'll write the steps by hand here, and you can take a library later, knowing what it hides.
