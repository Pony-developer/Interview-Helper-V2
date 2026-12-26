Type hints and `Field` cover simple rules. For the others write a validator.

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

- `field_validator` gets one value and **returns** it, possibly changed. With `mode="before"` it sees the raw value, before the type conversion;
- `model_validator(mode="after")` sees the whole object, so it can compare fields. It runs only if the fields themselves are fine;
- raise `ValueError`, and Pydantic adds it to its list.

## One of several shapes

An agent's step is either a tool call or a final answer. A common field with `Literal` tells them apart, and with a **discriminator** Pydantic checks only the right model:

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

`TypeAdapter` validates any type, not just a model: here, a list.

## JSON Schema

A model can describe itself in **JSON Schema**, the format that model APIs use for structured output and tools:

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

The names and descriptions are read by the model, so they're a part of the prompt: `mood` with a description works better than `field1`.

## Working with a language model

The usual loop is short:

1. send the schema with the request;
2. validate the answer: `Review.model_validate_json(text)`;
3. if there's a `ValidationError`, send its message back and ask to fix it, once or twice;
4. then give up in a controlled way.

Validation checks the **form**. A perfectly valid invoice may still contain an invented total, so check what you can compute yourself, as in the previous practice. And never pass a model's text to `eval`, SQL or a shell without strict limits.
