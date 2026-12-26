Усередині FastAPI асинхронний, але приймає функції обох видів. Вибір має значення:

| Ваш обробник | Оголошуйте |
| --- | --- |
| чекає на асинхронні бібліотеки (`httpx.AsyncClient`, asyncpg) | `async def` |
| викликає блокувальні бібліотеки (`requests`, синхронний SDK) | `def`: він виконується в пулі потоків |
| довго обчислює | передайте роботу процесу або черзі задач |

Найгірше поєднання — `async def` із блокувальним викликом усередині: доки він чекає, сервер не відповідає **нікому**.

## Стримінг

Довга відповідь моделі має з'являтися, доки пишеться. `StreamingResponse` надсилає те, що віддає генератор:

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

Цей формат — **server-sent events**: `data: ...` і порожній рядок. Браузер читає його через `EventSource` або `fetch`. Шматок тексту з переносом рядка зламав би формат, тож справжні API надсилають у `data` JSON.

Новіші версії FastAPI форматують самі: оголосіть `response_class=EventSourceResponse` (з `fastapi.sse`), віддавайте з обробника об'єкти через `yield`, і кожен стане подією з JSON:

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

Код статусу надсилається **до** першого шматка, тож помилка посередині не може стати 500. Надішліть її як подію, і нехай сторінка її покаже.

## Після відповіді

`BackgroundTasks` виконує щось невелике, коли відповідь уже надіслано, наприклад запис у журнал. Ця задача живе в тому самому процесі й губиться, якщо сервер перезапуститься. Для всього важливого чи довгого беріть чергу задач.

## У продакшн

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

- Залежності встановлюються до копіювання коду, тож Docker кешує цей шар.
- `fastapi run` запускає сервер без автоперезавантаження; кожен **worker** — окремий процес із власною пам'яттю. Тож не тримайте нічого важливого в глобальних змінних: беріть базу даних або Redis.
- Додайте `/health` для платформи, тайм-аути для кожного зовнішнього виклику, ліміти на користувача та журнали з ідентифікатором запиту.

Проксі, як-от Nginx, може накопичити потік і надіслати його одним шматком: для таких шляхів вимкніть буферизацію.
