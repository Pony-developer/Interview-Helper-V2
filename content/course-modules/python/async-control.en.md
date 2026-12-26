Starting a thousand requests at once is easy. A real program must also limit them, give up in time and clean up.

## Limits

A model API allows so many requests at a time. A **semaphore** has a fixed number of places; who comes later waits:

```python
import asyncio

async def main():
    semaphore = asyncio.Semaphore(2)

    async def ask(n):
        async with semaphore:
            print("start", n)
            await asyncio.sleep(0.1 * n)
            print("done", n)

    async with asyncio.TaskGroup() as group:
        for n in (1, 2, 3):
            group.create_task(ask(n))

asyncio.run(main())
```

```text
start 1
start 2
done 1
start 3
done 2
done 3
```

The third request starts only after the first has finished.

## Timeouts

Never wait without a limit. `asyncio.timeout` cancels what's inside and raises `TimeoutError`:

```python
import asyncio

async def slow_model():
    try:
        await asyncio.sleep(10)
        return "a wise answer"
    finally:
        print("connection closed")

async def main():
    try:
        async with asyncio.timeout(0.05):
            print(await slow_model())
    except TimeoutError:
        print("too slow, using the cache")

asyncio.run(main())
```

```text
connection closed
too slow, using the cache
```

**Cancellation** is an exception, `CancelledError`, raised at the current `await`. So `finally` and `async with` clean up as usual. If you catch it, raise it again. It isn't a subclass of `Exception`, so `except Exception` doesn't swallow it.

A server cancels a request when the user closes the page. That's your chance to stop a costly generation.

## Streams

A function with `async def` and `yield` is an **asynchronous generator**, read with `async for`. This is how answers of models arrive:

```python
import asyncio
from contextlib import aclosing

async def stream(text):
    try:
        for word in text.split():
            await asyncio.sleep(0.001)
            yield word
    finally:
        print("closed")

async def main():
    async with aclosing(stream("Tokens are pieces of text")) as words:
        async for word in words:
            print(word)
            if word == "are":
                break

asyncio.run(main())
```

```text
Tokens
are
closed
```

If you may leave the loop early, wrap the stream in `aclosing`: it closes the generator at once, while without it the connection stays open for an unknown time.

## Queues

A queue connects tasks that produce work with tasks that do it. The size limit slows down a producer that is too fast:

```python
import asyncio

async def main():
    queue = asyncio.Queue(maxsize=2)
    results = []

    async def worker():
        while (document := await queue.get()) is not None:
            await asyncio.sleep(0.001)
            results.append(document.upper())

    async with asyncio.TaskGroup() as group:
        group.create_task(worker())
        for document in ["a", "b", "c", "d"]:
            await queue.put(document)
        await queue.put(None)               # no more work
    print(results)

asyncio.run(main())
```

```text
['A', 'B', 'C', 'D']
```

For work that must survive a restart, use a real queue: a database table or a message broker.

## Shared data

Between two `await`s nobody interrupts you, so `counter += 1` is safe. But `value = counter; await save(value); counter = value + 1` isn't: another task may run during the `await`. Protect such places with `asyncio.Lock`.
