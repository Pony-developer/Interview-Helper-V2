import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const LOOP_HEAD = py`import inspect
import json

class ToolError(Exception):
    """An error whose text is meant for the model."""

class LoopError(Exception):
    pass
`;

const LOOP_CHECKS = py`
ORDERS = {1042: {"status": "sent", "arrives": "Monday"}, 7: {"status": "lost"}}

def find_order(number):
    if number not in ORDERS:
        raise ToolError(f"there's no order {number}; ask the customer to check the number")
    return ORDERS[number]

def weather(city, days=1):
    raise ConnectionError("password=qwerty, host 10.0.0.5 is down")

TOOLS = {"find_order": find_order, "weather": weather}

def text(value):
    return {"type": "text", "text": value}

def call(id, name, /, **input):
    return {"type": "tool_use", "id": id, "name": name, "input": input}

class Script:
    """Gives the prepared responses and remembers how many messages it saw each time."""
    def __init__(self, *responses):
        self.responses, self.seen = list(responses), []
    def __call__(self, messages):
        self.seen.append(len(messages))
        stop_reason, *content = self.responses.pop(0)
        return {"stop_reason": stop_reason, "content": content}

question = [{"role": "user", "content": "Where are orders 1042 and 8?"}]
model = Script(("tool_use", text("Let me look."), call("a", "find_order", number=1042), call("b", "find_order", number=8)),
               ("end_turn", text("1042 comes on Monday. I can't find 8.")))
answer, messages = run(model, TOOLS, question)
print(answer)
print([m["role"] for m in messages], "| seen:", model.seen, "| the question is untouched:", len(question))
for result in messages[2]["content"]:
    print(result)

model = Script(("tool_use", call("c", "find_ordr", number=7), call("d", "find_order", id=7), call("e", "weather", city="Lviv")), ("end_turn", text("Sorry.")))
log = []
_, messages = run(model, TOOLS, question, log=log)
for result in messages[2]["content"]:
    print(result["tool_use_id"], result["is_error"], result["content"])
print("the log is for us:", log)

for script, steps in [(Script(("max_tokens", call("f", "find_order"))), 5), (Script(*[("tool_use", call("g", "find_order", number=7))] * 9), 3)]:
    try:
        run(script, TOOLS, question, max_steps=steps)
    except LoopError as error:
        print("LoopError:", error, "| requests:", len(script.seen))
`;

const SAFE_HEAD = py`import json
from collections.abc import Callable
from dataclasses import dataclass, field

@dataclass(frozen=True)
class Tool:
    run: Callable
    writes: bool = False   # does it change anything?

@dataclass
class Gateway:
    """Stands between the model and the tools during one conversation of one user."""
    tools: dict[str, Tool]
    user: str
    confirm: Callable[[str, dict], bool]   # asks the user; True means "yes"
    limit: int = 200                       # characters in a result
    log: list = field(default_factory=list)
    done: dict = field(default_factory=dict)
`;

const SAFE_CHECKS = py`
ORDERS = {1042: {"owner": "olha", "item": "lamp", "price": 900}, 7: {"owner": "ivan", "item": "sofa", "price": 9000}}
REFUNDS = []

def get_order(user, number):
    order = ORDERS.get(number)
    if order is None or order["owner"] != user:
        raise LookupError(f"you have no order {number}")
    return {"number": number, "item": order["item"], "price": order["price"]}

broken = {"now": True}
def refund(user, number, reason=""):
    order = get_order(user, number)
    if broken["now"]:
        broken["now"] = False
        raise ConnectionError("the bank doesn't answer")
    REFUNDS.append((user, number))
    return {"refunded": order["price"]}

def manual(user):
    return "Screw in the bulb. " * 50

asked = []
def confirm(name, args):
    asked.append((name, args))
    return args.get("reason") != "a joke"

tools = {"get_order": Tool(get_order), "refund": Tool(refund, writes=True), "manual": Tool(manual)}
gate = Gateway(tools, "olha", confirm)
print(gate.call("get_order", {"number": 1042}))
print("somebody else's:", gate.call("get_order", {"number": 7}))
print("the model names the user:", gate.call("get_order", {"number": 7, "user": "ivan"}))
print("no such tool:", gate.call("drop_table", {}))
print("nobody was asked about reading:", asked)

print("declined:", gate.call("refund", {"number": 1042, "reason": "a joke"}))
print("failed:", gate.call("refund", {"number": 1042, "reason": "broken"}))
print("done:", gate.call("refund", {"number": 1042, "reason": "broken"}))
print("again:", gate.call("refund", {"reason": "broken", "number": 1042}))
print("refunds:", REFUNDS, "| questions to the user:", len(asked))

ok, long = gate.call("manual", {})
print("a long result:", ok, len(long), repr(long[-45:]))
for line in gate.log:
    print(line)

other = Gateway(tools, "ivan", confirm)
print("another user:", other.call("refund", {"number": 1042, "reason": "broken"}))
`;

export const toolsModule: ModuleDef = {
  slug: "tools",
  title: L("Tool calling", "Виклик інструментів"),
  slides: [
    lecture("tool-calling", L("How a model calls your code", "Як модель викликає ваш код")),
    pyPractice({
      slug: "tool-loop",
      title: L("Practice: The tool loop", "Практика: Цикл інструментів"),
      starter: py`${LOOP_HEAD}
def execute(block, tools, log):
    """Run one tool_use block and return its tool_result block."""
    # TODO
    return {"type": "tool_result", "tool_use_id": block["id"], "content": "", "is_error": False}

def run(model, tools, messages, max_steps=5, log=None):
    """Ask the model and run its tools until it answers. Returns (the text of the answer, all the messages)."""
    # TODO
    model(messages)
    return "", [*messages, {"role": "assistant", "content": []}, {"role": "user", "content": []}]

# ---- Checks: don't change the code below ----${LOOP_CHECKS}`,
      solution: py`${LOOP_HEAD}
def execute(block, tools, log):
    """Run one tool_use block and return its tool_result block."""
    name, args = block["name"], block["input"]
    try:
        if name not in tools:
            raise ToolError(f"there's no tool {name}; there are: {', '.join(sorted(tools))}")
        try:
            inspect.signature(tools[name]).bind(**args)
        except TypeError as error:
            raise ToolError(f"wrong arguments: {error}") from None
        content, failed = json.dumps(tools[name](**args), ensure_ascii=False), False
    except ToolError as error:
        content, failed = str(error), True
    except Exception as error:
        log.append(f"{name}: {type(error).__name__}: {error}")
        content, failed = "the tool doesn't work now, try to do without it", True
    return {"type": "tool_result", "tool_use_id": block["id"], "content": content, "is_error": failed}

def run(model, tools, messages, max_steps=5, log=None):
    """Ask the model and run its tools until it answers. Returns (the text of the answer, all the messages)."""
    messages = list(messages)
    log = [] if log is None else log
    for _ in range(max_steps):
        response = model(messages)
        messages.append({"role": "assistant", "content": response["content"]})
        if response["stop_reason"] == "end_turn":
            return "".join(b["text"] for b in response["content"] if b["type"] == "text"), messages
        if response["stop_reason"] != "tool_use":
            raise LoopError(f"stopped: {response['stop_reason']}")
        results = [execute(b, tools, log) for b in response["content"] if b["type"] == "tool_use"]
        messages.append({"role": "user", "content": results})
    raise LoopError(f"no answer after {max_steps} steps")

# ---- Checks: don't change the code below ----${LOOP_CHECKS}`,
      expectedOutput: "1042 comes on Monday. I can't find 8.\n['user', 'assistant', 'user', 'assistant'] | seen: [1, 3] | the question is untouched: 1\n{'type': 'tool_result', 'tool_use_id': 'a', 'content': '{\"status\": \"sent\", \"arrives\": \"Monday\"}', 'is_error': False}\n{'type': 'tool_result', 'tool_use_id': 'b', 'content': \"there's no order 8; ask the customer to check the number\", 'is_error': True}\nc True there's no tool find_ordr; there are: find_order, weather\nd True wrong arguments: missing a required argument: 'number'\ne True the tool doesn't work now, try to do without it\nthe log is for us: ['weather: ConnectionError: password=qwerty, host 10.0.0.5 is down']\nLoopError: stopped: max_tokens | requests: 1\nLoopError: no answer after 3 steps | requests: 3\n",
    }),
    lecture("designing-tools", L("Good and safe tools", "Хороші та безпечні інструменти")),
    pyPractice({
      slug: "safe-tools",
      title: L("Practice: A gateway for tools", "Практика: Шлюз для інструментів"),
      starter: py`${SAFE_HEAD}
    def call(self, name, args):
        """Returns (did it work, the text for the model)."""
        # TODO
        return True, ""

# ---- Checks: don't change the code below ----${SAFE_CHECKS}`,
      solution: py`${SAFE_HEAD}
    def call(self, name, args):
        """Returns (did it work, the text for the model)."""
        status, text = self._call(name, args)
        self.log.append((self.user, name, status))
        return status in ("ok", "repeated"), text

    def _call(self, name, args):
        tool = self.tools.get(name)
        if tool is None:
            return "unknown", f"there's no tool {name}"
        if "user" in args:
            return "refused", "user isn't a parameter: the app knows who's asking"
        key = (name, json.dumps(args, sort_keys=True))
        if tool.writes:
            if key in self.done:
                return "repeated", self.done[key]
            if not self.confirm(name, args):
                return "declined", "the user declined; don't try again, ask what they want"
        try:
            text = json.dumps(tool.run(user=self.user, **args), ensure_ascii=False)
        except Exception as error:
            return "failed", str(error)
        if len(text) > self.limit:
            text = text[:self.limit] + f" [cut: {len(text)} characters in all]"
        if tool.writes:
            self.done[key] = text
        return "ok", text

# ---- Checks: don't change the code below ----${SAFE_CHECKS}`,
      expectedOutput: "(True, '{\"number\": 1042, \"item\": \"lamp\", \"price\": 900}')\nsomebody else's: (False, 'you have no order 7')\nthe model names the user: (False, \"user isn't a parameter: the app knows who's asking\")\nno such tool: (False, \"there's no tool drop_table\")\nnobody was asked about reading: []\ndeclined: (False, \"the user declined; don't try again, ask what they want\")\nfailed: (False, \"the bank doesn't answer\")\ndone: (True, '{\"refunded\": 900}')\nagain: (True, '{\"refunded\": 900}')\nrefunds: [('olha', 1042)] | questions to the user: 3\na long result: True 229 ' bulb. Screw in  [cut: 952 characters in all]'\n('olha', 'get_order', 'ok')\n('olha', 'get_order', 'failed')\n('olha', 'get_order', 'refused')\n('olha', 'drop_table', 'unknown')\n('olha', 'refund', 'declined')\n('olha', 'refund', 'failed')\n('olha', 'refund', 'ok')\n('olha', 'refund', 'repeated')\n('olha', 'manual', 'ok')\nanother user: (False, 'you have no order 1042')\n",
    }),
    quiz("tools-quiz", L("Quiz: Tool calling", "Квіз: Виклик інструментів"), [
      q(
        "tools-who-runs",
        L("A model answers with a tool_use block for send_email. Has the letter been sent?", "Модель відповідає блоком tool_use для send_email. Чи надіслано лист?"),
        [
          L("Yes, the provider has sent it from its own server", "Так, його надіслав провайдер зі свого сервера"),
          L("Yes, if the description of the tool contained the address of the mail server", "Так, якщо в описі інструмента була адреса поштового сервера"),
          L("No, it's a request; your code decides whether to carry it out", "Ні, це прохання; виконувати його чи ні, вирішує ваш код"),
          L("No, the letter will be sent when the model writes end_turn", "Ні, лист піде, коли модель напише end_turn"),
        ],
        "c",
        L("The model only writes a name and arguments. This gives you a place to check rights and ask for confirmation.", "Модель лише пише назву й аргументи. Це дає вам місце, щоб перевірити права й попросити підтвердження."),
      ),
      q(
        "tools-parallel",
        L("There are three tool_use blocks in one response. How should the results be returned?", "В одній відповіді три блоки tool_use. Як повернути результати?"),
        [
          L("All three in one next message, each with the id of its call", "Усі три в одному наступному повідомленні, кожен з id свого виклику"),
          L("Only the first one, because the model may use one tool at a time", "Лише перший, бо модель може використовувати один інструмент за раз"),
          L("As one text in which the three results are joined together", "Одним текстом, у якому три результати склеєно разом"),
          L("In three separate requests, one after another", "Трьома окремими запитами, один за одним"),
        ],
        "a",
        L("Each call needs its result, matched by id, even if it failed. A missing result is an error in the request.", "Кожен виклик потребує результату, пов'язаного за id, навіть якщо він невдалий. Пропущений результат — це помилка в запиті."),
      ),
      q(
        "tools-user-id",
        L("The tool get_orders shows a customer's orders. Where should the customer's identifier come from?", "Інструмент get_orders показує замовлення клієнта. Звідки має братися ідентифікатор клієнта?"),
        [
          L("From the arguments that the model wrote", "З аргументів, які написала модель"),
          L("From the system prompt, which only you can write", "Із системного промпта, який пишете лише ви"),
          L("From the user's message, where they give their number", "З повідомлення користувача, де він називає свій номер"),
          L("From the session on your server", "Із сесії на вашому сервері"),
        ],
        "d",
        L("Everything the model writes may be influenced by somebody else's text. Rights are checked by code that knows who's signed in.", "На все, що пише модель, може вплинути чужий текст. Права перевіряє код, який знає, хто увійшов."),
      ),
      q(
        "tools-error-text",
        L("Which error is the most useful to the model?", "Яка помилка найкорисніша для моделі?"),
        [
          L("KeyError: 1024", "KeyError: 1024"),
          L("there's no order 1024; order numbers have 4 digits, ask the customer to check", "немає замовлення 1024; номери мають 4 цифри, попроси клієнта перевірити"),
          L("The full text of the exception with all the files, lines and variables", "Повний текст винятку з усіма файлами, рядками та змінними"),
          L("An empty result, so that the model isn't confused by details", "Порожній результат, щоб не плутати модель подробицями"),
        ],
        "b",
        L("From it the model understands what to do next. A trace only wastes tokens and may give away secrets, and an empty result looks like “there's nothing”.", "З неї модель розуміє, що робити далі. Трасування лише марнує токени й може видати секрети, а порожній результат схожий на «нічого немає»."),
      ),
      q(
        "tools-idempotent",
        L("After a network failure the model calls create_refund again with the same arguments. How do you avoid a double refund?", "Після збою мережі модель знову викликає create_refund із тими самими аргументами. Як уникнути подвійного повернення?"),
        [
          L("Write in the prompt that a refund may be made only once", "Написати в промпті, що повернення можна робити лише раз"),
          L("Set the temperature to zero while the tools are used", "Встановити нульову температуру на час роботи з інструментами"),
          L("Recognize the repeat by a key and return the first result", "Розпізнати повтор за ключем і повернути перший результат"),
          L("Forbid the model to call any tools after a failure", "Заборонити моделі викликати інструменти після збою"),
        ],
        "c",
        L("This is idempotency. The guarantee has to be in code: a prompt only makes a repeat less likely.", "Це ідемпотентність. Гарантія має бути в коді: промпт лише робить повтор менш імовірним."),
      ),
      q(
        "tools-many",
        L("An assistant has 60 tools and often chooses the wrong one. What can help? Choose all that apply.", "Асистент має 60 інструментів і часто обирає не той. Що може допомогти? Виберіть усі правильні варіанти."),
        [
          L("Combining similar ones and removing those that aren't used", "Об'єднати схожі й прибрати ті, якими не користуються"),
          L("Giving all of them shorter names, such as t1, t2 and t3", "Дати всім коротші назви, наприклад t1, t2 і t3"),
          L("Writing in the descriptions when to call each one and when not to", "Написати в описах, коли викликати кожен, а коли ні"),
          L("Asking the model to call every tool in turn, to be safe", "Попросити модель про всяк випадок викликати всі по черзі"),
        ],
        ["a", "c"],
        L("Names and descriptions are all the model knows about tools. If a person can't tell two of them apart, neither can the model.", "Назви й описи — це все, що модель знає про інструменти. Якщо людина не розрізнить двох із них, не розрізнить і модель."),
      ),
    ]),
  ],
};
