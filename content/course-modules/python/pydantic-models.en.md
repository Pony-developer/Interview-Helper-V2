Data from outside can't be trusted: a user sends text instead of a number, a file misses a field, a language model invents one. **Pydantic** checks data against a class with type hints, and FastAPI, LangChain and the SDKs of many model providers are built on it.

```python
from datetime import date
from pydantic import BaseModel, Field

class Document(BaseModel):
    id: int
    title: str = Field(min_length=1, max_length=100)
    tags: list[str] = []
    published: date | None = None

doc = Document.model_validate({"id": "7", "title": "Intro", "published": "2026-03-01"})
print(doc)
print(doc.id + 1, doc.published.year)
```

```text
id=7 title='Intro' tags=[] published=datetime.date(2026, 3, 1)
8 2026
```

The text `"7"` became a number and the date a `date`: Pydantic **converts** where it's safe. (A mutable default like `[]` is fine here: every object gets its own copy.)

## All errors at once

```python
from pydantic import BaseModel, Field, ValidationError

class Settings(BaseModel):
    model: str
    temperature: float = Field(default=0.2, ge=0, le=2)
    max_tokens: int = Field(gt=0)

try:
    Settings(temperature=3, max_tokens="many")
except ValidationError as error:
    for problem in error.errors():
        print(problem["loc"], problem["type"], "|", problem["msg"])
```

```text
('model',) missing | Field required
('temperature',) less_than_equal | Input should be less than or equal to 2
('max_tokens',) int_parsing | Input should be a valid integer, unable to parse string as an integer
```

Each problem has a place, a type for programs and a message for people. The place of a nested value is a path, such as `("items", 0, "price")`.

## Nested models and JSON

```python
from pydantic import BaseModel

class Source(BaseModel):
    title: str
    page: int

class Answer(BaseModel):
    text: str
    sources: list[Source]

raw = '{"text": "A token is a piece of text.", "sources": [{"title": "Intro", "page": 3}]}'
answer = Answer.model_validate_json(raw)
print(answer.sources[0].title)
print(answer.model_dump(exclude={"text"}))
print(answer.model_dump_json())
```

```text
Intro
{'sources': [{'title': 'Intro', 'page': 3}]}
{"text":"A token is a piece of text.","sources":[{"title":"Intro","page":3}]}
```

| Method | From → to |
| --- | --- |
| `Model.model_validate(data)` | dictionary → object |
| `Model.model_validate_json(text)` | JSON text → object |
| `obj.model_dump()` | object → dictionary |
| `obj.model_dump_json()` | object → JSON text |
| `obj.model_copy(update={...})` | a changed copy; the changes aren't checked |

In older code you'll see the names from version 1: `parse_obj`, `dict()`, `json()`.

## Configuration

```python
from pydantic import BaseModel, ConfigDict, ValidationError

class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True, strict=True)
    limit: int

for data in [{"limit": 5}, {"limit": "5"}, {"limit": 5, "limt": 6}]:
    try:
        print(Strict(**data))
    except ValidationError as error:
        print(error.errors()[0]["type"])
```

```text
limit=5
int_type
extra_forbidden
```

By default unknown fields are silently **ignored**, so a misspelled name goes unnoticed; `extra="forbid"` makes it an error. `strict=True` switches conversions off, `frozen=True` forbids changes.

Settings from environment variables are read by the same kind of class in the separate package `pydantic-settings`: a missing key is then reported when the program starts, not in the middle of a request.

## At the borders

Validate once, where data enters the program, and pass the objects on. Inside, trust the types.
