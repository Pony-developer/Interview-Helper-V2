import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const FENCE = "`" + "``";

const INVOICE_CHECKS = py`
good = """Here is the invoice you asked for:
${FENCE}json
{"number": "INV-7", "currency": "eur", "total": "30.50",
 "items": [{"name": "Tokens", "price": "10.25", "quantity": 2}, {"name": "Support", "price": 10}]}
${FENCE}
Anything else?"""
invoice = parse_invoice(good)
print(invoice.number, invoice.currency, invoice.total, len(invoice.items))
print(invoice.model_dump_json())

answers = [
    '{"number": "INV-8", "currency": "EUR", "total": 99, "items": [{"name": "Tokens", "price": 10}]}',
    '{"number": "", "currency": "XYZ", "items": [{"name": "Tokens", "price": -1, "quantity": "two"}]}',
    '{"number": "INV-9", "currency": "USD", "total": 0, "items": []}',
    "Sorry, I can't read this document.",
]
for answer in answers:
    try:
        parse_invoice(answer)
    except InvoiceError as error:
        print("---")
        print(error)
`;

const TOOLS_CHECKS = py`
answers = [
    '{"tool": "search", "query": "python asyncio", "limit": 3}',
    '{"tool": "calculate", "expression": "2 * (3 + 4)"}',
    '{"tool": "finish", "answer": "It is 14."}',
    '{"tool": "search", "query": "   "}',
    '{"tool": "search", "query": "x", "limit": 1000}',
    '{"tool": "calculate", "expression": "__import__(1)"}',
    '{"tool": "finish", "answer": "ok", "note": "extra"}',
    '{"tool": "delete_all"}',
    '{"query": "python"}',
    'search python',
]
for answer in answers:
    print(run(answer))

schema = calls.json_schema()
print(schema["discriminator"]["propertyName"], sorted(schema["discriminator"]["mapping"]))
`;

export const pydanticModule: ModuleDef = {
  slug: "pydantic",
  title: L("Pydantic: checking data", "Pydantic: перевірка даних"),
  slides: [
    lecture("pydantic-models", L("Models that check their data", "Моделі, що перевіряють свої дані")),
    pyPractice({
      slug: "invoice-json",
      title: L("Practice: Check an invoice from a model", "Практика: Перевірте рахунок від моделі"),
      starter: py`from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field, ValidationError, field_validator, model_validator

class InvoiceError(Exception):
    """The text has no usable invoice. The message can be sent back to the model."""

class Item(BaseModel):
    name: str
    # TODO: price must be positive; quantity is at least 1 and is 1 by default
    price: Decimal
    quantity: int

class Invoice(BaseModel):
    # TODO: a number that isn't empty, a currency out of three in any case, at least one item
    number: str
    currency: str
    total: Decimal
    items: list[Item]

    # TODO: the total must be equal to the sum of the items

def parse_invoice(text):
    """Find the JSON object in the text and check it."""
    # TODO: cut from the first "{" to the last "}"; turn ValidationError into InvoiceError
    return Invoice.model_validate_json(text)

# ---- Checks: don't change the code below ----${INVOICE_CHECKS}`,
      solution: py`from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field, ValidationError, field_validator, model_validator

class InvoiceError(Exception):
    """The text has no usable invoice. The message can be sent back to the model."""

class Item(BaseModel):
    name: str
    price: Decimal = Field(gt=0)
    quantity: int = Field(default=1, ge=1)

class Invoice(BaseModel):
    number: str = Field(min_length=1)
    currency: Literal["EUR", "UAH", "USD"]
    total: Decimal
    items: list[Item] = Field(min_length=1)

    @field_validator("currency", mode="before")
    @classmethod
    def upper(cls, value):
        return value.upper() if isinstance(value, str) else value

    @model_validator(mode="after")
    def check_total(self):
        expected = sum(item.price * item.quantity for item in self.items)
        if self.total != expected:
            raise ValueError(f"total is {self.total}, but the items cost {expected}")
        return self

def parse_invoice(text):
    """Find the JSON object in the text and check it."""
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end < start:
        raise InvoiceError("no JSON object found")
    try:
        return Invoice.model_validate_json(text[start : end + 1])
    except ValidationError as error:
        lines = []
        for problem in error.errors():
            place = ".".join(str(part) for part in problem["loc"]) or "invoice"
            lines.append(f"{place}: {problem['msg']}")
        raise InvoiceError("\n".join(lines)) from error

# ---- Checks: don't change the code below ----${INVOICE_CHECKS}`,
      expectedOutput: "INV-7 EUR 30.50 2\n{\"number\":\"INV-7\",\"currency\":\"EUR\",\"total\":\"30.50\",\"items\":[{\"name\":\"Tokens\",\"price\":\"10.25\",\"quantity\":2},{\"name\":\"Support\",\"price\":\"10\",\"quantity\":1}]}\n---\ninvoice: Value error, total is 99, but the items cost 10\n---\nnumber: String should have at least 1 character\ncurrency: Input should be 'EUR', 'UAH' or 'USD'\ntotal: Field required\nitems.0.price: Input should be greater than 0\nitems.0.quantity: Input should be a valid integer, unable to parse string as an integer\n---\nitems: List should have at least 1 item after validation, not 0\n---\nno JSON object found\n",
    }),
    lecture("pydantic-unions", L("Validators, unions and JSON Schema", "Валідатори, об'єднання та JSON Schema")),
    pyPractice({
      slug: "tool-calls",
      title: L("Practice: Run the tools a model asks for", "Практика: Виконайте інструменти, які просить модель"),
      starter: py`import re
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, TypeAdapter, ValidationError, field_validator

class Call(BaseModel):
    # TODO: forbid unknown fields and strip spaces around strings
    pass

class Search(Call):
    # TODO: tool "search"; query isn't empty; limit from 1 to 20, 5 by default
    pass

class Calculate(Call):
    # TODO: tool "calculate"; expression has only digits, spaces and + - * / ( ) .
    pass

class Finish(Call):
    # TODO: tool "finish"; answer
    pass

# TODO: a union of the three that is told apart by the field "tool"
calls = TypeAdapter(Search)

def run(text):
    """Check the model's answer and run the tool."""
    # TODO: for an invalid answer return "invalid: <type of the first error> at <place>"
    call = calls.validate_json(text)
    match call:
        case Search(query=query, limit=limit):
            return f"searching for {query!r}, {limit} results"
        case Calculate(expression=expression):
            return f"{expression} = {eval(expression)}"
        case Finish(answer=answer):
            return f"done: {answer}"

# ---- Checks: don't change the code below ----${TOOLS_CHECKS}`,
      solution: py`import re
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, TypeAdapter, ValidationError, field_validator

class Call(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

class Search(Call):
    tool: Literal["search"]
    query: str = Field(min_length=1)
    limit: int = Field(default=5, ge=1, le=20)

class Calculate(Call):
    tool: Literal["calculate"]
    expression: str

    @field_validator("expression")
    @classmethod
    def only_arithmetic(cls, value):
        if not re.fullmatch(r"[\d\s+\-*/().]+", value):
            raise ValueError("only numbers and + - * / ( ) are allowed")
        return value

class Finish(Call):
    tool: Literal["finish"]
    answer: str

calls = TypeAdapter(Annotated[Search | Calculate | Finish, Field(discriminator="tool")])

def run(text):
    """Check the model's answer and run the tool."""
    try:
        call = calls.validate_json(text)
    except ValidationError as error:
        first = error.errors()[0]
        place = ".".join(str(part) for part in first["loc"]) or "answer"
        return f"invalid: {first['type']} at {place}"
    match call:
        case Search(query=query, limit=limit):
            return f"searching for {query!r}, {limit} results"
        case Calculate(expression=expression):
            return f"{expression} = {eval(expression)}"
        case Finish(answer=answer):
            return f"done: {answer}"

# ---- Checks: don't change the code below ----${TOOLS_CHECKS}`,
      expectedOutput: "searching for 'python asyncio', 3 results\n2 * (3 + 4) = 14\ndone: It is 14.\ninvalid: string_too_short at search.query\ninvalid: less_than_equal at search.limit\ninvalid: value_error at calculate.expression\ninvalid: extra_forbidden at finish.note\ninvalid: union_tag_invalid at answer\ninvalid: union_tag_not_found at answer\ninvalid: json_invalid at answer\ntool ['calculate', 'finish', 'search']\n",
    }),
    quiz("pydantic-quiz", L("Quiz: Pydantic", "Квіз: Pydantic"), [
      q(
        "vs-dataclass",
        L("What does a Pydantic model do that a plain dataclass doesn't?", "Що робить модель Pydantic, чого не робить звичайний dataclass?"),
        [
          L("Generates `__init__`", "Генерує `__init__`"),
          L("Checks and converts the values", "Перевіряє та перетворює значення"),
          L("Compares objects by value", "Порівнює об'єкти за значенням"),
          L("Has default values", "Має типові значення"),
        ],
        "b",
        L("Use it at the borders: requests, files, settings, answers of a model. Inside the program a dataclass is lighter", "Використовуйте його на межах: запити, файли, налаштування, відповіді моделі. Усередині програми dataclass легший"),
      ),
      q(
        "coercion",
        L("A model has `age: int`. What does `\"42\"` give by default?", "Модель має `age: int`. Що типово дасть `\"42\"`?"),
        [L("The string `\"42\"`", "Рядок `\"42\"`"), L("The number `42`", "Число `42`"), L("A ValidationError", "ValidationError"), L("`None`", "`None`")],
        "b",
        L("In the default lax mode safe conversions are made, while `\"forty\"` or 42.5 is an error. Strict mode turns conversions off", "У типовому нестрогому режимі робляться безпечні перетворення, а `\"forty\"` чи 42.5 — це помилка. Строгий режим вимикає перетворення"),
      ),
      q(
        "errors",
        L("The data has three wrong fields. What does Pydantic do?", "У даних три хибні поля. Що зробить Pydantic?"),
        [
          L("Stops at the first one", "Зупиниться на першому"),
          L("Sets them to None", "Встановить у них None"),
          L("Raises one error that lists all three", "Кине одну помилку з переліком усіх трьох"),
          L("Writes a warning", "Запише попередження"),
        ],
        "c",
        L("`error.errors()` gives the place, the type and a message for each: ready to show to a user, or to send back to a model", "`error.errors()` дає місце, тип і повідомлення для кожного: готове, щоб показати користувачеві або повернути моделі"),
      ),
      q(
        "unknown-fields",
        L("What happens to a field the model doesn't declare?", "Що стається з полем, якого модель не описує?"),
        [
          L("It's ignored unless you set `extra`", "Воно ігнорується, якщо не задано `extra`"),
          L("It always raises an error", "Воно завжди спричиняє помилку"),
          L("It becomes an attribute", "Воно стає атрибутом"),
          L("It's converted to a string", "Воно перетворюється на рядок"),
        ],
        "a",
        L("With `ConfigDict(extra=\"forbid\")` it's an error, which catches misspelled names", "Із `ConfigDict(extra=\"forbid\")` це помилка, що ловить одруки в назвах"),
      ),
      q(
        "discriminator",
        L("What does `Field(discriminator=\"tool\")` give for a union of models?", "Що дає `Field(discriminator=\"tool\")` для об'єднання моделей?"),
        [
          L("The union is checked in parallel", "Об'єднання перевіряється паралельно"),
          L("The value of `tool` picks the model to check", "Значення `tool` обирає модель для перевірки"),
          L("All models get a field `tool`", "Усі моделі отримують поле `tool`"),
          L("Unknown tools are accepted", "Приймаються невідомі інструменти"),
        ],
        "b",
        L("So the errors are only about the right model, not about every member of the union", "Тож помилки стосуються лише потрібної моделі, а не кожного члена об'єднання"),
      ),
      q(
        "json-schema",
        L("Why is `Model.model_json_schema()` useful with language models?", "Чим `Model.model_json_schema()` корисний у роботі з мовними моделями?"),
        [
          L("It makes the answers true", "Робить відповіді правдивими"),
          L("It describes the format you want the answer in", "Описує формат, у якому ви хочете відповідь"),
          L("It replaces validation", "Замінює валідацію"),
          L("It translates the prompt", "Перекладає промпт"),
        ],
        "b",
        L("You send the schema with the request and validate the answer with the same model. The format may be perfect and the facts still wrong", "Ви надсилаєте схему із запитом, а відповідь перевіряєте тією ж моделлю. Формат може бути ідеальним, а факти все одно хибними"),
      ),
    ]),
  ],
};
