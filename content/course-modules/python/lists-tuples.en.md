A **list** is an ordered, changeable sequence:

```python
messages = ["hi", "how are you?"]
messages.append("bye")          # one item at the end
messages.extend(["a", "b"])     # several items
messages.insert(0, "start")     # before position 0: moves all the others
last = messages.pop()           # removes and returns the last item
messages.remove("a")            # removes the first equal item
print(messages, last, len(messages))
print("bye" in messages, messages.index("bye"), messages[-2:])
```

```text
['start', 'hi', 'how are you?', 'bye'] b 4
True 3 ['how are you?', 'bye']
```

`append` and `pop()` at the end are fast. At the front, everything has to move, so for a queue use `collections.deque` with `appendleft` and `popleft`.

## Sorting

`sorted(x)` returns a new list; `x.sort()` changes the list and returns `None`. `key` is a function that says what to compare:

```python
results = [("doc-b", 0.71), ("doc-a", 0.93), ("doc-c", 0.71)]
print(sorted(results, key=lambda r: r[1], reverse=True))
print(sorted(results, key=lambda r: (-r[1], r[0])))
print(max(results, key=lambda r: r[1]))
```

```text
[('doc-a', 0.93), ('doc-b', 0.71), ('doc-c', 0.71)]
[('doc-a', 0.93), ('doc-b', 0.71), ('doc-c', 0.71)]
('doc-a', 0.93)
```

A tuple as the key sorts by its first part, then by the second. Sorting is **stable**: equal items keep their order.

## Copies

`b = a` gives a second name to the same list. `a.copy()` or `a[:]` makes a new outer list, but the items inside are still shared: the copy is **shallow**.

```python
import copy

chat = [{"role": "user", "text": "Hi"}]
shallow = chat.copy()
deep = copy.deepcopy(chat)
chat[0]["text"] = "Changed"
print(shallow[0]["text"], deep[0]["text"])

grid = [[0] * 2] * 2     # the same row twice
grid[0][0] = 1
print(grid)
```

```text
Changed Hi
[[1, 0], [1, 0]]
```

A function that receives a list receives the original. If it changes the list, the caller sees it. Return a new list instead, unless changing it is the purpose of the function.

## Tuples

A **tuple** can't be changed. Use it for a fixed group of values that belong together, such as a pair of a name and a score:

```python
point = 3, 4                    # the parentheses are optional
x, y = point
first, *middle, last = [1, 2, 3, 4, 5]
single = (1,)                   # the comma makes the tuple
print(x + y, first, middle, last, single)
```

```text
7 1 [2, 3, 4] 5 (1,)
```

A function that returns several values returns a tuple: `return answer, tokens`. When the parts need names, a dataclass is better; you'll meet it in the module on classes.
