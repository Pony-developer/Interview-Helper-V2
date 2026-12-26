import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const BATCH_HEAD = py`from collections import namedtuple
from math import ceil

BASE, PER_ONE = 40, 2      # a batch of n requests takes BASE + PER_ONE * n milliseconds
Batch = namedtuple("Batch", "start end requests")
`;

const BATCH_CHECKS = py`
for title, arrivals, size, wait in [
    ("one by one", [0, 10, 100], 1, 0),
    ("the batch is full", [0, 5, 6, 50], 3, 100),
    ("the waiting is over", [0, 5, 60], 3, 20),
    ("the server is busy", [0, 1, 2, 3, 4, 5, 6], 3, 10),
    ("at the very moment", [0, 20, 21], 5, 20),
]:
    batches = simulate(arrivals, size, wait)
    print(f"{title}:", [tuple(b) for b in batches], "->", delays(arrivals, batches))

# An evening: a request every 12 ms on average, sometimes several at once
arrivals, now = [], 0
for i in range(400):
    now += (3, 0, 25, 8, 30, 1, 17, 12)[i * i % 8 if i % 3 else i % 8]
    arrivals.append(now)
print("requests:", len(arrivals), "over", arrivals[-1], "ms")
options = [(1, 0), (4, 10), (8, 0), (8, 20), (16, 50), (32, 150), (64, 400)]
for size, wait in options:
    print(f"up to {size:>2}, wait {wait:>3}:", summary(arrivals, size, wait))
for limit in (60, 102, 150, 300, 1000):
    print(f"p95 up to {limit}:", choose(arrivals, options, limit))
`;

const CARDS_HEAD = py`from dataclasses import dataclass
from math import ceil

GIB, USABLE, HOURS = 2**30, 0.9, 730

@dataclass(frozen=True)
class Model:
    billions: float      # parameters
    layers: int
    kv_heads: int
    head_size: int

@dataclass(frozen=True)
class Card:
    gib: int             # memory
    price: float         # for an hour
`;

const CARDS_CHECKS = py`
small = Model(8, 36, 8, 128)
big = Model(70, 80, 8, 128)
card, large = Card(24, 20), Card(80, 60)
print("weights:", [round(weights_gib(small, bits), 1) for bits in (16, 8, 4)], [round(weights_gib(big, bits), 1) for bits in (16, 8, 4)])
print("the cache of one token:", kv_kib(small), kv_kib(big))
print("at once:", {(bits, tokens): at_once(small, card, bits, tokens) for bits in (16, 4) for tokens in (2000, 16000)}, at_once(big, card, 4, 100), at_once(big, large, 4, 8000))

evening = {"per_second": 5, "seconds": 8, "tokens": 6000}
quiet = {"per_second": 0.2, "seconds": 8, "tokens": 6000}
for name, load in (("evening", evening), ("quiet", quiet)):
    print(f"{name}:", {bits: cards_needed(small, card, bits, load) for bits in (16, 8, 4)}, {bits: cards_needed(big, large, bits, load) for bits in (16, 8, 4)})
print("a month:", monthly(2, card), "| pays off from", break_even(2, card, 30), "requests")
print(advise(small, card, evening, 400_000, 100))
print(advise(small, card, evening, 2_000_000, 100))
print(advise(small, card, quiet, 100_000, 100))
print(advise(big, large, evening, 1_000_000, 200))
print(advise(big, card, quiet, 100_000, 100))
`;

export const servingModule: ModuleDef = {
  slug: "serving-models",
  title: L("Where and how a model works", "Де і як працює модель"),
  slides: [
    lecture("ways-to-serve", L("Batches, services and queues", "Пакети, сервіси й черги")),
    pyPractice({
      slug: "collect-batches",
      title: L("Practice: Collecting requests into batches", "Практика: Збирати запити в пакети"),
      starter: py`${BATCH_HEAD}
def simulate(arrivals, size, wait):
    """[Batch(start, end, requests), ...]"""
    # TODO: this server takes everybody at once and only at the end
    start = arrivals[-1]
    return [Batch(start, start + BASE + PER_ONE * len(arrivals), list(range(len(arrivals))))]

def delays(arrivals, batches):
    # TODO
    return []

def percentile(values, p):
    # TODO
    return 0

def summary(arrivals, size, wait):
    # TODO
    return {"p50": 0, "p95": 0, "batch": 0.0, "busy": 0.0}

def choose(arrivals, options, limit):
    # TODO
    return None

# ---- Checks: don't change the code below ----${BATCH_CHECKS}`,
      solution: py`${BATCH_HEAD}
def simulate(arrivals, size, wait):
    """[Batch(start, end, requests), ...]"""
    batches, free, first = [], 0, 0
    while first < len(arrivals):
        ready = arrivals[first] + wait
        if first + size <= len(arrivals):
            ready = min(ready, arrivals[first + size - 1])
        start = max(free, ready)
        last = first
        while last < len(arrivals) and last - first < size and arrivals[last] <= start:
            last += 1
        free = start + BASE + PER_ONE * (last - first)
        batches.append(Batch(start, free, list(range(first, last))))
        first = last
    return batches

def delays(arrivals, batches):
    return [batch.end - arrivals[i] for batch in batches for i in batch.requests]

def percentile(values, p):
    return sorted(values)[ceil(p * len(values)) - 1]

def working(batches):
    return sum(batch.end - batch.start for batch in batches)

def summary(arrivals, size, wait):
    batches = simulate(arrivals, size, wait)
    waited = delays(arrivals, batches)
    return {
        "p50": percentile(waited, 0.5),
        "p95": percentile(waited, 0.95),
        "batch": round(len(arrivals) / len(batches), 1),
        "busy": round(working(batches) / (batches[-1].end - arrivals[0]), 2),
    }

def choose(arrivals, options, limit):
    suitable = []
    for option in options:
        batches = simulate(arrivals, *option)
        p95 = percentile(delays(arrivals, batches), 0.95)
        if p95 <= limit:
            suitable.append((working(batches), p95, option))
    return min(suitable, key=lambda item: item[:2])[2] if suitable else None

# ---- Checks: don't change the code below ----${BATCH_CHECKS}`,
      expectedOutput: "one by one: [(0, 42, [0]), (42, 84, [1]), (100, 142, [2])] -> [42, 74, 42]\nthe batch is full: [(6, 52, [0, 1, 2]), (150, 192, [3])] -> [52, 47, 46, 142]\nthe waiting is over: [(20, 64, [0, 1]), (80, 122, [2])] -> [64, 59, 62]\nthe server is busy: [(2, 48, [0, 1, 2]), (48, 94, [3, 4, 5]), (94, 136, [6])] -> [48, 47, 46, 91, 90, 89, 130]\nat the very moment: [(20, 64, [0, 1]), (64, 106, [2])] -> [64, 44, 85]\nrequests: 400 over 3814 ms\nup to  1, wait   0: {'p50': 6518, 'p95': 12349, 'batch': 1.0, 'busy': 1.0}\nup to  4, wait  10: {'p50': 557, 'p95': 1003, 'batch': 4.0, 'busy': 1.0}\nup to  8, wait   0: {'p50': 79, 'p95': 101, 'batch': 5.2, 'busy': 1.0}\nup to  8, wait  20: {'p50': 79, 'p95': 101, 'batch': 5.3, 'busy': 0.99}\nup to 16, wait  50: {'p50': 78, 'p95': 106, 'batch': 6.8, 'busy': 0.82}\nup to 32, wait 150: {'p50': 156, 'p95': 222, 'batch': 16.7, 'busy': 0.45}\nup to 64, wait 400: {'p50': 334, 'p95': 523, 'batch': 40.0, 'busy': 0.28}\np95 up to 60: None\np95 up to 102: (8, 20)\np95 up to 150: (16, 50)\np95 up to 300: (32, 150)\np95 up to 1000: (64, 400)\n",
    }),
    lecture("serving-llms", L("Servers for language models", "Сервери для мовних моделей")),
    pyPractice({
      slug: "plan-the-cards",
      title: L("Practice: Your own cards or an API?", "Практика: Власні карти чи API?"),
      starter: py`${CARDS_HEAD}
def weights_gib(model, bits):
    # TODO
    return 0.0

def kv_kib(model):
    # TODO
    return 0.0

def at_once(model, card, bits, tokens):
    # TODO
    return 0

def cards_needed(model, card, bits, load):
    # TODO
    return None

def monthly(cards, card):
    # TODO
    return 0

def break_even(cards, card, api_price):
    # TODO
    return 0

def advise(model, card, load, requests, api_price):
    # TODO
    return "API: the model doesn't fit"

# ---- Checks: don't change the code below ----${CARDS_CHECKS}`,
      solution: py`${CARDS_HEAD}
def weights_gib(model, bits):
    return model.billions * 1e9 * bits / 8 / GIB

def kv_kib(model):
    return 2 * model.layers * model.kv_heads * model.head_size * 2 / 1024

def at_once(model, card, bits, tokens):
    left = card.gib * USABLE - weights_gib(model, bits)
    return max(0, int(left * GIB // (kv_kib(model) * 1024 * tokens)))

def cards_needed(model, card, bits, load):
    fits = at_once(model, card, bits, load["tokens"])
    if not fits:
        return None
    return max(2, ceil(load["per_second"] * load["seconds"] / (fits * 0.8)))

def monthly(cards, card):
    return cards * card.price * HOURS

def break_even(cards, card, api_price):
    return ceil(monthly(cards, card) / api_price * 1000)

def advise(model, card, load, requests, api_price):
    options = [(cards, -bits) for bits in (16, 8, 4) if (cards := cards_needed(model, card, bits, load))]
    if not options:
        return "API: the model doesn't fit"
    cards, bits = min(options)
    own, api = monthly(cards, card), requests / 1000 * api_price
    if api < own:
        return f"API: {api:.0f} a month against {own:.0f} for {cards} cards"
    return f"cards: {cards} at {-bits} bits, {own:.0f} a month against {api:.0f}"

# ---- Checks: don't change the code below ----${CARDS_CHECKS}`,
      expectedOutput: "weights: [14.9, 7.5, 3.7] [130.4, 65.2, 32.6]\nthe cache of one token: 144.0 320.0\nat once: {(16, 2000): 24, (16, 16000): 3, (4, 2000): 65, (4, 16000): 8} 0 16\nevening: {16: 7, 8: 3, 4: 3} {16: None, 8: 17, 4: 3}\nquiet: {16: 2, 8: 2, 4: 2} {16: None, 8: 2, 4: 2}\na month: 29200 | pays off from 973334 requests\nAPI: 40000 a month against 43800 for 3 cards\ncards: 3 at 8 bits, 43800 a month against 200000\nAPI: 10000 a month against 29200 for 2 cards\ncards: 3 at 4 bits, 131400 a month against 200000\nAPI: the model doesn't fit\n",
    }),
    quiz("serving-quiz", L("Quiz: Where and how a model works", "Квіз: Де і як працює модель"), [
      q(
        "srv-way",
        L("Every morning managers look at which restaurants will have more orders than usual. How should the model be launched?", "Щоранку менеджери дивляться, у яких ресторанів буде більше замовлень, ніж зазвичай. Як запускати модель?"),
        [
          L("As a service that answers each manager within 50 ms", "Як сервіс, що відповідає кожному менеджерові за 50 мс"),
          L("At night on a schedule, with the results in a table", "Уночі за розкладом, з результатами в таблиці"),
          L("On the phone of each manager, to do without a network", "На телефоні кожного менеджера, щоб обійтися без мережі"),
          L("On a graphics card that's turned on around the clock", "На відеокарті, яку ввімкнено цілодобово"),
        ],
        "b",
        L("Nobody is waiting for the answer right now, so the simplest and most reliable way will do.", "Відповіді ніхто не чекає просто зараз, тож досить найпростішого й найнадійнішого способу."),
      ),
      q(
        "srv-little",
        L("4 requests come per second, and each lasts 5 seconds. How many are in the system at the same time?", "За секунду надходить 4 запити, кожен триває 5 секунд. Скільки їх у системі одночасно?"),
        [
          L("About 4, since that's how many come each second", "Близько 4, бо саме стільки надходить щосекунди"),
          L("About 5, since that's how long each of them lasts", "Близько 5, бо саме стільки триває кожен із них"),
          L("Exactly 1, if they come one after another evenly", "Рівно 1, якщо вони надходять рівномірно один за одним"),
          L("About 20", "Близько 20"),
        ],
        "d",
        L("This is Little's law: 4 × 5. From this number one counts the copies, adding a reserve.", "Це закон Літтла: 4 × 5. Від цього числа рахують копії, додаючи запас."),
      ),
      q(
        "srv-cold",
        L("On Friday evening new copies appear only when the peak is already over. What's the reason, and what will help?", "У п'ятницю ввечері нові копії з'являються, коли пік уже минув. У чому причина і що допоможе?"),
        [
          L("Loading a model takes minutes: add copies beforehand, on a schedule", "Завантаження моделі триває хвилини: додавайте копії заздалегідь, за розкладом"),
          L("The processor is overloaded: add copies when its load goes above 90 per cent", "Перевантажено процесор: додавайте копії, коли його завантаження перевищить 90 відсотків"),
          L("The clients are too impatient: ask them to come on Thursday", "Клієнти надто нетерплячі: попросіть їх приходити в четвер"),
          L("The containers are too small: put two models into each one", "Контейнери замалі: покладіть у кожен по дві моделі"),
        ],
        "a",
        L("And scale by the queue: the load of the processor hardly changes when it's the graphics card that's working.", "І масштабуйтеся за чергою: завантаження процесора майже не змінюється, коли працює відеокарта."),
      ),
      q(
        "srv-ttft",
        L("The chat is silent for 6 seconds, and then writes quickly. Which number is bad, and what does it depend on the most?", "Чат мовчить 6 секунд, а потім пише швидко. Яке число погане і від чого воно найбільше залежить?"),
        [
          L("TPOT: on the speed of the client's internet connection", "TPOT: від швидкості інтернету клієнта"),
          L("TPOT: on the number of words in the finished answer", "TPOT: від кількості слів у готовій відповіді"),
          L("TTFT: on the queue and the length of the prompt", "TTFT: від черги та довжини промпту"),
          L("TTFT: on the length of the answer that follows", "TTFT: від довжини відповіді, що буде далі"),
        ],
        "c",
        L("Before the first token the request waits in the queue and then the whole prompt is read. A cache of its beginning helps.", "До першого токена запит чекає в черзі, а потім читається весь промпт. Допомагає кеш його початку."),
      ),
      q(
        "srv-kv",
        L("The card is loaded by only half, but the server doesn't accept new conversations. What has most likely run out?", "Карту завантажено лише наполовину, але сервер не приймає нових розмов. Що найімовірніше закінчилося?"),
        [
          L("The disk space where the server keeps the weights of the model", "Місце на диску, де сервер тримає ваги моделі"),
          L("The memory for the KV cache of long conversations", "Пам'ять для KV-кешу довгих розмов"),
          L("The number of tokens in the vocabulary of the model", "Кількість токенів у словнику моделі"),
          L("The licence for the number of users at the same time", "Ліцензія на кількість одночасних користувачів"),
        ],
        "b",
        L("Limit the length of the context, quantize the weights, or add cards.", "Обмежте довжину контексту, квантизуйте ваги або додайте карти."),
      ),
      q(
        "srv-own",
        L("In which cases does it make sense to consider your own cards? Choose all that apply.", "Коли є сенс розглядати власні карти? Виберіть усі правильні варіанти."),
        [
          L("There are 50 requests a day, and they all come at noon", "На день буває 50 запитів, і всі опівдні"),
          L("The data isn't allowed to leave the company's network", "Дані не можна виносити за межі мережі компанії"),
          L("The team wants to get the strongest model there is", "Команда хоче отримати найсильнішу з моделей"),
          L("The load is even and large, and a small open model is enough", "Навантаження рівне й велике, і малої відкритої моделі досить"),
        ],
        ["b", "d"],
        L("A card costs the same whether it's working or idle. Don't forget to add the time of the people who'll look after it.", "Карта коштує однаково, працює вона чи простоює. Не забудьте додати час людей, які її доглядатимуть."),
      ),
    ]),
  ],
};
