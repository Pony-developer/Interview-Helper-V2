A function with `yield` is a **generator function**. Calling it runs nothing; it returns a generator. Each `next()` runs the body up to the next `yield`, hands over the value, and freezes the function with all its variables.

```python
def countdown(n):
    print("start")
    while n > 0:
        yield n
        n -= 1
    print("end")

g = countdown(2)
print("created")
print(next(g))
for n in g:
    print(n)
```

```text
created
start
2
1
end
```

You write an ordinary loop and get an iterator, without a class and without a list in memory.

## Pipelines

Generators connect like pipes. Each stage takes items from the previous one, one at a time:

```python
def read(lines):
    for line in lines:
        yield line.strip()

def questions(lines):
    for line in lines:
        if line.endswith("?"):
            yield line

def numbered(lines):
    for i, line in enumerate(lines, start=1):
        yield f"{i}. {line}"

log = ["What is RAG?\n", "Thanks!\n", "What is a token?\n"]
for line in numbered(questions(read(log))):
    print(line)
```

```text
1. What is RAG?
2. What is a token?
```

Replace the list with an open 20 GB file, and the program still needs only one line of memory at a time.

## Streaming

This is also how a chat shows an answer word by word. The model sends pieces, each layer passes them on, and nobody waits for the end:

```python
def fake_model(prompt):
    for word in ["Tokens", " are", " pieces", " of", " text."]:
        yield word

def with_total(stream):
    total = 0
    for piece in stream:
        total += len(piece)
        yield piece
    yield f" [{total} characters]"

print("".join(with_total(fake_model("What are tokens?"))))
```

```text
Tokens are pieces of text. [26 characters]
```

Real libraries give you such a stream to loop over. In the module on asyncio you'll meet its asynchronous version, `async for`.

## yield from, return and cleanup

`yield from other` yields everything from another iterable; it's the natural way to walk a tree:

```python
def flatten(items):
    for item in items:
        if isinstance(item, list):
            yield from flatten(item)
        else:
            yield item

print(list(flatten([1, [2, [3, 4]], 5])))
```

```text
[1, 2, 3, 4, 5]
```

`return` ends a generator early. If a generator opens a file or a connection, use `with` or `try/finally` inside it: the cleanup also runs when the consumer stops halfway and the generator is closed.

## List or generator?

Return a **list** when the caller needs the length, an index or several passes. Yield when there may be a lot of data, when it arrives gradually, or when the caller may stop early.
