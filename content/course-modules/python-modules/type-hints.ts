import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const MODELS_CHECKS = py`
class Echo:
    name = "echo"
    def complete(self, prompt: str) -> str:
        return f"You said: {prompt}"

class Broken:
    name = "broken"
    def complete(self, prompt: str) -> str:
        raise TimeoutError("no answer")

class Silent:
    name = "silent"
    def complete(self, prompt: str) -> str:
        return "   "

print(isinstance(Echo(), Model), isinstance("text", Model), Model in Echo.__mro__)
print(first_answer([Broken(), Silent(), Echo()], "Hi"))
print(first_answer([Broken(), Silent()], "Hi"))
print(first_answer([], "Hi"))

results = [
    first_answer([Echo()], "Hi"),
    first_answer([Broken()], "Hi"),
]
for result in results:
    print(describe(result))

hints = get_type_hints(first_answer)
print(hints["return"] == Answer | Failure, hints["prompt"].__name__)
print([sorted(get_type_hints(c)) for c in (Answer, Failure)])
`;

const REGISTRY_CHECKS = py`
def search(query: str, limit: int = 5) -> list[str]:
    """Search the documents."""

def set_mode(mode: Literal["fast", "careful"], debug: bool) -> None:
    """Change how the agent works."""

def tag(names: list[str], score: float | None = None) -> None:
    """Tag a document."""

for function in (search, set_mode, tag):
    print(json.dumps(tool_schema(function)))

def bad(value: bytes): ...
def untyped(value): ...

for function in (bad, untyped):
    try:
        tool_schema(function)
    except TypeError as error:
        print("TypeError:", error)
`;

export const typeHintsModule: ModuleDef = {
  slug: "type-hints",
  title: L("Type hints", "Підказки типів"),
  slides: [
    lecture("type-hints-basics", L("Type hints and type checkers", "Підказки типів і засоби перевірки")),
    lecture("advanced-types", L("Protocols, generics and precise types", "Протоколи, узагальнення й точні типи")),
    pyPractice({
      slug: "models-protocol",
      title: L("Practice: Any model that fits", "Практика: Будь-яка модель, що підходить"),
      starter: py`from collections.abc import Iterable
from dataclasses import dataclass
from typing import Literal, Protocol, get_type_hints, runtime_checkable

# TODO: a protocol with name: str and complete(prompt: str) -> str
class Model:
    pass

@dataclass
class Answer:
    kind: Literal["answer"]
    model: str
    text: str

@dataclass
class Failure:
    kind: Literal["failure"]
    tried: list[str]

def first_answer(models, prompt):
    """Ask the models one after another until one gives a text."""
    # TODO: annotate the function and write it
    return None

def describe(result):
    # TODO: "echo: You said: Hi" for an answer, "nobody answered, tried: broken" for a failure
    return str(result)

# ---- Checks: don't change the code below ----${MODELS_CHECKS}`,
      solution: py`from collections.abc import Iterable
from dataclasses import dataclass
from typing import Literal, Protocol, get_type_hints, runtime_checkable

@runtime_checkable
class Model(Protocol):
    name: str

    def complete(self, prompt: str) -> str: ...

@dataclass
class Answer:
    kind: Literal["answer"]
    model: str
    text: str

@dataclass
class Failure:
    kind: Literal["failure"]
    tried: list[str]

def first_answer(models: Iterable[Model], prompt: str) -> Answer | Failure:
    """Ask the models one after another until one gives a text."""
    tried = []
    for model in models:
        tried.append(model.name)
        try:
            text = model.complete(prompt)
        except TimeoutError:
            continue
        if text.strip():
            return Answer("answer", model.name, text)
    return Failure("failure", tried)

def describe(result: Answer | Failure) -> str:
    if result.kind == "answer":
        return f"{result.model}: {result.text}"
    return f"nobody answered, tried: {', '.join(result.tried)}"

# ---- Checks: don't change the code below ----${MODELS_CHECKS}`,
      expectedOutput: "True False False\nAnswer(kind='answer', model='echo', text='You said: Hi')\nFailure(kind='failure', tried=['broken', 'silent'])\nFailure(kind='failure', tried=[])\necho: You said: Hi\nnobody answered, tried: broken\nTrue str\n[['kind', 'model', 'text'], ['kind', 'tried']]\n",
    }),
    pyPractice({
      slug: "tool-schema",
      title: L("Practice: A tool's schema from its type hints", "Практика: Схема інструмента з підказок типів"),
      starter: py`import inspect
import json
from types import NoneType, UnionType
from typing import Literal, get_args, get_origin, get_type_hints

BASIC = {str: "string", int: "integer", float: "number", bool: "boolean"}

def type_schema(hint):
    """The JSON Schema of one type."""
    if hint in BASIC:
        return {"type": BASIC[hint]}
    # TODO: list[...], Literal[...], X | None
    return {}

def tool_schema(function):
    """The description of a function that a model needs to call it."""
    # TODO: use get_type_hints(function) and inspect.signature(function).parameters
    return {"name": function.__name__}

# ---- Checks: don't change the code below ----${REGISTRY_CHECKS}`,
      solution: py`import inspect
import json
from types import NoneType, UnionType
from typing import Literal, get_args, get_origin, get_type_hints

BASIC = {str: "string", int: "integer", float: "number", bool: "boolean"}

def type_schema(hint):
    """The JSON Schema of one type."""
    if hint in BASIC:
        return {"type": BASIC[hint]}
    if get_origin(hint) is list:
        return {"type": "array", "items": type_schema(get_args(hint)[0])}
    if get_origin(hint) is Literal:
        return {"enum": list(get_args(hint))}
    if isinstance(hint, UnionType):
        return {"anyOf": [type_schema(part) for part in get_args(hint)]}
    if hint is NoneType:
        return {"type": "null"}
    raise TypeError(f"unsupported type: {hint.__name__}")

def tool_schema(function):
    """The description of a function that a model needs to call it."""
    hints = get_type_hints(function)
    properties, required = {}, []
    for name, parameter in inspect.signature(function).parameters.items():
        if name not in hints:
            raise TypeError(f"no type hint: {name}")
        properties[name] = type_schema(hints[name])
        if parameter.default is inspect.Parameter.empty:
            required.append(name)
    return {
        "name": function.__name__,
        "description": inspect.getdoc(function),
        "parameters": {"type": "object", "properties": properties, "required": required},
    }

# ---- Checks: don't change the code below ----${REGISTRY_CHECKS}`,
      expectedOutput: "{\"name\": \"search\", \"description\": \"Search the documents.\", \"parameters\": {\"type\": \"object\", \"properties\": {\"query\": {\"type\": \"string\"}, \"limit\": {\"type\": \"integer\"}}, \"required\": [\"query\"]}}\n{\"name\": \"set_mode\", \"description\": \"Change how the agent works.\", \"parameters\": {\"type\": \"object\", \"properties\": {\"mode\": {\"enum\": [\"fast\", \"careful\"]}, \"debug\": {\"type\": \"boolean\"}}, \"required\": [\"mode\", \"debug\"]}}\n{\"name\": \"tag\", \"description\": \"Tag a document.\", \"parameters\": {\"type\": \"object\", \"properties\": {\"names\": {\"type\": \"array\", \"items\": {\"type\": \"string\"}}, \"score\": {\"anyOf\": [{\"type\": \"number\"}, {\"type\": \"null\"}]}}, \"required\": [\"names\"]}}\nTypeError: unsupported type: bytes\nTypeError: no type hint: value\n",
    }),
    quiz("type-hints-quiz", L("Quiz: Type hints", "Квіз: Підказки типів"), [
      q(
        "runtime",
        L("`def double(n: int): return n * 2`. What does `double(\"ab\")` do?", "`def double(n: int): return n * 2`. Що зробить `double(\"ab\")`?"),
        [L("Raises a TypeError", "Кине TypeError"), L("Returns `\"abab\"`", "Поверне `\"abab\"`"), L("Returns `None`", "Поверне `None`"), L("Prints a warning", "Виведе попередження")],
        "b",
        L("Python doesn't check the hints when it runs. A type checker or your editor reports the mistake before that", "Під час виконання Python підказок не перевіряє. Про помилку раніше скаже засіб перевірки типів або редактор"),
      ),
      q(
        "optional",
        L("What does `def find(id: int) -> User | None` tell the caller?", "Що `def find(id: int) -> User | None` каже тому, хто викликає?"),
        [
          L("The argument may be left out", "Аргумент можна пропустити"),
          L("The result must be checked for None", "Результат треба перевірити на None"),
          L("The function never fails", "Функція ніколи не падає"),
          L("The result is always None", "Результат завжди None"),
        ],
        "b",
        L("After `if user is None: return` a checker knows that below it `user` is a `User`. That's narrowing", "Після `if user is None: return` засіб перевірки знає, що нижче `user` — це `User`. Це звуження типу"),
      ),
      q(
        "any-object",
        L("How do `Any` and `object` differ for a type checker?", "Чим для засобу перевірки типів відрізняються `Any` та `object`?"),
        [
          L("They are the same", "Нічим"),
          L("`object` accepts only class instances", "`object` приймає лише екземпляри класів"),
          L("`Any` turns checks off; `object` allows almost nothing", "`Any` вимикає перевірку, а `object` майже нічого не дозволяє"),
          L("`Any` works only for arguments", "`Any` працює лише для аргументів"),
        ],
        "c",
        L("Both accept every value, but with `object` you must narrow the type, by `isinstance`, before you use it", "Обидва приймають будь-яке значення, але з `object` тип спершу треба звузити, наприклад через `isinstance`"),
      ),
      q(
        "protocol",
        L("What must a class do to match a `Protocol`?", "Що має зробити клас, щоб відповідати `Protocol`?"),
        [
          L("Inherit from it", "Успадкувати його"),
          L("Register itself", "Зареєструватися"),
          L("Have the described methods and attributes", "Мати описані методи й атрибути"),
          L("Use `@dataclass`", "Використати `@dataclass`"),
        ],
        "c",
        L("It's duck typing that a checker can verify: a class from another library matches without knowing about your protocol", "Це качина типізація, яку можна перевірити: клас з іншої бібліотеки підійде, навіть не знаючи про ваш протокол"),
      ),
      q(
        "parameter-types",
        L("A function only loops over its argument once. Which hint suits it best?", "Функція лише раз проходить свій аргумент циклом. Яка підказка найкраща?"),
        [L("`list[str]`", "`list[str]`"), L("`Iterable[str]`", "`Iterable[str]`"), L("`Any`", "`Any`"), L("`tuple[str]`", "`tuple[str]`")],
        "b",
        L("Accept the most general type you can work with: then lists, sets, generators and files all fit. For results be precise", "Приймайте найзагальніший тип, з яким можете працювати: тоді підійдуть списки, множини, генератори й файли. А в результатах будьте точними"),
      ),
      q(
        "typed-dict",
        L("What is a value of a `TypedDict` type when the program runs?", "Чим є значення типу `TypedDict` під час виконання?"),
        [L("A plain `dict`", "Звичайним `dict`"), L("A dataclass", "Об'єктом dataclass"), L("A validated object", "Перевіреним об'єктом"), L("A named tuple", "Іменованим кортежем")],
        "a",
        L("It only describes the keys for the checker, and nothing is validated. For data from outside use Pydantic", "Він лише описує ключі для засобу перевірки, і нічого не валідується. Для даних ззовні є Pydantic"),
      ),
    ]),
  ],
};
