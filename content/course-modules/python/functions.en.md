```python
def estimate_tokens(text, chars_per_token=4):
    """Return a rough number of tokens in the text."""
    return max(1, len(text) // chars_per_token)

print(estimate_tokens("How are you today?"))
print(estimate_tokens("How are you today?", chars_per_token=3))
```

```text
4
6
```

The string under `def` is a **docstring**: editors and `help()` show it. A function without `return` returns `None`.

## Passing arguments

Arguments go by position or by name. Two marks in the signature say what is allowed: parameters before `/` are positional only, those after `*` are **keyword only**:

```python
def search(query, /, *, limit=5, rerank=False):
    return f"{query} limit={limit} rerank={rerank}"

print(search("vectors", rerank=True))
```

```text
vectors limit=5 rerank=True
```

`search("vectors", 5, True)` would be a `TypeError`. Make options keyword only: a reader of `search("vectors", rerank=True)` doesn't have to open the function to understand the call.

`*args` collects the extra positional arguments into a tuple, `**kwargs` the extra named ones into a dictionary. The same stars unpack them in a call:

```python
def call_model(prompt, **options):
    print(prompt, options)

defaults = {"temperature": 0.2, "max_tokens": 100}
call_model("Hi", **defaults, stop=["END"])
print(*["a", "b"], sep="-")
```

```text
Hi {'temperature': 0.2, 'max_tokens': 100, 'stop': ['END']}
a-b
```

## The trap of mutable defaults

A default value is created **once**, when `def` runs, and shared by all calls:

```python
def remember(message, history=[]):   # a bug
    history.append(message)
    return history

remember("first")
print(remember("second"))

def remember(message, history=None):
    history = [] if history is None else history
    history.append(message)
    return history

remember("first")
print(remember("second"))
```

```text
['first', 'second']
['second']
```

Never use a list, dictionary or set as a default. Use `None` and create the object inside.

## Functions are values

A function can be stored, passed and returned like a number. `lambda` makes a small nameless one:

```python
def apply(values, action):
    result = []
    for value in values:
        result.append(action(value))
    return result

print(apply(["a", "bb"], len))
print(apply([1, 2, 3], lambda x: x * 10))
```

```text
[1, 2]
[10, 20, 30]
```

## Where names live

Python looks a name up in the function, then in the functions around it, then in the module, then among the built-ins. Reading an outer name just works. Assigning creates a **local** name, unless you declare `global` or `nonlocal`:

```python
total = 0

def add(n):
    total = n      # a new local name
    return total

add(5)
print(total)
```

```text
0
```

Rather than change a global, return the result and let the caller keep it. And don't name a variable `list`, `id` or `type`: it hides the built-in one.
