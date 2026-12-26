Обробники ділять спільні речі: сесію бази даних, поточного користувача, клієнт моделі. У FastAPI функція, яка готує таку річ, — це **залежність**. Обробник оголошує, що вона йому потрібна, і FastAPI викликає її наперед.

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

Залежність має такі самі параметри, як обробник, може залежати від інших і виконується раз на запит. `Header()` перетворює `x_api_key` на заголовок `X-API-Key`.

## Із прибиранням

Залежність із `yield` працює як контекстний менеджер: те, що після `yield`, виконується, коли запит завершено, навіть після помилки.

```python
def get_session():
    session = Session(engine)
    try:
        yield session
    finally:
        session.close()
```

## Заміна в тестах

У цьому найбільша користь. Тест ставить підробку на місце справжньої моделі, нічого не підміняючи в модулях:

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

У звичайному проєкті простіший синхронний `TestClient(app)` із `fastapi.testclient`: `client.get("/ask")`, без `await`.

## Запуск і зупинка

Те, що дороге й спільне для всіх запитів, як-от пул з'єднань чи завантажена модель, створюють один раз, у функції **lifespan**:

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

## Власні помилки

Бізнес-код не має знати про HTTP. Нехай він кидає власні винятки, а ви перекладайте їх в одному місці:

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

Виняток, який ніхто не обробив, дає 500 без подробиць, а traceback іде в журнал. Не надсилайте клієнтам текст внутрішніх помилок: він може видати секрети.
