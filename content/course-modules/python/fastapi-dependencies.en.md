Endpoints share things: a database session, the current user, a client of a model. In FastAPI a function that prepares such a thing is a **dependency**. The endpoint declares that it needs it, and FastAPI calls it before.

```python
import asyncio
from typing import Annotated

import httpx
from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()

def current_user(x_api_key: Annotated[str | None, Header()] = None) -> str:
    users = {"k-1": "ada"}
    if x_api_key not in users:
        raise HTTPException(401, "invalid key")
    return users[x_api_key]

User = Annotated[str, Depends(current_user)]

@app.get("/me")
def me(user: User) -> dict[str, str]:
    return {"user": user}

async def main():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        for headers in [{}, {"X-API-Key": "k-1"}]:
            response = await client.get("/me", headers=headers)
            print(response.status_code, response.json())

asyncio.run(main())
```

```text
401 {'detail': 'invalid key'}
200 {'user': 'ada'}
```

A dependency has the same kinds of parameters as an endpoint, may depend on others, and runs once per request. `Header()` turns `x_api_key` into the header `X-API-Key`.

## With cleanup

A dependency with `yield` works like a context manager: what's after `yield` runs when the request is over, even after an error.

```python
def get_session():
    session = Session(engine)
    try:
        yield session
    finally:
        session.close()
```

## Replaced in tests

This is the greatest profit. A test puts a fake in place of the real model, without patching anything:

```python
import asyncio
from typing import Annotated

import httpx
from fastapi import Depends, FastAPI

app = FastAPI()

def get_model():
    raise RuntimeError("would call a paid API")

@app.get("/ask")
async def ask(q: str, model: Annotated[object, Depends(get_model)]) -> str:
    return await model(q)

async def fake_model(prompt):
    return f"fake answer to {prompt}"

async def test_ask():
    app.dependency_overrides[get_model] = lambda: fake_model
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/ask", params={"q": "2 + 2?"})
    assert response.json() == "fake answer to 2 + 2?"
    app.dependency_overrides.clear()

asyncio.run(test_ask())
print("passed")
```

```text
passed
```

In an ordinary project the synchronous `TestClient(app)` from `fastapi.testclient` is simpler: `client.get("/ask")`, without `await`.

## Startup and shutdown

What's expensive and common to all requests, such as a pool of connections or a loaded model, is created once, in the **lifespan** function:

```python
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI, Request

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http = httpx.AsyncClient(timeout=30)      # before the first request
    yield
    await app.state.http.aclose()                       # when the server stops

app = FastAPI(lifespan=lifespan)

def get_http(request: Request) -> httpx.AsyncClient:
    return request.app.state.http
```

## Your own errors

Business code shouldn't know about HTTP. Let it raise its own exceptions, and translate them in one place:

```python
import asyncio

import httpx
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

class OutOfCredits(Exception):
    pass

app = FastAPI()

@app.exception_handler(OutOfCredits)
async def out_of_credits(request: Request, error: OutOfCredits) -> JSONResponse:
    return JSONResponse({"detail": "no credits left"}, status_code=402)

@app.post("/generate")
def generate() -> str:
    raise OutOfCredits

async def main():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/generate")
        print(response.status_code, response.json())

asyncio.run(main())
```

```text
402 {'detail': 'no credits left'}
```

An exception nobody handles gives 500 without details, and the traceback goes to the log. Don't send the text of internal errors to clients: it may reveal secrets.
