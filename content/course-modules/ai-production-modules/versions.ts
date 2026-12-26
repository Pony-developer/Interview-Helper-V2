import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const TRACK_HEAD = py`import json
from contextlib import contextmanager
from dataclasses import dataclass, field
from hashlib import sha256

@dataclass
class Run:
    id: str
    name: str
    params: dict
    data: str
    code: str
    repeat_of: str | None = None
    status: str = "running"
    error: str | None = None
    metrics: dict = field(default_factory=dict)
    history: dict = field(default_factory=dict)

    def log(self, metric, value, step=None):
        `;

const TRACK_CHECKS = py`
ORDERS = [{"km": 3, "minutes": 21}, {"km": 5, "minutes": 30}]
MORE = ORDERS + [{"km": 9, "minutes": 55}]
print(fingerprint({"b": 1, "a": 2}) == fingerprint({"a": 2, "b": 1}), len(fingerprint(ORDERS)), fingerprint(ORDERS) != fingerprint(MORE))

tracker = Tracker()
params = {"depth": 6, "seed": 7}
def train(name, params, data, code, error):
    with tracker.run(name, params, data, code) as run:
        for step, value in enumerate(error, 1):
            if value is None:
                raise MemoryError("the table didn't fit")
            run.log("minutes", value, step=step)
        run.log("rows", len(data))

train("trees", params, ORDERS, "a1", [6.0, 5.0, 4.6])
params["depth"] = 8
train("deeper trees", params, ORDERS, "a1", [5.5, 4.4, 4.1])
try:
    train("a big one", {**params, "depth": 30}, ORDERS, "a1", [5.0, None])
except MemoryError as error:
    print("went further:", error)
train("more data", params, MORE, "a1", [3.9])
train("once more", {"seed": 7, "depth": 6}, ORDERS, "a1", [4.6])
train("again too big", {**params, "depth": 30}, ORDERS, "a1", [2.0, 4.1])
train("new code", {"depth": 8, "loss": "mae"}, ORDERS, "b2", [4.1])

print(*tracker.table("minutes"), sep="\n")
for run in tracker.runs[:3]:
    print(run.id, run.params, run.status, run.error, run.metrics, run.history)
def shown(run):
    return run and f"{run.id} ({run.name})"
print("the best:", shown(tracker.best("minutes", ORDERS, lower=True)), "| with more data:", shown(tracker.best("minutes", MORE, lower=True)))
print("the greatest:", shown(tracker.best("minutes", ORDERS)), "| no such metric:", shown(tracker.best("f1", ORDERS)), "| no such data:", shown(tracker.best("minutes", [])))
if len(tracker.runs) == 7:
    print(tracker.diff("run-1", "run-2"), tracker.diff("run-1", "run-5"))
    print(tracker.diff("run-2", "run-7"), list(tracker.diff("run-4", "run-7")))
`;

const REGISTRY_HEAD = py`from dataclasses import dataclass, field
from hashlib import sha256

class NotReady(Exception):
    pass

class Tampered(Exception):
    pass

@dataclass
class Version:
    number: int
    run: str
    content: bytes
    sha: str
    checks: dict = field(default_factory=dict)
`;

const REGISTRY_CHECKS = py`
def attempt(action, *args):
    try:
        return action(*args)
    except (NotReady, Tampered, KeyError) as error:
        return f"{type(error).__name__}: {error.args[0]}"

registry = Registry(["quality", "load", "bias"])
print("numbers:", [registry.register("eta", content, run) for content, run in ((b"trees 6", "run-1"), (b"trees 8", "run-2"), (b"trees 8", "run-9"), (b"boosting", "run-12"))], registry.register("chat", b"prompt", "run-3"))
print(attempt(registry.promote, "eta", 1, 1, "olha"))
def ready(name, number):
    for title in ("quality", "load", "bias"):
        registry.check(name, number, title, True)
for number in (1, 2, 3):
    ready("eta", number)
registry.check("eta", 2, "bias", False)
print(attempt(registry.promote, "eta", 2, 1, "olha"), "|", attempt(registry.load, "eta@champion"))
registry.check("eta", 2, "bias", True)

print("--- releases")
for number, day in ((1, 1), (2, 3), (2, 4), (3, 6)):
    attempt(registry.promote, "eta", number, day, "olha")
print(attempt(registry.load, "eta@champion"), attempt(registry.load, "eta/1"), attempt(registry.load, "eta/7"), attempt(registry.load, "tea/1"))
print("back:", attempt(registry.rollback, "eta", 7, "taras"), attempt(registry.rollback, "eta", 7, "taras"), attempt(registry.rollback, "eta", 8, "taras"))
print("by days:", {day: registry.on("eta", day) for day in (0, 1, 2, 3, 5, 6, 7, 9)})
number = registry.register("eta", b"a new feature", "run-20")
ready("eta", number)
attempt(registry.promote, "eta", number, 10, "olha")
print("a new one:", attempt(registry.load, "eta@champion"), "| back:", attempt(registry.rollback, "eta", 11, "olha"), attempt(registry.load, "eta@champion"))
print(*registry.journal("eta"), sep="\n")

print("--- a substitution")
if registry.models.get("eta"):
    registry.models["eta"][0].content = b"mining crypto"
print(attempt(registry.load, "eta@champion"), "|", attempt(registry.load, "eta/2"), "| another model:", registry.on("chat", 9), registry.journal("chat"))
`;

export const versionsModule: ModuleDef = {
  slug: "experiments-and-versions",
  title: L("Experiments and versions", "Експерименти й версії"),
  slides: [
    lecture("tracking-experiments", L("Experiments that can be repeated", "Експерименти, які можна повторити")),
    pyPractice({
      slug: "track-experiments",
      title: L("Practice: A tracker of experiments", "Практика: Трекер експериментів"),
      starter: py`${TRACK_HEAD}# TODO
        self.metrics[metric] = value

def fingerprint(value):
    # TODO
    return "00000000"

class Tracker:
    def __init__(self):
        self.runs = []

    @contextmanager
    def run(self, name, params, data, code):
        # TODO: a copy, a repetition, a status, an exception
        run = Run(f"run-{len(self.runs) + 1}", name, params, fingerprint(data), code)
        self.runs.append(run)
        yield run

    def best(self, metric, data, lower=False):
        # TODO
        return None

    def diff(self, a, b):
        # TODO
        return {}

    def table(self, metric):
        # TODO
        return []

# ---- Checks: don't change the code below ----${TRACK_CHECKS}`,
      solution: py`${TRACK_HEAD}self.metrics[metric] = value
        if step is not None:
            self.history.setdefault(metric, []).append((step, value))

def fingerprint(value):
    return sha256(json.dumps(value, sort_keys=True).encode()).hexdigest()[:8]

class Tracker:
    def __init__(self):
        self.runs = []

    @contextmanager
    def run(self, name, params, data, code):
        data = fingerprint(data)
        same = [r.id for r in self.runs if r.status == "finished" and (r.params, r.data, r.code) == (params, data, code)]
        run = Run(f"run-{len(self.runs) + 1}", name, dict(params), data, code, repeat_of=same[0] if same else None)
        self.runs.append(run)
        try:
            yield run
        except BaseException as error:
            run.status, run.error = "failed", str(error)
            raise
        run.status = "finished"

    def best(self, metric, data, lower=False):
        data = fingerprint(data)
        suitable = [r for r in self.runs if r.status == "finished" and r.data == data and metric in r.metrics]
        return min(suitable, key=lambda r: r.metrics[metric] if lower else -r.metrics[metric], default=None)

    def diff(self, a, b):
        a, b = (next(r for r in self.runs if r.id == id) for id in (a, b))
        pairs = {name: (a.params.get(name), b.params.get(name)) for name in sorted(a.params.keys() | b.params.keys())}
        pairs |= {"code": (a.code, b.code), "data": (a.data, b.data)}
        return {name: pair for name, pair in pairs.items() if pair[0] != pair[1]}

    def table(self, metric):
        return [f"{r.id} {r.name}: {r.metrics.get(metric, '-')} ({r.status})" + (f" = {r.repeat_of}" if r.repeat_of else "") for r in self.runs]

# ---- Checks: don't change the code below ----${TRACK_CHECKS}`,
      expectedOutput: "True 8 True\nwent further: the table didn't fit\nrun-1 trees: 4.6 (finished)\nrun-2 deeper trees: 4.1 (finished)\nrun-3 a big one: 5.0 (failed)\nrun-4 more data: 3.9 (finished)\nrun-5 once more: 4.6 (finished) = run-1\nrun-6 again too big: 4.1 (finished)\nrun-7 new code: 4.1 (finished)\nrun-1 {'depth': 6, 'seed': 7} finished None {'minutes': 4.6, 'rows': 2} {'minutes': [(1, 6.0), (2, 5.0), (3, 4.6)]}\nrun-2 {'depth': 8, 'seed': 7} finished None {'minutes': 4.1, 'rows': 2} {'minutes': [(1, 5.5), (2, 4.4), (3, 4.1)]}\nrun-3 {'depth': 30, 'seed': 7} failed the table didn't fit {'minutes': 5.0} {'minutes': [(1, 5.0)]}\nthe best: run-2 (deeper trees) | with more data: run-4 (more data)\nthe greatest: run-1 (trees) | no such metric: None | no such data: None\n{'depth': (6, 8)} {}\n{'loss': (None, 'mae'), 'seed': (7, None), 'code': ('a1', 'b2')} ['loss', 'seed', 'code', 'data']\n",
    }),
    lecture("registry-and-lineage", L("A registry of models and prompts", "Реєстр моделей і промптів")),
    pyPractice({
      slug: "model-registry",
      title: L("Practice: A registry with a rollback", "Практика: Реєстр із відкатом"),
      starter: py`${REGISTRY_HEAD}
class Registry:
    def __init__(self, required):
        self.required = required
        self.models = {}      # name -> [Version, ...]
        # TODO: what else has to be remembered?

    def register(self, name, content, run):
        # TODO
        return 0

    def check(self, name, number, title, ok):
        # TODO
        pass

    def promote(self, name, number, day, who):
        # TODO
        pass

    def rollback(self, name, day, who):
        # TODO
        raise NotReady(f"{name}: nothing to return to")

    def load(self, ref):
        # TODO
        raise KeyError(ref)

    def on(self, name, day):
        # TODO
        return None

    def journal(self, name):
        # TODO
        return []

# ---- Checks: don't change the code below ----${REGISTRY_CHECKS}`,
      solution: py`${REGISTRY_HEAD}
class Registry:
    def __init__(self, required):
        self.required = required
        self.models = {}      # name -> [Version, ...]
        self.champions = {}   # name -> the stack of champions, the current one is the last
        self.events = {}      # name -> [(day, who, what, number)]

    def register(self, name, content, run):
        versions, sha = self.models.setdefault(name, []), sha256(content).hexdigest()
        if not versions or versions[-1].sha != sha:
            versions.append(Version(len(versions) + 1, run, content, sha))
        return versions[-1].number

    def check(self, name, number, title, ok):
        self.models[name][number - 1].checks[title] = ok

    def promote(self, name, number, day, who):
        checks = self.models[name][number - 1].checks
        missing = [title for title in self.required if not checks.get(title)]
        if missing:
            raise NotReady(f"{name}/{number}: {', '.join(missing)}")
        stack = self.champions.setdefault(name, [])
        if stack and stack[-1] == number:
            return
        stack.append(number)
        self.events.setdefault(name, []).append((day, who, "promoted", number))

    def rollback(self, name, day, who):
        stack = self.champions.get(name, [])
        if len(stack) < 2:
            raise NotReady(f"{name}: nothing to return to")
        stack.pop()
        self.events[name].append((day, who, "rolled back to", stack[-1]))
        return stack[-1]

    def load(self, ref):
        if ref.endswith("@champion"):
            name = ref.removesuffix("@champion")
            number = (self.champions.get(name) or [0])[-1]
        else:
            name, _, text = ref.partition("/")
            number = int(text) if text.isdecimal() else 0
        versions = self.models.get(name, [])
        if not 1 <= number <= len(versions):
            raise KeyError(ref)
        version = versions[number - 1]
        if sha256(version.content).hexdigest() != version.sha:
            raise Tampered(f"{name}/{number}")
        return version.content

    def on(self, name, day):
        return next((number for when, _, _, number in reversed(self.events.get(name, [])) if when <= day), None)

    def journal(self, name):
        return [f"day {day}: {who} {what} {number}" for day, who, what, number in self.events.get(name, [])]

# ---- Checks: don't change the code below ----${REGISTRY_CHECKS}`,
      expectedOutput: "numbers: [1, 2, 2, 3] 1\nNotReady: eta/1: quality, load, bias\nNotReady: eta/2: bias | KeyError: eta@champion\n--- releases\nb'boosting' b'trees 6' KeyError: eta/7 KeyError: tea/1\nback: 2 1 NotReady: eta: nothing to return to\nby days: {0: None, 1: 1, 2: 1, 3: 2, 5: 2, 6: 3, 7: 1, 9: 1}\na new one: b'a new feature' | back: 1 b'trees 6'\nday 1: olha promoted 1\nday 3: olha promoted 2\nday 6: olha promoted 3\nday 7: taras rolled back to 2\nday 7: taras rolled back to 1\nday 10: olha promoted 4\nday 11: olha rolled back to 1\n--- a substitution\nTampered: eta/1 | b'trees 8' | another model: None []\n",
    }),
    quiz("versions-quiz", L("Quiz: Experiments and versions", "Квіз: Експерименти й версії"), [
      q(
        "ver-repeat",
        L("The parameters and the metric were written down, but the result can't be repeated. What was most likely forgotten?", "Параметри й метрику записано, але результат не вдається повторити. Що найімовірніше забули?"),
        [
          L("The version of the data, the code and the random seed", "Версію даних, код і початкове число генератора"),
          L("The name of the person who launched the training, and their position", "Ім'я людини, яка запускала навчання, та її посаду"),
          L("The time of day at which the training was launched", "Час доби, коли запускали навчання"),
          L("The size of the monitor on which the chart was viewed", "Розмір монітора, на якому дивилися графік"),
        ],
        "a",
        L("A result is determined by the code, the data, the settings and the environment. Without any of them it's a guess.", "Результат визначають код, дані, налаштування й середовище. Без будь-чого з цього це здогад."),
      ),
      q(
        "ver-luck",
        L("Out of 100 versions of a prompt, the best scored 86% on the test, while the usual one is about 80%. What should be done?", "Зі 100 версій промпту найкраща набрала на тесті 86%, а звичайна — близько 80%. Що зробити?"),
        [
          L("Release it: 86% is noticeably more than 80%", "Випускати: 86% помітно більше за 80%"),
          L("Try another 100 versions on the same cases until there's 90%", "Спробувати ще 100 версій на тих самих випадках, доки не буде 90%"),
          L("Check it on cases that haven't been used in the choice", "Перевірити її на випадках, які не брали участі у виборі"),
          L("Take the average of the texts of the ten best prompts", "Узяти середнє з текстів десяти найкращих промптів"),
        ],
        "c",
        L("The best of a hundred is partly the luckiest of a hundred. Only fresh cases will show how much is left.", "Найкраща зі ста — це почасти найщасливіша зі ста. Скільки з того лишиться, покажуть тільки свіжі випадки."),
      ),
      q(
        "ver-alias",
        L("Why does the service load delivery-time@champion and not version 7?", "Чому сервіс завантажує delivery-time@champion, а не версію 7?"),
        [
          L("Labels are loaded from the disk faster than numbers", "Мітки завантажуються з диска швидше за номери"),
          L("The registry deletes old numbers after each release", "Реєстр видаляє старі номери після кожного релізу"),
          L("A number would reveal the version to competitors", "Номер розкрив би версію конкурентам"),
          L("A release and a rollback don't require changing the service", "Реліз і відкат не вимагають змінювати сервіс"),
        ],
        "d",
        L("But the log of each answer needs the exact number: the label may point to another version tomorrow.", "Але в журналі кожної відповіді потрібен точний номер: завтра мітка може вказувати на іншу версію."),
      ),
      q(
        "ver-lineage",
        L("A person asks for their data to be deleted. What does lineage help to find out?", "Людина просить видалити її дані. Що допомагає з'ясувати lineage?"),
        [
          L("Whether this person has the right to ask for it", "Чи має ця людина право про це просити"),
          L("Which tables and models the data got into", "У які таблиці й моделі ці дані потрапили"),
          L("How much money the company earned from this person", "Скільки грошей компанія заробила на цій людині"),
          L("Which of the employees will be able to do it quicker", "Хто з працівників зможе зробити це швидше"),
        ],
        "b",
        L("It's a walk forwards along the chain: from the raw data to everything that was made of it.", "Це шлях ланцюгом уперед: від сирих даних до всього, що з них зроблено."),
      ),
      q(
        "ver-prompt",
        L("What is a version of a prompt in a production application?", "Що таке версія промпту в застосунку в продакшні?"),
        [
          L("The text of the prompt without the examples and the tools", "Текст промпту без прикладів та інструментів"),
          L("The date on which somebody last edited the text of the prompt by hand", "Дата, коли хтось із команди востаннє редагував текст промпту"),
          L("The text together with the model, the tools and the parameters", "Текст разом із моделлю, інструментами й параметрами"),
          L("The number of tokens that the text takes up in the request", "Кількість токенів, яку текст займає в запиті"),
        ],
        "c",
        L("Changing any part may change the answers, so they're checked and released together.", "Зміна будь-якої частини може змінити відповіді, тож перевіряють і випускають їх разом."),
      ),
      q(
        "ver-file",
        L("What protects from a substituted or malicious file of a model? Choose all that apply.", "Що захищає від підміненого чи шкідливого файлу моделі? Виберіть усі правильні варіанти."),
        [
          L("Comparing the hash of the file with the one in the registry", "Звірка хешу файлу з тим, що в реєстрі"),
          L("Opening the file with pickle to see what's inside it", "Відкрити файл через pickle й подивитися, що всередині"),
          L("The word “official” or “verified” in the name of the file", "Слово «official» чи «verified» у назві файлу"),
          L("The safetensors format for the weights of networks", "Формат safetensors для ваг мереж"),
        ],
        ["a", "d"],
        L("Opening a pickle file may already execute somebody else's code, so checks have to come before that.", "Саме відкриття файлу pickle вже може виконати чужий код, тож перевірки мають бути до того."),
      ),
    ]),
  ],
};
