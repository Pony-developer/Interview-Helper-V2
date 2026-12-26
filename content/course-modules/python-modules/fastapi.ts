import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const NOTES_CHECKS = py`
async def main():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        async def call(method, path, **options):
            response = await client.request(method, path, **options)
            body = response.json() if response.content else ""
            if response.status_code == 422:
                body = [error["loc"] for error in body["detail"]]
            print(method, path, "->", response.status_code, body)

        await call("POST", "/notes", json={"text": "Read about RAG", "tags": ["ai", "todo"]})
        await call("POST", "/notes", json={"text": "Buy milk"})
        await call("POST", "/notes", json={"text": "Try pgvector", "tags": ["ai"]})
        await call("POST", "/notes", json={"text": "", "tags": "ai"})
        await call("GET", "/notes")
        await call("GET", "/notes?tag=ai&limit=1")
        await call("GET", "/notes?limit=0")
        await call("GET", "/notes/2")
        await call("DELETE", "/notes/2")
        await call("GET", "/notes/2")
        await call("DELETE", "/notes/2")
        await call("GET", "/notes/two")
        await call("POST", "/notes", json={"text": "A new one"})

asyncio.run(main())
`;

const CHAT_CHECKS = py`
class FakeModel:
    async def stream(self, prompt):
        if prompt == "sleep":
            raise TimeoutError
        for piece in ["You", " said: ", prompt]:
            yield piece

async def main():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        ada = {"Authorization": "Bearer key-ada"}
        cases = [
            ("/chat", {}, "Hi"),
            ("/chat", {"Authorization": "Bearer wrong"}, "Hi"),
            ("/chat", ada, "Hi"),
            ("/chat", ada, ""),
            ("/chat", ada, "sleep"),
            ("/chat/stream", {}, "Hi"),
            ("/chat/stream", ada, "Hi"),
        ]
        for path, headers, prompt in cases:
            response = await client.post(path, headers=headers, json={"prompt": prompt})
            kind = response.headers["content-type"].split(";")[0]
            if response.status_code == 422:
                print(path, 422, response.json()["detail"][0]["loc"])
            else:
                print(path, response.status_code, kind, repr(response.text))

app.dependency_overrides[get_model] = FakeModel
asyncio.run(main())
`;

export const fastapiModule: ModuleDef = {
  slug: "fastapi",
  title: L("FastAPI: a web API", "FastAPI: веб-API"),
  slides: [
    lecture("fastapi-basics", L("Paths, parameters and models", "Шляхи, параметри та моделі")),
    pyPractice({
      slug: "notes-api",
      title: L("Practice: An API for notes", "Практика: API для нотаток"),
      starter: py`import asyncio
from itertools import count
from typing import Annotated

import httpx
from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field

app = FastAPI()
ids = count(1)
notes = {}

class NewNote(BaseModel):
    text: str = Field(min_length=1)
    tags: list[str] = []

class Note(NewNote):
    id: int

@app.post("/notes", status_code=201)
def create_note(new: NewNote) -> Note:
    # TODO: give the note the next id and keep it in \`notes\`
    return Note(id=0, **new.model_dump())

# TODO: GET /notes with the parameters tag and limit
# TODO: GET /notes/{note_id} and DELETE /notes/{note_id}

# ---- Checks: don't change the code below ----${NOTES_CHECKS}`,
      solution: py`import asyncio
from itertools import count
from typing import Annotated

import httpx
from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field

app = FastAPI()
ids = count(1)
notes = {}

class NewNote(BaseModel):
    text: str = Field(min_length=1)
    tags: list[str] = []

class Note(NewNote):
    id: int

@app.post("/notes", status_code=201)
def create_note(new: NewNote) -> Note:
    note = Note(id=next(ids), **new.model_dump())
    notes[note.id] = note
    return note

@app.get("/notes")
def list_notes(tag: str | None = None, limit: Annotated[int, Query(ge=1, le=100)] = 10) -> list[Note]:
    found = [note for note in notes.values() if tag is None or tag in note.tags]
    return found[:limit]

@app.get("/notes/{note_id}")
def get_note(note_id: int) -> Note:
    if note_id not in notes:
        raise HTTPException(404, "note not found")
    return notes[note_id]

@app.delete("/notes/{note_id}", status_code=204)
def delete_note(note_id: int) -> None:
    if notes.pop(note_id, None) is None:
        raise HTTPException(404, "note not found")

# ---- Checks: don't change the code below ----${NOTES_CHECKS}`,
      expectedOutput: "POST /notes -> 201 {'text': 'Read about RAG', 'tags': ['ai', 'todo'], 'id': 1}\nPOST /notes -> 201 {'text': 'Buy milk', 'tags': [], 'id': 2}\nPOST /notes -> 201 {'text': 'Try pgvector', 'tags': ['ai'], 'id': 3}\nPOST /notes -> 422 [['body', 'text'], ['body', 'tags']]\nGET /notes -> 200 [{'text': 'Read about RAG', 'tags': ['ai', 'todo'], 'id': 1}, {'text': 'Buy milk', 'tags': [], 'id': 2}, {'text': 'Try pgvector', 'tags': ['ai'], 'id': 3}]\nGET /notes?tag=ai&limit=1 -> 200 [{'text': 'Read about RAG', 'tags': ['ai', 'todo'], 'id': 1}]\nGET /notes?limit=0 -> 422 [['query', 'limit']]\nGET /notes/2 -> 200 {'text': 'Buy milk', 'tags': [], 'id': 2}\nDELETE /notes/2 -> 204 \nGET /notes/2 -> 404 {'detail': 'note not found'}\nDELETE /notes/2 -> 404 {'detail': 'note not found'}\nGET /notes/two -> 422 [['path', 'note_id']]\nPOST /notes -> 201 {'text': 'A new one', 'tags': [], 'id': 4}\n",
    }),
    lecture("fastapi-dependencies", L("Dependencies, errors and startup", "Залежності, помилки та запуск")),
    lecture("fastapi-streaming", L("Async, streaming and deployment", "Асинхронність, стримінг і розгортання")),
    pyPractice({
      slug: "chat-api",
      title: L("Practice: A chat API that streams", "Практика: API чату зі стримінгом"),
      starter: py`import asyncio
from typing import Annotated

import httpx
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

app = FastAPI()
USERS = {"key-ada": "ada", "key-bob": "bob"}

class ChatRequest(BaseModel):
    prompt: str = Field(min_length=1)

class ChatAnswer(BaseModel):
    user: str
    text: str

def get_model():
    """The real model. The checks replace this dependency with a fake one."""
    raise RuntimeError("no real model here")

def current_user(authorization: Annotated[str | None, Header()] = None) -> str:
    # TODO: "Bearer key-ada" -> "ada", otherwise 401 "invalid key"
    return "nobody"

@app.post("/chat")
async def chat(request: ChatRequest) -> ChatAnswer:
    # TODO: ask for the user and the model with Depends, join the pieces of model.stream(prompt)
    # TODO: TimeoutError -> 504 "the model is too slow"
    return ChatAnswer(user="nobody", text=request.prompt)

# TODO: POST /chat/stream sends every piece as an event

# ---- Checks: don't change the code below ----${CHAT_CHECKS}`,
      solution: py`import asyncio
from typing import Annotated

import httpx
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

app = FastAPI()
USERS = {"key-ada": "ada", "key-bob": "bob"}

class ChatRequest(BaseModel):
    prompt: str = Field(min_length=1)

class ChatAnswer(BaseModel):
    user: str
    text: str

def get_model():
    """The real model. The checks replace this dependency with a fake one."""
    raise RuntimeError("no real model here")

def current_user(authorization: Annotated[str | None, Header()] = None) -> str:
    key = (authorization or "").removeprefix("Bearer ")
    if key not in USERS:
        raise HTTPException(401, "invalid key")
    return USERS[key]

User = Annotated[str, Depends(current_user)]
Model = Annotated[object, Depends(get_model)]

@app.post("/chat")
async def chat(request: ChatRequest, user: User, model: Model) -> ChatAnswer:
    try:
        pieces = [piece async for piece in model.stream(request.prompt)]
    except TimeoutError:
        raise HTTPException(504, "the model is too slow")
    return ChatAnswer(user=user, text="".join(pieces))

@app.post("/chat/stream")
async def chat_stream(request: ChatRequest, user: User, model: Model) -> StreamingResponse:
    async def events():
        async for piece in model.stream(request.prompt):
            yield f"data: {piece}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(events(), media_type="text/event-stream")

# ---- Checks: don't change the code below ----${CHAT_CHECKS}`,
      expectedOutput: "/chat 401 application/json '{\"detail\":\"invalid key\"}'\n/chat 401 application/json '{\"detail\":\"invalid key\"}'\n/chat 200 application/json '{\"user\":\"ada\",\"text\":\"You said: Hi\"}'\n/chat 422 ['body', 'prompt']\n/chat 504 application/json '{\"detail\":\"the model is too slow\"}'\n/chat/stream 401 application/json '{\"detail\":\"invalid key\"}'\n/chat/stream 200 text/event-stream 'data: You\\n\\ndata:  said: \\n\\ndata: Hi\\n\\ndata: [DONE]\\n\\n'\n",
    }),
    quiz("fastapi-quiz", L("Quiz: FastAPI", "Квіз: FastAPI"), [
      q(
        "parameter-source",
        L("`@app.put(\"/notes/{id}\")`, `def update(id: int, note: Note, draft: bool = False)`, where `Note` is a Pydantic model. Where does each parameter come from?", "`@app.put(\"/notes/{id}\")`, `def update(id: int, note: Note, draft: bool = False)`, де `Note` — модель Pydantic. Звідки береться кожен параметр?"),
        [
          L("All from the body", "Усі з тіла"),
          L("Path, body, query string", "Шлях, тіло, рядок запиту"),
          L("Path, query string, header", "Шлях, рядок запиту, заголовок"),
          L("Query string, body, path", "Рядок запиту, тіло, шлях"),
        ],
        "b",
        L("A name in the path is a path parameter, a model comes from the body, and other simple types from the query string", "Ім'я у шляху — параметр шляху, модель береться з тіла, а інші прості типи — з рядка запиту"),
      ),
      q(
        "422",
        L("A client sends `{\"limit\": \"many\"}` where an `int` is declared. What happens?", "Клієнт надсилає `{\"limit\": \"many\"}` там, де оголошено `int`. Що станеться?"),
        [
          L("Your function gets the string", "Ваша функція отримає рядок"),
          L("The client gets 422, your function isn't called", "Клієнт отримає 422, вашу функцію не викличуть"),
          L("The client gets 500", "Клієнт отримає 500"),
          L("The value becomes 0", "Значення стане 0"),
        ],
        "b",
        L("Pydantic checks the request first, and the answer lists every wrong field with its place", "Спершу запит перевіряє Pydantic, і відповідь перелічує всі хибні поля з їхнім місцем"),
      ),
      q(
        "def-async",
        L("Your endpoint calls a slow **synchronous** library. How should you declare it?", "Ваш обробник викликає повільну **синхронну** бібліотеку. Як його оголосити?"),
        [L("`async def`, call it directly", "`async def` і прямий виклик"), L("`def`", "`def`"), L("It makes no difference", "Різниці немає"), L("As a generator", "Як генератор")],
        "b",
        L("FastAPI runs a plain `def` in a pool of threads. In `async def` a blocking call stops the event loop for all users", "Звичайний `def` FastAPI виконує в пулі потоків. В `async def` блокувальний виклик зупиняє цикл подій для всіх користувачів"),
      ),
      q(
        "depends",
        L("What do you gain from `Depends(get_model)` over a global `model`?", "Що дає `Depends(get_model)` порівняно з глобальною `model`?"),
        [
          L("The model answers faster", "Модель відповідає швидше"),
          L("A test can replace it with a fake", "Тест може замінити її підставною"),
          L("The requests are encrypted", "Запити шифруються"),
          L("The model is loaded twice", "Модель завантажується двічі"),
        ],
        "b",
        L("`app.dependency_overrides[get_model] = ...` does it for the whole app. Dependencies also share code such as checking a key", "Це робить `app.dependency_overrides[get_model] = ...` для всього застосунку. А ще залежності дають спільний код, як-от перевірку ключа"),
      ),
      q(
        "lifespan",
        L("Where should a large model or a pool of connections be created?", "Де створювати велику модель або пул з'єднань?"),
        [
          L("In every endpoint", "У кожному обробнику"),
          L("In the lifespan function", "У функції lifespan"),
          L("In a Pydantic validator", "У валідаторі Pydantic"),
          L("In the response model", "У моделі відповіді"),
        ],
        "b",
        L("The part before `yield` runs once before the first request, and the part after it at shutdown", "Частина до `yield` виконується один раз перед першим запитом, а частина після — під час зупинки"),
      ),
      q(
        "stream-error",
        L("The model fails in the middle of a streamed answer. Why can't you return status 500?", "Модель падає посеред стримінгу відповіді. Чому не можна повернути статус 500?"),
        [
          L("The status was sent before the first piece", "Статус надіслано ще до першого шматка"),
          L("Streams have no status", "Потоки не мають статусу"),
          L("FastAPI hides all errors", "FastAPI ховає всі помилки"),
          L("The browser forbids it", "Це забороняє браузер"),
        ],
        "a",
        L("So send an error event inside the stream, and let the client show it", "Тож надішліть подію про помилку в самому потоці, а клієнт її покаже"),
      ),
    ]),
  ],
};
