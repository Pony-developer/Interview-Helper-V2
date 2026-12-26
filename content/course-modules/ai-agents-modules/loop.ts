import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const RUN_HEAD = py`import json
from collections import Counter
from dataclasses import dataclass

LAST = "The limit is reached. Don't call tools. Say what has been done, what hasn't and what to do next."
AGAIN = " (the same call gave the same result before; try something else)"

@dataclass
class Limits:
    steps: int = 10
    tokens: int = 100_000

@dataclass
class Run:
    status: str
    text: str
    steps: int
    tokens: int

def text_of(content):
    return "".join(block["text"] for block in content if block["type"] == "text")
`;

const RUN_CHECKS = py`
FILES = {"a.txt": "The hall is booked.", "b.txt": "The band costs 9000 UAH."}
done = []

def read(path):
    if path not in FILES:
        raise FileNotFoundError(f"no file {path}; there are: {', '.join(sorted(FILES))}")
    return FILES[path]

builds = iter(["running", "running", "ready"])
def build_status():
    return next(builds)

def pay(amount):
    done.append(amount)
    return "paid"

TOOLS = {"read": read, "pay": pay, "build_status": build_status}

class Model:
    """Returns the prepared answers; when they're over, sums up if tools are forbidden."""
    def __init__(self, *turns, tokens=1000):
        self.turns, self.tokens, self.seen = list(turns), tokens, []
    def __call__(self, messages, tools):
        if len(self.seen) == 30:
            raise RuntimeError("it doesn't stop")
        self.seen.append((json.loads(json.dumps(messages)), list(tools)))
        if not tools:
            return {"stop_reason": "end_turn", "content": say("I've read a part of the files."), "tokens": self.tokens}
        stop, content = self.turns.pop(0) if len(self.turns) > 1 else self.turns[0]
        return {"stop_reason": stop, "content": content, "tokens": self.tokens}

def say(text):
    return [{"type": "text", "text": text}]
def call(id, name, **args):
    return {"type": "tool_use", "id": id, "name": name, "input": args}
def results(model, request):
    """What the model saw at the end of the given request."""
    messages = model.seen[request][0] if len(model.seen) > request else [{"role": "-", "content": []}]
    return messages[-1]["role"], messages[-1]["content"]

model = Model(("tool_use", say("Let me see.") + [call("1", "read", path="a.txt"), call("2", "read", path="c.txt")]), ("end_turn", say("The hall is booked.")))
print(run(model, TOOLS, "Is the hall booked?", Limits()))
print("tools:", model.seen[0][1], "| results:", *results(model, 1)[1], sep="\n  ")

again = ("tool_use", [call("1", "read", path="b.txt")])
model = Model(again)
print(run(model, TOOLS, "How much is the band?", Limits()))
print("a hint:", [block.get("content") for block in results(model, 2)[1]])
model = Model(*[("tool_use", [call(str(i), "build_status")]) for i in range(3)], ("end_turn", say("It's ready.")))
print("the results differ:", run(model, TOOLS, "Wait for the build", Limits()))

many = [("tool_use", [call(str(i), "read", path=f"{i}.txt")]) for i in range(20)]
model = Model(*many)
print(run(model, TOOLS, "Read everything", Limits(steps=4)))
print("the last request:", model.seen[-1][1], [block["type"] for block in results(model, -1)[1]], "|", [m["role"] for m in model.seen[-1][0]][-3:])
print(run(Model(*many, tokens=3000), TOOLS, "Read everything", Limits(steps=20, tokens=9000)))
print(run(Model(("end_turn", say("Hi!"))), TOOLS, "Hello", Limits(steps=1)))
print(run(Model(("max_tokens", say("I'll pay") + [call("1", "pay", amount=9000)])), TOOLS, "Pay the band", Limits()), "| paid:", done)
`;

const RESUME_HEAD = py`import json

SAFE_TO_REPEAT = {"read"}
UNKNOWN = "The work was interrupted, and it isn't known whether this call was carried out. Check before repeating it."

class ToolError(Exception):
    """An error whose text is written for the model."""

class Crash(BaseException):
    """The power has gone off."""

def calls_of(event):
    return [block for block in event["content"] if block["type"] == "tool_use"]

def text_of(event):
    return "".join(block["text"] for block in event["content"] if block["type"] == "text")
`;

const RESUME_CHECKS = py`
class World:
    """The tools. They really do something, and crash_at is the number of the call during which the power goes off."""
    def __init__(self, crash_at=None, before=False):
        self.did, self.count, self.crash_at, self.before = [], 0, crash_at, before
        self.tools = {"read": self.read, "pay": self.pay}
    def step(self, what):
        self.count += 1
        if self.count == self.crash_at and self.before:
            raise Crash()
        self.did.append(what)
        if self.count == self.crash_at:
            raise Crash()
    def read(self, path):
        self.step(f"read {path}")
        if path != "bill.txt":
            raise ToolError(f"no file {path}")
        return "the hall, 4000 UAH"
    def pay(self, amount):
        self.step(f"pay {amount}")
        return f"paid {amount}"

def model(messages):
    """Looks at the history and decides what to do next."""
    asked.append(len(messages))
    results = [block for m in messages if m["role"] == "user" and isinstance(m["content"], list) for block in m["content"]]
    if not results:
        return {"stop_reason": "tool_use", "content": [{"type": "tool_use", "id": "t1", "name": "read", "input": {"path": "bill.txt"}},
                                                       {"type": "tool_use", "id": "t2", "name": "read", "input": {"path": "old.txt"}}]}
    if len(results) == 2:
        return {"stop_reason": "tool_use", "content": [{"type": "tool_use", "id": "t3", "name": "pay", "input": {"amount": 4000}}]}
    return {"stop_reason": "end_turn", "content": [{"type": "text", "text": f"The last result: {results[-1]['content']}"}]}

def play(name, crash_at=None, before=False):
    """Run, crash, and start again with the same journal, which lives in a database."""
    global asked
    asked, journal, world = [], [], World(crash_at, before)
    for attempt in (1, 2):
        try:
            answer = resume("Pay the bill", model, world.tools, journal)
            break
        except Crash:
            answer = "crashed twice"
    print(f"{name}: {answer}")
    print("   attempts:", attempt, "| requests to the model:", len(asked), "| done:", world.did)
    json.dumps(journal)
    return journal

journal = play("no crash")
print("  ", [event["type"] + (" " + event["id"] if "id" in event else "") for event in journal])
for message in rebuild("Pay the bill", journal)[:3]:
    print("  ", message["role"], message["content"] if isinstance(message["content"], str) else [(b["type"], b.get("content")) for b in message["content"]])
play("a crash while reading", crash_at=2)
play("a crash after the payment", crash_at=3)
play("a crash before the payment", crash_at=3, before=True)

mixed = [{"type": "model", "stop_reason": "tool_use", "content": [{"type": "tool_use", "id": x, "name": "read", "input": {}} for x in "abc"]},
         {"type": "started", "id": "a"}, {"type": "started", "id": "c"}, {"type": "result", "id": "c", "content": "C", "is_error": False}]
print("pending:", [block["id"] for block in pending(mixed)], "| nothing yet:", pending([]))
mixed += [{"type": "result", "id": x, "content": x.upper(), "is_error": False} for x in "ba"]
print("in the order of the calls:", [b.get("tool_use_id") for b in rebuild("?", mixed)[-1]["content"]] if len(rebuild("?", mixed)) == 3 else "no")
asked = []
print("already finished:", resume("Pay the bill", model, {}, journal), "| requests:", len(asked))
`;

export const loopModule: ModuleDef = {
  slug: "agent-loop",
  title: L("The agent loop", "Цикл агента"),
  slides: [
    lecture("inside-the-loop", L("Inside the loop", "Що всередині циклу")),
    pyPractice({
      slug: "run-within-limits",
      title: L("Practice: An agent within limits", "Практика: Агент у межах лімітів"),
      starter: py`${RUN_HEAD}
def execute(call, tools):
    """The tool_result for a tool_use block."""
    # TODO: errors
    return {"type": "tool_result", "tool_use_id": call["id"], "content": str(tools[call["name"]](**call["input"])), "is_error": False}

def run(model, tools, task, limits):
    """Lead the agent to the answer or to a limit."""
    messages = [{"role": "user", "content": [{"type": "text", "text": task}]}]
    answer = model(messages, sorted(tools))
    # TODO: the loop
    return Run(answer["stop_reason"], text_of(answer["content"]), 1, answer["tokens"])

# ---- Checks: don't change the code below ----${RUN_CHECKS}`,
      solution: py`${RUN_HEAD}
def execute(call, tools):
    """The tool_result for a tool_use block."""
    try:
        content, is_error = str(tools[call["name"]](**call["input"])), False
    except Exception as error:
        content, is_error = str(error), True
    return {"type": "tool_result", "tool_use_id": call["id"], "content": content, "is_error": is_error}

def run(model, tools, task, limits):
    """Lead the agent to the answer or to a limit."""
    messages = [{"role": "user", "content": [{"type": "text", "text": task}]}]
    steps = tokens = 0
    seen = Counter()
    while True:
        landing = steps >= limits.steps - 1 or tokens >= limits.tokens
        if landing:
            messages[-1]["content"].append({"type": "text", "text": LAST})
        answer = model(messages, [] if landing else sorted(tools))
        steps += 1
        tokens += answer["tokens"]
        text = text_of(answer["content"])
        if landing:
            return Run("unfinished", text, steps, tokens)
        if answer["stop_reason"] == "end_turn":
            return Run("done", text, steps, tokens)
        if answer["stop_reason"] != "tool_use":
            return Run(answer["stop_reason"], text, steps, tokens)
        messages.append({"role": "assistant", "content": answer["content"]})
        results = []
        for call in answer["content"]:
            if call["type"] != "tool_use":
                continue
            result = execute(call, tools)
            args = json.dumps(call["input"], sort_keys=True)
            key = (call["name"], args, result["content"])
            seen[key] += 1
            if seen[key] == 3:
                return Run("stuck", f"{call['name']} {args}", steps, tokens)
            if seen[key] == 2:
                result["content"] += AGAIN
            results.append(result)
        messages.append({"role": "user", "content": results})

# ---- Checks: don't change the code below ----${RUN_CHECKS}`,
      expectedOutput: "Run(status='done', text='The hall is booked.', steps=2, tokens=2000)\ntools:\n  ['build_status', 'pay', 'read']\n  | results:\n  {'type': 'tool_result', 'tool_use_id': '1', 'content': 'The hall is booked.', 'is_error': False}\n  {'type': 'tool_result', 'tool_use_id': '2', 'content': 'no file c.txt; there are: a.txt, b.txt', 'is_error': True}\nRun(status='stuck', text='read {\"path\": \"b.txt\"}', steps=3, tokens=3000)\na hint: ['The band costs 9000 UAH. (the same call gave the same result before; try something else)']\nthe results differ: Run(status='done', text=\"It's ready.\", steps=4, tokens=4000)\nRun(status='unfinished', text=\"I've read a part of the files.\", steps=4, tokens=4000)\nthe last request: [] ['tool_result', 'text'] | ['user', 'assistant', 'user']\nRun(status='unfinished', text=\"I've read a part of the files.\", steps=4, tokens=12000)\nRun(status='unfinished', text=\"I've read a part of the files.\", steps=1, tokens=1000)\nRun(status='max_tokens', text=\"I'll pay\", steps=1, tokens=1000) | paid: []\n",
    }),
    lecture("failures-and-resuming", L("Failures and continuing after them", "Збої та продовження після них")),
    pyPractice({
      slug: "resume-a-run",
      title: L("Practice: Continuing after a crash", "Практика: Продовжити після аварії"),
      starter: py`${RESUME_HEAD}
def rebuild(task, journal):
    """The messages for the model, made from the journal."""
    messages = [{"role": "user", "content": task}]
    # TODO
    return messages

def pending(journal):
    """The calls of the last answer that have no result."""
    # TODO
    return []

def resume(task, model, tools, journal):
    """Lead the run to the end from any place."""
    # TODO
    return "nothing yet"

# ---- Checks: don't change the code below ----${RESUME_CHECKS}`,
      solution: py`${RESUME_HEAD}
def rebuild(task, journal):
    """The messages for the model, made from the journal."""
    messages = [{"role": "user", "content": task}]
    results = {event["id"]: event for event in journal if event["type"] == "result"}
    for event in journal:
        if event["type"] != "model":
            continue
        messages.append({"role": "assistant", "content": event["content"]})
        blocks = [
            {"type": "tool_result", "tool_use_id": call["id"], "content": results[call["id"]]["content"], "is_error": results[call["id"]]["is_error"]}
            for call in calls_of(event) if call["id"] in results
        ]
        if blocks:
            messages.append({"role": "user", "content": blocks})
    return messages

def pending(journal):
    """The calls of the last answer that have no result."""
    answers = [event for event in journal if event["type"] == "model"]
    finished = {event["id"] for event in journal if event["type"] == "result"}
    return [call for call in calls_of(answers[-1]) if call["id"] not in finished] if answers else []

def resume(task, model, tools, journal):
    """Lead the run to the end from any place."""
    started = {event["id"] for event in journal if event["type"] == "started"}
    while True:
        for call in pending(journal):
            interrupted = call["id"] in started
            if interrupted and call["name"] not in SAFE_TO_REPEAT:
                content, is_error = UNKNOWN, True
            else:
                if not interrupted:
                    journal.append({"type": "started", "id": call["id"]})
                try:
                    content, is_error = tools[call["name"]](**call["input"]), False
                except ToolError as error:
                    content, is_error = str(error), True
            journal.append({"type": "result", "id": call["id"], "content": content, "is_error": is_error})
        if journal and journal[-1]["type"] == "model" and journal[-1]["stop_reason"] == "end_turn":
            return text_of(journal[-1])
        answer = model(rebuild(task, journal))
        journal.append({"type": "model", "content": answer["content"], "stop_reason": answer["stop_reason"]})

# ---- Checks: don't change the code below ----${RESUME_CHECKS}`,
      expectedOutput: "no crash: The last result: paid 4000\n   attempts: 1 | requests to the model: 3 | done: ['read bill.txt', 'read old.txt', 'pay 4000']\n   ['model', 'started t1', 'result t1', 'started t2', 'result t2', 'model', 'started t3', 'result t3', 'model']\n   user Pay the bill\n   assistant [('tool_use', None), ('tool_use', None)]\n   user [('tool_result', 'the hall, 4000 UAH'), ('tool_result', 'no file old.txt')]\na crash while reading: The last result: paid 4000\n   attempts: 2 | requests to the model: 3 | done: ['read bill.txt', 'read old.txt', 'read old.txt', 'pay 4000']\na crash after the payment: The last result: The work was interrupted, and it isn't known whether this call was carried out. Check before repeating it.\n   attempts: 2 | requests to the model: 3 | done: ['read bill.txt', 'read old.txt', 'pay 4000']\na crash before the payment: The last result: The work was interrupted, and it isn't known whether this call was carried out. Check before repeating it.\n   attempts: 2 | requests to the model: 3 | done: ['read bill.txt', 'read old.txt']\npending: ['a', 'b'] | nothing yet: []\nin the order of the calls: ['a', 'b', 'c']\nalready finished: The last result: paid 4000 | requests: 0\n",
    }),
    quiz("loop-quiz", L("Quiz: The agent loop", "Квіз: Цикл агента"), [
      q(
        "loop-done",
        L("The agent answered “Everything is fixed, the tests pass” and called no tools. What should the loop do?", "Агент відповів «Усе виправлено, тести проходять» і не викликав інструментів. Що має зробити цикл?"),
        [
          L("Believe it, since a model sees its own results best", "Повірити, бо модель найкраще бачить власні результати"),
          L("Run the tests itself and return a failure to the agent", "Самому запустити тести й повернути агентові невдачу, якщо вона є"),
          L("Ask the agent whether it's sure, and finish after “yes”", "Спитати агента, чи він певен, і завершити після «так»"),
          L("Start the whole task from the beginning for reliability", "Для надійності почати все завдання від початку"),
        ],
        "b",
        L("The absence of calls means only that the model has stopped. What can be checked by code, check by code.", "Відсутність викликів означає лише те, що модель зупинилася. Що можна перевірити кодом, перевіряйте кодом."),
      ),
      q(
        "loop-cost",
        L("Why does an agent's run of 60 steps cost much more than three runs of 20 steps?", "Чому запуск агента на 60 кроків коштує значно більше, ніж три запуски по 20?"),
        [
          L("Each request sends the whole history, and it keeps growing", "Кожен запит надсилає всю історію, а вона дедалі росте"),
          L("Providers raise the price for each request after the twentieth", "Провайдери підвищують ціну кожного запиту після двадцятого"),
          L("After twenty steps the model always switches to a stronger one", "Після двадцяти кроків модель завжди перемикається на сильнішу"),
          L("The tools return more data the longer the agent works", "Інструменти повертають тим більше даних, що довше працює агент"),
        ],
        "a",
        L("The total grows almost as a square of the number of steps. Caching softens this but doesn't remove it.", "Сума росте майже як квадрат кількості кроків. Кешування це пом'якшує, але не усуває."),
      ),
      q(
        "loop-landing",
        L("What's the best thing to do when the limit of steps is reached?", "Що найкраще зробити, коли досягнуто ліміту кроків?"),
        [
          L("Raise an exception and delete everything collected so far", "Кинути виняток і видалити все, що вже зібрано"),
          L("Silently double the limit and carry on until the task is finished", "Мовчки подвоїти ліміт і працювати до кінця"),
          L("Send the user the raw history of all the calls", "Надіслати користувачеві сиру історію всіх викликів"),
          L("Make a last request without tools, for a summary of what's done", "Зробити останній запит без інструментів: підсумок зробленого"),
        ],
        "d",
        L("Without tools the model can only sum up. The user gets the collected facts and an honest note that the work isn't complete.", "Без інструментів модель може лише підбити підсумок. Користувач отримує зібрані факти й чесну примітку, що роботу не завершено."),
      ),
      q(
        "loop-who-retries",
        L("A tool's request to a calendar ended with a timeout. Who should repeat it first?", "Запит інструмента до календаря завершився тайм-аутом. Хто має повторити його спершу?"),
        [
          L("The model: give it the text of the exception with the address of the server", "Модель: дати їй текст винятку з адресою сервера"),
          L("The user: ask them to press the button once more", "Користувач: попросити ще раз натиснути кнопку"),
          L("The code of the tool, with pauses and a limited number of attempts", "Код інструмента, з паузами й обмеженою кількістю спроб"),
          L("Nobody: one failure means that the task can't be done", "Ніхто: один збій означає, що завдання виконати не можна"),
        ],
        "c",
        L("The model knows nothing useful about the network, and each of its steps costs money. Tell it only if the repetitions haven't helped.", "Модель не знає про мережу нічого корисного, а кожен її крок коштує грошей. Скажіть їй лише тоді, коли повтори не допомогли."),
      ),
      q(
        "loop-circles",
        L("How do you tell a circle from normal waiting, when the agent asks “is the build ready?” several times?", "Як відрізнити коло від звичайного очікування, коли агент кілька разів питає «чи готова збірка?»"),
        [
          L("Forbid all repeated calls without exception", "Заборонити всі повторні виклики без винятку"),
          L("Compare the results too, and set a separate limit for such tools", "Порівнювати й результати, а для таких інструментів мати окремий ліміт"),
          L("Ask the model whether it's going in circles, and believe the answer", "Спитати модель, чи не ходить вона колами, і повірити відповіді"),
          L("It can't be done, so checking for circles makes no sense", "Ніяк, тому перевіряти кола немає сенсу"),
        ],
        "b",
        L("The same call with a new result is progress. With the same result it's a circle, unless the tool is made for waiting.", "Той самий виклик із новим результатом — це поступ. З тим самим результатом — коло, хіба що інструмент для очікування й створено."),
      ),
      q(
        "loop-journal",
        L("After a crash the journal has a started call “transfer 4000 UAH” without a result. What's right? Choose all that apply.", "Після аварії в журналі є розпочатий виклик «переказати 4000 грн» без результату. Що правильно? Виберіть усі правильні варіанти."),
        [
          L("Repeat it with the same idempotency key, if the bank supports keys", "Повторити його з тим самим ключем ідемпотентності, якщо банк підтримує ключі"),
          L("Just repeat the transfer: without a result there was no transfer", "Просто повторити переказ: немає результату — не було й переказу"),
          L("Consider it done, since the call had already been started", "Вважати його виконаним, бо виклик уже було розпочато"),
          L("Check in the bank whether the transfer went through, and only then decide", "Перевірити в банку, чи переказ пройшов, і лише тоді вирішувати"),
        ],
        ["a", "d"],
        L("“Started and unknown” is a separate state. It's neither a success nor a failure, and guessing here costs real money.", "«Розпочато, а далі невідомо» — окремий стан. Це не успіх і не невдача, а вгадування тут коштує справжніх грошей."),
      ),
    ]),
  ],
};
