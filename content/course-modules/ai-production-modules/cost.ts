import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const REPORT_HEAD = py`import random
from collections import defaultdict
from statistics import median

PRICES = {"big": (4, 20), "small": (0.5, 2)}          # for a million tokens
CACHED = 0.1                                           # of the price of input
`;

const REPORT_CHECKS = py`
def line(day, feature, question, model="big", input=3000, cached=0, output=300, solved=True):
    return dict(day=day, feature=feature, question=question, model=model, input=input, cached=cached, output=output, solved=solved)

def make(days, chat=40, cached=2000, prompt=3000, loop=None, seed=5):
    """Requests of three features. loop is the day when the agent went round in circles."""
    generator, log = random.Random(seed), []
    for day in days:
        for number in range(generator.randint(chat - 4, chat + 4)):
            question = f"{day}-{number}"
            attempts = generator.choice([1, 1, 1, 2, 3])
            for attempt in range(attempts):
                log.append(line(day, "chat", question, input=prompt, cached=cached, solved=attempt == attempts - 1 and generator.random() < 0.8))
        log += [line(day, "sort", f"s{day}-{number}", "small", 800, 0, 20) for number in range(60)]
        log += [line(day, "agent", f"a{day}", input=20_000, cached=15_000, output=900, solved=False) for _ in range(150 if day == loop else 3)]
    return log

print("one request:", round(cost(line(1, "chat", "q")), 6), round(cost(line(1, "chat", "q", cached=2000)), 6))
few = [line(1, "chat", "a", solved=False), line(1, "chat", "a"), line(1, "chat", "b", solved=False), line(1, "sort", "c", "small", solved=False)]
print("per solved:", per_solved(few, "chat"), per_solved(few, "sort"))

week = make(range(1, 8))
print("by feature:", by(week, "feature"))
print("by model:", by(week, "model"))
print("chat, per solved:", per_solved(week, "chat"), "| the cache saved:", saved(week))
print("--- why has the bill grown?")
print("more clients:   ", why(week, make(range(8, 15), chat=80)))
print("a broken cache: ", why(week, make(range(8, 15), cached=0)))
print("a longer prompt:", why(week, make(range(8, 15), prompt=9000)))
print("--- anomalies")
month = make(range(1, 15), loop=11)
print(anomalies(month), "| calm:", anomalies(week), "| too early:", anomalies(make(range(1, 4), loop=3)))
print("the forecast:", forecast(month, 30), "| without the anomaly:", forecast(make(range(1, 15)), 30))
`;

const CASCADE_HEAD = py`import numpy as np

SMALL, BIG = 0.4, 1.8          # the price of a question
`;

const CASCADE_CHECKS = py`
def make(seed, n=600, small=0.72, honest=0.35):
    """honest: how much the certainty of the small model says about its being right."""
    rng = np.random.default_rng(seed)
    right = rng.random(n) < small
    sure = np.clip(rng.normal(0.6 + honest * (right - 0.7), 0.15, n), 0, 1).round(3)
    return {"sure": sure, "small": right, "big": rng.random(n) < 0.94, "risky": rng.random(n) < 0.08}

tiny = {
    "sure": np.array([0.9, 0.3, 0.8, 0.5]), "small": np.array([True, False, False, True]),
    "big": np.array([True, True, True, False]), "risky": np.array([False, False, True, False]),
}
print("goes up:", up(tiny, 0.5).tolist(), up(tiny, 0.51).tolist())
print("tiny:", evaluate(tiny, 0.5), evaluate(tiny, 0), evaluate(tiny, 1.01))

known, new = make(1), make(2)
for threshold in (0, 0.5, 0.6, 0.7, 1.01):
    print(f"threshold {threshold}:", evaluate(known, threshold))
threshold = choose(known, 0.9)
print("chosen:", threshold)
if threshold is not None:
    print("on new cases:", evaluate(new, threshold), "| it may be as low as", worst(known, threshold))
careful = choose(known, 0.92)
print("with a reserve:", careful, evaluate(new, careful) if careful is not None else None)
print("the impossible:", choose(known, 0.99))
print("advice:", {need: advise(known, need) for need in (0.6, 0.85, 0.9, 0.99)})
boastful = make(3, honest=0.0)
print("a boastful model:", choose(boastful, 0.9), evaluate(boastful, 0.6), advise(boastful, 0.9))
print("more expensive from the share:", breakeven(known))
`;

export const costModule: ModuleDef = {
  slug: "cost-and-latency-control",
  title: L("Money and time", "Гроші й час"),
  slides: [
    lecture("unit-economics", L("The price of a solved question", "Ціна розв'язаного питання")),
    pyPractice({
      slug: "cost-report",
      title: L("Practice: Why has the bill grown?", "Практика: Чому зріс рахунок?"),
      starter: py`${REPORT_HEAD}
def cost(line):
    # TODO
    return 0.0

def by(log, key):
    # TODO
    return {}

def per_solved(log, feature):
    # TODO
    return None

def saved(log):
    # TODO
    return 0.0

def why(before, after):
    # TODO
    return {"change": 0.0, "volume": 0.0, "price": 0.0}

def anomalies(log, times=2):
    """[(day, how many times, feature), ...]"""
    # TODO
    return []

def forecast(log, days):
    # TODO
    return 0.0

# ---- Checks: don't change the code below ----${REPORT_CHECKS}`,
      solution: py`${REPORT_HEAD}
def cost(line):
    price_in, price_out = PRICES[line["model"]]
    fresh = line["input"] - line["cached"]
    return (fresh * price_in + line["cached"] * price_in * CACHED + line["output"] * price_out) / 1_000_000

def total(log):
    return sum(cost(line) for line in log)

def by(log, key):
    sums = defaultdict(float)
    for line in log:
        sums[line[key]] += cost(line)
    whole = sum(sums.values())
    return {name: (round(money, 2), round(money / whole, 2)) for name, money in sorted(sums.items(), key=lambda item: -item[1])}

def per_solved(log, feature):
    lines = [line for line in log if line["feature"] == feature]
    solved = {line["question"] for line in lines if line["solved"]}
    return round(total(lines) / len(solved), 3) if solved else None

def saved(log):
    return round(sum(cost({**line, "cached": 0}) - cost(line) for line in log), 2)

def why(before, after):
    n1, n2 = len(before), len(after)
    p1, p2 = total(before) / n1, total(after) / n2
    return {"change": round(n2 * p2 - n1 * p1, 2), "volume": round((n2 - n1) * p1, 2), "price": round((p2 - p1) * n2, 2)}

def daily(log):
    """{day: {feature: sum}}, the days in order"""
    table = {day: defaultdict(float) for day in sorted({line["day"] for line in log})}
    for line in log:
        table[line["day"]][line["feature"]] += cost(line)
    return table

def anomalies(log, times=2):
    """[(day, how many times, feature), ...]"""
    table = daily(log)
    days, found = list(table), []
    for number, day in enumerate(days):
        previous = days[max(0, number - 7):number]
        if len(previous) < 3:
            continue
        usual = median(sum(table[other].values()) for other in previous)
        today = sum(table[day].values())
        if today > times * usual:
            culprit = max(table[day], key=lambda name: table[day][name] - median(table[other].get(name, 0) for other in previous))
            found.append((day, round(today / usual, 1), culprit))
    return found

def forecast(log, days):
    strange = {day for day, _, _ in anomalies(log)}
    table = daily(log)
    last = [sum(table[day].values()) for day in list(table)[-7:] if day not in strange]
    return round(sum(last) / len(last) * days, 2)

# ---- Checks: don't change the code below ----${REPORT_CHECKS}`,
      expectedOutput: "one request: 0.018 0.0108\nper solved: 0.054 None\nby feature: {'chat': (4.75, 0.81), 'agent': (0.92, 0.16), 'sort': (0.18, 0.03)}\nby model: {'big': (5.68, 0.97), 'small': (0.18, 0.03)}\nchat, per solved: 0.022 | the cache saved: 4.3\n--- why has the bill grown?\nmore clients:    {'change': 4.99, 'volume': 3.07, 'price': 1.92}\na broken cache:  {'change': 3.17, 'volume': 0.0, 'price': 3.17}\na longer prompt: {'change': 10.56, 'volume': 0.0, 'price': 10.56}\n--- anomalies\n[(11, 8.8, 'agent')] | calm: [] | too early: []\nthe forecast: 26.03 | without the anomaly: 26.37\n",
    }),
    lecture("latency-budget", L("A budget of time", "Бюджет часу")),
    pyPractice({
      slug: "model-cascade",
      title: L("Practice: A cascade of two models", "Практика: Каскад із двох моделей"),
      starter: py`${CASCADE_HEAD}
def up(cases, threshold):
    # TODO
    return np.zeros(len(cases["sure"]), dtype=bool)

def evaluate(cases, threshold):
    # TODO
    return {"quality": 0.0, "cost": 0.0, "up": 0.0}

def choose(cases, need):
    # TODO
    return None

def advise(cases, need):
    # TODO
    return None

def breakeven(cases):
    # TODO
    return 1.0

def worst(cases, threshold, times=200, seed=0):
    # TODO
    return 0.0

# ---- Checks: don't change the code below ----${CASCADE_CHECKS}`,
      solution: py`${CASCADE_HEAD}
def up(cases, threshold):
    return cases["risky"] | (cases["sure"] < threshold)

def right(cases, threshold):
    return np.where(up(cases, threshold), cases["big"], cases["small"])

def price(cases, threshold):
    return float((~cases["risky"]).mean() * SMALL + up(cases, threshold).mean() * BIG)

def evaluate(cases, threshold):
    return {
        "quality": round(float(right(cases, threshold).mean()), 3),
        "cost": round(price(cases, threshold), 3),
        "up": round(float(up(cases, threshold).mean()), 2),
    }

def choose(cases, need):
    suitable = [t / 100 for t in range(102) if right(cases, t / 100).mean() >= need]
    return min(suitable, key=lambda threshold: (price(cases, threshold), threshold), default=None)

def advise(cases, need):
    ways = []
    if cases["small"].mean() >= need:
        ways.append((SMALL, "small"))
    if cases["big"].mean() >= need:
        ways.append((BIG, "big"))
    threshold = choose(cases, need)
    if threshold is not None:
        ways.append((price(cases, threshold), "cascade"))
    return min(ways)[1] if ways else None

def breakeven(cases):
    return round((BIG - SMALL) / BIG, 3)

def worst(cases, threshold, times=200, seed=0):
    rng = np.random.default_rng(seed)
    answers = right(cases, threshold)
    n = len(answers)
    return round(float(np.percentile([answers[rng.integers(0, n, n)].mean() for _ in range(times)], 5)), 3)

# ---- Checks: don't change the code below ----${CASCADE_CHECKS}`,
      expectedOutput: "goes up: [False, True, True, False] [False, True, True, True]\ntiny: {'quality': 1.0, 'cost': 1.2, 'up': 0.5} {'quality': 0.75, 'cost': 0.75, 'up': 0.25} {'quality': 0.75, 'cost': 2.1, 'up': 1.0}\nthreshold 0: {'quality': 0.74, 'cost': 0.517, 'up': 0.08}\nthreshold 0.5: {'quality': 0.947, 'cost': 1.045, 'up': 0.38}\nthreshold 0.6: {'quality': 0.965, 'cost': 1.273, 'up': 0.5}\nthreshold 0.7: {'quality': 0.968, 'cost': 1.591, 'up': 0.68}\nthreshold 1.01: {'quality': 0.943, 'cost': 2.167, 'up': 1.0}\nchosen: 0.42\non new cases: {'quality': 0.908, 'cost': 0.9, 'up': 0.3} | it may be as low as 0.882\nwith a reserve: 0.46 {'quality': 0.925, 'cost': 0.975, 'up': 0.34}\nthe impossible: None\nadvice: {0.6: 'small', 0.85: 'cascade', 0.9: 'cascade', 0.99: None}\na boastful model: 0.73 {'quality': 0.827, 'cost': 1.306, 'up': 0.53} big\nmore expensive from the share: 0.778\n",
    }),
    quiz("cost-quiz", L("Quiz: Money and time", "Квіз: Гроші й час"), [
      q(
        "cst-unit",
        L("Model A costs 0.4 per question and solves 55%, model B costs 1.8 and solves 70%. An unsolved question goes to a person, that's 40. Which is more profitable?", "Модель A коштує 0,4 за питання й розв'язує 55%, модель B коштує 1,8 і розв'язує 70%. Нерозв'язане питання йде до людини, це 40. Що вигідніше?"),
        [
          L("A, because it's more than four times cheaper than B", "A, бо вона більш як учетверо дешевша за B"),
          L("B: a person's work costs more than the difference", "B: робота людини коштує більше за цю різницю"),
          L("Neither: a person is always cheaper than any model", "Жодна: людина завжди дешевша за будь-яку модель"),
          L("They're the same, because the prices are both small", "Однаково, бо обидві ціни маленькі"),
        ],
        "b",
        L("A: 0.4 + 0.45 × 40 = 18.4. B: 1.8 + 0.30 × 40 = 13.8. Count the price of the result and not of the request.", "A: 0,4 + 0,45 × 40 = 18,4. B: 1,8 + 0,30 × 40 = 13,8. Рахуйте ціну результату, а не запиту."),
      ),
      q(
        "cst-grown",
        L("The bill has doubled in a week, while the number of requests is the same. Where should you look first?", "Рахунок за тиждень подвоївся, а кількість запитів та сама. Де шукати передусім?"),
        [
          L("In the advertisement which has brought new clients", "У рекламі, яка привела нових клієнтів"),
          L("In the calendar: this month has more working days", "У календарі: цього місяця більше робочих днів"),
          L("In the schedule of the servers of the database", "У розкладі роботи серверів бази даних"),
          L("In the tokens per request and the share of the cache", "У токенах на запит і в частці кешу"),
        ],
        "d",
        L("Spending is requests × the price of a request. The first hasn't changed, so the second has.", "Витрати — це запити × ціна запиту. Перше не змінилося, отже, змінилося друге."),
      ),
      q(
        "cst-cascade",
        L("In a cascade 85% of the questions go to the big model. What does this mean?", "У каскаді 85% питань ідуть до великої моделі. Що це означає?"),
        [
          L("The cascade works perfectly, as the quality is the highest", "Каскад працює ідеально, бо якість найвища"),
          L("The big model has to be replaced with an even bigger one", "Велику модель треба замінити на ще більшу"),
          L("It may cost more than the big model alone", "Він може коштувати більше за саму велику модель"),
          L("The small model should be asked twice for each question", "Малу модель варто питати двічі про кожне питання"),
        ],
        "c",
        L("Almost every question is paid for twice. Check the sign of certainty, the threshold, or give up the cascade.", "Майже за кожне питання платять двічі. Перевірте ознаку впевненості, поріг або відмовтеся від каскаду."),
      ),
      q(
        "cst-tail",
        L("An answer waits for 5 parallel calls. Each is slow in 5% of cases. How often will the answer be slow?", "Відповідь чекає на 5 паралельних викликів. Кожен повільний у 5% випадків. Як часто буде повільною відповідь?"),
        [
          L("In about 23% of cases", "Приблизно у 23% випадків"),
          L("In 5% of cases, since they run at the same time", "У 5% випадків, бо вони йдуть одночасно"),
          L("In 1% of cases, since the slowness is divided by 5", "В 1% випадків, бо повільність ділиться на 5"),
          L("Never, because the fast ones make up for the slow one", "Ніколи, бо швидкі виклики надолужують повільний"),
        ],
        "a",
        L("The answer waits for the slowest: 1 − 0.95⁵ ≈ 0.23. So remove unnecessary calls and cut off the tails.", "Відповідь чекає на найповільніший: 1 − 0,95⁵ ≈ 0,23. Тож прибирайте зайві виклики й обрізайте хвости."),
      ),
      q(
        "cst-hedge",
        L("What mustn't be sent a second time without waiting for the first answer?", "Що не можна надсилати вдруге, не дочекавшись першої відповіді?"),
        [
          L("A search in the documents with the rules of delivery", "Пошук у документах із правилами доставки"),
          L("A request to embed the text of the client's question", "Запит на ембединг тексту питання клієнта"),
          L("Reading of the menu of a restaurant from the database", "Читання меню ресторану з бази даних"),
          L("A refund for an order", "Повернення грошей за замовлення"),
        ],
        "d",
        L("Only what has no consequences can be repeated safely. An action needs an idempotency key and patience.", "Безпечно повторювати можна лише те, що не має наслідків. Дії потрібні ключ ідемпотентності й терпіння."),
      ),
      q(
        "cst-semantic",
        L("Which questions can be answered from a cache common to all the clients? Choose all that apply.", "На які питання можна відповідати зі спільного для всіх клієнтів кешу? Виберіть усі правильні варіанти."),
        [
          L("“Where is my order now, and when will it arrive?”", "«Де зараз моє замовлення і коли воно приїде?»"),
          L("“Which cards do you accept for payment?”", "«Які картки ви приймаєте до оплати?»"),
          L("“How do I change the password in the application?”", "«Як змінити пароль у застосунку?»"),
          L("“Which address was there in my last order?”", "«Яка адреса була в моєму останньому замовленні?»"),
        ],
        ["b", "c"],
        L("What depends on the client can't be put into a common cache: one person will get another's data.", "Те, що залежить від клієнта, не можна класти в спільний кеш: одна людина отримає дані іншої."),
      ),
    ]),
  ],
};
