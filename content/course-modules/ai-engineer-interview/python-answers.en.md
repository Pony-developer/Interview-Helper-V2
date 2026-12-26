Python is asked about in almost every interview, and the questions are repeated from company to company. Cover the answers with your hand, say your own aloud, and only then compare.

## Values and names

**What's the difference between `is` and `==`?** `==` compares values, `is` checks whether it's the same object. `is` is needed for `None` and for special marks, and not for numbers and strings: sometimes it works for them by accident, because Python reuses small numbers.

**What will happen if the default value is a list?** It's created once, when the function is defined, and is common to all the calls. So `None` is written in the signature, and the list is created inside.

**What's the difference between a shallow and a deep copy?** `dict(d)` or `copy.copy` copies only the outer layer, and the inner lists remain common. `copy.deepcopy` copies everything, but slowly.

```python
def add(item, items=[]):
    items.append(item)
    return items

print(add(1), add(2))
print([f() for f in [lambda: n for n in range(3)]], [f() for f in [lambda n=n: n for n in range(3)]])
settings = {"model": {"name": "big"}}
copy = dict(settings)
copy["model"]["name"] = "small"
print(settings)
```

```text
[1, 2] [1, 2]
[2, 2, 2] [0, 1, 2]
{'model': {'name': 'small'}}
```

**Why are both lists in the first line the same?** It's one list, and by the time of printing it already has two elements. **And why are there three twos in the second line?** The function remembers the name `n` and not its value, and looks at it when called. This is called late binding.

## Collections

**Which is faster, looking in a list or in a set?** In a set, on average O(1) against O(n), because an element is found by its hash. So the elements must be hashable, that is, usually immutable.

**What's a generator for?** It gives values one at a time and doesn't keep them all in memory: convenient for large files and streamed answers. But it can be gone through only **once**.

**How do a list and a tuple differ, apart from the brackets?** A tuple is immutable, so it can be a key of a dictionary. By meaning, a list is "many of the same", and a tuple is "a record of several fields".

## Functions and classes

**What's a decorator?** A function that takes a function and returns another one, usually wrapped: with retries, a log, or a cache. `functools.wraps` keeps the name and the description.

**What does `with` do?** It guarantees that the ending will be performed even in case of an exception: a file is closed, a lock is released, a span is recorded.

**When is a dataclass enough, and when is Pydantic needed?** A dataclass simply stores fields. Pydantic also **checks** and converts them, so it stands at the borders of the program: requests, settings, a model's answers.

## Concurrency

This is asked of AI engineers especially often, since most of the time is spent waiting for the model.

**What's the GIL?** A lock because of which only one thread executes Python code at a time in an ordinary build. While waiting for the network it's released, and so are many NumPy operations. There's also a build without the GIL, supported officially since Python 3.14, but it has to be chosen separately, and not all libraries are ready for it.

**When do you use `asyncio`, threads, or processes?** Waiting for the network with thousands of requests: `asyncio`. A blocking library: threads. Heavy calculations in Python itself: processes.

**100 requests to a model have to be sent. How?** With `asyncio.gather` or `TaskGroup`, but with a **semaphore**, so as not to exceed the limit, a timeout for each, and retries with pauses. If you've mentioned only `gather`, wait for the question about the limits.

**What will `time.sleep(5)` do inside `async def`?** Stop the whole event loop: all the other requests will be waiting too. `await asyncio.sleep(5)` is needed.

## Quality

**How do you test code which calls a model?** I pass the client as an argument and put a scripted one in its place in tests. I check the logic with it, and the quality of the answers separately, on a set of cases.

**What's wrong with `except:`?** It catches everything, even an interruption by the user and a typo in a name. Catch specific exceptions, and those you don't know how to handle let through.
