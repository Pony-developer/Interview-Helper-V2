## Conditions

```python
tokens = 5200

if tokens > 8000:
    size = "too long"
elif tokens > 4000:
    size = "long"
else:
    size = "fine"

print(size, "| in range:", 1000 < tokens <= 8000)
print("cheap" if tokens < 1000 else "not cheap")
```

```text
long | in range: True
not cheap
```

Comparisons can be chained, as in mathematics. The one-line form `a if condition else b` is an expression, so it fits inside an assignment or a call.

## What counts as false

`False`, `None`, zero and every **empty** container (`""`, `[]`, `{}`, `set()`) are falsy; everything else is truthy. So `if items:` means "if the list isn't empty".

`and` and `or` return one of their operands, not necessarily a `bool`:

```python
print("" or "anonymous", 0 or 10, "a" and "b")
```

```text
anonymous 10 b
```

`value or default` is short, but it also replaces a perfectly good `0` or `""`. When those are allowed, write `default if value is None else value`.

## for goes over values

Python's `for` walks through the items of anything iterable. You rarely need an index; when you do, ask `enumerate` for it. `zip` walks through several sequences together:

```python
models = ["small", "medium", "large"]
prices = [1, 3, 15]

for i, model in enumerate(models, start=1):
    print(i, model)

for model, price in zip(models, prices, strict=True):
    print(model, "costs", price)

print(list(range(3)), list(range(2, 10, 3)))
```

```text
1 small
2 medium
3 large
small costs 1
medium costs 3
large costs 15
[0, 1, 2] [2, 5, 8]
```

Without `strict=True`, `zip` silently stops at the shortest sequence, which can hide lost data.

## while, break, continue, else

`while` repeats as long as its condition holds; `break` leaves a loop, `continue` goes to the next step. A loop may have an `else` branch that runs only if there was no `break`:

```python
for attempt in range(1, 4):
    answer = "error" if attempt < 3 else "ok"
    if answer == "ok":
        print("Succeeded on attempt", attempt)
        break
else:
    print("Gave up")
```

```text
Succeeded on attempt 3
```

## match

`match` compares a value with **patterns** and takes the first that fits. It can look inside a list or a dictionary and name its parts:

```python
def describe(event):
    match event:
        case {"type": "text", "text": text}:
            return f"text: {text}"
        case {"type": "tool", "name": name, "args": [first, *_]}:
            return f"{name} starts with {first}"
        case str() | int():
            return "a plain value"
        case _:
            return "something else"

print(describe({"type": "text", "text": "Hi", "id": 7}))
print(describe({"type": "tool", "name": "add", "args": [2, 3]}))
print(describe(42), "|", describe(None))
```

```text
text: Hi
add starts with 2
a plain value | something else
```

A dictionary pattern ignores extra keys, `*_` takes the rest of a list, and a branch can have a condition: `case [x] if x > 0`. A bare name in a pattern **captures** the value; it doesn't compare with a variable of that name.
