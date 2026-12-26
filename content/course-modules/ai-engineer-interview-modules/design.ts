import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const NAPKIN_HEAD = py`from math import ceil
`;

const NAPKIN_CHECKS = py`
print("short:", [short(x) for x in (1234, 45678, 3_400_000, 0.05787, 7, 0, 2000, 999_600, 125, 86_400, 2_500_000_000, 0.4)])

SUPPORT = {
    "users": 100_000, "per_user": 2, "peak": 5, "seconds": 6, "calls": 1, "tokens_in": 3000, "tokens_out": 300,
    "price_in": 3, "price_cached": 0.3, "price_out": 15, "cached": 0.0, "batch": False,
    "documents": 5000, "chunks": 20, "dims": 1024,
}
INVOICES = SUPPORT | {
    "users": 3000, "per_user": 33, "peak": 1, "seconds": 20, "calls": 2, "tokens_in": 2000, "tokens_out": 500, "batch": True, "documents": 0,
}
for name, spec in (("support", SUPPORT), ("invoices", INVOICES)):
    result = estimate(spec)
    print(f"{name}:", {key: value if key == "at_once" else short(value) for key, value in result.items()})

CHANGES = {
    "a cache for the beginning of the prompt": {"cached": 0.7},
    "shorter answers": {"tokens_out": 200},
    "three chunks instead of eight": {"tokens_in": 2000},
    "a small model": {"price_in": 0.3, "price_cached": 0.03, "price_out": 1.5},
    "a faster search": {"seconds": 5},
    "a check by a second model": {"calls": 2},
}
for name, saved, share in levers(SUPPORT, CHANGES):
    print(f"{name}: {short(saved)} dollars, {share:.0%}")
cheap = {name: CHANGES[name] for name in list(CHANGES)[:3]}
print("three together:", short(all_together(SUPPORT, cheap)), "| if the savings were simply added up:", short(estimate(SUPPORT).get("dollars", 0) - sum(saved for _, saved, _ in levers(SUPPORT, cheap))))
print("the specification is the same:", SUPPORT["cached"] == 0.0 and SUPPORT["tokens_in"] == 3000)
`;

const SCHEME_CHECKS = py`
def attempt(function, *args):
    try:
        return function(*args)
    except Exception as error:
        return f"{type(error).__name__}: {error}"

def show(scheme):
    result = attempt(measure, scheme)
    return result if isinstance(result, str) else f"{result[0]:.2f} s, {result[1]:.4f}, {result[2]:.3f} cents"

A, B = ("step", "a", 1.0, 0.9, 2.0), ("step", "b", 3.0, 0.8, 1.0)
for scheme in (A, ("seq", A, B), ("all", A, B), ("or", A, B), ("or", A, A, A), ("cache", 0.25, B), ("seq", ("or", A, B), ("cache", 0.5, A))):
    print(f"{scheme[0]:5} {show(scheme)}")
print(attempt(measure, ("seq", A, ("maybe", B))))

GUARD, SEARCH, WORDS = ("step", "guard", 0.2, 0.999, 0.01), ("step", "vectors", 0.3, 0.99, 0.02), ("step", "words", 0.1, 0.999, 0.001)
LARGE, SPARE, SMALL = ("step", "large", 4.0, 0.97, 1.4), ("step", "spare", 5.0, 0.95, 1.6), ("step", "small", 1.5, 0.90, 0.15)
SCHEMES = {
    "simple": ("seq", GUARD, SEARCH, LARGE),
    "two searches": ("seq", GUARD, ("all", SEARCH, WORDS), LARGE),
    "with a spare": ("seq", GUARD, ("or", SEARCH, WORDS), ("or", LARGE, SPARE)),
    "a cascade": ("seq", GUARD, ("or", SEARCH, WORDS), ("or", SMALL, LARGE, SPARE)),
    "a cascade with a cache": ("seq", GUARD, ("cache", 0.3, ("seq", ("or", SEARCH, WORDS), ("or", SMALL, LARGE, SPARE)))),
}
for name, scheme in SCHEMES.items():
    print(f"{name}: {show(scheme)}")
print("steps:", names(SCHEMES["with a spare"]), names(("or", A, A)))
for seconds, success in ((5, 0.95), (5, 0.998), (1, 0.9), (10, 0.9999)):
    print(f"up to {seconds} s, from {success}:", attempt(choose, SCHEMES, seconds, success))
print("without the cache:", attempt(choose, {name: SCHEMES[name] for name in ("simple", "two searches", "with a spare", "a cascade")}, 5, 0.998))
`;

export const designModule: ModuleDef = {
  slug: "system-design",
  title: L("AI system design", "Проєктування ШІ-систем"),
  slides: [
    lecture("design-method", L("How to go through a design interview", "Як проходити етап проєктування")),
    pyPractice({
      slug: "napkin-numbers",
      title: L("Practice: Numbers on a napkin", "Практика: Числа на серветці"),
      starter: py`${NAPKIN_HEAD}
def short(x):
    # TODO
    return str(x)

def estimate(spec):
    # TODO
    return {}

def levers(spec, changes):
    # TODO
    return []

def all_together(spec, changes):
    # TODO
    return 0

# ---- Checks: don't change the code below ----${NAPKIN_CHECKS}`,
      solution: py`${NAPKIN_HEAD}
def short(x):
    x = float(f"{x:.2g}")                         # round first, so that 999,600 becomes a million
    for size, suffix in ((1e9, "B"), (1e6, "M"), (1e3, "K")):
        if x >= size:
            return f"{x / size:g}{suffix}"
    return f"{x:g}"

def estimate(spec):
    requests = spec["users"] * spec["per_user"]
    peak = requests / 86_400 * spec["peak"]
    tokens_in, tokens_out = spec["tokens_in"] * spec["calls"], spec["tokens_out"] * spec["calls"]
    price_in = spec["cached"] * spec["price_cached"] + (1 - spec["cached"]) * spec["price_in"]
    dollars = requests * 30 * (tokens_in * price_in + tokens_out * spec["price_out"]) / 1e6
    return {
        "requests": requests,
        "peak": peak,
        "at_once": ceil(peak * spec["seconds"]),
        "tokens_a_minute": peak * 60 * (tokens_in + tokens_out),
        "dollars": dollars / 2 if spec["batch"] else dollars,
        "index_gb": spec["documents"] * spec["chunks"] * spec["dims"] * 4 * 1.5 / 1e9,
    }

def levers(spec, changes):
    now = estimate(spec)["dollars"]
    saved = {name: now - estimate(spec | change)["dollars"] for name, change in changes.items()}
    useful = [(name, dollars, round(dollars / now, 2)) for name, dollars in saved.items() if dollars > 1e-6]
    return sorted(useful, key=lambda item: -item[1])

def all_together(spec, changes):
    for change in changes.values():
        spec = spec | change
    return estimate(spec)["dollars"]

# ---- Checks: don't change the code below ----${NAPKIN_CHECKS}`,
      expectedOutput: "short: ['1.2K', '46K', '3.4M', '0.058', '7', '0', '2K', '1M', '120', '86K', '2.5B', '0.4']\nsupport: {'requests': '200K', 'peak': '12', 'at_once': 70, 'tokens_a_minute': '2.3M', 'dollars': '81K', 'index_gb': '0.61'}\ninvoices: {'requests': '99K', 'peak': '1.1', 'at_once': 23, 'tokens_a_minute': '340K', 'dollars': '40K', 'index_gb': '0'}\na small model: 73K dollars, 90%\na cache for the beginning of the prompt: 34K dollars, 42%\nthree chunks instead of eight: 18K dollars, 22%\nshorter answers: 9K dollars, 11%\nthree together: 31K | if the savings were simply added up: 20K\nthe specification is the same: True\n",
    }),
    lecture("two-designs", L("Two designs from beginning to end", "Два проєкти від початку до кінця")),
    pyPractice({
      slug: "measure-a-scheme",
      title: L("Practice: Measure a scheme", "Практика: Виміряти схему"),
      starter: py`def measure(scheme):
    kind, *rest = scheme
    if kind == "step":
        name, seconds, success, cents = rest
        return seconds, success, cents
    # TODO: seq, all, or, cache
    return 0.0, 1.0, 0.0

def names(scheme):
    # TODO
    return []

def choose(schemes, seconds, success):
    # TODO
    return None

# ---- Checks: don't change the code below ----${SCHEME_CHECKS}`,
      solution: py`from math import prod

def measure(scheme):
    kind, *rest = scheme
    if kind == "step":
        name, seconds, success, cents = rest
        return seconds, success, cents
    if kind == "cache":
        share, inner = rest
        seconds, success, cents = measure(inner)
        return (1 - share) * seconds, share + (1 - share) * success, (1 - share) * cents
    if kind == "all":
        times, successes, prices = zip(*map(measure, rest))
        return max(times), prod(successes), sum(prices)
    if kind not in ("seq", "or"):
        raise ValueError(f"unknown kind: {kind}")
    time = price = 0.0
    reached = 1.0                       # the probability that it'll come to this step
    for part in rest:
        seconds, success, cents = measure(part)
        time += reached * seconds
        price += reached * cents
        reached *= success if kind == "seq" else 1 - success
    return time, reached if kind == "seq" else 1 - reached, price

def names(scheme):
    if scheme[0] == "step":
        return [scheme[1]]
    return list(dict.fromkeys(name for part in scheme[1:] if isinstance(part, tuple) for name in names(part)))

def choose(schemes, seconds, success):
    measured = {name: measure(scheme) for name, scheme in schemes.items()}
    good = [name for name, (time, share, _) in measured.items() if time <= seconds and share >= success]
    return min(good, key=lambda name: (measured[name][2], measured[name][0]), default=None)

# ---- Checks: don't change the code below ----${SCHEME_CHECKS}`,
      expectedOutput: "step  1.00 s, 0.9000, 2.000 cents\nseq   3.70 s, 0.7200, 2.900 cents\nall   3.00 s, 0.7200, 3.000 cents\nor    1.30 s, 0.9800, 2.100 cents\nor    1.11 s, 0.9990, 2.220 cents\ncache 2.25 s, 0.8500, 0.750 cents\nseq   1.79 s, 0.9310, 3.080 cents\nValueError: unknown kind: maybe\nsimple: 4.46 s, 0.9593, 1.415 cents\ntwo searches: 4.45 s, 0.9584, 1.414 cents\nwith a spare: 4.65 s, 0.9975, 1.477 cents\na cascade: 2.41 s, 0.9988, 0.324 cents\na cascade with a cache: 1.75 s, 0.9989, 0.230 cents\nsteps: ['guard', 'vectors', 'words', 'large', 'spare'] ['a']\nup to 5 s, from 0.95: a cascade with a cache\nup to 5 s, from 0.998: a cascade with a cache\nup to 1 s, from 0.9: None\nup to 10 s, from 0.9999: None\nwithout the cache: a cascade\n",
    }),
    quiz("design-quiz", L("Quiz: AI system design", "Квіз: Проєктування ШІ-систем"), [
      q(
        "dsn-first",
        L("“Design a search over our documentation.” What do you begin with?", "«Спроєктуйте пошук за нашою документацією». З чого починаєте?"),
        [
          L("I draw a vector database and choose its provider", "Малюю векторну базу й обираю її постачальника"),
          L("I count how many graphics cards will be needed for the model", "Рахую, скільки відеокарт знадобиться для великої моделі"),
          L("I ask who searches, for what, and how it's done now", "Питаю, хто шукає, навіщо і як це роблять зараз"),
          L("I explain how embeddings and transformers work", "Пояснюю, як працюють ембединги й трансформери"),
        ],
        "c",
        L("For ten people and fifty pages, and for a million clients, the answers will be completely different.", "Для десяти людей і п'ятдесяти сторінок та для мільйона клієнтів відповіді будуть зовсім різні."),
      ),
      q(
        "dsn-load",
        L("There'll be 300,000 requests a day. Roughly how many is that a second at a peak that's four times the average?", "Буде 300 000 запитів на добу. Скільки це приблизно за секунду в пік, учетверо вищий за середнє?"),
        [
          L("About 14", "Близько 14"),
          L("About 140", "Близько 140"),
          L("About 1,400", "Близько 1400"),
          L("About 3.5", "Близько 3,5"),
        ],
        "a",
        L("300,000 / 86,400 ≈ 3.5 a second on average, and four times more at the peak.", "300 000 / 86 400 ≈ 3,5 за секунду в середньому, а в пік учетверо більше."),
      ),
      q(
        "dsn-batch",
        L("Reports on calls of the past day are needed by the morning. What does this condition let you do?", "Звіти про дзвінки за минулу добу потрібні до ранку. Що дозволяє ця умова?"),
        [
          L("Do without any evaluation of the quality of the reports", "Обійтися без будь-якого оцінювання якості звітів"),
          L("Show the text to the user as it's being generated", "Показувати текст користувачеві, поки він створюється"),
          L("Store the recordings without protection until the morning", "Зберігати записи до ранку без захисту"),
          L("Use batch processing, which is usually cheaper", "Узяти пакетну обробку, яка зазвичай дешевша"),
        ],
        "d",
        L("When nobody's waiting, speed is exchanged for the price. Ask about urgency at the very beginning.", "Коли ніхто не чекає, швидкість міняють на ціну. Питайте про терміновість на самому початку."),
      ),
      q(
        "dsn-client",
        L("An assistant shows the status of an order. Where should the client's id for the request to the database come from?", "Асистент показує стан замовлення. Звідки брати id клієнта для запиту до бази?"),
        [
          L("From the text of the message, as the client knows it best", "З тексту повідомлення, бо клієнт знає його найкраще"),
          L("From the session in which the client has signed in", "Із сесії, у якій клієнт увійшов у систему"),
          L("From the model's answer, since it's read the whole history", "З відповіді моделі, бо вона прочитала всю історію"),
          L("From the previous order that was found in the database", "З попереднього замовлення, знайденого в базі"),
        ],
        "b",
        L("What the text says, anyone can write. Rights are determined by code, before the model.", "У тексті будь-хто може написати будь-що. Права визначає код, ще до моделі."),
      ),
      q(
        "dsn-confidence",
        L("A model extracts sums from invoices. How's it better to find the suspicious ones?", "Модель витягує суми з рахунків. Як краще знаходити підозрілі?"),
        [
          L("Ask the model how sure it is, in per cent", "Питати модель, наскільки вона впевнена, у відсотках"),
          L("Check every hundredth one, whatever its content is", "Перевіряти кожен сотий, хоч би який був його вміст"),
          L("Check with code that the lines add up to the total", "Перевіряти кодом, що рядки в сумі дають підсумок"),
          L("Trust those where the text is written the most clearly", "Довіряти тим, де текст написано найрозбірливіше"),
        ],
        "c",
        L("Data often contains its own check. It's cheaper and more reliable than a model's opinion of itself.", "Дані часто містять власну перевірку. Вона дешевша й надійніша за думку моделі про себе."),
      ),
      q(
        "dsn-fails",
        L("“And what if the model's provider goes down?” What belongs to a good answer? Choose all that apply.", "«А якщо провайдер моделі не працює?» Що входить до доброї відповіді? Виберіть усі правильні варіанти."),
        [
          L("A spare model that's been checked on the same cases in advance", "Запасна модель, заздалегідь перевірена на тих самих випадках"),
          L("Large providers don't go down, so it isn't worth the time", "Великі провайдери не падають, тож на це не варто гаяти час"),
          L("Endless retries until the provider begins to answer again", "Нескінченні повтори, доки провайдер знову не почне відповідати"),
          L("A simplified mode: a search without a model, or a person", "Спрощений режим: пошук без моделі або людина"),
        ],
        ["a", "d"],
        L("Endless retries prolong the failure. A limit, a pause and an honest message to the user are needed.", "Нескінченні повтори подовжують збій. Потрібні ліміт, пауза й чесне повідомлення користувачеві."),
      ),
    ]),
  ],
};
