Більшість класів у застосунку просто тримають дані. `@dataclass` пише нудну частину за вас: `__init__`, читабельний `__repr__` і порівняння за значенням.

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

Поля — це імена з анотаціями, і ті, що без типового значення, ідуть першими. Списку потрібен `default_factory`, який створює новий для кожного об'єкта. Під час виконання типи не перевіряються: `Document(42)` спрацює. Щоб перевіряти дані ззовні, є Pydantic, якому в цьому курсі присвячено окремий модуль.

## Параметри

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

- `frozen=True` забороняє зміни, тож об'єкт може бути ключем словника і його не зіпсувати випадково. `replace` створює змінену копію;
- `slots=True` заощаджує пам'ять і перетворює одрук у назві атрибута на помилку;
- `kw_only=True` робить виклики читабельними;
- `__post_init__` виконується після `__init__`, і це місце для перевірок.

## Перелічення

Коли значення — одне з кількох варіантів, дайте їм імена. Член `StrEnum` водночас є рядком, тож потрапляє в JSON як є:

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

Одрук на кшталт `Role.USR` одразу стане помилкою, а `"usr"` непомітно мандрував би програмою.

## Що обрати

| | Для чого |
| --- | --- |
| `dict` | дані з невідомими ключами, швидкий скрипт |
| `@dataclass` | дані всередині вашої програми |
| модель Pydantic | дані ззовні: запити, файли, відповіді моделі |
| `NamedTuple` | невеликий запис, який має працювати і як кортеж |
