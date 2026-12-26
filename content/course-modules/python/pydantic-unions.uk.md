Прості правила покривають підказки типів і `Field`. Для решти напишіть валідатор.

```python
from pydantic import BaseModel, ValidationError, field_validator, model_validator

class Booking(BaseModel):
    email: str
    start: int
    end: int

    @field_validator("email")
    @classmethod
    def normalize(cls, value):
        if "@" not in value:
            raise ValueError("not an email")
        return value.strip().lower()

    @model_validator(mode="after")
    def check_order(self):
        if self.end <= self.start:
            raise ValueError("end must be after start")
        return self

print(Booking(email=" Ada@Example.com ", start=9, end=10))
for data in [{"email": "ada", "start": 1, "end": 2}, {"email": "a@b", "start": 5, "end": 2}]:
    try:
        Booking(**data)
    except ValidationError as error:
        print(error.errors()[0]["loc"], error.errors()[0]["msg"])
```

```text
email='ada@example.com' start=9 end=10
('email',) Value error, not an email
() Value error, end must be after start
```

- `field_validator` отримує одне значення й **повертає** його, можливо зміненим. З `mode="before"` він бачить сире значення, до перетворення типу;
- `model_validator(mode="after")` бачить увесь об'єкт, тож може порівнювати поля. Він виконується, лише якщо самі поля правильні;
- кидайте `ValueError`, і Pydantic додасть його до свого списку.

## Одна з кількох форм

Крок агента — це або виклик інструмента, або остаточна відповідь. Їх розрізняє спільне поле з `Literal`, а з **дискримінатором** Pydantic перевіряє лише потрібну модель:

```python
from typing import Annotated, Literal
from pydantic import BaseModel, Field, TypeAdapter, ValidationError

class Search(BaseModel):
    kind: Literal["search"]
    query: str

class Finish(BaseModel):
    kind: Literal["finish"]
    answer: str

Step = Annotated[Search | Finish, Field(discriminator="kind")]
steps = TypeAdapter(list[Step])

for step in steps.validate_json('[{"kind": "search", "query": "GIL"}, {"kind": "finish", "answer": "Done"}]'):
    print(repr(step))
try:
    steps.validate_python([{"kind": "finish"}])
except ValidationError as error:
    print(error.errors()[0]["loc"], error.errors()[0]["type"])
```

```text
Search(kind='search', query='GIL')
Finish(kind='finish', answer='Done')
(0, 'finish', 'answer') missing
```

`TypeAdapter` перевіряє будь-який тип, не лише модель: тут це список.

## JSON Schema

Модель може описати себе у форматі **JSON Schema**, який API мовних моделей використовують для структурованих відповідей та інструментів:

```python
import json
from typing import Literal
from pydantic import BaseModel, Field

class Review(BaseModel):
    """The opinion of a customer."""
    mood: Literal["good", "bad"] = Field(description="Overall mood of the text")
    score: int = Field(ge=1, le=5)

print(json.dumps(Review.model_json_schema(), indent=2))
```

```text
{
  "description": "The opinion of a customer.",
  "properties": {
    "mood": {
      "description": "Overall mood of the text",
      "enum": [
        "good",
        "bad"
      ],
      "title": "Mood",
      "type": "string"
    },
    "score": {
      "maximum": 5,
      "minimum": 1,
      "title": "Score",
      "type": "integer"
    }
  },
  "required": [
    "mood",
    "score"
  ],
  "title": "Review",
  "type": "object"
}
```

Назви та описи читає мовна модель, тож вони є частиною промпту: `mood` з описом працює краще за `field1`.

## Робота з мовною моделлю

Звичайний цикл короткий:

1. надішліть схему разом із запитом;
2. перевірте відповідь: `Review.model_validate_json(text)`;
3. якщо виник `ValidationError`, поверніть моделі його повідомлення й попросіть виправити, раз чи двічі;
4. далі здайтеся контрольовано.

Валідація перевіряє **форму**. Цілком правильний рахунок може містити вигадану суму, тож перевіряйте те, що можете обчислити самі, як у попередній практиці. І ніколи не передавайте текст моделі в `eval`, SQL чи оболонку без суворих обмежень.
