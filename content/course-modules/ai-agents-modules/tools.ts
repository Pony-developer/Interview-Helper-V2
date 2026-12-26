import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const FILES_HEAD = py`import difflib
import json

PAGE = 5     # how many lines are shown at once
FOUND = 4    # how many found lines are shown

class ToolError(Exception):
    """An error whose text is written for the model."""
`;

const FILES_CHECKS = py`
def start():
    return Files({
        "plan.md": "# Jazz evening\nDate: 2027-05-07\nHall: Green\nGuests: 80\nBand: not booked\nLight: booked\nFood: not booked\n"
                   "# Children's day\nDate: 2027-06-01\nHall: Attic\nGuests: 30\nBand: not needed",
        "budget.md": "Band: 9000 UAH\nLight: 4000 UAH\nBand of children: 0 UAH",
        "notes/ideas.md": "A band on the roof?",
    })

def attempt(action, *args):
    try:
        print(action(*args))
    except ToolError as error:
        print("error:", error)

agent = start()
attempt(agent.read, "plan.md")
attempt(agent.read, "plan.md", 11)
attempt(agent.read, "plam.md")
attempt(agent.read, "xyz")
attempt(agent.read, "plan.md", 13)
attempt(agent.read, "budget.md")
print("--- search")
attempt(agent.search, "BAND")
attempt(agent.search, "hall:")
attempt(agent.search, "tent")
print("--- edit")
agent = start()
attempt(agent.edit, "plan.md", "Hall: Green", "Hall: Blue")
agent.read("plan.md")
attempt(agent.edit, "plan.md", "Hall: Green", "Hall: Blue")
attempt(agent.edit, "plan.md", "Date: ", "When: ")
attempt(agent.edit, "plan.md", "3: Hall: Blue", "Hall: Red")
attempt(agent.edit, "plan.md", "Hall: Attic\nGuests: 30", "Hall: Attic\nGuests: 35")
attempt(agent.edit, "plam.md", "a", "b")
agent.files["plan.md"] += "\nTickets: 200 UAH"      # a colleague has added a line
attempt(agent.edit, "plan.md", "Guests: 35", "Guests: 40")
agent.read("plan.md", 11)
attempt(agent.edit, "plan.md", "Guests: 35", "Guests: 40")
print(agent.files["plan.md"].split("\n")[2], "|", agent.files["plan.md"].split("\n")[10:])
`;

const BOX_HEAD = py`import re
from dataclasses import dataclass
from math import log
from typing import Callable

STOP = {"a", "an", "the", "to", "of", "for", "in", "by", "and", "or", "with", "on", "from"}

class ToolError(Exception):
    """An error whose text is written for the model."""

@dataclass
class Tool:
    name: str
    description: str
    run: Callable
`;

const BOX_CHECKS = py`
def tool(name, description):
    return Tool(name, description, lambda **args: f"{name} {args}")

TOOLS = [
    tool("calendar_search", "Find events by a date, a name or a guest"),
    tool("calendar_create", "Create an event with a date, a place and guests"),
    tool("calendar_delete", "Delete an event"),
    tool("mail_search", "Find letters by a sender, a date or a word"),
    tool("mail_send", "Send a letter to a guest or a partner"),
    tool("invoice_create", "Create an invoice for a client with the amount in UAH"),
    tool("invoice_search", "Find invoices by a client or a date"),
    tool("hall_price", "The price of renting a hall for a date"),
    tool("weather", "The weather forecast for a date"),
    tool("translate", "Translate a text to another language"),
]

print(words("Find the Invoices of a client, calendar_create 2027 bus"))
box = Toolbox(TOOLS, ["calendar_search", "mail_search"])
print(box.visible(), box.size())
print("invoices:", box.find("find invoices of a client", limit=2))
print("a rare word wins:", box.find("a price for the date", limit=1))
print("nothing:", box.find("photo"), box.find(""))
print("the visible ones aren't returned:", [name for name in box.find("calendar search", limit=5)])
print(box.visible(), "of", len(TOOLS))
print("a repeated search adds nothing:", box.find("find invoices of a client", limit=2) != ["invoice_search", "invoice_create"], len(box.visible()) == len(set(box.visible())))

box = Toolbox(TOOLS, ["mail_search"])
def attempt(name, **args):
    try:
        print(box.call(name, **args))
    except ToolError as error:
        print("error:", error)
before = box.size()
attempt("mail_search", word="hall")
attempt("mail_send", text="Hi")
attempt("mail_send", to="band@example.com", text="Hi")
attempt("mail_delete", id=1)
print(box.visible(), before, "->", box.size(), "| all of them:", sum(len(t.description) for t in TOOLS))
`;

export const toolsModule: ModuleDef = {
  slug: "agent-tools",
  title: L("Tools for agents", "Інструменти для агентів"),
  slides: [
    lecture("tools-for-agents", L("Tools that are easy to work with", "Інструменти, з якими легко працювати")),
    pyPractice({
      slug: "tools-for-files",
      title: L("Practice: Reading, searching and editing files", "Практика: Читати, шукати й правити файли"),
      starter: py`${FILES_HEAD}
class Files:
    def __init__(self, files):
        self.files = dict(files)
        # TODO: what has been read

    def read(self, path, start=1):
        # TODO
        return self.files.get(path, "")

    def search(self, text):
        # TODO
        return ""

    def edit(self, path, old, new):
        # TODO
        self.files[path] = self.files.get(path, "").replace(old, new)
        return ""

# ---- Checks: don't change the code below ----${FILES_CHECKS}`,
      solution: py`${FILES_HEAD}
class Files:
    def __init__(self, files):
        self.files = dict(files)
        self.seen = {}    # path -> the text at the time of reading

    def text(self, path):
        if path not in self.files:
            similar = difflib.get_close_matches(path, sorted(self.files))
            raise ToolError(f"no file {path}; " + (f"similar: {', '.join(similar)}" if similar else "use search"))
        return self.files[path]

    def read(self, path, start=1):
        text = self.text(path)
        lines = text.split("\n")
        if not 1 <= start <= len(lines):
            raise ToolError(f"{path} has {len(lines)} lines")
        self.seen[path] = text
        end = min(start + PAGE - 1, len(lines))
        shown = [f"{n}: {lines[n - 1]}" for n in range(start, end + 1)]
        if end < len(lines):
            shown.append(f"(lines {start}-{end} of {len(lines)}; next: read({json.dumps(path)}, {end + 1}))")
        return "\n".join(shown)

    def search(self, text):
        found = [
            f"{path}:{n}: {line}"
            for path in sorted(self.files)
            for n, line in enumerate(self.files[path].split("\n"), 1)
            if text.lower() in line.lower()
        ]
        if not found:
            return f'nothing found for "{text}"'
        if len(found) > FOUND:
            return "\n".join(found[:FOUND] + [f"(shown {FOUND} of {len(found)}; make the text longer)"])
        return "\n".join(found)

    def edit(self, path, old, new):
        text = self.text(path)
        if path not in self.seen:
            raise ToolError(f"read {path} before editing it")
        if self.seen[path] != text:
            raise ToolError(f"{path} has changed since you read it; read it again")
        places, at = [], text.find(old) if old else -1
        while at >= 0:
            places.append(text.count("\n", 0, at) + 1)
            at = text.find(old, at + 1)
        if not places:
            raise ToolError(f"this text isn't in {path}; copy it exactly, with spaces and without the line numbers")
        if len(places) > 1:
            raise ToolError(f"this text occurs in lines {', '.join(map(str, places))} of {path}; add neighbouring words")
        self.files[path] = self.seen[path] = text.replace(old, new)
        return f"{path}: line {places[0]} changed"

# ---- Checks: don't change the code below ----${FILES_CHECKS}`,
      expectedOutput: "1: # Jazz evening\n2: Date: 2027-05-07\n3: Hall: Green\n4: Guests: 80\n5: Band: not booked\n(lines 1-5 of 12; next: read(\"plan.md\", 6))\n11: Guests: 30\n12: Band: not needed\nerror: no file plam.md; similar: plan.md\nerror: no file xyz; use search\nerror: plan.md has 12 lines\n1: Band: 9000 UAH\n2: Light: 4000 UAH\n3: Band of children: 0 UAH\n--- search\nbudget.md:1: Band: 9000 UAH\nbudget.md:3: Band of children: 0 UAH\nnotes/ideas.md:1: A band on the roof?\nplan.md:5: Band: not booked\n(shown 4 of 5; make the text longer)\nplan.md:3: Hall: Green\nplan.md:10: Hall: Attic\nnothing found for \"tent\"\n--- edit\nerror: read plan.md before editing it\nplan.md: line 3 changed\nerror: this text occurs in lines 2, 9 of plan.md; add neighbouring words\nerror: this text isn't in plan.md; copy it exactly, with spaces and without the line numbers\nplan.md: line 10 changed\nerror: no file plam.md; similar: plan.md\nerror: plan.md has changed since you read it; read it again\nplan.md: line 11 changed\nHall: Blue | ['Guests: 40', 'Band: not needed', 'Tickets: 200 UAH']\n",
    }),
    lecture("many-tools", L("When there are many tools", "Коли інструментів багато")),
    pyPractice({
      slug: "find-a-tool",
      title: L("Practice: A search for tools", "Практика: Пошук інструментів"),
      starter: py`${BOX_HEAD}
def words(text):
    # TODO
    return text.lower().split()

class Toolbox:
    def __init__(self, tools, always):
        self.tools = {tool.name: tool for tool in tools}
        self.shown = list(always)

    def visible(self):
        return list(self.shown)

    def find(self, query, limit=3):
        """Load the most suitable tools and return their names."""
        # TODO
        return []

    def call(self, name, **args):
        # TODO
        return ""

    def size(self):
        # TODO
        return 0

# ---- Checks: don't change the code below ----${BOX_CHECKS}`,
      solution: py`${BOX_HEAD}
def words(text):
    found = [word for word in re.findall(r"[a-z0-9]+", text.lower()) if word not in STOP]
    return [word[:-1] if len(word) > 3 and word.endswith("s") else word for word in found]

class Toolbox:
    def __init__(self, tools, always):
        self.tools = {tool.name: tool for tool in tools}
        self.shown = list(always)
        self.names = {tool.name: set(words(tool.name)) for tool in tools}
        self.all = {tool.name: set(words(tool.name + " " + tool.description)) for tool in tools}

    def visible(self):
        return list(self.shown)

    def score(self, name, query):
        total = 0
        for word in query:
            if word in self.all[name]:
                weight = log(1 + len(self.tools) / sum(word in known for known in self.all.values()))
                total += 2 * weight if word in self.names[name] else weight
        return total

    def find(self, query, limit=3):
        """Load the most suitable tools and return their names."""
        query = sorted(set(words(query)))
        scores = {name: self.score(name, query) for name in self.tools if name not in self.shown}
        found = sorted((name for name in scores if scores[name] > 0), key=lambda name: (-scores[name], name))[:limit]
        self.shown += found
        return found

    def call(self, name, **args):
        if name not in self.tools:
            raise ToolError(f"there's no tool {name}; use find_tools")
        if name not in self.shown:
            self.shown.append(name)
            raise ToolError(f"{name} wasn't loaded; its description is available now, check the arguments and call it again")
        return self.tools[name].run(**args)

    def size(self):
        return sum(len(self.tools[name].description) for name in self.shown)

# ---- Checks: don't change the code below ----${BOX_CHECKS}`,
      expectedOutput: "['find', 'invoice', 'client', 'calendar', 'create', '2027', 'bus']\n['calendar_search', 'mail_search'] 82\ninvoices: ['invoice_search', 'invoice_create']\na rare word wins: ['hall_price']\nnothing: [] []\nthe visible ones aren't returned: ['calendar_create', 'calendar_delete']\n['calendar_search', 'mail_search', 'invoice_search', 'invoice_create', 'hall_price', 'calendar_create', 'calendar_delete'] of 10\na repeated search adds nothing: True True\nmail_search {'word': 'hall'}\nerror: mail_send wasn't loaded; its description is available now, check the arguments and call it again\nmail_send {'to': 'band@example.com', 'text': 'Hi'}\nerror: there's no tool mail_delete; use find_tools\n['mail_search', 'mail_send'] 42 -> 79 | all of them: 374\n",
    }),
    quiz("tools-quiz", L("Quiz: Tools for agents", "Квіз: Інструменти для агентів"), [
      q(
        "tls-list",
        L("An agent has to find a guest among 5,000. Which tool do you give it?", "Агент має знайти гостя серед 5000. Який інструмент ви йому дасте?"),
        [
          L("One that returns the whole list of guests in a single answer", "Той, що повертає весь список гостей однією відповіддю"),
          L("One that runs any SQL query that the model has written", "Той, що виконує будь-який SQL-запит, написаний моделлю"),
          L("One that searches by name and returns a few matches", "Той, що шукає за ім'ям і повертає кілька збігів"),
          L("One that returns a random hundred guests each time", "Той, що щоразу повертає випадкову сотню гостей"),
        ],
        "c",
        L("Code can easily go through a list. A model has to read it, and you pay for each line on every following step.", "Кодові легко пройти список. Модель мусить його читати, а ви платите за кожен рядок на кожному наступному кроці."),
      ),
      q(
        "tls-error",
        L("Which text of an error helps an agent most?", "Який текст помилки найбільше допоможе агентові?"),
        [
          L("Error 400: bad request, see the documentation of the service", "Error 400: bad request, see the documentation of the service"),
          L("ValueError at calendar.py, line 218, in the function parse_date", "ValueError at calendar.py, line 218, in the function parse_date"),
          L("Something has gone wrong, please try again a little later", "Something has gone wrong, please try again a little later"),
          L("date must look like 2027-05-07, but got “7 May”", "date must look like 2027-05-07, but got “7 May”"),
        ],
        "d",
        L("It says what's wrong and what was expected, so the next call will be right. The other texts give nothing to act on.", "Він каже, що не так і чого очікували, тож наступний виклик буде правильним. За іншими текстами діяти неможливо."),
      ),
      q(
        "tls-edit",
        L("Why is “replace this fragment” better for an agent than “write the whole file anew”?", "Чому «заміни цей фрагмент» для агента краще, ніж «напиши весь файл заново»?"),
        [
          L("A model that rewrites a long file may lose or change other parts", "Переписуючи довгий файл, модель може загубити чи змінити інші частини"),
          L("Models can't write files that are longer than a hundred lines", "Моделі не вміють писати файлів, довших за сто рядків"),
          L("After such a replacement the file no longer needs to be checked", "Після такої заміни файл більше не треба перевіряти"),
          L("Such a tool doesn't need the file to be read beforehand", "Такому інструментові не треба, щоб файл спершу прочитали"),
        ],
        "a",
        L("It's also shorter, it saves expensive output tokens, and a person can easily look through the difference.", "А ще це коротше, заощаджує дорогі вихідні токени, і різницю легко переглянути людині."),
      ),
      q(
        "tls-many",
        L("An agent with 60 tools often chooses the wrong one. What will help? Choose all that apply.", "Агент із 60 інструментами часто обирає не той. Що допоможе? Виберіть усі правильні варіанти."),
        [
          L("Removing the unused ones and joining those that are similar", "Вилучити невживані та об'єднати схожі"),
          L("Writing “choose the tools more carefully” in the prompt", "Написати в промпті «обирай інструменти уважніше»"),
          L("Showing the main ones and letting the agent find the rest", "Показувати основні, а решту дати агентові шукати"),
          L("Shuffling the list of tools before every request", "Перемішувати список інструментів перед кожним запитом"),
        ],
        ["a", "c"],
        L("Shuffling also destroys the cache: the descriptions stand at the beginning of the request.", "Перемішування ще й нищить кеш: описи стоять на початку запиту."),
      ),
      q(
        "tls-code",
        L("An agent writes a script that calls your tools as functions. Where should the permissions be checked?", "Агент пише скрипт, що викликає ваші інструменти як функції. Де перевіряти дозволи?"),
        [
          L("Nowhere: code written in a sandbox is safe by definition", "Ніде: код, написаний у пісочниці, безпечний за визначенням"),
          L("Inside each function, on every call of it", "Усередині кожної функції, під час кожного її виклику"),
          L("Once, when the model says what the script will do", "Один раз, коли модель каже, що робитиме скрипт"),
          L("In the system prompt, with a list of what's forbidden", "У системному промпті, списком забороненого"),
        ],
        "b",
        L("The sandbox protects your server, but the functions act outside it: they send letters and create invoices.", "Пісочниця захищає ваш сервер, але функції діють поза нею: надсилають листи й створюють рахунки."),
      ),
      q(
        "tls-changed",
        L("The agent read a file, then a colleague changed it, and now the agent wants to edit it. What should the tool do?", "Агент прочитав файл, потім його змінив колега, а тепер агент хоче його правити. Що має зробити інструмент?"),
        [
          L("Make the edit: the agent started working first, so it's more important", "Внести правку: агент почав працювати раніше, тож він важливіший"),
          L("Return the old version of the file that the agent remembers", "Повернути стару версію файла, яку пам'ятає агент"),
          L("Refuse and ask the agent to read the file again", "Відмовити й попросити агента прочитати файл ще раз"),
          L("Block the file for the colleague until the end of the run", "Заблокувати файл для колеги до кінця запуску"),
        ],
        "c",
        L("The agent's decision was based on a text that no longer exists. Reading again costs one step, and lost work of a colleague costs more.", "Рішення агента спиралося на текст, якого вже немає. Прочитати ще раз — це один крок, а втрачена робота колеги дорожча."),
      ),
    ]),
  ],
};
