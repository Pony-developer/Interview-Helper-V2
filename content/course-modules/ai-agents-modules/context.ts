import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const CLEAR_HEAD = py`import json

KEEP_ALWAYS = {"ask_user"}    # the results of these tools can't be received again

def size(messages):
    return len(json.dumps(messages, ensure_ascii=False))
`;

const CLEAR_CHECKS = py`
def step(number, name, result, is_error=False, **args):
    """The two messages of one step: a call and its result."""
    return [
        {"role": "assistant", "content": [{"type": "text", "text": f"Step {number}."}, {"type": "tool_use", "id": f"t{number}", "name": name, "input": args}]},
        {"role": "user", "content": [{"type": "tool_result", "tool_use_id": f"t{number}", "content": result, "is_error": is_error}]},
    ]

def contents(messages):
    return [block["content"][:62] for m in messages if isinstance(m["content"], list) for block in m["content"] if block["type"] == "tool_result"]

history = [{"role": "user", "content": "Prepare the jazz evening"}]
history += step(1, "read", "the plan " * 100, path="plan.md")
history += step(2, "ask_user", "The budget is 8000 UAH, no more. " * 10, question="What's the budget?")
history += step(3, "check", "ok", date="2027-05-07")
history += step(4, "search", "a hall " * 200, text="зала", city="Київ")
history += step(5, "read", "no file " * 50, is_error=True, path="old.md")
history += step(6, "read", "the budget " * 100, path="budget.md")
before = json.dumps(history)

print(mark({"name": "search", "input": {"text": "зала", "city": "Київ"}}))
cleared, freed = clear(history, keep=2, at_least=500)
print("freed:", freed)
for text in contents(cleared):
    print("  ", text)
print("the history is untouched:", json.dumps(history) == before, "| messages:", len(cleared), "| errors:", [b["is_error"] for m in cleared[1:] for b in m["content"] if b["type"] == "tool_result"])
print("the calls are in place:", [m["content"][1]["id"] for m in cleared if m["role"] == "assistant"] == [f"t{i}" for i in range(1, 7)])
print("once more:", clear(cleared, keep=2, at_least=0)[1], "| too little:", clear(history, keep=2, at_least=5000)[1], "| keep everything:", clear(history, keep=9, at_least=0)[1])
print("keep nothing:", clear(history, keep=0, at_least=0)[1] > freed)

def price(when):
    """The price of a run of 40 steps. when(step) says whether to clear the history before this request."""
    messages, last, total = [{"role": "user", "content": "Prepare the festival"}], "", 0
    for number in range(1, 41):
        if when(number):
            messages, _ = clear(messages, keep=3, at_least=0)
        request = json.dumps(messages)
        same = next((i for i, (a, b) in enumerate(zip(request, last)) if a != b), min(len(request), len(last)))
        total += same * 0.1 + (len(request) - same)
        last = request
        messages = messages + step(number, "read", f"page {number} " * 300, path=f"{number}.md")
    return round(total)

print(f"never: {price(lambda n: False):,} | at every step: {price(lambda n: True):,} | every 10 steps: {price(lambda n: n % 10 == 0):,}")
`;

const SESSIONS_HEAD = py`import json

MAX_FAILURES = 2    # then the part is left for a person
LOG = 3             # how many lines of the log a session sees
`;

const SESSIONS_CHECKS = py`
class Office:
    """The world: what's really ready. The sessions change it, and the check looks at it."""
    def __init__(self, notes):
        self.notes, self.ready, self.prompts, self.saved = notes, set(), [], []
    def session(self, prompt):
        self.prompts.append(prompt)
        part = next((line.split(": ")[1] for line in prompt.split("\n") if line.startswith("Do only")), "?")
        note, works = self.notes[part].pop(0)
        if works:
            self.ready.add(part)
        if note.startswith("!"):
            raise RuntimeError(note[1:])
        return note
    def check(self, name):
        return name in self.ready
    def save(self, state):
        self.saved.append(json.dumps(state))

office = Office({
    "hall": [("The Green hall is booked\nIt was a long story. First I called...", True)],
    "music": [("Everything is ready!", False), ("The band agreed to 8000", True)],
    "food": [("Nobody answers", False), ("Done, I think", False)],
    "tickets": [("!no connection", True), ("200 UAH each", True)],
})
state = begin("a jazz evening on 7 May", ["hall", "music", "food", "tickets"])
print(state)
print(run(state, office.session, office.check, office.save, limit=3))
print("--- a restart: only the file is left")
state = json.loads(office.saved[-1]) if office.saved else state
print(run(state, office.session, office.check, office.save, limit=10))
print("sessions:", len(office.prompts), "| saved:", len(office.saved))
print("\n".join(state["log"]))
for number in (0, 2):
    print(f"--- the prompt of session {number + 1}")
    print((office.prompts + [""] * 3)[number])
print("--- the end:", choose(state), "| the last prompt has", (office.prompts or [""])[-1].count("\n- "), "lines of the log")
`;

export const contextModule: ModuleDef = {
  slug: "agent-context",
  title: L("Context engineering", "Інженерія контексту"),
  slides: [
    lecture("context-is-a-budget", L("What should lie in the context", "Що має лежати в контексті")),
    pyPractice({
      slug: "clear-old-results",
      title: L("Practice: Clearing old results", "Практика: Прибрати старі результати"),
      starter: py`${CLEAR_HEAD}
def mark(call):
    """What's written instead of a cleared result."""
    # TODO
    return "[cleared]"

def clear(messages, keep, at_least):
    """(the new messages, how many characters were freed)"""
    # TODO
    return messages, 0

# ---- Checks: don't change the code below ----${CLEAR_CHECKS}`,
      solution: py`${CLEAR_HEAD}
def mark(call):
    """What's written instead of a cleared result."""
    args = json.dumps(call["input"], sort_keys=True, ensure_ascii=False)
    return f"[cleared: {call['name']} {args}; call it again if you need it]"

def clear(messages, keep, at_least):
    """(the new messages, how many characters were freed)"""
    blocks = [block for m in messages if isinstance(m["content"], list) for block in m["content"]]
    calls = {block["id"]: block for block in blocks if block["type"] == "tool_use"}
    results = [block["tool_use_id"] for block in blocks if block["type"] == "tool_result"]
    old = set(results[:max(0, len(results) - keep)])
    freed = 0

    def shorter(block):
        nonlocal freed
        if block["type"] != "tool_result" or block["tool_use_id"] not in old:
            return block
        call = calls[block["tool_use_id"]]
        text = mark(call)
        if call["name"] in KEEP_ALWAYS or len(text) >= len(block["content"]):
            return block
        freed += len(block["content"]) - len(text)
        return {**block, "content": text}

    new = [{**m, "content": [shorter(block) for block in m["content"]]} if isinstance(m["content"], list) else m for m in messages]
    return (new, freed) if freed >= at_least else (messages, 0)

# ---- Checks: don't change the code below ----${CLEAR_CHECKS}`,
      expectedOutput: "[cleared: search {\"city\": \"Київ\", \"text\": \"зала\"}; call it again if you need it]\nfreed: 2155\n   [cleared: read {\"path\": \"plan.md\"}; call it again if you need \n   The budget is 8000 UAH, no more. The budget is 8000 UAH, no mo\n   ok\n   [cleared: search {\"city\": \"Київ\", \"text\": \"зала\"}; call it aga\n   no file no file no file no file no file no file no file no fil\n   the budget the budget the budget the budget the budget the bud\nthe history is untouched: True | messages: 13 | errors: [False, False, False, False, True, False]\nthe calls are in place: True\nonce more: 0 | too little: 0 | keep everything: 0\nkeep nothing: True\nnever: 289,668 | at every step: 314,397 | every 10 steps: 205,223\n",
    }),
    lecture("long-tasks", L("Tasks longer than the context", "Завдання, довші за контекст")),
    pyPractice({
      slug: "work-in-sessions",
      title: L("Practice: Work in sessions with notes", "Практика: Робота сесіями з нотатками"),
      starter: py`${SESSIONS_HEAD}
def begin(goal, names):
    # TODO
    return {"goal": goal, "parts": [], "log": []}

def choose(state):
    """The part for the next session or None."""
    # TODO
    return None

def brief(state, part):
    """The prompt of a session."""
    # TODO
    return ""

def run(state, session, check, save, limit):
    """Conduct the sessions and return a report."""
    # TODO
    return {"done": [], "for a person": [], "left": []}

# ---- Checks: don't change the code below ----${SESSIONS_CHECKS}`,
      solution: py`${SESSIONS_HEAD}
def begin(goal, names):
    return {"goal": goal, "parts": [{"name": name, "done": False, "failures": 0} for name in names], "log": []}

def choose(state):
    """The part for the next session or None."""
    return next((part for part in state["parts"] if not part["done"] and part["failures"] < MAX_FAILURES), None)

def brief(state, part):
    """The prompt of a session."""
    lines = [
        f"Goal: {state['goal']}",
        f"Done: {sum(p['done'] for p in state['parts'])} of {len(state['parts'])}",
        f"Do only this part: {part['name']}",
    ]
    if state["log"]:
        lines += ["Lately:"] + [f"- {line}" for line in state["log"][-LOG:]]
    return "\n".join(lines)

def run(state, session, check, save, limit):
    """Conduct the sessions and return a report."""
    for _ in range(limit):
        part = choose(state)
        if part is None:
            break
        try:
            note, crashed = session(brief(state, part)), False
        except Exception as error:
            note, crashed = f"crashed: {error}", True
        part["done"] = not crashed and check(part["name"])
        if not part["done"]:
            part["failures"] += 1
        state["log"].append(f"{part['name']}: {'done' if part['done'] else 'failed'}. {note.split(chr(10))[0]}")
        save(state)
    undone = [part for part in state["parts"] if not part["done"]]
    return {
        "done": [part["name"] for part in state["parts"] if part["done"]],
        "for a person": [part["name"] for part in undone if part["failures"] >= MAX_FAILURES],
        "left": [part["name"] for part in undone if part["failures"] < MAX_FAILURES],
    }

# ---- Checks: don't change the code below ----${SESSIONS_CHECKS}`,
      expectedOutput: "{'goal': 'a jazz evening on 7 May', 'parts': [{'name': 'hall', 'done': False, 'failures': 0}, {'name': 'music', 'done': False, 'failures': 0}, {'name': 'food', 'done': False, 'failures': 0}, {'name': 'tickets', 'done': False, 'failures': 0}], 'log': []}\n{'done': ['hall', 'music'], 'for a person': [], 'left': ['food', 'tickets']}\n--- a restart: only the file is left\n{'done': ['hall', 'music', 'tickets'], 'for a person': ['food'], 'left': []}\nsessions: 7 | saved: 7\nhall: done. The Green hall is booked\nmusic: failed. Everything is ready!\nmusic: done. The band agreed to 8000\nfood: failed. Nobody answers\nfood: failed. Done, I think\ntickets: failed. crashed: no connection\ntickets: done. 200 UAH each\n--- the prompt of session 1\nGoal: a jazz evening on 7 May\nDone: 0 of 4\nDo only this part: hall\n--- the prompt of session 3\nGoal: a jazz evening on 7 May\nDone: 1 of 4\nDo only this part: music\nLately:\n- hall: done. The Green hall is booked\n- music: failed. Everything is ready!\n--- the end: None | the last prompt has 3 lines of the log\n",
    }),
    quiz("agent-context-quiz", L("Quiz: Context engineering", "Квіз: Інженерія контексту"), [
      q(
        "act-window",
        L("A model has a window of a million tokens, and a run takes 90,000. Why shorten the context at all?", "Модель має вікно на мільйон токенів, а запуск займає 90 000. Навіщо взагалі скорочувати контекст?"),
        [
          L("Providers reject requests that fill more than a twentieth of the window", "Провайдери відхиляють запити, що займають понад двадцяту частину вікна"),
          L("The superfluous distracts the model and is paid for at every step", "Зайве відволікає модель, і за нього платять на кожному кроці"),
          L("Otherwise the model will begin to forget its own system prompt entirely", "Інакше модель почне геть забувати власний системний промпт"),
          L("There's no reason: until the window is full, nothing changes", "Нема навіщо: доки вікно не заповнене, нічого не змінюється"),
        ],
        "b",
        L("Quality falls gradually, long before the limit, and the price grows with every step.", "Якість падає поступово, задовго до межі, а ціна росте з кожним кроком."),
      ),
      q(
        "act-what-takes",
        L("What usually takes up the most room in the context of a long run?", "Що зазвичай займає найбільше місця в контексті довгого запуску?"),
        [
          L("The system prompt with the rules of the agent", "Системний промпт із правилами агента"),
          L("The first message of the user with the task", "Перше повідомлення користувача із завданням"),
          L("The final answer that the agent is preparing", "Остаточна відповідь, яку готує агент"),
          L("Old results of tools that are no longer needed", "Старі результати інструментів, уже не потрібні"),
        ],
        "d",
        L("That's why clearing starts with them: it's the simplest technique and gives the most.", "Тому прибирання починають із них: це найпростіший прийом, і дає він найбільше."),
      ),
      q(
        "act-clock",
        L("The system prompt begins with “Now it's 14:32:07”. What's wrong with that?", "Системний промпт починається з «Зараз 14:32:07». Що з цим не так?"),
        [
          L("The beginning is new each time, so the cache is never used", "Початок щоразу новий, тож кеш ніколи не використовується"),
          L("Models can't read time that's written with seconds", "Моделі не вміють читати час, записаний із секундами"),
          L("The model will begin to hurry and make more mistakes", "Модель почне поспішати й частіше помилятиметься"),
          L("Nothing: this is the recommended place for the time", "Нічого: це рекомендоване місце для часу"),
        ],
        "a",
        L("Only an unchanged beginning is cached. Put what changes at the end or give a tool for it.", "Кешується лише незмінний початок. Мінливе кладіть у кінець або дайте для нього інструмент."),
      ),
      q(
        "act-rarely",
        L("Why are old results cleared rarely but in big portions?", "Чому старі результати прибирають рідко, але великими порціями?"),
        [
          L("The API allows clearing only once per hundred requests", "API дозволяє прибирати лише раз на сто запитів"),
          L("The model gets offended when its history is changed often", "Модель ображається, коли її історію часто змінюють"),
          L("Each clearing changes the middle of the history and resets the cache after it", "Кожне прибирання змінює середину історії та скидає кеш після неї"),
          L("Small results can't be replaced with a mark", "Малі результати не можна замінити позначкою"),
        ],
        "c",
        L("In the practice you saw it in numbers: clearing at every step is dearer than clearing every ten steps.", "У практиці ви бачили це в числах: прибирати на кожному кроці дорожче, ніж кожні десять кроків."),
      ),
      q(
        "act-notes",
        L("What's worth writing in the notes that the next session will read? Choose all that apply.", "Що варто записати в нотатки, які читатиме наступна сесія? Виберіть усі правильні варіанти."),
        [
          L("The full text of all the pages that have been read", "Повний текст усіх прочитаних сторінок"),
          L("What has been decided, and for what reason", "Що вирішено і з якої причини"),
          L("What was tried and didn't work", "Що пробували і що не спрацювало"),
          L("How polite the previous session was to the partners", "Наскільки чемною була з партнерами попередня сесія"),
        ],
        ["b", "c"],
        L("Without the reasons and failures, a new context will offer the same thing again. And pages can be reopened by their address.", "Без причин і невдач новий контекст знову запропонує те саме. А сторінки можна відкрити ще раз за адресою."),
      ),
      q(
        "act-mark-done",
        L("Who decides that a part of a long task is done?", "Хто вирішує, що частину довгого завдання зроблено?"),
        [
          L("The agent that did it: it remembers best what it was doing", "Агент, який її робив: він найкраще пам'ятає, що робив"),
          L("The next session, by the tone of the note in the log", "Наступна сесія, за тоном запису в журналі"),
          L("A counter: after three sessions a part is considered done", "Лічильник: після трьох сесій частина вважається зробленою"),
          L("A check of the result that doesn't depend on the agent's words", "Перевірка результату, яка не залежить від слів агента"),
        ],
        "d",
        L("Otherwise one optimistic “everything is ready” will be a false foundation for all the following sessions.", "Інакше одне оптимістичне «усе готово» стане хибною основою для всіх наступних сесій."),
      ),
    ]),
  ],
};
