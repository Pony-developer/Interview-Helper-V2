An AI application mostly waits: for a model, a database, a search. While one request waits, the program could serve others. That's what **asyncio** does, in a single thread.

```python
import asyncio

async def ask(name, seconds):
    print("start", name)
    await asyncio.sleep(seconds)          # a stand-in for a network request
    print("done", name)
    return f"answer of {name}"

async def main():
    result = await ask("small", 0.01)
    print(result)

asyncio.run(main())
```

```text
start small
done small
answer of small
```

- `async def` makes a **coroutine function**. Calling it runs nothing: it returns a coroutine;
- `await` runs a coroutine and waits for its result; meanwhile the **event loop** may run something else;
- `asyncio.run(main())` starts the loop. A program does it once, at the top.

`await` works only inside `async def`. So an async function is called from async functions, all the way up to `main`.

## At the same time

Two `await`s in a row still run one after another. To overlap them, make **tasks**:

```python
import asyncio

async def ask(name, seconds):
    print("start", name)
    await asyncio.sleep(seconds)
    print("done", name)
    return name.upper()

async def main():
    async with asyncio.TaskGroup() as group:
        slow = group.create_task(ask("slow", 0.05))
        fast = group.create_task(ask("fast", 0.01))
    print(slow.result(), fast.result())

    print(await asyncio.gather(ask("a", 0.03), ask("b", 0.01)))

asyncio.run(main())
```

```text
start slow
start fast
done fast
done slow
SLOW FAST
start a
start b
done b
done a
['A', 'B']
```

Both requests start at once, and together take as long as the slowest one. The `TaskGroup` block ends when all its tasks are done. `gather` returns the results in the order of its arguments, not in the order of finishing.

## When something fails

If a task in a `TaskGroup` fails, the others are **cancelled**, and the errors come in an `ExceptionGroup`, caught with `except*`:

```python
import asyncio

async def step(name, seconds, error=None):
    try:
        await asyncio.sleep(seconds)
        if error:
            raise error
        return name
    except asyncio.CancelledError:
        print("cancelled", name)
        raise

async def main():
    try:
        async with asyncio.TaskGroup() as group:
            group.create_task(step("search", 0.5))
            group.create_task(step("model", 0.01, ValueError("bad prompt")))
    except* ValueError as errors:
        print("failed:", errors.exceptions)

    print(await asyncio.gather(step("a", 0), step("b", 0, ValueError("oops")), return_exceptions=True))

asyncio.run(main())
```

```text
cancelled search
failed: (ValueError('bad prompt'),)
['a', ValueError('oops')]
```

Use a group when the results are needed together, and `gather(..., return_exceptions=True)` when each one matters by itself.

## Don't block the loop

There's one thread. While your code computes something or calls an ordinary blocking function, **nothing else runs**: every user waits.

| Blocks everything | Use instead |
| --- | --- |
| `time.sleep(1)` | `await asyncio.sleep(1)` |
| `requests.get(url)` | `await client.get(url)` with `httpx.AsyncClient` |
| a synchronous library | `await asyncio.to_thread(function, argument)` |
| long computations | a separate process |

Forgetting `await` is the other classic mistake: `ask("a", 1)` alone does nothing, except for the warning "coroutine 'ask' was never awaited".
