import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const TRACE_HEAD = py`import re
from contextlib import contextmanager
from hashlib import sha256

MODEL, INPUT, OUTPUT = "gen_ai.request.model", "gen_ai.usage.input_tokens", "gen_ai.usage.output_tokens"
PRICES = {"big": (4, 20), "small": (0.5, 2)}          # for a million tokens
SECRET = {"api_key", "authorization", "password"}
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]*\w")
PHONE = re.compile(r"\+?\(?\d[\d ()-]{8,}\d")
`;

const TRACE_CHECKS = py`
class Clock:
    now = 0.0
    def __call__(self):
        return self.now

def request(tracer, clock, question="Where is my order?", slow=0.0, broken=False, **attributes):
    """An answer of the assistant: a search, a model, a tool, and the model again."""
    with tracer.span("answer", question=question, **attributes) as root:
        clock.now += 0.1
        with tracer.span("search") as search:
            clock.now += 0.3
            search.set(found=3)
        with tracer.span("model", **{MODEL: "small", INPUT: 2000, OUTPUT: 100}):
            clock.now += 0.9
        with tracer.span("tool: order", api_key="sk-12345"):
            clock.now += 0.2
            with tracer.span("database"):
                clock.now += 1.1
                if broken:
                    raise TimeoutError("the database is silent")
        with tracer.span("model", **{MODEL: "big", INPUT: 3000}) as model:
            clock.now += 1.5 + slow
            model.set(**{OUTPUT: 400})
        root.set(answer="We'll write to olha@example.com or call +380 67 123 45 67")

def attempt(function, *args, **more):
    try:
        return function(*args, **more)
    except Exception as error:
        return type(error).__name__

clock = Clock()
tracer = Tracer(clock)
request(tracer, clock, "My number is (044) 123-45-67, order 1042")
print("traces:", len(tracer.roots))
root = (tracer.roots or [Span("nothing", 0)])[0]
print(*(render(root) or ["-"]), sep="\n")
print(root.attributes)
print("the key:", [span.attributes.get("api_key") for span in walk(root) if span.name.startswith("tool")], "| found:", [span.attributes["found"] for span in walk(root) if "found" in span.attributes])
print("own time:", {span.name: round(own_time(span), 2) for span in walk(root)}, "|", bottleneck(root))
print("cost:", round(cost(root), 6))

print("--- a failure")
print(attempt(request, tracer, clock, broken=True), "| the end is written:", [span.end is not None for span in walk(tracer.roots[-1])] if tracer.roots else None)
print(*(render(tracer.roots[-1]) if tracer.roots else ["-"]), sep="\n")
with tracer.span("after the failure"):
    pass
print("a new root:", tracer.roots[-1].name if tracer.roots else None, len(tracer.roots))

print("--- what to keep")
tracer = Tracer(clock)
request(tracer, clock)
attempt(request, tracer, clock, broken=True)
request(tracer, clock, slow=3.0)
request(tracer, clock, feedback="down")
request(tracer, clock, feedback="up")
print([keep(root, "request-7", 0) for root in tracer.roots])
ordinary = tracer.roots[0] if tracer.roots else root
print("of 1000 ordinary ones:", [sum(keep(ordinary, f"request-{i}", share) for i in range(1000)) for share in (0, 1, 10, 100)])
`;

const BURN_HEAD = py`from collections import namedtuple
from itertools import accumulate
import random

Rule = namedtuple("Rule", "kind long short speed")
MINIMUM = 100          # requests in the long window
RULES = [Rule("page", 60, 5, 14.4), Rule("page", 360, 30, 6), Rule("ticket", 1440, 120, 3)]
`;

const BURN_CHECKS = py`
def day(seed, share, daytime=60, night=2):
    """Requests for 1440 minutes: at night there are few of them. share(minute) is the share of failures."""
    generator = random.Random(seed)
    result = []
    for minute in range(1440):
        total = generator.randint(0, night * 2) if minute < 420 else generator.randint(daytime // 2, daytime * 3 // 2)
        result.append((total, sum(generator.random() < share(minute) for _ in range(total))))
    return result

few = [(10, 0), (10, 1), (0, 0), (20, 4)]
print("burn:", [round(burn(few, now, window, 0.99), 2) for now, window in ((3, 1), (3, 2), (3, 60), (0, 5), (2, 1))])
print("naive:", naive(few, 0.05), naive([(2, 1), (2, 1), (2, 0), (2, 1)], 0.05))
print("budget:", round(budget_left([(1000, 5)], 0.99), 2), round(budget_left([(1000, 20)], 0.99), 2), budget_left([(0, 0)], 0.99))

quiet = lambda minute: 0.003
DAYS = {
    "an ordinary day": quiet,
    "a collapse at 12:00 for 20 minutes": lambda minute: 0.6 if 720 <= minute < 740 else 0.003,
    "a slow fire since 9:00": lambda minute: 0.08 if minute >= 540 else 0.003,
    "a little worse all day": lambda minute: 0.04,
    "two bad minutes": lambda minute: 0.5 if 800 <= minute < 802 else 0.003,
}
for name, share in DAYS.items():
    minutes = day(7, share)
    print(f"{name}: naive {naive(minutes, 0.05)} calls;", watch(minutes, RULES, 0.99), f"| left of the day's budget: {budget_left(minutes, 0.99):.0%}")

three = day(1, quiet) + day(2, quiet) + day(3, lambda minute: 0.05)
print("three days:", watch(three, RULES, 0.99), days_left(three, 0.99))
print("calm:", days_left([(10, 0)] * 1440, 0.99), "| over:", days_left([(10, 5)] * 1440, 0.99))
`;

export const observabilityModule: ModuleDef = {
  slug: "tracing-and-monitoring",
  title: L("Seeing what happens", "Бачити, що відбувається"),
  slides: [
    lecture("traces-and-metrics", L("Metrics, traces and logs", "Метрики, трейси й логи")),
    pyPractice({
      slug: "build-a-trace",
      title: L("Practice: A tracer of your own", "Практика: Власний трейсер"),
      starter: py`${TRACE_HEAD}
def clean(key, value):
    # TODO
    return value

class Span:
    def __init__(self, name, start):
        self.name, self.start, self.end = name, start, None
        self.attributes, self.children, self.status = {}, [], "ok"

    def set(self, **attributes):
        # TODO: clean them
        self.attributes.update(attributes)

class Tracer:
    def __init__(self, clock):
        self.clock, self.roots = clock, []
        # TODO: which spans are open now?

    @contextmanager
    def span(self, name, **attributes):
        # TODO: a parent, the end, the status
        yield Span(name, self.clock())

def walk(span):
    # TODO
    return [span]

def own_time(span):
    # TODO
    return 0.0

def cost(span):
    # TODO
    return 0.0

def bottleneck(span):
    # TODO
    return span.name

def render(span):
    # TODO
    return []

def keep(span, identifier, share):
    # TODO
    return True

# ---- Checks: don't change the code below ----${TRACE_CHECKS}`,
      solution: py`${TRACE_HEAD}
def clean(key, value):
    if key in SECRET:
        return "***"
    if isinstance(value, str):
        return PHONE.sub("[phone]", EMAIL.sub("[email]", value))
    return value

class Span:
    def __init__(self, name, start):
        self.name, self.start, self.end = name, start, None
        self.attributes, self.children, self.status = {}, [], "ok"

    def set(self, **attributes):
        self.attributes.update({key: clean(key, value) for key, value in attributes.items()})

class Tracer:
    def __init__(self, clock):
        self.clock, self.roots = clock, []
        self.open = []

    @contextmanager
    def span(self, name, **attributes):
        span = Span(name, self.clock())
        span.set(**attributes)
        if self.open:
            self.open[-1].children.append(span)
        self.open.append(span)
        try:
            yield span
        except Exception as error:
            span.status = f"error: {type(error).__name__}"
            raise
        finally:
            span.end = self.clock()
            self.open.pop()
            if not self.open:
                self.roots.append(span)

def walk(span):
    return [span] + [inner for child in span.children for inner in walk(child)]

def duration(span):
    return span.end - span.start

def own_time(span):
    return duration(span) - sum(duration(child) for child in span.children)

def cost(span):
    total = 0
    for part in walk(span):
        if MODEL in part.attributes:
            price_in, price_out = PRICES[part.attributes[MODEL]]
            total += part.attributes.get(INPUT, 0) * price_in + part.attributes.get(OUTPUT, 0) * price_out
    return total / 1_000_000

def bottleneck(span):
    return max(walk(span), key=own_time).name

def render(span):
    line = f"{span.name} {duration(span):.1f} s"
    if span.status != "ok":
        line += f" ! {span.status}"
    return [line] + ["  " + inner for child in span.children for inner in render(child)]

def keep(span, identifier, share):
    if any(part.status != "ok" for part in walk(span)):
        return True
    if duration(span) > 5 or span.attributes.get("feedback") == "down":
        return True
    return int(sha256(identifier.encode()).hexdigest(), 16) % 100 < share

# ---- Checks: don't change the code below ----${TRACE_CHECKS}`,
      expectedOutput: "traces: 1\nanswer 4.1 s\n  search 0.3 s\n  model 0.9 s\n  tool: order 1.3 s\n    database 1.1 s\n  model 1.5 s\n{'question': 'My number is [phone], order 1042', 'answer': \"We'll write to [email] or call [phone]\"}\nthe key: ['***'] | found: [3]\nown time: {'answer': 0.1, 'search': 0.3, 'model': 1.5, 'tool: order': 0.2, 'database': 1.1} | model\ncost: 0.0212\n--- a failure\nTimeoutError | the end is written: [True, True, True, True, True]\nanswer 2.6 s ! error: TimeoutError\n  search 0.3 s\n  model 0.9 s\n  tool: order 1.3 s ! error: TimeoutError\n    database 1.1 s ! error: TimeoutError\na new root: after the failure 3\n--- what to keep\n[False, True, True, True, False]\nof 1000 ordinary ones: [0, 16, 100, 1000]\n",
    }),
    lecture("drift-and-alerts", L("Quality, promises and alerts", "Якість, обіцянки й сповіщення")),
    pyPractice({
      slug: "burn-rate-alerts",
      title: L("Practice: Alerts that matter", "Практика: Сповіщення, які важать"),
      starter: py`${BURN_HEAD}
def burn(minutes, now, window, slo):
    # TODO
    return 0.0

def firing(minutes, now, rules, slo):
    # TODO
    return None

def watch(minutes, rules, slo):
    """[(minute, kind), ...], only the changes"""
    # TODO
    return []

def naive(minutes, limit):
    # TODO
    return 0

def budget_left(minutes, slo):
    # TODO
    return 1

def days_left(minutes, slo, period=30):
    # TODO
    return None

# ---- Checks: don't change the code below ----${BURN_CHECKS}`,
      solution: py`${BURN_HEAD}
def burn(minutes, now, window, slo):
    recent = minutes[max(0, now - window + 1):now + 1]
    total, bad = sum(total for total, _ in recent), sum(bad for _, bad in recent)
    return bad / total / (1 - slo) if total else 0.0

def requests(minutes, now, window):
    return sum(total for total, _ in minutes[max(0, now - window + 1):now + 1])

def firing(minutes, now, rules, slo):
    for rule in rules:
        # The short window first: it's quicker to count
        if burn(minutes, now, rule.short, slo) >= rule.speed and burn(minutes, now, rule.long, slo) >= rule.speed and requests(minutes, now, rule.long) >= MINIMUM:
            return rule.kind
    return None

def watch(minutes, rules, slo):
    """[(minute, kind), ...], only the changes"""
    events, state = [], "ok"
    for now in range(len(minutes)):
        current = firing(minutes, now, rules, slo) or "ok"
        if current != state:
            events.append((now, current))
            state = current
    return events

def naive(minutes, limit):
    alarms = [bad / total > limit if total else False for total, bad in minutes]
    return sum(alarm and not before for before, alarm in zip([False] + alarms, alarms))

def budget_left(minutes, slo):
    total, bad = sum(total for total, _ in minutes), sum(bad for _, bad in minutes)
    return 1 - bad / (total * (1 - slo)) if total else 1

def days_left(minutes, slo, period=30):
    last = sum(bad for _, bad in minutes[-1440:])
    if not last:
        return None
    daily = sum(total for total, _ in minutes) / len(minutes) * 1440
    left = period * daily * (1 - slo) - sum(bad for _, bad in minutes)
    return round(max(0, left / last), 1)

# ---- Checks: don't change the code below ----${BURN_CHECKS}`,
      expectedOutput: "burn: [20.0, 20.0, 12.5, 0.0, 0.0]\nnaive: 2 2\nbudget: 0.5 -1.0 1\nan ordinary day: naive 3 calls; [] | left of the day's budget: 70%\na collapse at 12:00 for 20 minutes: naive 4 calls; [(733, 'page'), (743, 'ticket'), (855, 'ok')] | left of the day's budget: -52%\na slow fire since 9:00: naive 160 calls; [(620, 'ticket'), (810, 'page')] | left of the day's budget: -600%\na little worse all day: naive 242 calls; [(84, 'ticket'), (115, 'ok'), (162, 'ticket')] | left of the day's budget: -298%\ntwo bad minutes: naive 4 calls; [] | left of the day's budget: 62%\nthree days: [(3880, 'ticket')] 4.8\ncalm: None | over: 0\n",
    }),
    quiz("observability-quiz", L("Quiz: Seeing what happens", "Квіз: Бачити, що відбувається"), [
      q(
        "obs-signal",
        L("One client complains about one strange answer yesterday. What will help the most?", "Один клієнт скаржиться на одну дивну вчорашню відповідь. Що допоможе найбільше?"),
        [
          L("A graph with the average time of the answers for the week", "Графік середнього часу відповідей за весь тиждень"),
          L("The share of errors over the past hour by version", "Частка помилок за останню годину за версіями"),
          L("The trace of that request, found by its identifier", "Трейс того запиту, знайдений за ідентифікатором"),
          L("The size of the bill from the provider for that day", "Розмір рахунку від провайдера за той день"),
        ],
        "c",
        L("Metrics speak about all the requests together. A trace shows what happened inside one.", "Метрики говорять про всі запити разом. Трейс показує, що було всередині одного."),
      ),
      q(
        "obs-tail",
        L("Traces are expensive to keep, so a random 1% is kept. What's the disadvantage?", "Зберігати трейси дорого, тож лишають випадковий 1%. Чим це погано?"),
        [
          L("Rare failures are almost never among those kept", "Рідкісні збої майже ніколи не потрапляють до збережених"),
          L("A random choice is forbidden by the OpenTelemetry standard", "Випадковий вибір заборонений чинним стандартом OpenTelemetry"),
          L("1% is too much, and the disk will be full within a day", "1% — це забагато, і диск заповниться за один день"),
          L("The clients will notice that their requests aren't being kept", "Клієнти помітять, що їхніх запитів не зберігають"),
        ],
        "a",
        L("Decide at the end of the request: keep all the errors, the slow ones and the complaints, and a small share of the rest.", "Вирішуйте наприкінці запиту: лишайте всі помилки, повільні та скарги, а решти — малу частку."),
      ),
      q(
        "obs-average",
        L("The average time of an answer is 2.7 s. What can be said about the experience of clients?", "Середній час відповіді 2,7 с. Що можна сказати про досвід клієнтів?"),
        [
          L("Most of them wait for approximately 2.7 seconds", "Більшість із них чекає приблизно 2,7 секунди"),
          L("Nobody waits for longer than 5.4 seconds", "Ніхто не чекає довше ніж 5,4 секунди"),
          L("Half of them wait less than 2.7 s and half more", "Половина чекає менше за 2,7 с, а половина більше"),
          L("Almost nothing: percentiles are needed", "Майже нічого: потрібні перцентилі"),
        ],
        "d",
        L("The same average comes from \"everyone waited a little\" and from \"one in twenty waited half a minute\".", "Те саме середнє виходить і тоді, коли «всі трохи почекали», і тоді, коли «кожен двадцятий чекав пів хвилини»."),
      ),
      q(
        "obs-chance",
        L("The share of refusals was 6%, and today it's 9%. There were 100 requests on each day. What does it mean?", "Частка відмов була 6%, а сьогодні 9%. Обидва дні було по 100 запитів. Що це означає?"),
        [
          L("The model has become one and a half times worse in a day", "Модель за день стала в півтора раза гіршою"),
          L("Most likely chance: there are too few requests", "Найімовірніше випадковість: запитів замало"),
          L("The provider has secretly replaced the model", "Провайдер потай підмінив модель"),
          L("The error budget for the month has been used up", "Бюджет помилок на місяць вичерпано"),
        ],
        "b",
        L("Three extra refusals are easily explained by chance. With ten thousand requests the same difference would be a real change.", "Три зайві відмови легко пояснити випадковістю. За десяти тисяч запитів така сама різниця була б справжньою зміною."),
      ),
      q(
        "obs-burn",
        L("The SLO is 99%, and 5% of requests have been failing for an hour. What's the burn rate?", "SLO 99%, і вже годину не вдається 5% запитів. Яка швидкість горіння?"),
        [
          L("0.05, since that's the share of requests which fail", "0,05, бо саме така частка запитів не вдається"),
          L("95, since that's how many per cent still succeed", "95, бо саме стільки відсотків досі вдається"),
          L("5: the errors are five times more than allowed", "5: помилок уп'ятеро більше, ніж дозволено"),
          L("99, because that's the promise that has been given", "99, бо саме таку обіцянку було дано"),
        ],
        "c",
        L("At such a speed the budget of 30 days will be used up in 6 days.", "За такої швидкості бюджет 30 днів скінчиться за 6 днів."),
      ),
      q(
        "obs-alerts",
        L("Which alerts are worth waking a person up for? Choose all that apply.", "Заради яких сповіщень варто будити людину? Виберіть усі правильні варіанти."),
        [
          L("The processor has been loaded at 85% for a few minutes", "Процесор кілька хвилин завантажено на 85%"),
          L("Clients are getting errors, and the budget is burning 15 times too fast", "Клієнти отримують помилки, і бюджет горить у 15 разів швидше"),
          L("At night one of two requests failed within a single minute", "Уночі за одну хвилину не вдався один із двох запитів"),
          L("Spending per hour has become ten times higher than usual", "Витрати за годину стали вдесятеро більшими за звичні"),
        ],
        ["b", "d"],
        L("Both demand action now. The load of the processor harms nobody by itself, and one failed request is chance.", "Обидва вимагають дії зараз. Завантаження процесора саме нікому не шкодить, а один невдалий запит — випадковість."),
      ),
    ]),
  ],
};
