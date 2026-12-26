Даним ззовні довіряти не можна: користувач надсилає текст замість числа, у файлі бракує поля, мовна модель поле вигадує. **Pydantic** перевіряє дані за класом із підказками типів, і на ньому побудовано FastAPI, LangChain і SDK багатьох постачальників моделей.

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

Текст `"7"` став числом, а дата — об'єктом `date`: Pydantic **перетворює** там, де це безпечно. (Змінне типове значення `[]` тут не проблема: кожен об'єкт отримує власну копію.)

## Усі помилки одразу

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

Кожна проблема має місце, тип для програм і повідомлення для людей. Місце вкладеного значення — це шлях, як-от `("items", 0, "price")`.

## Вкладені моделі та JSON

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

| Метод | Звідки → куди |
| --- | --- |
| `Model.model_validate(data)` | словник → об'єкт |
| `Model.model_validate_json(text)` | текст JSON → об'єкт |
| `obj.model_dump()` | об'єкт → словник |
| `obj.model_dump_json()` | об'єкт → текст JSON |
| `obj.model_copy(update={...})` | змінена копія; зміни не перевіряються |

У старішому коді трапляються назви з версії 1: `parse_obj`, `dict()`, `json()`.

## Налаштування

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

Типово невідомі поля мовчки **ігноруються**, тож одрук у назві лишиться непоміченим; `extra="forbid"` робить його помилкою. `strict=True` вимикає перетворення, `frozen=True` забороняє зміни.

Налаштування зі змінних середовища читає такий самий клас з окремого пакета `pydantic-settings`: тоді про відсутній ключ ви дізнаєтеся на старті програми, а не посеред запиту.

## На межах

Перевіряйте один раз, там, де дані входять у програму, і далі передавайте об'єкти. Усередині довіряйте типам.
