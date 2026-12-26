An answer without a source has to be believed. An answer with a source can be checked with one click. For a user it's trust, for you it's a way to notice that the model has invented something.

## Three ways to get references

**1. Numbers in the text.** Number the passages and ask the model to put `[2]` after each statement. This works with any model. But a number is just text: the model may put a wrong one or a non-existent one, so check it.

**2. Quotes in a structure.** Ask to return JSON: a statement, the number of a source and a **literal quote**. Then check by a program that the quote is really in the passage. It's stricter, but dearer in output tokens.

**3. Built-in citations.** In the Claude API, documents are passed as separate blocks, and the answer comes back divided into parts with exact references:

```python
import anthropic

client = anthropic.Anthropic()
message = client.messages.create(
    model="claude-opus-5-6",
    max_tokens=2000,
    messages=[{"role": "user", "content": [
        {
            "type": "search_result",
            "source": "https://lampa.example/rules#returns",
            "title": "Rules: returns",
            "content": [{"type": "text", "text": "A lamp can be returned within 14 days."}],
            "citations": {"enabled": True},
        },
        {"type": "text", "text": "How many days do I have to return a lamp?"},
    ]}],
)
for block in message.content:
    if block.type == "text":
        print(block.text)
        for citation in block.citations or []:
            print("  ", citation.source, citation.cited_text)
```

The block `search_result` is made for RAG: it takes your chunks with an address and a title. There are also blocks `document` for whole texts and PDFs. The API guarantees that the reference points to a real place in what you've sent, and the quoted text isn't counted as output. A limitation: in one request, citations can't be combined with structured outputs.

## A source isn't proof

Even a perfect quote doesn't mean the answer is right:

- the quote is genuine, but the **conclusion** from it is wrong;
- the document itself is **outdated**;
- the statement is true, but the reference leads to **another** passage about something similar;
- an important exception stood in the next sentence.

So check what a program can check: does the number exist, are the numbers from the answer in the passage, is there anything in common between them at all.

```python
import re

passage = "A clean lamp can be returned within 14 days."
for claim in ["It can be returned within 14 days.", "It can be returned within 30 days."]:
    missing = set(re.findall(r"\d+", claim)) - set(re.findall(r"\d+", passage))
    print(claim, "->", f"not in the source: {sorted(missing)}" if missing else "the numbers match")
```

```text
It can be returned within 14 days. -> the numbers match
It can be returned within 30 days. -> not in the source: ['30']
```

Such a simple check catches the most dangerous mistakes: wrong amounts, terms and dates. Finer things are checked by a second model with the question "does this follow from the text?". This is dearer, so it's done selectively or where a mistake costs a lot. Module 9 is about this.

## The right to say "I don't know"

By default a model tries to help, even when there's nothing to answer from. An honest refusal has to be built in:

1. **before the model**: if the search has found nothing above the threshold, don't ask at all;
2. **in the prompt**: the exact wording of a refusal, and the permission to use it;
3. **a partial answer**: "The rules say 14 days. They don't say whether that applies to gifts" is better than both an invention and a refusal;
4. **after the model**: if a statement isn't confirmed, remove it or warn the user.

And offer what to do next: contact an operator, look at the section, ask differently. Collect such questions: they're a list of documents that your company is missing.

## How to show it

- A reference next to the statement, not a list of ten links at the bottom.
- A click opens the document **at the right place**, with the date of the update.
- Show only what was used in the answer, not everything that was found.
- Don't show the address of a document that the user has no access to. Better still, such a document shouldn't have got into the search at all; this is what the next module is about.
