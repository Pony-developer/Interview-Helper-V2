Short answers to the questions asked most often. On an interview, add an example from your own work to each.

## The language

**Is Python compiled or interpreted?** Both: source code is compiled to bytecode, which the interpreter runs. CPython also has an optional just-in-time compiler.

**Mutable and immutable types?** Numbers, strings, tuples, `frozenset` and `None` can't be changed; lists, dictionaries, sets and most objects can. Only hashable objects may be keys, and for the built-in types that means immutable ones.

**How are arguments passed?** By object reference: the function gets the same object under a new name. It can change a list you passed, but assigning to the parameter doesn't affect the caller.

**Shallow and deep copy?** `x.copy()` copies the outer container and shares what's inside; `copy.deepcopy(x)` copies everything.

**List or tuple?** A list is a changing sequence of similar items, a tuple is a fixed record; it can be a key.

**How does a dictionary work?** It's a hash table: the hash of the key gives the place, `==` resolves collisions. Access takes O(1) on average; the order of insertion is kept.

## Functions and objects

**What is a decorator?** A function that takes a function and returns one, usually a wrapper. `@d` means `f = d(f)`. Name `functools.wraps`.

**Iterator, iterable, generator?** An iterable gives an iterator, an iterator gives items through `next`, and a generator is an iterator written as a function with `yield`. Name an example: streaming the answer of a model.

**What does `with` do?** Calls `__enter__` and then `__exit__` in any case, so files, locks and transactions are always closed.

**`@classmethod` and `@staticmethod`?** The first gets the class and is used for alternative constructors; the second gets nothing and is just a function inside a class.

**What is the MRO?** The order in which Python looks for a method among the parents. `super()` follows it.

**Dataclass or Pydantic?** A dataclass holds data inside the program; Pydantic checks data that comes from outside.

## Concurrency

**What is the GIL?** A lock that lets one thread at a time run Python code in the usual CPython. For waiting take threads or asyncio, for computations processes. Mention that Python 3.14 officially supports a separate build without the GIL.

**When asyncio, when threads?** asyncio when there are many connections and the libraries are async; threads when the libraries are synchronous.

**What happens if you call blocking code in `async def`?** The event loop stops, and all requests wait. `asyncio.to_thread` helps.

## In practice

**How do you find out why a program is slow?** Measure first: `cProfile` or py-spy for the whole program, `timeit` for a small piece. Then look for the wrong data structure, repeated queries to a database and needless copies.

**How do you find a memory leak?** `tracemalloc` compares two snapshots. The usual causes are global caches without a limit and lists that only grow.

**How do you manage dependencies?** A virtual environment per project, `pyproject.toml`, a lock file in Git, for example with uv.

**How do you test code that calls an LLM?** The logic with a fake model on each commit, and the quality of answers with evaluations on a set of questions.
