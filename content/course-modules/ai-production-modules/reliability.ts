import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const BREAKER_HEAD = py`from collections import namedtuple

SORRY = "The assistant isn't available. Call us or write."
Step = namedtuple("Step", "name function breaker need")
Reply = namedtuple("Reply", "text step tried")

class Open(Exception):
    """The breaker is open: the service isn't asked."""

class BadRequest(Exception):
    """The request itself is wrong."""
`;

const BREAKER_CHECKS = py`
class Clock:
    now = 0
    def __call__(self):
        return self.now

class Service:
    """Prepared results: "+" is an answer, "-" a failure, "?" a wrong request. Each takes some seconds."""
    def __init__(self, name, clock, marks, seconds=1):
        self.name, self.clock, self.marks, self.seconds, self.calls = name, clock, list(marks), seconds, 0
    def __call__(self, question="?"):
        self.calls += 1
        self.clock.now += self.seconds
        mark = self.marks.pop(0) if len(self.marks) > 1 else self.marks[0]
        if mark == "-":
            raise TimeoutError(self.name)
        if mark == "?":
            raise BadRequest("too long")
        return f"{self.name}: 40 minutes"

def attempt(action, *args):
    try:
        return action(*args)
    except Exception as error:
        return type(error).__name__

clock = Clock()
service = Service("model", clock, "--+--?-+-+?+", seconds=0)
breaker = Breaker(clock)
print("--- the breaker")
for pause in (0, 0, 0, 0, 0, 0, 0, 0, 29, 1, 0, 30, 0):
    clock.now += pause
    print(f"t={clock.now:<3} {attempt(breaker.call, service):<20} {breaker.state}, calls: {service.calls}")
clock = Clock()
service, breaker = Service("model", clock, "--?+", seconds=0), Breaker(clock, failures=2, pause=5)
results = [attempt(breaker.call, service) for _ in range(3)]
clock.now = 5
print(results, attempt(breaker.call, service), breaker.state, attempt(breaker.call, service))

def ladder(main, spare, total=10, seconds=(1, 1)):
    clock = Clock()
    services = Service("model", clock, main, seconds[0]), Service("spare", clock, spare, seconds[1])
    steps = [Step("model", services[0], Breaker(clock), 4), Step("spare", services[1], Breaker(clock), 4), Step("rule", lambda question: "usually 40-60 minutes", None, 0)]
    return Ladder(steps, clock, total), services, clock

print("--- the ladder")
steps, services, clock = ladder("+--------+", "+++-----+")
for number in range(9):
    print(attempt(steps.ask, "When?"))
print("asked:", [service.calls for service in services], steps.share())
steps, services, clock = ladder("-", "+", total=10, seconds=(8, 1))
print("no time:", attempt(steps.ask, "When?"))
steps, services, clock = ladder("?", "+")
print("a wrong request:", attempt(steps.ask, "a" * 9), "| the spare one was asked:", services[1].calls)
steps, services, clock = ladder("-", "-")
steps.steps = steps.steps[:2]
print("nobody:", attempt(steps.ask, "When?"), steps.share())
`;

const GATEWAY_HEAD = py`from collections import defaultdict
from dataclasses import dataclass
from hashlib import sha256

PRICES = {"big": (4, 20), "spare": (5, 25), "small": (0.5, 2)}          # for a million tokens
ALIASES = {"chat": ["big", "spare"], "classify": ["small"]}
SHARES = {"low": 0.5, "normal": 0.8, "high": 1.0}

class Refused(Exception):
    pass

@dataclass
class Team:
    budget: float
    aliases: set

def estimate(text):
    return len(text) // 4 + 1
`;

const GATEWAY_CHECKS = py`
def provider(answer, tokens_out, fails=False):
    def ask(text, max_tokens):
        if fails:
            raise TimeoutError
        return answer, estimate(text), min(tokens_out, max_tokens)
    return ask

def company(capacity=10, **changes):
    teams = {"support": Team(0.10, {"chat", "classify"}), "archive": Team(0.01, {"classify"})}
    providers = {"big": provider("hello from big", 400), "spare": provider("hello from spare", 400), "small": provider("refund", 5)} | changes
    return Gateway(teams, providers, capacity)

def attempt(gateway, *args, **more):
    try:
        return gateway.ask(*args, **more)
    except Refused as reason:
        return f"refused: {reason}"
    except Exception as error:
        return type(error).__name__

print("prices:", round(cost("big", 1000, 400), 6), round(cost("small", 1_000_000, 0), 6))
gateway = company()
print(attempt(gateway, "support", "chat", "Where is my order 1042?", 1000), "|", attempt(gateway, "guests", "chat", "Hi", 10), "|", attempt(gateway, "archive", "chat", "Hi", 10))
print(gateway.log[:1], gateway.active, dict(gateway.reserved))

print("--- the budget")
gateway = company()
answers = [attempt(gateway, "support", "chat", "x" * 4000, 2000) for _ in range(8)]
print(answers, gateway.warnings())
print("a cheap one still fits:", attempt(gateway, "support", "classify", "Give the money back", 10))
print({team: round(money, 5) for team, money in gateway.spent.items() if money}, gateway.report())

print("--- failures")
gateway = company(big=provider("", 0, fails=True))
print(attempt(gateway, "support", "chat", "Hi", 100), "|", (gateway.log or [{}])[-1].get("failed"), (gateway.log or [{}])[-1].get("model"))
gateway = company(big=provider("", 0, fails=True), spare=provider("", 0, fails=True))
print(attempt(gateway, "support", "chat", "Hi", 100), "|", (gateway.log or [{}])[-1].get("failed"), gateway.active, round(gateway.reserved["support"], 9), round(gateway.spent["support"], 9))

print("--- the load")
gateway = company(capacity=10)
for active in (4, 5, 7, 8, 9, 10):
    gateway.active = active
    print(active, {priority: attempt(gateway, "support", "classify", "Hi", 5, priority=priority) for priority in ("low", "normal", "high")})
print(gateway.report())

print("--- at the same time")
gateway = company()
inside = []
def nested(text, max_tokens):
    """While this request is being processed, others come."""
    if len(inside) < 3:
        inside.append(None)
        inside.append(attempt(gateway, "support", "chat", "x" * 4000, 2000))
    return "ok", 1000, 100
gateway.providers["big"] = nested
print(attempt(gateway, "support", "chat", "x" * 4000, 2000), inside, round(gateway.spent["support"], 5), round(gateway.reserved["support"], 9))
print("no texts in the log:", all("xxxx" not in str(line) for line in gateway.log))
`;

export const reliabilityModule: ModuleDef = {
  slug: "reliability",
  title: L("When something fails", "Коли щось падає"),
  slides: [
    lecture("when-something-fails", L("Timeouts, spares and breakers", "Тайм-аути, запасні й запобіжники")),
    pyPractice({
      slug: "circuit-breaker",
      title: L("Practice: A circuit breaker and a ladder of answers", "Практика: Запобіжник і драбина відповідей"),
      starter: py`${BREAKER_HEAD}
class Breaker:
    def __init__(self, clock, failures=3, pause=30):
        self.clock, self.failures, self.pause = clock, failures, pause
        self.state = "closed"
        # TODO: what else has to be remembered?

    def call(self, function):
        # TODO
        return function()

class Ladder:
    def __init__(self, steps, clock, total):
        self.steps, self.clock, self.total = steps, clock, total

    def ask(self, question):
        # TODO: this one asks only the first step
        return Reply(self.steps[0].function(question), self.steps[0].name, [])

    def share(self):
        # TODO
        return {}

# ---- Checks: don't change the code below ----${BREAKER_CHECKS}`,
      solution: py`${BREAKER_HEAD}
class Breaker:
    def __init__(self, clock, failures=3, pause=30):
        self.clock, self.failures, self.pause = clock, failures, pause
        self.state = "closed"
        self.in_a_row, self.opened = 0, None

    def call(self, function):
        if self.state == "open":
            if self.clock() - self.opened < self.pause:
                raise Open
            self.state = "half-open"
        try:
            result = function()
        except BadRequest:
            self.succeeded()
            raise
        except Exception:
            self.in_a_row += 1
            if self.state == "half-open" or self.in_a_row >= self.failures:
                self.state, self.opened = "open", self.clock()
            raise
        self.succeeded(clear=True)
        return result

    def succeeded(self, clear=False):
        """A wrong request doesn't clear the counter of a closed breaker, but it does close a half-open one."""
        if clear or self.state == "half-open":
            self.in_a_row = 0
        self.state = "closed"

class Ladder:
    def __init__(self, steps, clock, total):
        self.steps, self.clock, self.total = steps, clock, total
        self.answered = []

    def ask(self, question):
        begun, tried = self.clock(), []
        for step in self.steps:
            if self.clock() - begun + step.need > self.total:
                tried.append(f"{step.name}: no time")
                continue
            try:
                text = step.breaker.call(lambda: step.function(question)) if step.breaker else step.function(question)
            except BadRequest:
                raise
            except Open:
                tried.append(f"{step.name}: open")
            except Exception as error:
                tried.append(f"{step.name}: {type(error).__name__}")
            else:
                self.answered.append(step.name)
                return Reply(text, step.name, tried)
        self.answered.append("nobody")
        return Reply(SORRY, None, tried)

    def share(self):
        names = [step.name for step in self.steps] + ["nobody"]
        return {name: round(self.answered.count(name) / len(self.answered), 2) for name in names if name in self.answered}

# ---- Checks: don't change the code below ----${BREAKER_CHECKS}`,
      expectedOutput: "--- the breaker\nt=0   TimeoutError         closed, calls: 1\nt=0   TimeoutError         closed, calls: 2\nt=0   model: 40 minutes    closed, calls: 3\nt=0   TimeoutError         closed, calls: 4\nt=0   TimeoutError         closed, calls: 5\nt=0   BadRequest           closed, calls: 6\nt=0   TimeoutError         open, calls: 7\nt=0   Open                 open, calls: 7\nt=29  Open                 open, calls: 7\nt=30  model: 40 minutes    closed, calls: 8\nt=30  TimeoutError         closed, calls: 9\nt=60  model: 40 minutes    closed, calls: 10\nt=60  BadRequest           closed, calls: 11\n['TimeoutError', 'TimeoutError', 'Open'] BadRequest closed model: 40 minutes\n--- the ladder\nReply(text='model: 40 minutes', step='model', tried=[])\nReply(text='spare: 40 minutes', step='spare', tried=['model: TimeoutError'])\nReply(text='spare: 40 minutes', step='spare', tried=['model: TimeoutError'])\nReply(text='spare: 40 minutes', step='spare', tried=['model: TimeoutError'])\nReply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: TimeoutError'])\nReply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: TimeoutError'])\nReply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: TimeoutError'])\nReply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: open'])\nReply(text='usually 40-60 minutes', step='rule', tried=['model: open', 'spare: open'])\nasked: [4, 6] {'model': 0.11, 'spare': 0.33, 'rule': 0.56}\nno time: Reply(text='usually 40-60 minutes', step='rule', tried=['model: TimeoutError', 'spare: no time'])\na wrong request: BadRequest | the spare one was asked: 0\nnobody: Reply(text=\"The assistant isn't available. Call us or write.\", step=None, tried=['model: TimeoutError', 'spare: TimeoutError']) {'nobody': 1.0}\n",
    }),
    lecture("one-gateway", L("One gateway to all models", "Один шлюз до всіх моделей")),
    pyPractice({
      slug: "ai-gateway",
      title: L("Practice: A gateway with budgets", "Практика: Шлюз із бюджетами"),
      starter: py`${GATEWAY_HEAD}
def cost(model, tokens_in, tokens_out):
    # TODO
    return 0.0

class Gateway:
    def __init__(self, teams, providers, capacity):
        self.teams, self.providers, self.capacity = teams, providers, capacity
        self.active = 0
        self.spent = defaultdict(float)
        self.reserved = defaultdict(float)
        self.log = []

    def ask(self, team, alias, text, max_tokens, priority="normal"):
        # TODO: checks, a reserve, spare models, a log
        answer, tokens_in, tokens_out = self.providers[ALIASES[alias][0]](text, max_tokens)
        return answer

    def warnings(self):
        # TODO
        return []

    def report(self):
        # TODO
        return {}

# ---- Checks: don't change the code below ----${GATEWAY_CHECKS}`,
      solution: py`${GATEWAY_HEAD}
def cost(model, tokens_in, tokens_out):
    price_in, price_out = PRICES[model]
    return (tokens_in * price_in + tokens_out * price_out) / 1_000_000

class Gateway:
    def __init__(self, teams, providers, capacity):
        self.teams, self.providers, self.capacity = teams, providers, capacity
        self.active = 0
        self.spent = defaultdict(float)
        self.reserved = defaultdict(float)
        self.log = []

    def ask(self, team, alias, text, max_tokens, priority="normal"):
        line = {"team": team, "alias": alias, "model": None, "cost": 0.0, "result": "ok", "failed": [], "text": sha256(text.encode()).hexdigest()[:8]}
        self.log.append(line)
        try:
            return self.process(line, text, max_tokens, priority)
        except Refused as reason:
            line["result"] = str(reason)
            raise

    def process(self, line, text, max_tokens, priority):
        team, alias = line["team"], line["alias"]
        if team not in self.teams:
            raise Refused("unknown team")
        if alias not in self.teams[team].aliases:
            raise Refused(f"not allowed: {alias}")
        if self.active >= self.capacity * SHARES[priority]:
            raise Refused("overloaded")
        reserve = max(cost(model, estimate(text), max_tokens) for model in ALIASES[alias])
        if self.spent[team] + self.reserved[team] + reserve > self.teams[team].budget:
            raise Refused("over the budget")
        self.reserved[team] += reserve
        self.active += 1
        try:
            for model in ALIASES[alias]:
                try:
                    answer, tokens_in, tokens_out = self.providers[model](text, max_tokens)
                except Exception:
                    line["failed"].append(model)
                    continue
                line["model"], line["cost"] = model, cost(model, tokens_in, tokens_out)
                self.spent[team] += line["cost"]
                return answer
            raise Refused("all models failed")
        finally:
            self.reserved[team] -= reserve
            self.active -= 1

    def warnings(self):
        return sorted(name for name, team in self.teams.items() if self.spent[name] >= 0.8 * team.budget)

    def report(self):
        result = {}
        for name in sorted({line["team"] for line in self.log}):
            lines = [line for line in self.log if line["team"] == name]
            result[name] = len(lines), sum(line["result"] != "ok" for line in lines), round(sum(line["cost"] for line in lines), 4)
        return result

# ---- Checks: don't change the code below ----${GATEWAY_CHECKS}`,
      expectedOutput: "prices: 0.012 0.5\nhello from big | refused: unknown team | refused: not allowed: chat\n[{'team': 'support', 'alias': 'chat', 'model': 'big', 'cost': 0.008024, 'result': 'ok', 'failed': [], 'text': '71e0abd6'}] 0 {'support': 0.0}\n--- the budget\n['hello from big', 'hello from big', 'hello from big', 'hello from big', 'refused: over the budget', 'refused: over the budget', 'refused: over the budget', 'refused: over the budget'] []\na cheap one still fits: refund\n{'support': 0.04803} {'support': (9, 4, 0.048)}\n--- failures\nhello from spare | ['big'] spare\nrefused: all models failed | ['big', 'spare'] 0 0.0 0.0\n--- the load\n4 {'low': 'refund', 'normal': 'refund', 'high': 'refund'}\n5 {'low': 'refused: overloaded', 'normal': 'refund', 'high': 'refund'}\n7 {'low': 'refused: overloaded', 'normal': 'refund', 'high': 'refund'}\n8 {'low': 'refused: overloaded', 'normal': 'refused: overloaded', 'high': 'refund'}\n9 {'low': 'refused: overloaded', 'normal': 'refused: overloaded', 'high': 'refund'}\n10 {'low': 'refused: overloaded', 'normal': 'refused: overloaded', 'high': 'refused: overloaded'}\n{'support': (18, 9, 0.0001)}\n--- at the same time\nok [None, 'refused: over the budget'] 0.006 0.0\nno texts in the log: True\n",
    }),
    quiz("reliability-quiz", L("Quiz: When something fails", "Квіз: Коли щось падає"), [
      q(
        "rlb-storm",
        L("The provider is overloaded. The application makes 3 attempts, and the library inside it makes 3 more for each. What's the danger?", "Провайдер перевантажений. Застосунок робить 3 спроби, а бібліотека всередині — ще по 3 на кожну. Чим це небезпечно?"),
        [
          L("The answers will arrive in a different order from the questions", "Відповіді прийдуть клієнтові не в тому порядку, що питання"),
          L("The model will remember the question and answer it worse", "Модель запам'ятає питання й відповість гірше"),
          L("One question turns into nine requests at the worst moment", "Одне питання стає дев'ятьма запитами в найгіршу мить"),
          L("The provider will consider the repetitions a different client", "Провайдер вважатиме повтори іншим клієнтом"),
        ],
        "c",
        L("Repeat in one place, with growing pauses, a random addition and a common budget of retries.", "Повторюйте в одному місці, зі зростаючими паузами, випадковою добавкою та спільним бюджетом повторів."),
      ),
      q(
        "rlb-open",
        L("What does an open circuit breaker do with a new request?", "Що робить із новим запитом відкритий запобіжник?"),
        [
          L("Refuses at once without asking the service", "Відмовляє одразу, не питаючи сервісу"),
          L("Sends it to the service with a longer timeout", "Надсилає його сервісу з довшим тайм-аутом"),
          L("Puts it into a queue until the service gets up", "Ставить його в чергу, доки сервіс не підніметься"),
          L("Sends it to the service twice, to be on the safe side", "Надсилає його сервісу двічі, про всяк випадок"),
        ],
        "a",
        L("The client moves on to the spare step without waiting, and the service gets time to recover.", "Клієнт без очікування переходить на запасну сходинку, а сервіс отримує час відновитися."),
      ),
      q(
        "rlb-spare",
        L("The spare model answered 40% of the requests for a week, and nobody knew. What was missing?", "Запасна модель тиждень відповідала на 40% запитів, і ніхто про це не знав. Чого бракувало?"),
        [
          L("A second spare model of a third provider", "Другої запасної моделі третього провайдера"),
          L("A longer timeout for the main model, so that it could answer", "Довшого тайм-ауту для основної моделі, щоб вона встигала відповісти"),
          L("A ban on using spare models on weekdays", "Заборони вмикати запасні моделі в будні"),
          L("A record and an alert about which step had answered", "Запису й сповіщення про те, яка сходинка відповіла"),
        ],
        "d",
        L("A good fallback hides the failure from clients, but it mustn't hide it from you.", "Добра запасна сходинка ховає збій від клієнтів, але не повинна ховати його від вас."),
      ),
      q(
        "rlb-reserve",
        L("Why does the gateway reserve the greatest possible price before a request?", "Навіщо шлюз перед запитом резервує найбільшу можливу ціну?"),
        [
          L("The provider demands payment before the model begins to answer", "Провайдер вимагає оплати ще до того, як модель почне відповідати"),
          L("Many simultaneous requests would otherwise overspend together", "Інакше багато одночасних запитів разом перевитратили б бюджет"),
          L("So that the team pays more and doesn't ask for too much", "Щоб команда платила більше й не просила зайвого"),
          L("A reserved price is lower than the one that's paid afterwards", "Зарезервована ціна нижча за ту, яку платять потім"),
        ],
        "b",
        L("The real price is known only after the answer. When it's known, the difference is returned.", "Справжня ціна відома лише після відповіді. Коли її дізналися, різницю повертають."),
      ),
      q(
        "rlb-shed",
        L("The limit of the provider has been reached. Which request is refused first?", "Ліміт провайдера вичерпано. Якому запитові відмовляють першому?"),
        [
          L("The one that came last, whoever has sent it", "Тому, що прийшов останнім, хоч би хто його надіслав"),
          L("The one with the longest text in it", "Тому, у якому найдовший текст"),
          L("The nightly processing of the archive", "Нічній обробці архіву"),
          L("The one from the team with the smallest budget", "Тому, що від команди з найменшим бюджетом"),
        ],
        "c",
        L("The archive can wait until morning, and a client in the chat can't. Priorities are agreed on before the outage.", "Архів почекає до ранку, а клієнт у чаті — ні. Про пріоритети домовляються до аварії."),
      ),
      q(
        "rlb-gateway",
        L("What are the real disadvantages of a common gateway? Choose all that apply.", "Які справжні недоліки спільного шлюзу? Виберіть усі правильні варіанти."),
        [
          L("If it falls, all the applications are left without models", "Якщо він упаде, без моделей лишаться всі застосунки"),
          L("The models' answers become less accurate because of it", "Через нього відповіді моделей стають менш точними"),
          L("It's impossible to have more than one provider behind it", "За ним неможливо мати більш як одного провайдера"),
          L("It sees all the texts, so it needs serious protection", "Він бачить усі тексти, тож потребує серйозного захисту"),
        ],
        ["a", "d"],
        L("So it's made simple, launched in several copies, and texts aren't kept in the log without need.", "Тому його роблять простим, запускають у кількох копіях і без потреби не зберігають текстів у журналі."),
      ),
    ]),
  ],
};
