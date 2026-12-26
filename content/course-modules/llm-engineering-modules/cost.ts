import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const PICK_HEAD = py`import random
from dataclasses import dataclass
from math import ceil

@dataclass(frozen=True)
class Model:
    name: str
    input: float    # the price of a million input tokens
    output: float   # the price of a million output tokens
    features: frozenset = frozenset()

@dataclass(frozen=True)
class Run:
    """The answer of a model to one case of our test."""
    ok: bool
    seconds: float
    input: int
    output: int

@dataclass(frozen=True)
class Report:
    name: str
    quality: float   # the share of right answers
    cost: float      # the price of 1000 requests
    p95: float       # 95% of the answers came within this many seconds
`;

const PICK_CHECKS = py`
def show(r):
    print(f"{r.name:<14} quality {r.quality:.1%}, 1000 requests {r.cost:6.2f}, p95 {r.p95:4.1f} s, with failures {full_cost(r, 0.5):6.2f}")

quick = Model("quick", 1, 10)
print("by hand:", report(quick, [Run(True, 1, 1000, 100), Run(False, 9, 3000, 100)]))
print("p95 of 1..40:", report(quick, [Run(True, s, 0, 0) for s in range(40, 0, -1)]).p95)

IMAGES = frozenset({"images"})
MODELS = [Model("small", 0.2, 1), Model("middle", 2, 10, IMAGES), Model("large", 5, 25, IMAGES), Model("old-large", 8, 40, IMAGES), Model("own-server", 0.7, 0.7, frozenset({"private"}))]
PLAN = {"small": (0.80, 0.9, 200), "middle": (0.93, 2.0, 300), "large": (0.97, 4.0, 500), "old-large": (0.90, 6.0, 500), "own-server": (0.76, 3.0, 300)}

rng = random.Random(4)
cases = [rng.random() for _ in range(200)]   # how hard each case is
RUNS = {name: [Run(hard < quality, seconds * rng.uniform(0.7, 1.3) * (3 if rng.random() < 0.03 else 1), 1500, int(output * rng.uniform(0.8, 1.2))) for hard in cases]
        for name, (quality, seconds, output) in PLAN.items()}
reports = [report(m, RUNS[m.name]) for m in MODELS]
for r in reports:
    show(r)
print("worth considering:", [r.name for r in pareto(reports)])
print("twins stay both:", len(pareto([Report("a", 0.9, 1, 1), Report("b", 0.9, 1, 1), Report("c", 0.9, 2, 1)])))

def ask(**conditions):
    try:
        print(conditions, "->", *pick(MODELS, reports, **conditions))
    except ValueError as error:
        print(conditions, "-> ValueError:", error)

ask(failure=0)
ask(failure=0.5)
ask(failure=0.02, quality=0.85, p95=4)
ask(failure=0.5, needs={"private"})
ask(failure=0.5, needs={"private"}, quality=0.9)

# The check of the cheap model's answer notices most of the mistakes and sometimes raises a false alarm.
trusted = [rng.random() < (0.95 if run.ok else 0.1) for run in RUNS["small"]]
both = cascade(MODELS[0], RUNS["small"], trusted, MODELS[2], RUNS["large"])
show(both)
print("asked the large one:", trusted.count(False), "times of", len(trusted))
`;

const CACHE_HEAD = py`import json
from dataclasses import dataclass, field

def size(pieces):
    """A rough number of tokens."""
    return sum(len(piece) // 4 for piece in pieces)

@dataclass(frozen=True)
class Usage:
    read: int    # tokens taken from the cache
    write: int   # tokens put into the cache
    fresh: int   # ordinary input tokens

    @property
    def cost(self):
        """In ordinary input tokens."""
        return self.read * 0.1 + self.write * 1.25 + self.fresh
`;

const CACHE_CHECKS = py`
cache = Cache(ttl=300, minimum=100)
a, b, c = "a" * 400, "b" * 400, "c" * 40   # 100, 100 and 10 tokens
print("the first time:", cache.ask([a, b, c], [1, 2], now=0))
print("the same beginning:", cache.ask([a, b, "d" * 40], [1, 2], now=200))
print("only a is common:", cache.ask([a, "x" * 400], [2], now=250))
print("the timer was moved:", cache.ask([a, b, c], [2], now=499))
print("too late:", cache.ask([a, b, c], [2], now=800))
print("another order:", cache.ask([b, a, c], [2], now=801))
print("too short to be saved:", cache.ask([c], [1], now=802), cache.ask([c], [1], now=803))
print("nothing is marked:", cache.ask([a, b, c], [], now=5000))

TOOLS = [{"name": "refund", "description": "Return the money. " * 40}, {"name": "find_order", "description": "Find an order. " * 40}]
RULES = "You are the assistant of the shop Lampa. " * 100

pieces, marks = build(TOOLS, RULES, "Olha, 10:00", ["Hello!", "Good morning!"], "Where's my lamp?")
print(len(pieces), marks, [json.loads(p)["name"] for p in pieces[:2]], pieces[2] == RULES, repr(pieces[-1]))
shuffled = [dict(reversed(tool.items())) for tool in reversed(TOOLS)]
print("the order of the tools doesn't matter:", build(shuffled, RULES, "Olha, 10:00", [], "Hi")[0] == build(TOOLS, RULES, "Olha, 10:00", [], "Hi")[0])

def careless(tools, rules, facts, history, question):
    pieces = [f"Now: {facts}", rules, *[json.dumps(tool) for tool in tools], *history, question]
    return pieces, [len(pieces)]

def chat(cache, make, user, times):
    history, total, read = [], 0, 0
    for now in times:
        pieces, marks = make(TOOLS, RULES, f"{user}, {now} s", history, "And where's my lamp? " * 5)
        usage = cache.ask(pieces, marks, now)
        total, read = total + usage.cost, read + usage.read
        history += [pieces[-1], "It's on the way. " * 10]
    return round(total), read

times = range(0, 1200, 60)
print("careless:", chat(Cache(300, 1024), careless, "Olha", times))
cache = Cache(300, 1024)
print("stable:", chat(cache, build, "Olha", times))
print("the next user, the same rules:", cache.ask(*build(TOOLS, RULES, "Ivan", [], "Hello!"), now=1200))
print("they answer once in 10 minutes:", chat(Cache(300, 1024), build, "Olha", range(0, 12000, 600)), "| with an hour in the cache:", chat(Cache(3600, 1024), build, "Olha", range(0, 12000, 600)))
`;

export const costModule: ModuleDef = {
  slug: "choice-and-cost",
  title: L("Choosing a model, cost and speed", "Вибір моделі, вартість і швидкість"),
  slides: [
    lecture("choosing-a-model", L("Choosing a model", "Вибір моделі")),
    pyPractice({
      slug: "pick-a-model",
      title: L("Practice: Picking a model", "Практика: Обрати модель"),
      starter: py`${PICK_HEAD}
def report(model, runs):
    """Sum up the answers of a model."""
    # TODO
    return Report(model.name, 0.0, 0.0, 0.0)

def full_cost(report, failure):
    """The price of 1000 tasks if a person corrects each failure for the price failure."""
    # TODO
    return 0.0

def pareto(reports):
    """Without those that another model beats in something and doesn't lose to in anything."""
    # TODO
    return list(reports)

def pick(models, reports, failure, needs=frozenset(), quality=0.0, p95=float("inf")):
    """(the name of the cheapest suitable model, {the name of an unsuitable one: the reason})"""
    # TODO
    return "", {}

def cascade(first, first_runs, trusted, second, second_runs):
    """The first model answers everything, and the second one what isn't trusted. Returns a Report."""
    # TODO
    return Report("", 0.0, 0.0, 0.0)

# ---- Checks: don't change the code below ----${PICK_CHECKS}`,
      solution: py`${PICK_HEAD}
def price(model, run):
    return (run.input * model.input + run.output * model.output) / 1_000_000

def summary(name, oks, prices, seconds):
    n = len(oks)
    return Report(name, sum(oks) / n, 1000 * sum(prices) / n, sorted(seconds)[ceil(0.95 * n) - 1])

def report(model, runs):
    """Sum up the answers of a model."""
    return summary(model.name, [r.ok for r in runs], [price(model, r) for r in runs], [r.seconds for r in runs])

def full_cost(report, failure):
    """The price of 1000 tasks if a person corrects each failure for the price failure."""
    return report.cost + 1000 * (1 - report.quality) * failure

def pareto(reports):
    """Without those that another model beats in something and doesn't lose to in anything."""
    def key(r):
        return -r.quality, r.cost, r.p95
    def beats(a, b):
        return key(a) != key(b) and all(x <= y for x, y in zip(key(a), key(b)))
    return [r for r in reports if not any(beats(other, r) for other in reports)]

def pick(models, reports, failure, needs=frozenset(), quality=0.0, p95=float("inf")):
    """(the name of the cheapest suitable model, {the name of an unsuitable one: the reason})"""
    suitable, reasons = [], {}
    for model, r in zip(models, reports):
        missing = sorted(set(needs) - model.features)
        if missing:
            reasons[r.name] = f"no {', '.join(missing)}"
        elif r.quality < quality:
            reasons[r.name] = f"quality {r.quality:.2f}"
        elif r.p95 > p95:
            reasons[r.name] = f"p95 {r.p95:.1f} s"
        else:
            suitable.append(r)
    if not suitable:
        raise ValueError(f"nothing fits: {reasons}")
    return min(suitable, key=lambda r: full_cost(r, failure)).name, reasons

def cascade(first, first_runs, trusted, second, second_runs):
    """The first model answers everything, and the second one what isn't trusted. Returns a Report."""
    oks, prices, seconds = [], [], []
    for a, sure, b in zip(first_runs, trusted, second_runs):
        oks.append(a.ok if sure else b.ok)
        prices.append(price(first, a) + (0 if sure else price(second, b)))
        seconds.append(a.seconds + (0 if sure else b.seconds))
    return summary(f"{first.name}+{second.name}", oks, prices, seconds)

# ---- Checks: don't change the code below ----${PICK_CHECKS}`,
      expectedOutput: "by hand: Report(name='quick', quality=0.5, cost=3.0, p95=9)\np95 of 1..40: 38\nsmall          quality 75.0%, 1000 requests   0.50, p95  1.2 s, with failures 125.50\nmiddle         quality 92.5%, 1000 requests   5.99, p95  2.5 s, with failures  43.49\nlarge          quality 97.0%, 1000 requests  20.06, p95  5.1 s, with failures  35.06\nold-large      quality 87.5%, 1000 requests  31.78, p95  7.7 s, with failures  94.28\nown-server     quality 70.5%, 1000 requests   1.26, p95  3.9 s, with failures 148.76\nworth considering: ['small', 'middle', 'large']\ntwins stay both: 2\n{'failure': 0} -> small {}\n{'failure': 0.5} -> large {}\n{'failure': 0.02, 'quality': 0.85, 'p95': 4} -> middle {'small': 'quality 0.75', 'large': 'p95 5.1 s', 'old-large': 'p95 7.7 s', 'own-server': 'quality 0.70'}\n{'failure': 0.5, 'needs': {'private'}} -> own-server {'small': 'no private', 'middle': 'no private', 'large': 'no private', 'old-large': 'no private'}\n{'failure': 0.5, 'needs': {'private'}, 'quality': 0.9} -> ValueError: nothing fits: {'small': 'no private', 'middle': 'no private', 'large': 'no private', 'old-large': 'no private', 'own-server': 'quality 0.70'}\nsmall+large    quality 95.5%, 1000 requests   5.43, p95  5.4 s, with failures  27.93\nasked the large one: 50 times of 200\n",
    }),
    lecture("cost-and-latency", L("Cheaper and faster", "Дешевше й швидше")),
    pyPractice({
      slug: "prompt-cache",
      title: L("Practice: A prompt cache", "Практика: Кеш промптів"),
      starter: py`${CACHE_HEAD}
@dataclass
class Cache:
    ttl: float
    minimum: int
    saved: dict = field(default_factory=dict)   # {the beginning of a request as a tuple: until when it's kept}

    def ask(self, pieces, marks, now):
        """Count one request. marks: after how many pieces to save the beginning. Returns Usage."""
        # TODO
        return Usage(0, 0, 0)

def build(tools, rules, facts, history, question):
    """(the pieces of a request, the marks), so that as much as possible is repeated from request to request."""
    # TODO
    return ["{\"name\": \"\"}", "{\"name\": \"\"}", "", ""], []

# ---- Checks: don't change the code below ----${CACHE_CHECKS}`,
      solution: py`${CACHE_HEAD}
@dataclass
class Cache:
    ttl: float
    minimum: int
    saved: dict = field(default_factory=dict)   # {the beginning of a request as a tuple: until when it's kept}

    def ask(self, pieces, marks, now):
        """Count one request. marks: after how many pieces to save the beginning. Returns Usage."""
        pieces = tuple(pieces)
        read = written = 0
        if marks:
            found = [start for start, until in self.saved.items() if until >= now and pieces[:len(start)] == start and len(start) <= max(marks)]
            if found:
                longest = max(found, key=len)
                self.saved[longest] = now + self.ttl
                read = size(longest)
        for mark in marks:
            start = pieces[:mark]
            if size(start) >= self.minimum:
                self.saved[start] = now + self.ttl
                written = max(written, size(start) - read)
        return Usage(read, written, size(pieces) - read - written)

def build(tools, rules, facts, history, question):
    """(the pieces of a request, the marks), so that as much as possible is repeated from request to request."""
    stable = [json.dumps(tool, sort_keys=True) for tool in sorted(tools, key=lambda tool: tool["name"])] + [rules]
    pieces = [*stable, *history, f"{facts}\n{question}"]
    return pieces, [len(stable), len(pieces)]

# ---- Checks: don't change the code below ----${CACHE_CHECKS}`,
      expectedOutput: "the first time: Usage(read=0, write=200, fresh=10)\nthe same beginning: Usage(read=200, write=0, fresh=10)\nonly a is common: Usage(read=100, write=100, fresh=0)\nthe timer was moved: Usage(read=200, write=0, fresh=10)\ntoo late: Usage(read=0, write=200, fresh=10)\nanother order: Usage(read=0, write=200, fresh=10)\ntoo short to be saved: Usage(read=0, write=0, fresh=10) Usage(read=0, write=0, fresh=10)\nnothing is marked: Usage(read=0, write=0, fresh=210)\n6 [3, 6] ['find_order', 'refund'] True \"Olha, 10:00\\nWhere's my lamp?\"\nthe order of the tools doesn't matter: True\ncareless: (51248, 0)\nstable: (7317, 38779)\nthe next user, the same rules: Usage(read=1374, write=2, fresh=0)\nthey answer once in 10 minutes: (51912, 0) | with an hour in the cache: (7317, 38779)\n",
    }),
    quiz("choice-and-cost-quiz", L("Quiz: Choice, cost and speed", "Квіз: Вибір, вартість і швидкість"), [
      q(
        "cost-first-model",
        L("You're building the first version of an assistant and don't know yet whether the task can be solved. Which model should you begin with?", "Ви робите першу версію асистента й ще не знаєте, чи задачу взагалі можна розв'язати. З якої моделі почати?"),
        [
          L("With the cheapest one, and improve the prompt until it works", "З найдешевшої, і покращувати промпт, доки не запрацює"),
          L("With an open one on your own server, so as not to depend on anyone", "З відкритої на власному сервері, щоб ні від кого не залежати"),
          L("With a strong one, and look for a cheaper one when there's a test", "Із сильної, а дешевшу шукати, коли буде тест"),
          L("With the one that is the first in a public rating", "З тієї, що перша в публічному рейтингу"),
        ],
        "c",
        L("If a strong model fails, the matter is in the task or the data. If it copes, its answers and your test will show how far you can go down.", "Якщо не впоралася сильна модель, справа в задачі або даних. Якщо впоралася, її відповіді й ваш тест покажуть, наскільки можна знизити рівень."),
      ),
      q(
        "cost-per-task",
        L("Model A costs 1 for 1000 requests and is right in 80% of cases, model B costs 20 and is right in 95%. A person corrects each mistake for 0.5. Which is cheaper?", "Модель A коштує 1 за 1000 запитів і права у 80% випадків, модель B коштує 20 і права у 95%. Людина виправляє кожну помилку за 0,5. Що дешевше?"),
        [
          L("B: 45 against 101", "B: 45 проти 101"),
          L("A: it's 20 times cheaper", "A: вона у 20 разів дешевша"),
          L("They're equal: the mistakes compensate for the price", "Однаково: помилки компенсують ціну"),
          L("It can't be calculated without the number of tokens", "Без кількості токенів порахувати неможливо"),
        ],
        "a",
        L("A: 1 + 200 × 0.5 = 101. B: 20 + 50 × 0.5 = 45. The price of a finished task counts, not of a request.", "A: 1 + 200 × 0,5 = 101. B: 20 + 50 × 0,5 = 45. Важить ціна готової задачі, а не запиту."),
      ),
      q(
        "cost-latency-output",
        L("An answer takes 12 seconds: 1000 tokens of input and 900 of output. What will speed it up the most?", "Відповідь триває 12 секунд: 1000 вхідних токенів і 900 вихідних. Що пришвидшить її найбільше?"),
        [
          L("Cutting the input in half", "Скоротити вхід удвічі"),
          L("Cutting the output in half", "Скоротити вихід удвічі"),
          L("Caching the system prompt", "Кешувати системний промпт"),
          L("Raising the limit of requests", "Підвищити ліміт запитів"),
        ],
        "b",
        L("The output is written token by token, and nearly all the time goes into this. The input is read in parallel and quickly.", "Вихід пишеться токен за токеном, і майже весь час іде на це. Вхід читається паралельно й швидко."),
      ),
      q(
        "cost-cache-broken",
        L("Caching is on, but the usage always shows 0 tokens read. The system prompt begins with “Today is 25 December, 14:03:27”. What's wrong?", "Кешування увімкнено, але у витратах завжди 0 прочитаних токенів. Системний промпт починається з «Сьогодні 25 грудня, 14:03:27». Що не так?"),
        [
          L("The cache doesn't work with languages other than English", "Кеш не працює з мовами, крім англійської"),
          L("The cache has to be paid for separately, under a contract", "За кеш треба платити окремо, за договором"),
          L("The system prompt can't be cached, only the messages can", "Системний промпт кешувати не можна, лише повідомлення"),
          L("The beginning changes every second, so nothing coincides", "Початок змінюється щосекунди, тож нічого не збігається"),
        ],
        "d",
        L("A cache works with an unchanged beginning. Move the time to the end, into the last message, or give only the date.", "Кеш працює з незмінним початком. Перенесіть час у кінець, в останнє повідомлення, або дайте лише дату."),
      ),
      q(
        "cost-batch",
        L("Which tasks suit a batch API? Choose all that apply.", "Які задачі підходять для пакетного API? Виберіть усі правильні варіанти."),
        [
          L("The categories of 200,000 old letters", "Категорії 200 000 старих листів"),
          L("The next reply in a chat with a customer", "Наступна репліка в чаті з клієнтом"),
          L("A nightly run of a test over 500 cases", "Нічний прогін тесту на 500 випадках"),
          L("A hint while a person is typing", "Підказка, поки людина друкує"),
        ],
        ["a", "c"],
        L("A batch is about half the price, but the results come within hours. It's for work that nobody is waiting for at the screen.", "Пакет приблизно вдвічі дешевший, але результати приходять протягом годин. Він для роботи, на яку ніхто не чекає біля екрана."),
      ),
      q(
        "cost-cascade",
        L("A cheap model answers first, and what a check doesn't trust goes to a strong one. What does the quality of such a system depend on most?", "Спершу відповідає дешева модель, а те, чому не довіряє перевірка, іде до сильної. Від чого найбільше залежить якість такої системи?"),
        [
          L("On the speed of the strong model", "Від швидкості сильної моделі"),
          L("On the length of the system prompt", "Від довжини системного промпта"),
          L("On whether the check notices the mistakes of the cheap one", "Від того, чи помічає перевірка помилки дешевої"),
          L("On both models being made by the same provider", "Від того, чи обидві моделі одного провайдера"),
        ],
        "c",
        L("A mistake that has passed the check reaches the user, however good the second model is. That's why you need a check by code or by data.", "Помилка, яка пройшла перевірку, дійде до користувача, хоч якою доброю буде друга модель. Тому потрібна перевірка кодом або даними."),
      ),
    ]),
  ],
};
