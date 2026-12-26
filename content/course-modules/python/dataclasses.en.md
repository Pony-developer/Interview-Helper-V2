Most classes in an application simply hold data. `@dataclass` writes the boring part for you: `__init__`, a readable `__repr__` and comparison by value.

```python
from dataclasses import dataclass, field

@dataclass
class Document:
    title: str
    text: str = ""
    tags: list[str] = field(default_factory=list)

    @property
    def words(self):
        return len(self.text.split())

a = Document("Intro", "Vectors are lists of numbers")
b = Document("Intro", "Vectors are lists of numbers")
a.tags.append("math")
print(a)
print(a.words, a == b, b.tags)
```

```text
Document(title='Intro', text='Vectors are lists of numbers', tags=['math'])
5 False []
```

The fields are the annotated names, and those without a default go first. A list needs `default_factory`, which makes a new one for each object. The types aren't checked when the program runs: `Document(42)` works. To check data from outside, use Pydantic, which has its own module in this course.

## Options

```python
from dataclasses import asdict, dataclass, replace

@dataclass(frozen=True, slots=True, kw_only=True)
class Settings:
    model: str
    temperature: float = 0.2

    def __post_init__(self):
        if not 0 <= self.temperature <= 2:
            raise ValueError(f"temperature out of range: {self.temperature}")

base = Settings(model="small")
warm = replace(base, temperature=0.9)
print(asdict(warm), len({base, warm, Settings(model="small")}))
try:
    base.model = "large"
except AttributeError as error:
    print(type(error).__name__)
```

```text
{'model': 'small', 'temperature': 0.9} 2
FrozenInstanceError
```

- `frozen=True` forbids changes, so the object can be a dictionary key and can't be broken by accident. `replace` makes a changed copy;
- `slots=True` saves memory and turns a misspelled attribute into an error;
- `kw_only=True` makes calls readable;
- `__post_init__` runs after `__init__` and is the place for checks.

## Enums

When a value is one of a few options, give them names. A `StrEnum` member is also a string, so it goes into JSON as it is:

```python
import json
from enum import StrEnum

class Role(StrEnum):
    USER = "user"
    ASSISTANT = "assistant"

print(Role("user") is Role.USER, Role.USER == "user", list(Role))
print(json.dumps({"role": Role.ASSISTANT}))
try:
    Role("robot")
except ValueError as error:
    print(error)
```

```text
True True [<Role.USER: 'user'>, <Role.ASSISTANT: 'assistant'>]
{"role": "assistant"}
'robot' is not a valid Role
```

A typo such as `Role.USR` is an error at once, while `"usr"` would travel through the program unnoticed.

## Which one to take

| | Good for |
| --- | --- |
| `dict` | data with unknown keys, a quick script |
| `@dataclass` | data inside your program |
| Pydantic model | data from outside: requests, files, answers of a model |
| `NamedTuple` | a small record that must also work as a tuple |
