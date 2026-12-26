import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const TRAPS_HEAD = py`import asyncio
import copy
import math
`;

const TRAPS_CHECKS = py`
print("messages:", add_message("Hello"), add_message("Bye"), end=" ")
mine = ["Hi"]
print(add_message("!", mine) is mine, mine)
print("handlers:", [handler() for handler in make_handlers(["search", "refund", "call"])])
print("summary:", summary([1, 5, 3]), summary(n for n in (1, 5, 3)), summary([]))
lines = ["", "", "a", "", "", "b"]
print("lines:", without_empty(lines), len(lines))
settings = {"model": {"name": "big", "limits": [1, 2]}, "retries": 3}
changed = with_model(settings, "small")
changed["model"]["limits"].append(3)
print("settings:", settings, changed["model"]["name"])
print("adds up:", adds_up([0.1, 0.2], 0.3), adds_up([0.1, 0.2], 0.4), adds_up([], 0))
print("limits:", to_limit("12", 5), to_limit("0", 5), to_limit("many", 5), to_limit("", 5), end=" ")
try:
    print(to_limit(None, 5))
except TypeError:
    print("TypeError")

working = most = 0
async def fetch(name):
    global working, most
    working += 1
    most = max(most, working)
    await asyncio.sleep(0.01 if name == "a" else 0)
    working -= 1
    return name.upper()

print("fetched:", asyncio.run(fetch_all(fetch, ["a", "b", "c"])), "| at once:", most)
`;

const CACHE_HEAD = py`from collections import OrderedDict
from functools import wraps
`;

const CACHE_CHECKS = py`
class Clock:
    now = 0
    def __call__(self):
        return self.now

clock = Clock()
cache = Cache(2, 10, clock)
cache.put("a", 1); cache.put("b", 2)
print("read:", cache.get("a"), cache.get("x"), cache.get("x", "none"))
cache.put("c", 3)
print("b has gone:", cache.get("a"), cache.get("b"), cache.get("c"), len(cache))
cache.put("a", 10)
cache.put("d", 4)
print("rewritten a stays:", cache.get("a"), cache.get("c"), cache.get("d"))
clock.now = 10
print("the term:", cache.get("a"), len(cache), "| hits and misses:", cache.hits, cache.misses)

clock = Clock()
cache = Cache(3, 10, clock)
cache.put("old", 1)
clock.now = 6
cache.put("x", 2); cache.put("y", 3)
cache.get("old")
clock.now = 11
cache.put("z", 4)
print("the outdated goes first:", [cache.get(key) for key in ("old", "x", "y", "z")])

calls = []
clock = Clock()
memory = Cache(10, 60, clock)
@cached(memory)
def ask(question, model="big", style="short"):
    calls.append(question)
    if question == "?":
        raise ValueError("empty question")
    return None if question == "silence" else f"{model}/{style}: {question}"

print(ask("a", model="small", style="long"), "|", ask("a", style="long", model="small"), "|", ask("a"), "| calls:", len(calls))
print(ask("silence"), ask("silence"), "| calls:", len(calls), "|", ask.__name__)
for _ in range(2):
    try:
        ask("?")
    except ValueError as error:
        print("error:", error, "| calls:", len(calls))
clock.now = 60
ask("a")
print("a minute later:", len(calls))

big = Cache(1000, 10**9, Clock())
for number in range(60_000):
    big.put(number, number)
    big.get(number - 500)
print("many:", len(big), big.hits)
`;

export const pythonQuestionsModule: ModuleDef = {
  slug: "python-questions",
  title: L("Python questions", "Питання про Python"),
  slides: [
    lecture("python-answers", L("What's asked about Python", "Що питають про Python")),
    pyPractice({
      slug: "fix-the-traps",
      title: L("Practice: Eight traps", "Практика: Вісім пасток"),
      starter: py`${TRAPS_HEAD}
def add_message(text, history=[]):
    history.append(text)
    return history

def make_handlers(names):
    return [lambda: name for name in names]

def summary(numbers):
    count = sum(1 for _ in numbers)
    if not count:
        return None, None
    return sum(numbers) / count, max(numbers, default=None)

def without_empty(lines):
    for line in lines:
        if line == "":
            lines.remove(line)
    return lines

def with_model(settings, name):
    changed = dict(settings)
    changed["model"]["name"] = name
    return changed

def adds_up(parts, whole):
    return sum(parts) == whole

def to_limit(text, default):
    try:
        return int(text) or default
    except:
        return default

async def fetch_all(fetch, names):
    return [await fetch(name) for name in names]

# ---- Checks: don't change the code below ----${TRAPS_CHECKS}`,
      solution: py`${TRAPS_HEAD}
def add_message(text, history=None):
    history = [] if history is None else history          # a default list is one for all the calls
    history.append(text)
    return history

def make_handlers(names):
    return [lambda name=name: name for name in names]     # remember the value and not the name

def summary(numbers):
    numbers = list(numbers)                               # a generator can be gone through only once
    if not numbers:
        return None, None
    return sum(numbers) / len(numbers), max(numbers)

def without_empty(lines):
    return [line for line in lines if line != ""]         # don't change what you're going through

def with_model(settings, name):
    changed = copy.deepcopy(settings)                     # dict() copies only the outer layer
    changed["model"]["name"] = name
    return changed

def adds_up(parts, whole):
    return math.isclose(sum(parts), whole, abs_tol=1e-9)  # 0.1 + 0.2 isn't exactly 0.3

def to_limit(text, default):
    try:
        return int(text)                                  # "or" would take zero for an absence
    except ValueError:                                    # and only the expected error
        return default

async def fetch_all(fetch, names):
    return await asyncio.gather(*(fetch(name) for name in names))   # await in a loop goes one by one

# ---- Checks: don't change the code below ----${TRAPS_CHECKS}`,
      expectedOutput: "messages: ['Hello'] ['Bye'] True ['Hi', '!']\nhandlers: ['search', 'refund', 'call']\nsummary: (3.0, 5) (3.0, 5) (None, None)\nlines: ['a', 'b'] 6\nsettings: {'model': {'name': 'big', 'limits': [1, 2]}, 'retries': 3} small\nadds up: True False True\nlimits: 12 0 5 5 TypeError\nfetched: ['A', 'B', 'C'] | at once: 3\n",
    }),
    lecture("coding-out-loud", L("Coding out loud", "Кодування вголос")),
    pyPractice({
      slug: "cache-with-a-limit",
      title: L("Practice: An LRU cache with a term", "Практика: LRU-кеш зі строком"),
      starter: py`${CACHE_HEAD}
class Cache:
    def __init__(self, size, ttl, clock):
        self.size, self.ttl, self.clock = size, ttl, clock
        self.hits = self.misses = 0
        # TODO

    def __len__(self):
        # TODO
        return 0

    def get(self, key, default=None):
        # TODO
        return default

    def put(self, key, value):
        # TODO
        pass

def cached(cache):
    def decorator(function):
        # TODO
        return function
    return decorator

# ---- Checks: don't change the code below ----${CACHE_CHECKS}`,
      solution: py`${CACHE_HEAD}
class Cache:
    def __init__(self, size, ttl, clock):
        self.size, self.ttl, self.clock = size, ttl, clock
        self.hits = self.misses = 0
        self.items = OrderedDict()      # key -> value; the most recently used at the end
        self.written = OrderedDict()    # key -> when it was written; the most recently written at the end

    def __len__(self):
        return len(self.items)

    def outdated(self, key):
        return self.clock() - self.written[key] >= self.ttl

    def get(self, key, default=None):
        if key in self.items and self.outdated(key):
            self.remove(key)
        if key not in self.items:
            self.misses += 1
            return default
        self.hits += 1
        self.items.move_to_end(key)
        return self.items[key]

    def put(self, key, value):
        self.items[key], self.written[key] = value, self.clock()
        self.items.move_to_end(key)
        self.written.move_to_end(key)
        # The term is the same for all, so the outdated ones are always at the beginning of self.written
        while len(self.items) > self.size and self.outdated(next(iter(self.written))):
            self.remove(next(iter(self.written)))
        while len(self.items) > self.size:
            self.remove(next(iter(self.items)))

    def remove(self, key):
        del self.items[key], self.written[key]

def cached(cache):
    missing = object()
    def decorator(function):
        @wraps(function)
        def wrapper(*args, **kwargs):
            key = args, tuple(sorted(kwargs.items()))
            value = cache.get(key, missing)
            if value is missing:
                value = function(*args, **kwargs)
                cache.put(key, value)
            return value
        return wrapper
    return decorator

# ---- Checks: don't change the code below ----${CACHE_CHECKS}`,
      expectedOutput: "read: 1 None none\nb has gone: 1 None 3 2\nrewritten a stays: 10 None 4\nthe term: None 1 | hits and misses: 5 5\nthe outdated goes first: [None, 2, 3, 4]\nsmall/long: a | small/long: a | big/short: a | calls: 2\nNone None | calls: 3 | ask\nerror: empty question | calls: 4\nerror: empty question | calls: 5\na minute later: 6\nmany: 1000 59382\n",
    }),
    quiz("python-questions-quiz", L("Quiz: Python questions", "Квіз: Питання про Python"), [
      q(
        "pyq-sleep",
        L("What will `time.sleep(5)` do inside an `async def` handler of a chat?", "Що зробить `time.sleep(5)` усередині `async def` обробника чату?"),
        [
          L("Stop only this handler, while the rest go on working", "Зупинить лише цей обробник, а решта працюватиме далі"),
          L("Raise an exception, as it's forbidden in such functions", "Кине виняток, бо в таких функціях це заборонено"),
          L("Stop all the handlers of this event loop", "Зупинить усі обробники цього циклу подій"),
          L("Nothing, since the pause will be skipped automatically", "Нічого, бо паузу буде пропущено автоматично"),
        ],
        "c",
        L("The loop is one, and a blocking call holds it. `await asyncio.sleep` or a separate thread is needed.", "Цикл один, і виклик, що блокує, його тримає. Потрібен `await asyncio.sleep` або окремий потік."),
      ),
      q(
        "pyq-gil",
        L("An application waits for the answers of a model for most of the time. Will the GIL prevent it from sending 50 requests at once with threads?", "Застосунок більшість часу чекає на відповіді моделі. Чи завадить GIL надсилати 50 запитів одночасно в потоках?"),
        [
          L("No: while waiting for the network the lock is released", "Ні: на час чекання мережі замок відпускають"),
          L("Yes: only one thread can exist at a time", "Так: одночасно може існувати лише один потік"),
          L("Yes, unless each request gets a separate process", "Так, якщо не дати кожному запиту окремий процес"),
          L("No, because the GIL works only on Windows systems and not on Linux", "Ні, бо GIL працює лише в системах Windows"),
        ],
        "a",
        L("The GIL hinders calculations in Python itself. For waiting, both threads and `asyncio` are suitable.", "GIL заважає обчисленням у самому Python. Для чекання годяться і потоки, і `asyncio`."),
      ),
      q(
        "pyq-generator",
        L("`rows = (parse(line) for line in file)`. First `len(list(rows))` was printed, and then a loop over `rows` did nothing. Why?", "`rows = (parse(line) for line in file)`. Спершу надрукували `len(list(rows))`, а потім цикл за `rows` нічого не зробив. Чому?"),
        [
          L("`list` has sorted the rows, and the loop can't find them", "`list` відсортував рядки, і цикл не може їх знайти"),
          L("The generator had already been gone through to the end", "Генератор уже було пройдено до кінця"),
          L("The variable `rows` is deleted after the first use", "Змінна `rows` видаляється після першого використання"),
          L("A loop over a generator needs the word `await`", "Циклу за генератором потрібне слово `await`"),
        ],
        "b",
        L("A generator gives each value once. If the data is needed twice, keep a list or create the generator anew.", "Генератор дає кожне значення один раз. Якщо дані потрібні двічі, збережіть список або створіть генератор знову."),
      ),
      q(
        "pyq-first",
        L("You've been given a task at the coding stage. What should you do first?", "На етапі кодування вам дали завдання. Що зробити спершу?"),
        [
          L("Begin to write at once, in order not to lose any time", "Одразу почати писати, щоб не гаяти часу"),
          L("Name the most complicated algorithm that would suit", "Назвати найскладніший алгоритм, який тут підходить"),
          L("Ask for another task if this one is unfamiliar", "Попросити інше завдання, якщо це незнайоме"),
          L("Repeat it in your own words and go through an example", "Повторити його своїми словами й пройти приклад"),
        ],
        "d",
        L("It takes two minutes and saves you from solving a different task.", "Це забирає дві хвилини й рятує від розв'язання іншого завдання."),
      ),
      q(
        "pyq-set",
        L("For each of 100,000 questions it's checked whether it's in a list of 100,000 old ones. How can it be sped up the most simply?", "Для кожного зі 100 000 питань перевіряють, чи є воно у списку зі 100 000 старих. Як найпростіше пришвидшити?"),
        [
          L("Sort both of the lists before the check begins", "Відсортувати обидва списки перед початком перевірки"),
          L("Turn the list of old ones into a set", "Перетворити список старих на множину"),
          L("Rewrite the check with the help of recursion", "Переписати перевірку за допомогою рекурсії"),
          L("Print the progress after every thousand questions", "Друкувати поступ після кожної тисячі питань"),
        ],
        "b",
        L("Instead of up to ten billion comparisons there'll be a hundred thousand looks by hash.", "Замість щонайбільше десяти мільярдів порівнянь буде сто тисяч пошуків за хешем."),
      ),
      q(
        "pyq-hundred",
        L("What must be added to `asyncio.gather` for hundreds of requests to a model? Choose all that apply.", "Що треба додати до `asyncio.gather` для сотень запитів до моделі? Виберіть усі правильні варіанти."),
        [
          L("A limit on the number at once, for example a semaphore", "Обмеження кількості одночасних, наприклад семафор"),
          L("A separate event loop for each of the requests", "Окремий цикл подій для кожного із запитів"),
          L("A timeout and handling of failures of single requests", "Тайм-аут і обробку збоїв окремих запитів"),
          L("Sorting of the requests by the length of their text", "Сортування запитів за довжиною їхнього тексту"),
        ],
        ["a", "c"],
        L("Otherwise there'll be an error about exceeding the limit, and one failure will cancel the whole result.", "Інакше буде помилка про перевищення ліміту, а один збій скасує весь результат."),
      ),
    ]),
  ],
};
