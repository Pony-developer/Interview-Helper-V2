**FastAPI** перетворює функції на веб-API. Він читає підказки типів: вони перевіряють запити, перетворюють дані й навіть пишуть документацію.

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/hello/{name}")
def hello(name: str, excited: bool = False) -> dict[str, str]:
    return {"message": f"Hello, {name}{'!' if excited else '.'}"}
```

На своєму комп'ютері покладіть це в `main.py` і запустіть:

```bash
uv add "fastapi[standard]"
uv run fastapi dev
```

Відкрийте `http://127.0.0.1:8000/hello/Ada?excited=true`, а потім `/docs`: сторінку, створену з вашого коду, де можна спробувати кожен обробник.

У браузері сервера немає, тож приклади цього курсу надсилають запити просто застосунку, як це роблять тести:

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

Для `five` функцію навіть не викликали: FastAPI сам відповів 422 й описав помилку.

## Звідки береться параметр

- його ім'я є у шляху → зі шляху;
- це модель Pydantic → з тіла JSON;
- будь-який інший простий тип → з рядка запиту, `?plus=1`.

Параметр із типовим значенням необов'язковий. Додаткові правила пишуть в `Annotated`:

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

- Тип результату `-> Answer` теж перевіряється і **фільтрує** відповідь: поля, яких немає в `Answer`, як-от хеш пароля, ніколи не залишать сервера.
- `HTTPException` зупиняє функцію й надсилає помилку з цим статусом.

## Коди статусу

| Код | Значення |
| --- | --- |
| 200, 201, 204 | гаразд; створено; гаразд, тіло порожнє |
| 401, 403 | хто ви?; вам не можна |
| 404, 409 | не знайдено; суперечить наявному |
| 422 | дані не пройшли перевірку |
| 429 | забагато запитів |
| 500, 502, 504 | баг у нас; сервіс за нами впав; він був надто повільний |

Коли застосунок росте, діліть його: `APIRouter` у кожному модулі, з'єднані через `app.include_router(notes.router, prefix="/notes")`.
