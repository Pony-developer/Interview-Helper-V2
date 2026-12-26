A **dictionary** maps keys to values and finds a value by its key in constant time, however many there are. JSON objects become dictionaries, so in AI work you'll meet them everywhere.

```python
usage = {"input": 1200, "output": 300}
usage["cached"] = 800                 # add or replace
print(usage["input"], usage.get("images"), usage.get("images", 0))
print("output" in usage, len(usage))

for kind, tokens in usage.items():
    print(f"{kind}: {tokens}")

removed = usage.pop("cached")
print(removed, list(usage), sum(usage.values()))
```

```text
1200 None 0
True 3
input: 1200
output: 300
cached: 800
800 ['input', 'output'] 1500
```

`usage["images"]` would raise a `KeyError`. Use square brackets when the key must be there, so that a mistake is loud, and `get` when it may be missing. A dictionary keeps the order in which keys were added.

`|` merges two dictionaries; the right one wins:

```python
defaults = {"temperature": 0.2, "top_p": 1}
print(defaults | {"temperature": 0.9})
```

```text
{'temperature': 0.9, 'top_p': 1}
```

## Counting and grouping

Two helpers from `collections` replace the usual "is the key there yet?":

```python
from collections import Counter, defaultdict

words = "the cat and the dog and the bird".split()
counts = Counter(words)
print(counts["the"], counts["fish"], counts.most_common(2))

by_length = defaultdict(list)
for word in words:
    by_length[len(word)].append(word)
print(dict(by_length))
```

```text
3 0 [('the', 3), ('and', 2)]
{3: ['the', 'cat', 'and', 'the', 'dog', 'and', 'the'], 4: ['bird']}
```

Be careful: merely **reading** a missing key of a `defaultdict` adds it. Use `.get()` or `in` when you only want to look.

## Sets

A **set** holds unique items without order. It answers two questions quickly: "have I seen this?" and "what do these groups have in common?".

```python
liked = {"doc-1", "doc-2", "doc-3"}
found = {"doc-2", "doc-3", "doc-9"}
print(sorted(liked & found), sorted(liked - found), len(liked | found))
print({"doc-2"} <= found, len(set([1, 1, 2])))
```

```text
['doc-2', 'doc-3'] ['doc-1'] 4
True 2
```

`{}` is an empty **dictionary**; an empty set is `set()`. The order of a set may change from run to run, so sort it before you print it or compare texts. To drop duplicates and keep the order, use `list(dict.fromkeys(items))`.

## What can be a key

Dictionary keys and set items must be **hashable**. Numbers, strings and tuples of them are; lists, dictionaries and sets aren't, because they can change. To cache by several values, use a tuple: `cache[(model, prompt)]`.

| You need | Take |
| --- | --- |
| order, duplicates, access by position | `list` |
| a small fixed record | `tuple` or a dataclass |
| a value by its key | `dict` |
| uniqueness, a fast `in` | `set` |
| a queue | `collections.deque` |
