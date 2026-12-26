FastAPI is asynchronous inside, but it accepts both kinds of functions. The choice matters:

| Your endpoint | Declare |
| --- | --- |
| awaits async libraries (`httpx.AsyncClient`, asyncpg) | `async def` |
| calls blocking libraries (`requests`, a sync SDK) | `def`: it runs in a pool of threads |
| computes for a long time | hand it to a process or a task queue |

The worst mix is `async def` with a blocking call inside: while it waits, the server answers **nobody**.

## Streaming

A long answer of a model should appear as it's written. `StreamingResponse` sends what a generator yields:

```python
import asyncio
from collections.abc import AsyncIterator

import httpx
from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()

async def fake_model(prompt: str) -> AsyncIterator[str]:
    for word in ["Tokens", "are", "pieces"]:
        await asyncio.sleep(0)
        yield word

@app.get("/stream")
async def stream(q: str) -> StreamingResponse:
    async def events() -> AsyncIterator[str]:
        async for word in fake_model(q):
            yield f"data: {word}\n\n"
        yield "data: [DONE]\n\n"
    return StreamingResponse(events(), media_type="text/event-stream")

async def main():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        async with client.stream("GET", "/stream", params={"q": "What are tokens?"}) as response:
            print(response.headers["content-type"])
            async for line in response.aiter_lines():
                if line:
                    print(line)

asyncio.run(main())
```

```text
text/event-stream; charset=utf-8
data: Tokens
data: are
data: pieces
data: [DONE]
```

This format is **server-sent events**: `data: ...` and an empty line. The browser reads it with `EventSource` or `fetch`. A piece of text with a line break would break the format, so real APIs send JSON in `data`.

Newer versions of FastAPI do the formatting for you: declare `response_class=EventSourceResponse` (from `fastapi.sse`), `yield` objects from the endpoint, and each one becomes an event with JSON:

```python
import asyncio
from collections.abc import AsyncIterable

import httpx
from fastapi import FastAPI
from fastapi.sse import EventSourceResponse
from pydantic import BaseModel

app = FastAPI()

class Piece(BaseModel):
    text: str

@app.get("/stream", response_class=EventSourceResponse)
async def stream() -> AsyncIterable[Piece]:
    for word in ["Hello\n", "world"]:
        yield Piece(text=word)

async def main():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        print((await client.get("/stream")).text.strip())

asyncio.run(main())
```

```text
data: {"text":"Hello\n"}

data: {"text":"world"}
```

The status code goes out **before** the first piece, so an error in the middle can't become a 500. Send it as an event, and let the page show it.

## After the response

`BackgroundTasks` runs something small when the answer has been sent, such as writing a log. It lives in the same process and is lost if the server restarts. For anything important or long use a task queue.

## To production

```dockerfile
FROM python:3.14-slim
COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev --no-install-project
COPY . .
RUN uv sync --locked --no-dev
CMD ["uv", "run", "--no-sync", "fastapi", "run", "--workers", "4"]
```

- The dependencies are installed before the code is copied, so Docker caches that layer.
- `fastapi run` starts the server without auto-reload; each **worker** is a separate process with its own memory. So keep nothing important in global variables: use a database or Redis.
- Add `/health` for the platform, timeouts for every outside call, limits per user, and logs with a request id.

A proxy such as Nginx may collect a stream and send it in one piece: turn buffering off for such paths.
