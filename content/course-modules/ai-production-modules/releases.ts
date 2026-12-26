import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const GATE_HEAD = py`from collections import namedtuple
from math import ceil, comb

Result = namedtuple("Result", "passed cost seconds")
`;

const GATE_CHECKS = py`
def results(marks, cost=1.0, seconds=2.0):
    """'+' is right, '-' is wrong, '.' wasn't run."""
    return {f"a{i}": Result(mark == "+", cost, seconds) for i, mark in enumerate(marks, 1) if mark != "."}

class Rerun:
    """Repeated launches: which cases pass the second time."""
    def __init__(self, **passes):
        self.passes, self.asked = passes, []
    def __call__(self, id):
        self.asked.append(id)
        marks = self.passes.get(id, "--")
        return marks[(self.asked.count(id) - 1) % len(marks)] == "+"

print("compare:", compare(results("++--."), results("+-+-+")))
print("chance:", [round(float(chance(*pair)), 3) for pair in ((0, 0), (0, 5), (5, 0), (1, 9), (10, 10))])
rerun = Rerun(a1="++", a2="+-", a3="-+")
print("confirmed:", confirm(["a1", "a2", "a3", "a4"], rerun), "| launches:", len(rerun.asked))
print("p95:", p95([5]), p95(list(range(1, 21))), p95(list(range(100, 0, -1))))

GOOD = "+" * 16 + "----"
CASES = {
    "better": (GOOD, "+" * 18 + "--", {}),
    "a little worse": (GOOD, "-+" + "+" * 15 + "---", {}),
    "money": (GOOD, "+" * 4 + "-" + "+" * 13 + "--", {}),
    "money, but it was shaky": (GOOD, "+" * 4 + "-" + "+" * 13 + "--", {"a5": "++"}),
    "much worse": (GOOD, "-" * 4 + "+-+-" + "+" * 8 + "----", {}),
    "disappeared": (GOOD, "+" * 14 + "..+---", {}),
    "dearer and slower": (GOOD, GOOD, {}, 1.35, 3.0),
    "everything at once": (GOOD, "+" * 4 + "-" + "." + "+" * 14, {}, 1.5, 2.1),
}
for name, (before, after, passes, *numbers) in CASES.items():
    decision, reasons = gate(results(before), results(after, *numbers), {"a5", "a6"}, Rerun(**passes))
    print(f"{name}: {decision}", reasons)
slow = {**results(GOOD), "a20": Result(False, 1.0, 60.0)}
print("one slow case isn't a trend:", gate(results(GOOD), slow, set(), Rerun()))
`;

const CANARY_HEAD = py`from hashlib import sha256
`;

const CANARY_CHECKS = py`
USERS = [f"user-{i}" for i in range(2000)]
print("shares:", [sum(bucket(user, "v8") < share for user in USERS) for share in (1, 5, 25, 100)], "| always the same:", bucket("olha", "v8") == bucket("olha", "v8"))

def release(name, new, old=(0.01, 1.0), rounds=12, need=100, stages=(5, 25, 100)):
    """The clients come round after round. new and old: (the share of errors, seconds)."""
    canary = Canary("v8", list(stages), need)
    counts = {"new": 0, "old": 0}
    errors = {"new": 0.0, "old": 0.0}
    print(f"--- {name}")
    for number in range(rounds):
        for user in USERS[number % 4 * 500:number % 4 * 500 + 500]:
            version = canary.version(user)
            share, seconds = new if version == "new" else old
            errors[version] += share
            ok = errors[version] < 1
            errors[version] -= not ok
            counts[version] += 1
            canary.record(user, ok, seconds)
        canary.step()
    print(*canary.log, sep="\n")
    print(f"= {canary.status}; the new version answered {counts['new']} times; now: {sorted({canary.version(user) for user in USERS})}")
    return canary

canary = release("everything's fine", new=(0.01, 1.1))
print("after the end:", canary.step(), "| the log hasn't grown:", len(canary.log))
release("it fails often", new=(0.4, 1.0))
release("a few more errors", new=(0.05, 1.0))
release("slow", new=(0.01, 1.5))
canary = Canary("v8", [100], 10)
for user in USERS[:10]:
    canary.record(user, True, 1.0)
print("--- without the old group:", canary.step(), canary.status)
canary = Canary("v8", [5, 100], 1000)
print("nobody yet:", canary.step(), canary.step(), canary.log)
`;

export const releasesModule: ModuleDef = {
  slug: "careful-releases",
  title: L("Checks and careful releases", "Перевірки й обережні релізи"),
  slides: [
    lecture("ci-for-ai", L("Automatic checks before a release", "Автоматичні перевірки перед релізом")),
    pyPractice({
      slug: "release-gate",
      title: L("Practice: A gate for a release", "Практика: Ворота для релізу"),
      starter: py`${GATE_HEAD}
def compare(old, new):
    """(fixed, broken): sorted lists of ids"""
    # TODO
    return [], []

def chance(fixed, broken):
    # TODO
    return 1.0

def confirm(broken, rerun, times=2):
    # TODO
    return broken

def p95(values):
    # TODO
    return max(values)

def gate(old, new, critical, rerun):
    """("release" | "ask" | "stop", [reasons])"""
    # TODO
    return "release", []

# ---- Checks: don't change the code below ----${GATE_CHECKS}`,
      solution: py`${GATE_HEAD}
def compare(old, new):
    """(fixed, broken): sorted lists of ids"""
    both = sorted(old.keys() & new.keys())
    return [i for i in both if new[i].passed and not old[i].passed], [i for i in both if old[i].passed and not new[i].passed]

def chance(fixed, broken):
    n = fixed + broken
    return sum(comb(n, k) for k in range(broken, n + 1)) / 2 ** n

def confirm(broken, rerun, times=2):
    remained = []
    for id in broken:
        failures = 1 + sum(not rerun(id) for _ in range(times))
        if failures * 2 > times + 1:
            remained.append(id)
    return remained

def p95(values):
    return sorted(values)[ceil(0.95 * len(values)) - 1]

def gate(old, new, critical, rerun):
    """("release" | "ask" | "stop", [reasons])"""
    stop, ask = [], []
    missing = sorted(old.keys() - new.keys())
    if missing:
        stop.append(f"not run: {', '.join(missing)}")
    fixed, broken = compare(old, new)
    broken = confirm(broken, rerun)
    important = [id for id in broken if id in critical]
    if important:
        stop.append(f"critical broken: {', '.join(important)}")
    if chance(len(fixed), len(broken)) < 0.05:
        stop.append(f"worse: {len(broken)} broken, {len(fixed)} fixed")
    both = old.keys() & new.keys()
    if both:
        price = sum(new[i].cost for i in both) / sum(old[i].cost for i in both) - 1
        time = p95([new[i].seconds for i in both]) / p95([old[i].seconds for i in both]) - 1
        if price > 0.2:
            ask.append(f"costs {price:.0%} more")
        if time > 0.2:
            ask.append(f"slower by {time:.0%}")
    return "stop" if stop else "ask" if ask else "release", stop + ask

# ---- Checks: don't change the code below ----${GATE_CHECKS}`,
      expectedOutput: "compare: (['a3'], ['a2'])\nchance: [1.0, 0.031, 1.0, 0.011, 0.588]\nconfirmed: ['a2', 'a3', 'a4'] | launches: 8\np95: 5 19 95\nbetter: release []\na little worse: release []\nmoney: stop ['critical broken: a5']\nmoney, but it was shaky: release []\nmuch worse: stop ['critical broken: a6', 'worse: 6 broken, 0 fixed']\ndisappeared: stop ['not run: a15, a16']\ndearer and slower: ask ['costs 35% more', 'slower by 50%']\neverything at once: stop ['not run: a6', 'critical broken: a5', 'costs 50% more']\none slow case isn't a trend: ('release', [])\n",
    }),
    lecture("releasing-changes", L("Shadow, canary, rollback", "Тінь, канарка, відкат")),
    pyPractice({
      slug: "canary-release",
      title: L("Practice: A canary that decides by itself", "Практика: Канарка, що вирішує сама"),
      starter: py`${CANARY_HEAD}
def bucket(user, name):
    # TODO
    return 0

class Canary:
    def __init__(self, name, stages, need):
        self.name, self.stages, self.need = name, stages, need
        self.stage = 0
        self.status = "running"
        self.log = []
        # TODO: counters for the two groups

    def version(self, user):
        # TODO
        return "old"

    def record(self, user, ok, seconds):
        # TODO
        pass

    def step(self):
        """Decide what to do next. Returns the text of the decision."""
        # TODO
        return "wait"

# ---- Checks: don't change the code below ----${CANARY_CHECKS}`,
      solution: py`${CANARY_HEAD}
def bucket(user, name):
    return int(sha256(f"{name}:{user}".encode()).hexdigest(), 16) % 100

class Canary:
    def __init__(self, name, stages, need):
        self.name, self.stages, self.need = name, stages, need
        self.stage = 0
        self.status = "running"
        self.log = []
        self.last_old = (0.0, None)     # the share of errors and the average time
        self.clear()

    def clear(self):
        self.groups = {"new": [], "old": []}

    def version(self, user):
        if self.status == "rolled back":
            return "old"
        return "new" if bucket(user, self.name) < self.stages[self.stage] else "old"

    def record(self, user, ok, seconds):
        self.groups[self.version(user)].append((ok, seconds))

    def numbers(self, version):
        requests = self.groups[version]
        return sum(not ok for ok, _ in requests) / len(requests), sum(seconds for _, seconds in requests) / len(requests)

    def step(self):
        """Decide what to do next. Returns the text of the decision."""
        if self.status != "running":
            return self.status
        decision = self.decide()
        if decision.startswith("rolled back"):
            self.status = "rolled back"
        elif decision == "done":
            self.status = "done"
        elif "->" in decision:
            self.stage += 1
            self.clear()
        if not self.log or self.log[-1] != decision:
            self.log.append(decision)
        return decision

    def decide(self):
        new, old = len(self.groups["new"]), len(self.groups["old"])
        if old:
            self.last_old = self.numbers("old")
        old_errors, old_time = self.last_old
        errors, time = self.numbers("new") if new else (0.0, 0.0)
        failed = f"rolled back: errors {errors:.0%} against {old_errors:.0%}"
        if new >= 20 and errors - old_errors > 0.10:
            return failed
        share = self.stages[self.stage]
        ready = new if share == 100 else min(new, old)
        if ready < self.need:
            return f"wait: {ready}/{self.need}"
        if errors - old_errors > 0.02:
            return failed
        if old_time is not None and time > 1.3 * old_time:
            return f"rolled back: {time:.1f} s against {old_time:.1f} s"
        if self.stage == len(self.stages) - 1:
            return "done"
        return f"{share}% -> {self.stages[self.stage + 1]}%"

# ---- Checks: don't change the code below ----${CANARY_CHECKS}`,
      expectedOutput: "shares: [15, 85, 479, 2000] | always the same: True\n--- everything's fine\nwait: 28/100\nwait: 39/100\nwait: 60/100\nwait: 85/100\n5% -> 25%\n25% -> 100%\ndone\n= done; the new version answered 3222 times; now: ['new']\nafter the end: done | the log hasn't grown: 7\n--- it fails often\nrolled back: errors 39% against 1%\n= rolled back; the new version answered 28 times; now: ['old']\n--- a few more errors\nwait: 28/100\nwait: 39/100\nwait: 60/100\nwait: 85/100\nrolled back: errors 4% against 1%\n= rolled back; the new version answered 113 times; now: ['old']\n--- slow\nwait: 28/100\nwait: 39/100\nwait: 60/100\nwait: 85/100\nrolled back: 1.5 s against 1.0 s\n= rolled back; the new version answered 113 times; now: ['old']\n--- without the old group: done done\nnobody yet: wait: 0/1000 wait: 0/1000 ['wait: 0/1000']\n",
    }),
    quiz("releases-quiz", L("Quiz: Checks and careful releases", "Квіз: Перевірки й обережні релізи"), [
      q(
        "rel-behaviour",
        L("There are no labelled answers for a check. What can still be tested?", "Для перевірки немає розмічених відповідей. Що все-таки можна протестувати?"),
        [
          L("Nothing at all: without right answers prepared by people a test has no meaning", "Нічого: без правильних відповідей, які підготували люди, тест не має сенсу"),
          L("How the answer reacts: a farther order can't arrive sooner", "Як реагує відповідь: дальше замовлення не може приїхати швидше"),
          L("Only the speed at which the model returns its answers", "Лише швидкість, з якою модель повертає відповіді"),
          L("Whether the model is certain enough of its own answers", "Чи достатньо модель упевнена у власних відповідях"),
        ],
        "b",
        L("Such checks compare the answers with each other: what must change them, and in which direction, and what mustn't.", "Такі перевірки порівнюють відповіді між собою: що має їх змінювати, у який бік, а що не має."),
      ),
      q(
        "rel-shaky",
        L("The gate is red every third time without a reason, and people press “launch again”. What's the best solution?", "Ворота червоніють щотретього разу без причини, і люди тиснуть «запустити ще раз». Яке рішення найкраще?"),
        [
          L("Remove the gate, since nobody pays attention to it", "Прибрати ворота, бо на них ніхто не зважає"),
          L("Launch all the cases ten times on each change in the code or the prompt", "На кожну зміну коду чи промпту запускати всі випадки по десять разів поспіль"),
          L("Repeat only the failures, count by majority, repair shaky cases", "Повторювати лише невдачі, рахувати за більшістю, лагодити хиткі випадки"),
          L("Demand that all the cases pass from the first attempt", "Вимагати, щоб усі випадки проходили з першої спроби"),
        ],
        "c",
        L("A check that people don't believe is worse than none: it takes up time and doesn't protect.", "Перевірка, якій не вірять, гірша за відсутню: вона забирає час і не захищає."),
      ),
      q(
        "rel-hash",
        L("Why is the version for a client chosen by a hash of the identifier and not at random for each request?", "Чому версію для клієнта обирають за хешем ідентифікатора, а не випадково на кожен запит?"),
        [
          L("So that the client always sees one version, and groups can be compared", "Щоб клієнт завжди бачив одну версію, а групи можна було порівняти"),
          L("Because computing a hash is several times cheaper than generating a random number", "Бо обчислити хеш у кілька разів дешевше, ніж згенерувати випадкове число"),
          L("So that the client's name isn't revealed to the model's provider", "Щоб ім'я клієнта не розкрилося провайдерові моделі"),
          L("Because random numbers aren't allowed in programs in production", "Бо випадкові числа в програмах у продакшні заборонені"),
        ],
        "a",
        L("And nothing has to be stored: the same identifier always gives the same number.", "І нічого не треба зберігати: той самий ідентифікатор завжди дає те саме число."),
      ),
      q(
        "rel-same-time",
        L("On Friday evening the canary has 4% of errors. Yesterday there was 1%. Should it be rolled back?", "У п'ятницю ввечері в канарки 4% помилок. Учора був 1%. Відкочувати?"),
        [
          L("Yes, errors have increased four times since yesterday", "Так, від учора помилок стало вчетверо більше"),
          L("No, 4% is a small number for a new version", "Ні, для нової версії 4% помилок — це цілком мале число"),
          L("Yes, releases on Fridays always have to be rolled back", "Так, п'ятничні релізи завжди треба відкочувати"),
          L("It depends on how many the old version has right now", "Залежить від того, скільки їх зараз у старої версії"),
        ],
        "d",
        L("If the old one also has 4%, the cause is common, such as an overloaded provider. The groups are compared at the same time.", "Якщо у старої теж 4%, причина спільна, наприклад перевантажений провайдер. Групи порівнюють у той самий час."),
      ),
      q(
        "rel-shadow",
        L("What should be remembered when launching a new assistant in shadow mode? Choose all that apply.", "Про що пам'ятати, запускаючи нового асистента в тіньовому режимі? Виберіть усі правильні варіанти."),
        [
          L("Clients must be shown both answers side by side", "Клієнтам треба показувати обидві відповіді поруч"),
          L("Its tools mustn't really change or send anything", "Його інструменти не повинні нічого насправді змінювати чи надсилати"),
          L("Requests to the model will have to be paid for twice", "За запити до моделі доведеться платити двічі"),
          L("The old version has to be turned off for this time", "Стару версію на цей час треба вимкнути"),
        ],
        ["b", "c"],
        L("A shadow only watches. The client sees the old version's answer and doesn't know about the experiment.", "Тінь лише спостерігає. Клієнт бачить відповідь старої версії й не знає про експеримент."),
      ),
      q(
        "rel-rollback",
        L("Which rollback can be relied on?", "На який відкат можна покластися?"),
        [
          L("A new release with the old code, built in about an hour", "Новий реліз зі старим кодом, який збирається близько години"),
          L("The one described in detail in the team's documentation", "Той, що докладно описаний у документації команди"),
          L("A switch that was tried recently, with the old version still working", "Перемикач, який нещодавно випробували, поки стара версія ще працює"),
          L("A backup of the database that was made last month", "Резервна копія бази даних, зроблена минулого місяця"),
        ],
        "c",
        L("An untested way back usually turns out not to work exactly when it's needed.", "Неперевірена дорога назад зазвичай не працює саме тоді, коли вона потрібна."),
      ),
    ]),
  ],
};
