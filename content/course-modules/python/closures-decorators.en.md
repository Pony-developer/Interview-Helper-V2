Functions are ordinary objects: you can pass them, return them and create them inside other functions. An inner function remembers the variables around it; this is a **closure**.

```python
def make_counter():
    count = 0
    def increment():
        nonlocal count
        count += 1
        return count
    return increment

first, second = make_counter(), make_counter()
print(first(), first(), second())
```

```text
1 2 1
```

`nonlocal` is needed because the function **assigns** to an outer variable; for reading it isn't. A closure keeps the variable, not a copy of its value, which causes a famous surprise in loops:

```python
print([f() for f in [lambda: i for i in range(3)]])
print([f() for f in [lambda i=i: i for i in range(3)]])
```

```text
[2, 2, 2]
[0, 1, 2]
```

## A decorator

A **decorator** takes a function and returns another one, usually a wrapper that does something before and after. `@timed` above a function means `ask = timed(ask)`:

```python
import functools

def logged(function):
    @functools.wraps(function)
    def wrapper(*args, **kwargs):
        print("->", function.__name__, args, kwargs)
        result = function(*args, **kwargs)
        print("<-", result)
        return result
    return wrapper

@logged
def ask(prompt, *, model="small"):
    """Ask the model."""
    return f"{model} says hi"

ask("Hello", model="large")
print(ask.__name__, ask.__doc__)
```

```text
-> ask ('Hello',) {'model': 'large'}
<- large says hi
ask Ask the model.
```

`*args, **kwargs` pass on any arguments, and don't forget to **return the result**. `functools.wraps` copies the name and the docstring; without it, every decorated function would be called `wrapper`.

## A decorator with arguments

`@retry(times=3)` is one more level: a function that returns a decorator.

```python
import functools

def tagged(tag):
    def decorator(function):
        @functools.wraps(function)
        def wrapper(*args, **kwargs):
            return f"<{tag}>{function(*args, **kwargs)}</{tag}>"
        return wrapper
    return decorator

@tagged("b")
@tagged("i")
def greet(name):
    return f"Hi, {name}"

print(greet("Ada"))
```

```text
<b><i>Hi, Ada</i></b>
```

The decorator nearest to the function is applied first.

A decorator may also simply **register** a function and return it unchanged. Frameworks do so: `@app.get("/")` in FastAPI adds the function to a table of routes, and agent libraries collect tools this way:

```python
TOOLS = {}

def tool(function):
    TOOLS[function.__name__] = function
    return function

@tool
def add(a, b):
    """Add two numbers."""
    return a + b

name, arguments = "add", {"a": 2, "b": 3}
print(TOOLS[name](**arguments), TOOLS[name].__doc__)
```

```text
5 Add two numbers.
```

## Ready-made ones

```python
import functools

@functools.cache
def embed(text):
    print("computing", text)
    return [len(text), text.count(" ")]

embed("one two")
print(embed("one two"), embed.cache_info().hits)

ask_large = functools.partial(print, "large:", sep=" ")
ask_large("hello")
```

```text
computing one two
[7, 1] 1
large: hello
```

`cache` remembers results by arguments, so these must be hashable, and the function must depend on nothing else. In a program that runs for long, use `lru_cache(maxsize=1000)`: `cache` never forgets anything. `partial` fixes some arguments in advance.
