**FastAPI** turns functions into a web API. It reads the type hints: they check the requests, convert the data and even write the documentation.

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/hello/{name}")
def hello(name: str, excited: bool = False) -> dict[str, str]:
    return {"message": f"Hello, {name}{'!' if excited else '.'}"}
```

On your computer, put this into `main.py` and run it:

```bash
uv add "fastapi[standard]"
uv run fastapi dev
```

Open `http://127.0.0.1:8000/hello/Ada?excited=true`, and then `/docs`: a page made from your code, where every endpoint can be tried.

In the browser there's no server, so the examples in this course send requests straight to the app, as tests do:

```python
import asyncio
import httpx
from fastapi import FastAPI

app = FastAPI()

@app.get("/square/{number}")
def square(number: int, plus: int = 0) -> dict[str, int]:
    return {"result": number * number + plus}

async def main():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        for path in ["/square/5", "/square/5?plus=1", "/square/five", "/cube/5"]:
            response = await client.get(path)
            print(response.status_code, response.text[:70])

asyncio.run(main())
```

```text
200 {"result":25}
200 {"result":26}
422 {"detail":[{"type":"int_parsing","loc":["path","number"],"msg":"Input 
404 {"detail":"Not Found"}
```

The function wasn't even called for `five`: FastAPI answered 422 by itself and described the mistake.

## Where a parameter comes from

- its name is in the path → from the path;
- it's a Pydantic model → from the JSON body;
- any other simple type → from the query string, `?plus=1`.

A parameter with a default value is optional. Extra rules go into `Annotated`:

```python
import asyncio
from typing import Annotated, Literal

import httpx
from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field

app = FastAPI()

class Question(BaseModel):
    text: str = Field(min_length=1, max_length=1000)
    model: Literal["small", "large"] = "small"

class Answer(BaseModel):
    text: str
    cost: float

@app.post("/ask", status_code=201)
def ask(question: Question, samples: Annotated[int, Query(ge=1, le=5)] = 1) -> Answer:
    if "secret" in question.text:
        raise HTTPException(status_code=403, detail="I won't tell")
    return Answer(text=f"{question.model}: {question.text.upper()}", cost=0.01 * samples)

async def main():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        for path, body in [
            ("/ask?samples=3", {"text": "hi"}),
            ("/ask", {"text": "the secret"}),
            ("/ask?samples=9", {"text": "", "model": "huge"}),
        ]:
            response = await client.post(path, json=body)
            data = response.json()
            if response.status_code == 422:
                data = [error["loc"] for error in data["detail"]]
            print(response.status_code, data)

asyncio.run(main())
```

```text
201 {'text': 'small: HI', 'cost': 0.03}
403 {'detail': "I won't tell"}
422 [['query', 'samples'], ['body', 'text'], ['body', 'model']]
```

- The return type `-> Answer` is checked as well, and **filters** the result: fields that aren't in `Answer`, such as a password hash, never leave the server.
- `HTTPException` stops the function and sends an error with this status.

## Status codes

| Code | Meaning |
| --- | --- |
| 200, 201, 204 | fine; created; fine, with an empty body |
| 401, 403 | who are you?; you may not |
| 404, 409 | not found; conflicts with what exists |
| 422 | the data didn't pass the check |
| 429 | too many requests |
| 500, 502, 504 | a bug here; a service behind us failed; it was too slow |

As the app grows, split it: an `APIRouter` in each module, joined with `app.include_router(notes.router, prefix="/notes")`.
