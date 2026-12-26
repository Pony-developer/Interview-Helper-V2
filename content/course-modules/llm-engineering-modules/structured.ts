import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const SCHEMA_HEAD = py`import json
from typing import Literal
from pydantic import BaseModel, Field, ValidationError

# Limits that a provider doesn't accept in a schema. The model will read them in the description instead.
LIMITS = ["minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum", "multipleOf", "minLength", "maxLength", "pattern", "minItems", "maxItems"]
NULL = {"type": "null"}
`;

const SCHEMA_CHECKS = py`
class Item(BaseModel):
    name: str
    count: int = Field(1, ge=1, description="How many pieces")

class Ticket(BaseModel):
    title: str = Field(max_length=60, description="In the customer's words")
    category: Literal["refund", "delivery", "other"]
    urgency: int = Field(ge=1, le=5)
    items: list[Item]
    order: str | None
    phone: str | None = None
    language: str = "uk"

def problems(schema, path="ticket"):
    """What a provider wouldn't accept."""
    if isinstance(schema, list):
        return [p for i, s in enumerate(schema) for p in problems(s, f"{path}[{i}]")]
    if not isinstance(schema, dict):
        return []
    found = [f"{path}: {key}" for key in [*LIMITS, "default"] if key in schema]
    if schema.get("type") == "object" and (schema.get("additionalProperties") is not False or sorted(schema.get("required", [])) != sorted(schema["properties"])):
        found.append(f"{path}: an open object")
    for key, value in schema.items():
        if key in ("properties", "$defs"):
            found += [p for name, s in value.items() for p in problems(s, f"{path}.{name}")]
        elif key not in ("enum", "required"):
            found += problems(value, path)
    return found

source = Ticket.model_json_schema()
before = json.dumps(source)
schema = strict(source)
print("problems before:", len(problems(source)), "| after:", problems(schema))
print("the first schema is untouched:", json.dumps(source) == before)
print("a field called title is still there:", list(schema["properties"]))
for name in ("title", "urgency", "order", "language"):
    print(f"{name}: {json.dumps(schema['properties'][name], sort_keys=True)}")
print("count:", json.dumps(schema["$defs"]["Item"]["properties"]["count"], sort_keys=True))

class Prices(BaseModel):
    prices: dict[str, float]
try:
    strict(Prices.model_json_schema())
except ValueError as error:
    print("ValueError:", error)

answer = {"title": "The lamp is broken", "category": "refund", "urgency": 4, "items": [{"name": "lamp", "count": None}], "order": None, "phone": None, "language": None}
print(parse(Ticket, json.dumps(answer)))
for change in ({"urgency": 9}, {"title": None}):
    try:
        parse(Ticket, json.dumps({**answer, **change}))
    except ValidationError as error:
        print("ValidationError:", error.errors()[0]["loc"], error.errors()[0]["msg"])
`;

const EXTRACT_HEAD = py`import json
import re
from dataclasses import dataclass, field

@dataclass
class Result:
    values: dict = field(default_factory=dict)
    review: list[str] = field(default_factory=list)   # the fields a person has to look at
    asked: int = 0                                    # requests to the model

def normal(text):
    """The same text whatever the case, spaces and kind of quotation marks."""
    text = re.sub(r"[“”„«»]", '"', text).replace("’", "'")
    return " ".join(text.split()).casefold()

# How a value has to be seen in its quote.
def as_text(value, quote):
    return normal(str(value)) in normal(quote)

def as_number(value, quote):
    """1250.5 is seen in "1 250,50 UAH"."""
    numbers = re.findall(r"\d[\d\s]*(?:[.,]\d+)?", quote)
    return float(value) in [float(re.sub(r"\s", "", n).replace(",", ".")) for n in numbers]

def prompt(source, problems):
    lines = "\n".join(f"- {name}: {problem}" for name, problem in problems.items())
    return f"<document>\n{source}\n</document>\nFind the fields. For each give a value and an exact quote; if there's none, value null.\n{lines}"
`;

const EXTRACT_CHECKS = py`
DOCUMENT = """Dear “Lampa” team!
On 12 December I paid 1 250,50 UAH for
the lamp   Aurora (order #1042). It's broken.
Olha Koval"""
FIELDS = {"order": as_text, "total": as_number, "product": as_text, "customer": as_text, "phone": as_text}

print(find_problems({"order": {"value": "1042", "quote": "ORDER #1042"}, "total": {"value": 1250.5, "quote": "1 250,50 UAH"},
                     "product": {"value": "Aurora", "quote": "for the lamp Aurora"}, "customer": {"value": None, "quote": None}}, DOCUMENT, FIELDS))
print(find_problems({"order": {"value": "1024", "quote": "order #1042"}, "total": {"value": 1250.5, "quote": "I paid 1250.50"}, "product": "Aurora",
                     "customer": {"value": "Olha Koval", "quote": ""}, "phone": {"value": None}}, DOCUMENT, FIELDS))

class Script:
    def __init__(self, *replies):
        self.replies, self.prompts = list(replies), []
    def __call__(self, text):
        self.prompts.append(text)
        reply = self.replies.pop(0)
        return reply if isinstance(reply, str) else json.dumps(reply)

good = lambda value, quote: {"value": value, "quote": quote}
model = Script(
    {"order": good("1042", "order #1042"), "total": good(1250.5, "1 250,50 UAH"), "product": good("Aurora", "lamp Aurora"), "customer": good("Olha", "Olga Koval"), "phone": good("+380441234567", "call me")},
    "Sorry! I'll look again.",
    {"customer": good("Olha Koval", "Olha Koval"), "phone": good(None, None), "order": good("7", "lamp")},
)
result = extract(DOCUMENT, FIELDS, model)
print(result)
print("the second request:")
print(model.prompts[1].split("null.\n")[1])
print("the third:")
print(model.prompts[2].split("null.\n")[1])

stubborn = {"order": good("1042", "order #1042"), "total": good(1300, "1 250,50 UAH")}
print(extract(DOCUMENT, {"order": as_text, "total": as_number}, Script(stubborn, stubborn, stubborn), attempts=2))
`;

export const structuredModule: ModuleDef = {
  slug: "structured-output",
  title: L("Structured output", "Структурований вивід"),
  slides: [
    lecture("json-by-schema", L("Answers by a schema", "Відповіді за схемою")),
    pyPractice({
      slug: "strict-schema",
      title: L("Practice: A strict schema", "Практика: Строга схема"),
      starter: py`${SCHEMA_HEAD}
def strict(schema):
    """A copy of a schema by Pydantic that a provider will accept."""
    # TODO
    return json.loads(json.dumps(schema))

def parse(model, text):
    """The answer to a strict schema -> an object of the model."""
    # TODO
    return None

# ---- Checks: don't change the code below ----${SCHEMA_CHECKS}`,
      solution: py`${SCHEMA_HEAD}
def allows_null(schema):
    return schema == NULL or NULL in schema.get("anyOf", [])

def strict(schema):
    """A copy of a schema by Pydantic that a provider will accept."""
    if isinstance(schema, list):
        return [strict(s) for s in schema]
    if not isinstance(schema, dict):
        return schema
    if schema.get("type") == "object" and "properties" not in schema:
        raise ValueError("free keys aren't supported: list them or use a list of pairs")
    result = {}
    for key, value in schema.items():
        if key in LIMITS or key in ("default", "title"):
            continue
        if key == "$defs":
            result[key] = {name: strict(s) for name, s in value.items()}
        elif key == "properties":
            result[key] = {}
            for name, s in value.items():
                s = strict(s)
                optional = name not in schema.get("required", [])
                result[key][name] = {"anyOf": [s, NULL]} if optional and not allows_null(s) else s
        elif key in ("enum", "required"):
            result[key] = list(value)
        else:
            result[key] = strict(value)
    if "properties" in result:
        result["required"] = list(result["properties"])
        result["additionalProperties"] = False
    limits = "; ".join(f"{key}: {schema[key]}" for key in LIMITS if key in schema)
    if limits:
        result["description"] = f"{schema.get('description', '')} ({limits})".strip()
    return result

def without_nulls(value, schema, defs):
    """Remove the nulls of optional fields, so that Pydantic takes their default values."""
    if "$ref" in schema:
        schema = defs[schema["$ref"].split("/")[-1]]
    if isinstance(value, list):
        return [without_nulls(v, schema.get("items", {}), defs) for v in value]
    if isinstance(value, dict):
        fields, required = schema.get("properties", {}), schema.get("required", [])
        return {k: without_nulls(v, fields.get(k, {}), defs) for k, v in value.items() if v is not None or k in required}
    return value

def parse(model, text):
    """The answer to a strict schema -> an object of the model."""
    schema = model.model_json_schema()
    return model.model_validate(without_nulls(json.loads(text), schema, schema.get("$defs", {})))

# ---- Checks: don't change the code below ----${SCHEMA_CHECKS}`,
      expectedOutput: "problems before: 9 | after: []\nthe first schema is untouched: True\na field called title is still there: ['title', 'category', 'urgency', 'items', 'order', 'phone', 'language']\ntitle: {\"description\": \"In the customer's words (maxLength: 60)\", \"type\": \"string\"}\nurgency: {\"description\": \"(minimum: 1; maximum: 5)\", \"type\": \"integer\"}\norder: {\"anyOf\": [{\"type\": \"string\"}, {\"type\": \"null\"}]}\nlanguage: {\"anyOf\": [{\"type\": \"string\"}, {\"type\": \"null\"}]}\ncount: {\"anyOf\": [{\"description\": \"How many pieces (minimum: 1)\", \"type\": \"integer\"}, {\"type\": \"null\"}]}\nValueError: free keys aren't supported: list them or use a list of pairs\ntitle='The lamp is broken' category='refund' urgency=4 items=[Item(name='lamp', count=1)] order=None phone=None language='uk'\nValidationError: ('urgency',) Input should be less than or equal to 5\nValidationError: ('title',) Input should be a valid string\n",
    }),
    lecture("valid-is-not-correct", L("Valid doesn't mean correct", "Коректний формат — ще не правильна відповідь")),
    pyPractice({
      slug: "extract-with-quotes",
      title: L("Practice: Facts with quotes", "Практика: Факти з цитатами"),
      starter: py`${EXTRACT_HEAD}
def find_problems(found, source, fields):
    """{the name of a field: what's wrong with it}; fields without problems aren't included."""
    # TODO
    return {}

def extract(source, fields, model, attempts=3):
    """Ask until every field is confirmed by the document, but at most attempts times."""
    # TODO
    model.prompts += ["null.\n", "null.\n", "null.\n"]
    return Result()

# ---- Checks: don't change the code below ----${EXTRACT_CHECKS}`,
      solution: py`${EXTRACT_HEAD}
def find_problems(found, source, fields):
    """{the name of a field: what's wrong with it}; fields without problems aren't included."""
    problems = {}
    for name, seen_in in fields.items():
        item = found.get(name)
        if not isinstance(item, dict) or "value" not in item:
            problems[name] = "the field is missing"
            continue
        value, quote = item["value"], item.get("quote") or ""
        if value is None:
            continue
        if not quote:
            problems[name] = "there's no quote"
        elif normal(quote) not in normal(source):
            problems[name] = f"the document has no such text: {quote}"
        elif not seen_in(value, quote):
            problems[name] = f"the quote doesn't contain {value}"
    return problems

def extract(source, fields, model, attempts=3):
    """Ask until every field is confirmed by the document, but at most attempts times."""
    problems = {name: "needed" for name in fields}
    values = {}
    asked = 0
    while problems and asked < attempts:
        reply = model(prompt(source, problems))
        asked += 1
        try:
            found = json.loads(reply)
        except ValueError:
            continue
        left = {name: fields[name] for name in problems}
        problems = find_problems(found, source, left)
        values |= {name: found[name]["value"] for name in left if name not in problems}
    return Result({name: values.get(name) for name in fields}, list(problems), asked)

# ---- Checks: don't change the code below ----${EXTRACT_CHECKS}`,
      expectedOutput: "{'phone': 'the field is missing'}\n{'order': \"the quote doesn't contain 1024\", 'total': 'the document has no such text: I paid 1250.50', 'product': 'the field is missing', 'customer': \"there's no quote\"}\nResult(values={'order': '1042', 'total': 1250.5, 'product': 'Aurora', 'customer': 'Olha Koval', 'phone': None}, review=[], asked=3)\nthe second request:\n- customer: the document has no such text: Olga Koval\n- phone: the document has no such text: call me\nthe third:\n- customer: the document has no such text: Olga Koval\n- phone: the document has no such text: call me\nResult(values={'order': '1042', 'total': None}, review=['total'], asked=2)\n",
    }),
    quiz("structured-output-quiz", L("Quiz: Structured output", "Квіз: Структурований вивід"), [
      q(
        "schema-how",
        L("How does a provider make sure that an answer fits a schema?", "Як провайдер забезпечує відповідність відповіді схемі?"),
        [
          L("It trains a separate copy of the model for each new schema", "Навчає окрему копію моделі для кожної нової схеми"),
          L("It corrects the finished text with a program after the generation", "Виправляє готовий текст програмою після генерування"),
          L("At each step it forbids the tokens that would break the schema", "На кожному кроці забороняє токени, які порушили б схему"),
          L("It repeats the request until a random answer happens to fit", "Повторює запит, доки випадкова відповідь не підійде"),
        ],
        "c",
        L("This is constrained decoding: only allowed tokens take part in the choice. So the form is ensured, but not the truth of the content.", "Це обмежене декодування: у виборі беруть участь лише дозволені токени. Тож форму гарантовано, а правдивість змісту — ні."),
      ),
      q(
        "schema-null",
        L("In the schema the field order_number is a required string, but some letters have no number. What will happen?", "У схемі поле order_number — обов'язковий рядок, але в деяких листах номера немає. Що станеться?"),
        [
          L("The model will write something there, possibly an invented number", "Модель щось туди напише, можливо, вигаданий номер"),
          L("The model will leave this field out of its answer to such letters", "Модель пропустить це поле у відповідях на такі листи"),
          L("The provider will return the error 400 for each of such letters", "Провайдер поверне помилку 400 для кожного такого листа"),
          L("Pydantic will find the missing number in the letter by itself", "Pydantic сам знайде пропущений номер у листі"),
        ],
        "a",
        L("The schema leaves no honest way out. Allow null, or add a value such as “unknown”, and say when to use it.", "Схема не лишає чесного виходу. Дозвольте null або додайте значення на кшталт «unknown» і поясніть, коли його використовувати."),
      ),
      q(
        "schema-order",
        L("In what order is it better to put the fields of a schema for checking a contract?", "У якому порядку краще розташувати поля схеми для перевірки договору?"),
        [
          L("verdict, quotes, reason", "вердикт, цитати, причина"),
          L("in alphabetical order, so that the JSON is easier to compare", "за абеткою, щоб JSON було легше порівнювати"),
          L("verdict only: other fields distract the model", "лише вердикт: інші поля відвертають увагу моделі"),
          L("quotes, reason, verdict", "цитати, причина, вердикт"),
        ],
        "d",
        L("The fields are usually written in the order of the schema. Evidence and reasoning before the conclusion help the conclusion.", "Поля зазвичай пишуться в порядку схеми. Докази й міркування перед висновком допомагають висновку."),
      ),
      q(
        "schema-valid-wrong",
        L("The answer has passed the schema. Which mistakes are still possible? Choose all that apply.", "Відповідь пройшла перевірку схемою. Які помилки ще можливі? Виберіть усі правильні варіанти."),
        [
          L("A missing closing brace", "Пропущена закривна дужка"),
          L("The sum doesn't equal the total of the items", "Сума не збігається з підсумком позицій"),
          L("The date is taken from another paragraph", "Дату взято з іншого абзацу"),
          L("A category that isn't in the enum", "Категорія, якої немає в enum"),
        ],
        ["b", "c"],
        L("A schema checks form. Relations between fields and agreement with the document are checked by your code.", "Схема перевіряє форму. Зв'язки між полями та відповідність документу перевіряє ваш код."),
      ),
      q(
        "schema-quote",
        L("What does the check “the quote is literally in the document” give?", "Що дає перевірка «цитата дослівно є в документі»?"),
        [
          L("It proves that the value has been understood correctly", "Доводить, що значення зрозуміли правильно"),
          L("It catches invented facts without a second model", "Ловить вигадані факти без другої моделі"),
          L("It makes the answer shorter and the request cheaper", "Робить відповідь коротшою, а запит дешевшим"),
          L("It replaces the check of the types of the fields", "Замінює перевірку типів полів"),
        ],
        "b",
        L("The text can be compared by ordinary code. But a real quote may still be misunderstood, so also check that the value is in it.", "Текст порівнює звичайний код. Але й справжню цитату можна зрозуміти хибно, тож перевіряйте ще й те, що значення в ній є."),
      ),
      q(
        "schema-cut",
        L("The JSON breaks off in the middle, and the stop reason is max_tokens. What should be done?", "JSON уривається посередині, а причина зупинки — max_tokens. Що зробити?"),
        [
          L("Close the open braces in code and use the fields that have come", "Закрити відкриті дужки в коді й узяти поля, які прийшли"),
          L("Show the model the text and ask it to explain what it had meant", "Показати моделі текст і попросити пояснити, що вона мала на увазі"),
          L("Discard the answer and repeat with a larger limit", "Відкинути відповідь і повторити з більшим лімітом"),
          L("Remove the schema, as it's what makes the answers too long", "Прибрати схему, бо саме через неї відповіді задовгі"),
        ],
        "c",
        L("A repaired piece looks complete, but the list may lack half of its items, and nobody will notice.", "Полагоджений уривок має вигляд повного, але в списку може бракувати половини елементів, і ніхто цього не помітить."),
      ),
    ]),
  ],
};
