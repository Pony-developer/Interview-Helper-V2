Besides asyncio, Python has threads and processes. The choice depends on what your program is busy with.

- **I/O-bound** work waits: network, disk, database.
- **CPU-bound** work computes: parsing, image processing, a model on the processor.

## The GIL

In the usual build of CPython a **global interpreter lock** lets only one thread run Python code at a time. So threads don't make pure Python computations faster. They still help with waiting, because the lock is released during I/O; and NumPy, PyTorch and other libraries in C release it during heavy computations.

Since Python 3.14 there's also an officially supported **free-threaded** build, without the GIL, where threads do run in parallel. It's a separate, optional build; single-threaded code is somewhat slower in it, and some libraries don't support it yet.

## One interface for pools

```python
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

def download(url: str) -> bytes: ...          # waits
def count_words(path: str) -> int: ...        # computes

if __name__ == "__main__":
    with ThreadPoolExecutor(max_workers=20) as pool:
        pages = list(pool.map(download, urls))

    with ProcessPoolExecutor() as pool:
        counts = list(pool.map(count_words, paths, chunksize=100))
```

(Practices in this course run in your browser, where Python can't start threads and processes, so try this one on your computer.)

Each **process** has its own interpreter, memory and GIL, so all cores work. The price: a process starts slowly, and arguments and results are copied through pickling. Give it large pieces of work, not a million tiny ones. The `if __name__ == "__main__":` line is required: a new process may import your file again.

## Sharing data

Threads share memory, and that's where bugs come from:

```python
import threading

lock = threading.Lock()
total = 0

def add(amount):
    global total
    with lock:                 # without it, two threads may read the same old value
        total += amount
```

`total += amount` reads, adds and writes. Another thread can run in between, and one change is lost. The GIL doesn't prevent it. The best cure is not to share: return results, or pass them through `queue.Queue`.

## Mixing with asyncio

A synchronous library in an async program goes to a thread, a heavy computation to a process:

```python
import asyncio

async def handle(path, pool):
    text = await asyncio.to_thread(read_pdf, path)          # a blocking library
    loop = asyncio.get_running_loop()
    return await loop.run_in_executor(pool, analyze, text)  # a ProcessPoolExecutor
```

## What to take

| The work | Take |
| --- | --- |
| thousands of requests, streaming, a web server | asyncio |
| some waiting, and the libraries are synchronous | threads |
| heavy computation in Python | processes |
| arithmetic on arrays | NumPy or PyTorch, no pool needed |
| many computers, retries, schedules | a task queue such as Celery |

First measure: often the slow part is one bad query, and then no parallelism is needed at all.
