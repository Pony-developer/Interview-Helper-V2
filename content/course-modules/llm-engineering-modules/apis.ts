import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const READ_HEAD = py`from dataclasses import dataclass, field

@dataclass
class Reply:
    status: str               # ok, empty, cut, tools, refused, unknown
    text: str = ""
    calls: list[dict] = field(default_factory=list)

@dataclass(frozen=True)
class Price:
    """Dollars per million tokens."""
    input: float
    output: float
    cache_read: float
    cache_write: float
`;

const READ_CHECKS = py`
def response(stop_reason, *content, **usage):
    return {"id": "msg_1", "type": "message", "role": "assistant", "content": list(content), "stop_reason": stop_reason, "usage": usage}

def text(value):
    return {"type": "text", "text": value}

call = {"type": "tool_use", "id": "toolu_1", "name": "find_order", "input": {"number": 1042}}
thinking = {"type": "thinking", "thinking": "", "signature": "abc"}

print(read(response("end_turn", thinking, text("Order 1042 "), text("comes on Monday."))))
print(read(response("max_tokens", text("Order 1042 comes on Mon"), {**call, "input": {}})))
print(read(response("tool_use", thinking, text("Let me look."), call)))
print(read(response("end_turn", {"type": "hologram", "data": "?"}, text("  \n"))))
print(read(response("refusal")))
print(read(response("stop_sequence", text("one, two"))).status, read(response("model_on_vacation", text("Hi"))).status)

price = Price(input=2, output=10, cache_read=0.2, cache_write=2.5)
print(f"{cost({'input_tokens': 1000, 'output_tokens': 500}, price):.4f}",
      f"{cost({'input_tokens': 200, 'cache_read_input_tokens': 9000, 'cache_creation_input_tokens': None, 'output_tokens': 300}, price):.4f}")

meter = Meter(price)
meter.add(response("end_turn", text("a"), input_tokens=300, cache_creation_input_tokens=8000, cache_read_input_tokens=0, output_tokens=200))
for _ in range(9):
    meter.add(response("end_turn", text("b"), input_tokens=300, cache_creation_input_tokens=0, cache_read_input_tokens=8000, output_tokens=200))
print(f"{meter.requests} requests, \${meter.total:.4f}, {meter.cached:.0%} of the input came from the cache")
print(f"without a cache it would be \${cost({'input_tokens': 83000, 'output_tokens': 2000}, price):.4f}")
print("nothing yet:", Meter(price).cached)
`;

const LIMIT_HEAD = py`class Clock:
    """Time for tests: nobody really waits."""
    def __init__(self):
        self.now = 0.0
    def time(self):
        return self.now
    def sleep(self, seconds):
        self.now += seconds
`;

const LIMIT_CHECKS = py`
number = lambda x: round(float(x), 3) + 0.0
clock = Clock()
bucket = Bucket(60, clock)
print("full at the start, 60 units take:", number(bucket.wait_for(60)), "| when it's empty, 1 and 30 units take:", end=" ")
bucket.take(60)
print(number(bucket.wait_for(1)), number(bucket.wait_for(30)))
clock.sleep(15)
print("after 15 s:", number(bucket.level()), "| after an hour:", end=" ")
clock.sleep(3600)
print(number(bucket.level()))

clock = Clock()
limiter = Limiter(requests=6, tokens=12_000, clock=clock)
starts = []
for _ in range(9):
    limiter.acquire(1000)
    starts.append(round(clock.time(), 1))
print("short requests hit the limit of requests:", starts)

clock = Clock()
limiter = Limiter(requests=600, tokens=12_000, clock=clock)
starts = []
for _ in range(5):
    limiter.acquire(5000)
    starts.append(round(clock.time(), 1))
print("long ones hit the limit of tokens:", starts)

clock = Clock()
limiter = Limiter(requests=600, tokens=12_000, clock=clock)
limiter.acquire(10_000)
limiter.settle(10_000, 4_000)
print("less was used, 6000 came back:", number(limiter.tokens.level()))
limiter.settle(0, 14_000)
print("more was used, now it's a debt:", number(limiter.tokens.level()))
limiter.acquire(1000)
print("the next one waits:", number(clock.time()))

limiter.pause(20)
limiter.acquire(1)
print("after a 429 with retry-after 20:", number(clock.time()))
try:
    limiter.acquire(20_000)
except ValueError as error:
    print("ValueError:", error)
`;

export const apisModule: ModuleDef = {
  slug: "model-apis",
  title: L("Model APIs", "API моделей"),
  slides: [
    lecture("messages-api", L("A request and a response", "Запит і відповідь")),
    pyPractice({
      slug: "read-the-response",
      title: L("Practice: Reading a response", "Практика: Прочитати відповідь"),
      starter: py`${READ_HEAD}
def read(response):
    # TODO
    return Reply("ok", str(response["content"]))

def cost(usage, price):
    """The price of one request in dollars."""
    # TODO
    return 0.0

class Meter:
    """Adds up the responses: requests, total (dollars), cached (the share of the input read from the cache)."""
    def __init__(self, price):
        self.price = price
        self.requests = 0
        self.total = 0.0
        self.cached = 0.0

    def add(self, response):
        # TODO
        pass

# ---- Checks: don't change the code below ----${READ_CHECKS}`,
      solution: py`${READ_HEAD}
STATUS = {"end_turn": "ok", "stop_sequence": "ok", "max_tokens": "cut", "tool_use": "tools", "refusal": "refused"}

def read(response):
    status = STATUS.get(response["stop_reason"], "unknown")
    text = "".join(block["text"] for block in response["content"] if block["type"] == "text").strip()
    calls = [block for block in response["content"] if block["type"] == "tool_use"] if status == "tools" else []
    if status == "ok" and not text:
        status = "empty"
    return Reply(status, text, calls)

def cost(usage, price):
    """The price of one request in dollars."""
    count = lambda name: usage.get(name) or 0
    return (count("input_tokens") * price.input + count("output_tokens") * price.output
            + count("cache_read_input_tokens") * price.cache_read + count("cache_creation_input_tokens") * price.cache_write) / 1_000_000

class Meter:
    """Adds up the responses: requests, total (dollars), cached (the share of the input read from the cache)."""
    def __init__(self, price):
        self.price = price
        self.requests = 0
        self.total = 0.0
        self.input = self.from_cache = 0

    def add(self, response):
        usage = response["usage"]
        self.requests += 1
        self.total += cost(usage, self.price)
        read = usage.get("cache_read_input_tokens") or 0
        self.from_cache += read
        self.input += read + (usage.get("input_tokens") or 0) + (usage.get("cache_creation_input_tokens") or 0)

    @property
    def cached(self):
        return self.from_cache / self.input if self.input else 0.0

# ---- Checks: don't change the code below ----${READ_CHECKS}`,
      expectedOutput: "Reply(status='ok', text='Order 1042 comes on Monday.', calls=[])\nReply(status='cut', text='Order 1042 comes on Mon', calls=[])\nReply(status='tools', text='Let me look.', calls=[{'type': 'tool_use', 'id': 'toolu_1', 'name': 'find_order', 'input': {'number': 1042}}])\nReply(status='empty', text='', calls=[])\nReply(status='refused', text='', calls=[])\nok unknown\n0.0070 0.0052\n10 requests, $0.0604, 87% of the input came from the cache\nwithout a cache it would be $0.1860\nnothing yet: 0.0\n",
    }),
    lecture("errors-and-limits", L("Errors, retries and limits", "Помилки, повтори та ліміти")),
    pyPractice({
      slug: "rate-limiter",
      title: L("Practice: A rate limiter", "Практика: Обмежувач частоти"),
      starter: py`${LIMIT_HEAD}
class Bucket:
    """Holds at most per_minute units and is refilled evenly, per_minute units a minute. It's full at the start."""
    def __init__(self, per_minute, clock):
        self.per_minute, self.clock = per_minute, clock

    def level(self):
        # TODO
        return 0.0

    def wait_for(self, units):
        """How many seconds until there are so many units; 0 if they're there already."""
        # TODO
        return 0.0

    def take(self, units):
        """Take the units, even if the level falls below zero."""
        # TODO

class Limiter:
    def __init__(self, requests, tokens, clock):
        self.requests, self.tokens, self.clock = Bucket(requests, clock), Bucket(tokens, clock), clock

    def acquire(self, estimate):
        """Wait until one request of this many tokens is allowed, and take it."""
        # TODO

    def settle(self, estimate, actual):
        """The response has come: correct the estimate."""
        # TODO

    def pause(self, seconds):
        """The server has asked to wait: nobody starts earlier."""
        # TODO

# ---- Checks: don't change the code below ----${LIMIT_CHECKS}`,
      solution: py`${LIMIT_HEAD}
class Bucket:
    """Holds at most per_minute units and is refilled evenly, per_minute units a minute. It's full at the start."""
    def __init__(self, per_minute, clock):
        self.per_minute, self.clock = per_minute, clock
        self.saved, self.when = float(per_minute), clock.time()

    def level(self):
        now = self.clock.time()
        self.saved = min(self.per_minute, self.saved + (now - self.when) * self.per_minute / 60)
        self.when = now
        return self.saved

    def wait_for(self, units):
        """How many seconds until there are so many units; 0 if they're there already."""
        return max(0.0, (units - self.level()) * 60 / self.per_minute)

    def take(self, units):
        """Take the units, even if the level falls below zero."""
        self.saved = self.level() - units

class Limiter:
    def __init__(self, requests, tokens, clock):
        self.requests, self.tokens, self.clock = Bucket(requests, clock), Bucket(tokens, clock), clock
        self.not_before = 0.0

    def acquire(self, estimate):
        """Wait until one request of this many tokens is allowed, and take it."""
        if estimate > self.tokens.per_minute:
            raise ValueError(f"{estimate} tokens will never fit into {self.tokens.per_minute} a minute")
        self.clock.sleep(max(self.requests.wait_for(1), self.tokens.wait_for(estimate), self.not_before - self.clock.time()))
        self.requests.take(1)
        self.tokens.take(estimate)

    def settle(self, estimate, actual):
        """The response has come: correct the estimate."""
        self.tokens.take(actual - estimate)

    def pause(self, seconds):
        """The server has asked to wait: nobody starts earlier."""
        self.not_before = max(self.not_before, self.clock.time() + seconds)

# ---- Checks: don't change the code below ----${LIMIT_CHECKS}`,
      expectedOutput: "full at the start, 60 units take: 0.0 | when it's empty, 1 and 30 units take: 1.0 30.0\nafter 15 s: 15.0 | after an hour: 60.0\nshort requests hit the limit of requests: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 10.0, 20.0, 30.0]\nlong ones hit the limit of tokens: [0.0, 0.0, 15.0, 40.0, 65.0]\nless was used, 6000 came back: 8000.0\nmore was used, now it's a debt: -6000.0\nthe next one waits: 35.0\nafter a 429 with retry-after 20: 55.0\nValueError: 20000 tokens will never fit into 12000 a minute\n",
    }),
    quiz("model-apis-quiz", L("Quiz: Model APIs", "Квіз: API моделей"), [
      q(
        "api-stop-reason",
        L("A response arrives with status 200, and its text ends with “The total is 1,2”. Where do you look first?", "Відповідь приходить зі статусом 200, а її текст закінчується на «Разом 1 2». Куди дивитися найперше?"),
        [
          L("At the temperature, since it makes the endings of answers random", "На температуру, адже через неї кінцівки відповідей випадкові"),
          L("At the stop reason: the answer probably hit max_tokens", "На причину зупинки: відповідь, імовірно, вперлася в max_tokens"),
          L("At the HTTP headers, because part of the body was lost on the way", "На HTTP-заголовки, бо частина тіла загубилася дорогою"),
          L("At the provider's status page, because this is a sign of an outage", "На сторінку стану провайдера, адже це ознака збою"),
        ],
        "b",
        L("A cut answer is a successful response for the server. Only the stop reason tells it from a finished one.", "Обрізана відповідь для сервера успішна. Від завершеної її відрізняє лише причина зупинки."),
      ),
      q(
        "api-key-browser",
        L("Where should the call to a model API be made in a web app?", "Звідки у вебзастосунку слід викликати API моделі?"),
        [
          L("From your server, which keeps the key", "З вашого сервера, який зберігає ключ"),
          L("From the browser: this way the answer reaches the user sooner", "З браузера: так відповідь швидше потрапить до користувача"),
          L("From the browser, if the key is encrypted in the JavaScript code", "З браузера, якщо ключ зашифровано в коді JavaScript"),
          L("From anywhere: the key only identifies the app and isn't secret", "Звідки завгодно: ключ лише позначає застосунок і не є секретом"),
        ],
        "a",
        L("Everything that reaches a browser can be read by its owner. The server also checks who's asking, applies limits and writes logs.", "Усе, що потрапляє в браузер, може прочитати його власник. Сервер до того ж перевіряє, хто питає, застосовує ліміти й веде журнал."),
      ),
      q(
        "api-which-retry",
        L("Which responses are worth repeating later without changes? Choose all that apply.", "Які запити варто повторити пізніше без змін? Виберіть усі правильні варіанти."),
        [
          L("400: a wrong parameter in the request", "400: неправильний параметр у запиті"),
          L("429: too many requests", "429: забагато запитів"),
          L("401: the key isn't valid", "401: недійсний ключ"),
          L("529 or 503: the service is overloaded", "529 або 503: сервіс перевантажений"),
        ],
        ["b", "d"],
        L("Overload and rate limits pass with time. An invalid request or key will fail each time until somebody fixes it.", "Перевантаження й ліміти частоти з часом минають. Неправильний запит чи ключ не спрацює, поки його хтось не виправить."),
      ),
      q(
        "api-jitter",
        L("Why is a random part added to the pause between retries?", "Навіщо до паузи між повторами додають випадкову частину?"),
        [
          L("To make it harder for the provider to notice that it's a robot", "Щоб провайдеру було важче помітити, що це робот"),
          L("To make each next pause shorter than the one before it", "Щоб кожна наступна пауза була коротшою за попередню"),
          L("So that the model gives a different answer to the same request", "Щоб модель дала іншу відповідь на той самий запит"),
          L("So that clients don't all come back at the same moment", "Щоб усі клієнти не повернулися в ту саму мить"),
        ],
        "d",
        L("After an outage thousands of clients wait equally long and strike together again. Randomness spreads them over time.", "Після збою тисячі клієнтів чекають однаково довго й знову б'ють разом. Випадковість розподіляє їх у часі."),
      ),
      q(
        "api-double-retry",
        L("The SDK retries twice by itself, and you've wrapped the call in your own function with five attempts. What happens during an outage?", "SDK сам повторює запит двічі, а ви загорнули виклик у власну функцію з п'ятьма спробами. Що станеться під час збою?"),
        [
          L("Five requests: your function replaces the retries of the SDK", "П'ять запитів: ваша функція замінює повтори SDK"),
          L("Seven requests: the attempts of both are added together", "Сім запитів: спроби обох додаються"),
          L("Fifteen requests, and the user waits all this time", "П'ятнадцять запитів, і весь цей час користувач чекає"),
          L("Two requests, after which the SDK blocks the whole program", "Два запити, після яких SDK блокує всю програму"),
        ],
        "c",
        L("Each of your five attempts makes three requests. Retry in one place only, and set a limit for the total time.", "Кожна з ваших п'яти спроб робить три запити. Повторюйте лише в одному місці й задайте межу загального часу."),
      ),
      q(
        "api-unknown",
        L("The code reads response.content[0].text and one day fails. What was wrong with it?", "Код читає response.content[0].text і одного дня падає. Що з ним було не так?"),
        [
          L("The first block isn't always text: check its type", "Перший блок — не завжди текст: перевіряйте тип"),
          L("Indexes in the lists of an API begin with one, not with zero", "Індекси в списках API починаються з одиниці, а не з нуля"),
          L("The text of an answer may be read from the response only once", "Текст відповіді можна прочитати з неї лише один раз"),
          L("An answer may be used only after the whole list has been sorted", "Відповідь можна використовувати лише після сортування списку"),
        ],
        "a",
        L("There may be reasoning, a tool call or a new kind of block, and after a refusal the list may be empty. Go through the blocks and skip the unknown ones.", "Там можуть бути міркування, виклик інструмента чи новий вид блоку, а після відмови список може бути порожнім. Проходьте блоки й пропускайте невідомі."),
      ),
    ]),
  ],
};
