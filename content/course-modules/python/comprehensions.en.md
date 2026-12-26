Building a list from another one is so common that Python has a syntax for it:

```python
texts = ["Hello", "", "RAG", "agents"]

lengths = []
for text in texts:
    if text:
        lengths.append(len(text))

print(lengths == [len(text) for text in texts if text])
```

```text
True
```

Read it as "**len(text)** for each **text** in texts, if it isn't empty". The same works for dictionaries and sets:

```python
scores = {"doc-a": 0.91, "doc-b": 0.42, "doc-c": 0.77}

good = {name: score for name, score in scores.items() if score > 0.5}
kinds = {name.split("-")[0] for name in scores}
labels = ["good" if score > 0.5 else "weak" for score in scores.values()]
print(good, kinds, labels)
```

```text
{'doc-a': 0.91, 'doc-c': 0.77} {'doc'} ['good', 'weak', 'good']
```

An `if` at the **end** filters items out; `a if c else b` at the **front** chooses a value for every item.

## Several loops

Loops read from left to right, as if they were nested. The usual case is flattening a list of lists:

```python
pages = [["a", "b"], ["c"], []]
print([word for page in pages for word in page])
```

```text
['a', 'b', 'c']
```

## Without the list

If you only pass the items on, leave the brackets out. The result is a **generator expression**: it hands over one item at a time and never stores them all.

```python
texts = ["Hello", "", "RAG"]
print(sum(len(text) for text in texts))
print(any(not text for text in texts), all(texts))
print(", ".join(text.lower() for text in texts if text))
```

```text
8
True False
hello, rag
```

`any` and `all` stop as soon as the answer is known.

## When not to

A comprehension is for **making a collection**. Use a plain loop when

- you only want an effect, such as printing or saving: `[print(x) for x in xs]` builds a useless list of `None`;
- there are three loops or two conditions, and the reader has to stop and decode it;
- a step can fail and you have to handle that.

If you need the same expression twice, name it with `:=`:

```python
raw = ["12", "x", "7"]
print([n for text in raw if text.isdigit() and (n := int(text)) > 5])
```

```text
[12, 7]
```
