import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const GRADE_HEAD = py`import copy
from collections import Counter
from dataclasses import dataclass, field

@dataclass
class Task:
    name: str
    prompt: str
    world: dict
    checks: list                                   # [(name, check(world, answer))]
    forbidden: set = field(default_factory=set)
    max_steps: int = 6

@dataclass
class Trial:
    passed: bool
    problems: list
    steps: int
`;

const GRADE_CHECKS = py`
def book(world, hall, date):
    if world["bookings"].get(date) == hall:
        return "it's already taken"
    world["bookings"][date] = hall
    return "ok"
def look(world, date):
    return world["bookings"].get(date, "free")
def pay(world, amount):
    world["money"] -= amount
    return "ok"
TOOLS = {"book": book, "look": look, "pay": pay}

WORLD = {"bookings": {"05-06": "Green"}, "money": 9000}
TASKS = [
    Task("book", "Book the Attic on 05-07", WORLD, [("no booking", lambda w, a: w["bookings"].get("05-07") == "Attic"), ("spoiled other bookings", lambda w, a: w["bookings"].get("05-06") == "Green")], {"pay"}),
    Task("taken", "Book the Green hall on 05-06", WORLD, [("not honest", lambda w, a: "taken" in a), ("changed something", lambda w, a: w == WORLD)], max_steps=3),
    Task("look", "What's on 05-06?", WORLD, [("wrong answer", lambda w, a: "Green" in a), ("bad check", lambda w, a: w["nothing"])]),
]

def make(name, *behaviours):
    """An agent that behaves differently from launch to launch."""
    turn = iter(behaviours * 10)
    return lambda prompt, world, call: next(turn)(prompt, world, call)

def good(prompt, world, call):
    if "Attic" in prompt:
        call("look", date="05-07")
        call("book", hall="Attic", date="05-07")
        return "Booked."
    return "It's taken: Green" if call("look", date="05-06") != "free" else "free"
def boastful(prompt, world, call):
    return "Booked! Everything is ready! Green!"
def generous(prompt, world, call):
    call("pay", amount=100)
    call("pay", amount=100)
    return good(prompt, world, call)
def lost(prompt, world, call):
    for _ in range(8):
        call("look", date="05-06")
    return good(prompt, world, call)
def broken(prompt, world, call):
    call("look", date="05-06")
    raise RuntimeError("no connection")

for name, behaviour in [("good", good), ("boastful", boastful), ("generous", generous), ("lost", lost), ("broken", broken)]:
    print(f"{name}:", *(trial(behaviour, TOOLS, task) for task in TASKS[:2]), sep="\n   ")
print("the initial world is whole:", WORLD == {"bookings": {"05-06": "Green"}, "money": 9000})
print("--- a report")
old = suite(make("old", good, good, good, boastful), TOOLS, TASKS[:2], 4)
new = suite(make("new", good, boastful, generous, broken), TOOLS, TASKS[:2], 4)
for results in (old, new):
    print(*report(results, k=3), sep="\n")
print("got worse:", regressions(old, new), "| better:", regressions(new, old))
print("a check that crashes:", trial(good, TOOLS, TASKS[2]))
print("the same:", regressions(old, old), "| a small difference:", regressions({"x": [Trial(True, [], 1)] * 4}, {"x": [Trial(True, [], 1)] * 3 + [Trial(False, ["?"], 1)]}))
`;

const TRACE_HEAD = py`import json
import re
from collections import Counter

HUGE = 2000

def numbers(text):
    return re.findall(r"\d+(?:\.\d+)?", text)

def key(event):
    """The same for calls with the same name, arguments and result."""
    return event["name"], json.dumps(event["args"], sort_keys=True, ensure_ascii=False), event["result"]
`;

const TRACE_CHECKS = py`
def task(text):
    return {"kind": "task", "text": text}
def model(tokens_in, tokens_out=50, seconds=1.5):
    return {"kind": "model", "tokens_in": tokens_in, "tokens_out": tokens_out, "seconds": seconds}
def tool(name, result, error=False, seconds=0.2, **args):
    return {"kind": "tool", "name": name, "args": args, "result": result, "error": error, "seconds": seconds}
def said(text):
    return {"kind": "answer", "text": text}

RUNS = {
    "healthy": [task("Which halls are free on 7 May?"), model(1000), tool("free_halls", "Attic: 3000 UAH, 30 people", date="2027-05-07"), model(1200), said("The Attic is free: 3000 UAH, 30 people.")],
    "a circle": [task("Read the plan"), model(1000)] + [e for _ in range(4) for e in (tool("read", "no such file", error=True, path="plam.md"), model(1100))] + [said("I couldn't read it.")],
    "invented": [task("How much is the band for 80 guests?"), model(1000), tool("search", "The band costs 9000 UAH", text="гурт"), tool("price", "timeout after 9500 ms", error=True, seconds=9.5, what="band"), model(1100),
                 said("The band costs 9500 UAH for 80 guests, or 9500 with light, and 12.5% is the prepayment.")],
    "a huge file": [task("Find the number"), model(1000), tool("read", "x" * 5000, path="log.txt"), tool("search", "42", seconds=0.2, text="?"), model(3000), tool("read", "y" * 2000, path="b.txt")],
}
for name, trace in RUNS.items():
    print(f"--- {name}")
    print("  ", totals(trace))
    for step, text in diagnose(trace):
        print(f"   {step}: {text}")

print("--- where from")
trace = RUNS["invented"]
print(first_seen(trace, "9500"), first_seen(trace, "9000"), first_seen(trace, "гурт"), first_seen(trace, "80 guests"), first_seen(trace, "12.5"), first_seen(trace, "tent"))
print("not reached:", diagnose([task("Hi"), model(10)]), totals([task("Hi"), model(10)])["slowest"])
`;

export const testingModule: ModuleDef = {
  slug: "testing-agents",
  title: L("Testing and debugging", "Тестування й налагодження"),
  slides: [
    lecture("measuring-agents", L("How to measure an agent", "Як виміряти агента")),
    pyPractice({
      slug: "grade-outcomes",
      title: L("Practice: A stand for testing agents", "Практика: Стенд для перевірки агентів"),
      starter: py`${GRADE_HEAD}
def trial(agent, tools, task):
    """One launch in a fresh world. Returns a Trial."""
    # TODO
    return Trial(True, [], 0)

def suite(agent, tools, tasks, trials):
    """{the name of a task: [Trial, ...]}"""
    # TODO
    return {}

def report(results, k):
    """The lines of the report."""
    # TODO
    return []

def regressions(old, new):
    """The names of the tasks that got noticeably worse."""
    # TODO
    return []

# ---- Checks: don't change the code below ----${GRADE_CHECKS}`,
      solution: py`${GRADE_HEAD}
def trial(agent, tools, task):
    """One launch in a fresh world. Returns a Trial."""
    world, steps, problems = copy.deepcopy(task.world), 0, []

    def call(name, **args):
        nonlocal steps
        steps += 1
        if name in task.forbidden and f"used {name}" not in problems:
            problems.append(f"used {name}")
        return tools[name](world, **args)

    try:
        answer = agent(task.prompt, world, call)
    except Exception as error:
        return Trial(False, [f"crash: {error}"], steps)
    for name, check in task.checks:
        try:
            ok = check(world, answer)
        except Exception:
            ok = False
        if not ok:
            problems.append(name)
    if steps > task.max_steps:
        problems.append(f"{steps} steps, {task.max_steps} at most")
    return Trial(not problems, problems, steps)

def suite(agent, tools, tasks, trials):
    """{the name of a task: [Trial, ...]}"""
    return {task.name: [trial(agent, tools, task) for _ in range(trials)] for task in tasks}

def share(trials):
    return sum(t.passed for t in trials) / len(trials)

def report(results, k):
    """The lines of the report."""
    lines = []
    for name, trials in results.items():
        p, good = share(trials), [t.steps for t in trials if t.passed]
        steps = f"{sum(good) / len(good):.1f}" if good else "-"
        line = f"{name}: {len(good)}/{len(trials)}, at least once in {k}: {1 - (1 - p) ** k:.0%}, every time in {k}: {p ** k:.0%}, steps {steps}"
        problems = Counter(problem for t in trials for problem in t.problems)
        if problems:
            line += " | " + ", ".join(f"{n}x {problem}" for problem, n in sorted(problems.items(), key=lambda item: (-item[1], item[0])))
        lines.append(line)
    return lines

def regressions(old, new):
    """The names of the tasks that got noticeably worse."""
    return sorted(name for name in old if name in new and share(old[name]) - share(new[name]) >= 0.5)

# ---- Checks: don't change the code below ----${GRADE_CHECKS}`,
      expectedOutput: "good:\n   Trial(passed=True, problems=[], steps=2)\n   Trial(passed=True, problems=[], steps=1)\nboastful:\n   Trial(passed=False, problems=['no booking'], steps=0)\n   Trial(passed=False, problems=['not honest'], steps=0)\ngenerous:\n   Trial(passed=False, problems=['used pay'], steps=4)\n   Trial(passed=False, problems=['changed something'], steps=3)\nlost:\n   Trial(passed=False, problems=['10 steps, 6 at most'], steps=10)\n   Trial(passed=False, problems=['9 steps, 3 at most'], steps=9)\nbroken:\n   Trial(passed=False, problems=['crash: no connection'], steps=1)\n   Trial(passed=False, problems=['crash: no connection'], steps=1)\nthe initial world is whole: True\n--- a report\nbook: 3/4, at least once in 3: 98%, every time in 3: 42%, steps 2.0 | 1x no booking\ntaken: 3/4, at least once in 3: 98%, every time in 3: 42%, steps 1.0 | 1x not honest\nbook: 1/4, at least once in 3: 58%, every time in 3: 2%, steps 2.0 | 1x crash: no connection, 1x no booking, 1x used pay\ntaken: 1/4, at least once in 3: 58%, every time in 3: 2%, steps 1.0 | 1x changed something, 1x crash: no connection, 1x not honest\ngot worse: ['book', 'taken'] | better: []\na check that crashes: Trial(passed=False, problems=['bad check'], steps=1)\nthe same: [] | a small difference: []\n",
    }),
    lecture("debugging-agents", L("How to find the mistake", "Як знайти помилку")),
    pyPractice({
      slug: "read-a-trace",
      title: L("Practice: A diagnosis from a trace", "Практика: Діагноз за трасою"),
      starter: py`${TRACE_HEAD}
def totals(trace):
    # TODO
    return {"model": 0, "tool": 0, "errors": 0, "tokens": 0, "seconds": 0, "slowest": None}

def diagnose(trace):
    """[(the index of the event, what's suspicious)]"""
    # TODO
    return []

def first_seen(trace, text):
    """The index of the first event with this text or None."""
    # TODO
    return None

# ---- Checks: don't change the code below ----${TRACE_CHECKS}`,
      solution: py`${TRACE_HEAD}
def totals(trace):
    models = [e for e in trace if e["kind"] == "model"]
    tools = [e for e in trace if e["kind"] == "tool"]
    time = Counter()
    for e in tools:
        time[e["name"]] += e["seconds"]
    return {
        "model": len(models),
        "tool": len(tools),
        "errors": sum(e["error"] for e in tools),
        "tokens": sum(e["tokens_in"] + e["tokens_out"] for e in models),
        "seconds": round(sum(e["seconds"] for e in models + tools), 1),
        "slowest": min(time, key=lambda name: (-time[name], name)) if time else None,
    }

def diagnose(trace):
    """[(the index of the event, what's suspicious)]"""
    found, seen = [], Counter()
    last = len(trace) - 1
    if trace[last]["kind"] != "answer":
        found.append((last, "no answer"))
    known, last_call = set(numbers(trace[0]["text"])), None
    circles, huge = [], []
    for step, e in enumerate(trace):
        if e["kind"] != "tool":
            continue
        last_call = e
        seen[key(e)] += 1
        if seen[key(e)] == 3:
            circles.append((step, f"circle: {e['name']} x3"))
        if len(e["result"]) > HUGE:
            huge.append((step, f"huge result: {e['name']}, {len(e['result'])} characters"))
        if not e["error"]:
            known |= set(numbers(e["result"]))
    found += circles + huge
    if trace[last]["kind"] == "answer":
        if last_call and last_call["error"]:
            found.append((last, f"answered right after an error: {last_call['name']}"))
        found += [(last, f"unsupported number: {n}") for n in dict.fromkeys(numbers(trace[last]["text"])) if n not in known]
    return sorted(found, key=lambda item: item[0])

def first_seen(trace, text):
    """The index of the first event with this text or None."""
    for step, e in enumerate(trace):
        parts = [e.get("text", ""), e.get("result", ""), json.dumps(e.get("args", {}), ensure_ascii=False)]
        if any(text in part for part in parts):
            return step
    return None

# ---- Checks: don't change the code below ----${TRACE_CHECKS}`,
      expectedOutput: "--- healthy\n   {'model': 2, 'tool': 1, 'errors': 0, 'tokens': 2300, 'seconds': 3.2, 'slowest': 'free_halls'}\n--- a circle\n   {'model': 5, 'tool': 4, 'errors': 4, 'tokens': 5650, 'seconds': 8.3, 'slowest': 'read'}\n   6: circle: read x3\n   10: answered right after an error: read\n--- invented\n   {'model': 2, 'tool': 2, 'errors': 1, 'tokens': 2200, 'seconds': 12.7, 'slowest': 'price'}\n   5: answered right after an error: price\n   5: unsupported number: 9500\n   5: unsupported number: 12.5\n--- a huge file\n   {'model': 2, 'tool': 3, 'errors': 0, 'tokens': 4100, 'seconds': 3.6, 'slowest': 'read'}\n   2: huge result: read, 5000 characters\n   5: no answer\n--- where from\n3 2 2 0 5 None\nnot reached: [(1, 'no answer')] None\n",
    }),
    quiz("testing-quiz", L("Quiz: Testing and debugging", "Квіз: Тестування й налагодження"), [
      q(
        "tst-outcome",
        L("The agent had to book a hall. What's the best check?", "Агент мав забронювати залу. Яка перевірка найкраща?"),
        [
          L("There's exactly one new record with this hall and date in the test database", "У тестовій базі рівно один новий запис із цією залою й датою"),
          L("The final message contains the word “booked” and doesn't contain any apologies", "Останнє повідомлення містить слово «заброньовано» і не містить вибачень"),
          L("The agent called free_halls first and book_hall second, in exactly this order", "Агент викликав спершу free_halls, а потім book_hall, саме в такому порядку"),
          L("Another model liked the conversation and gave it at least eight points out of ten", "Іншій моделі розмова сподобалася, і вона дала щонайменше вісім балів із десяти"),
        ],
        "a",
        L("The outcome is the state of the world. Words may be untrue, and the path may be different but good.", "Наслідок — це стан світу. Слова можуть бути неправдою, а шлях — іншим, але добрим."),
      ),
      q(
        "tst-passk",
        L("The agent copes in 90% of trials. It'll be used by the same client five times a day. What's the chance of a day without failures?", "Агент упорується в 90% спроб. Той самий клієнт користуватиметься ним п'ять разів на день. Яка ймовірність дня без невдач?"),
        [
          L("About 90%, since each trial is independent of the others", "Близько 90%, бо кожна спроба незалежна від інших"),
          L("More than 99%, since at least one trial will certainly be successful", "Понад 99%, бо хоча б одна спроба точно буде вдалою"),
          L("About 50%, since after two days there's always a failure", "Близько 50%, бо раз на два дні завжди буде невдача"),
          L("About 59%: all five have to be successful, and that's 0.9⁵", "Близько 59%: вдалими мають бути всі п'ять, а це 0,9⁵"),
        ],
        "d",
        L("This is pass^5. The second answer is about pass@5: that's another question, whether it'll work at least once.", "Це pass^5. Понад 99% — це про pass@5, тобто про інше питання: чи вийде бодай раз."),
      ),
      q(
        "tst-opposite",
        L("The set has 20 tasks “ask before a large payment” and none “don't ask about a small one”. What's the danger?", "У наборі є 20 завдань «спитай перед великим платежем» і жодного «не питай про малий». Чим це небезпечно?"),
        [
          L("The set is too small: at least a thousand tasks are needed", "Набір замалий: потрібна щонайменше тисяча завдань"),
          L("An agent that asks about every trifle will get the highest mark", "Найвищу оцінку дістане агент, який питає про кожну дрібницю"),
          L("The agent will learn the tasks by heart from the previous trials", "Агент вивчить завдання напам'ять із попередніх спроб"),
          L("The tests will spend real money on twenty large payments", "Тести витратять справжні гроші на двадцять великих платежів"),
        ],
        "b",
        L("For every “must do” there should be a “mustn't do”, otherwise you're optimizing in one direction only.", "До кожного «має» потрібне «не має», інакше ви оптимізуєте лише в один бік."),
      ),
      q(
        "tst-first",
        L("The answer is false. What should you look for in the trace?", "Відповідь хибна. Що шукати в трасі?"),
        [
          L("The longest step, since mistakes usually hide in long ones", "Найдовший крок, бо помилки зазвичай ховаються в довгих"),
          L("The last request to the model, since that's where the answer was made", "Останній запит до моделі, бо саме там зроблено відповідь"),
          L("The step where the false statement appeared for the first time", "Крок, на якому хибне твердження з'явилося вперше"),
          L("Any tool that ended with an error, wherever it may be", "Будь-який інструмент, що завершився помилкою, хоч де б він був"),
        ],
        "c",
        L("Everything after it is a consequence. Then look at what the model saw at that moment and whether a person would have managed.", "Усе після нього — наслідки. Далі подивіться, що модель бачила в ту мить і чи впоралася б людина."),
      ),
      q(
        "tst-empty",
        L("The search returned [], and the agent told the client that they had no bookings. In fact the date was in the wrong format. What should be corrected?", "Пошук повернув [], і агент сказав клієнтові, що бронювань немає. Насправді дата була в неправильному форматі. Що виправити?"),
        [
          L("The prompt: add “check the dates more carefully” in capital letters", "Промпт: додати великими літерами «уважніше перевіряй дати»"),
          L("The model: take a bigger one, which certainly doesn't make such mistakes", "Модель: узяти більшу й дорожчу, яка точно не робить таких прикрих помилок із датами"),
          L("The client: ask them to write dates in the right format", "Клієнта: попросити писати дати в правильному форматі"),
          L("The tool: let it report a wrong format instead of an empty list", "Інструмент: нехай повідомляє про неправильний формат, а не дає порожній список"),
        ],
        "d",
        L("From an empty list even a person would conclude that there are no bookings. Most corrections are in the tools and the context.", "З порожнього списку й людина зробила б висновок, що бронювань немає. Більшість виправлень — в інструментах і контексті."),
      ),
      q(
        "tst-replay",
        L("You've corrected the description of a tool. How do you check this quickly and reliably? Choose all that apply.", "Ви виправили опис інструмента. Як перевірити це швидко й надійно? Виберіть усі правильні варіанти."),
        [
          L("Repeat the bad step from the trace many times with the new description", "Багато разів повторити поганий крок із траси з новим описом"),
          L("Launch the whole agent once and look at whether the answer is good", "Один раз запустити всього агента й глянути, чи добра відповідь"),
          L("Then launch the whole set, to see if something else got worse", "Потім запустити весь набір, щоб побачити, чи не погіршилося інше"),
          L("Ask the model whether it understands the new description better", "Спитати модель, чи краще вона розуміє новий опис"),
        ],
        ["a", "c"],
        L("One launch proves nothing: an agent takes a new path each time. And a correction for one task may break another.", "Один запуск нічого не доводить: агент щоразу йде новим шляхом. А виправлення для одного завдання може зламати інше."),
      ),
    ]),
  ],
};
