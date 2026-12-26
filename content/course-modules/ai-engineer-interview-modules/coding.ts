import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const SPANS_HEAD = py`import re
import time
`;

const SPANS_CHECKS = py`
print("spans:", spans("Banana and ANANAS", ["ana", "and", "", "ana"]))
given = [(8, 10), (1, 3), (2, 6), (6, 7), (15, 18), (3, 4)]
print("merge:", merge(given), merge(given, gap=1), merge(given, gap=5), merge([]))
print("the input is the same:", given)

RULES = "You can return an order within an hour. If the order is late, we return the money. Drinks aren't returned."
found = spans(RULES, ["return an order", "an order within an hour", "the order is late, we return the money", "drinks"])
print(highlight(RULES, found))
print("coverage:", coverage(RULES, found), coverage(RULES, []), coverage("", []), coverage("abcd", [(0, 2), (1, 3)]))
start = best_window(found, len(RULES), 45)
print("window:", start, repr(RULES[start:start + 45]))
print("small ones:", best_window([(5, 7), (12, 14), (13, 20)], 30, 4), best_window([(28, 30)], 30, 10), best_window([(1, 2)], 5, 50), best_window([], 30, 5))
begun = time.time()
print("a long document:", best_window([(i, i + 3) for i in range(0, 200_000, 7)] + [(150_000, 150_900)], 200_010, 50_000), "| quickly:", time.time() - begun < 3)
`;

const REVIEW_HEAD = py`from collections import Counter, defaultdict, namedtuple
from math import ceil

Event = namedtuple("Event", "user time model tokens")
`;

const REVIEW_CHECKS = py`
EVENTS = [
    Event("taras", 1500, "small", 400), Event("olha", 10, "big", 1000), Event("olha", 95, "big", 500), Event("olha", 40, "small", 300),
    Event("ivan", 700, "small", 700), Event("olha", 65, "small", 100), Event("taras", 1531, "big", 1500), Event("ivan", 1439, "big", 300),
]
for user, found in sorted(sessions(EVENTS, 30).items()):
    print(f"{user}: {found}")
values = [5, 1, 4, 2, 3]
print("percentile:", percentile(values, 0.5), percentile(values, 0.95), percentile([7], 0.5), percentile(list(range(1, 101)), 0.95), "| the list:", values)
print("top:", top_users(EVENTS, 2), top_users(EVENTS + [Event("ada", 5, "big", 1900)], 5))
PRICES = {"big": 2, "small": 0.5}
print("cost:", round(cost(EVENTS, PRICES), 3))
try:
    print(cost([Event("olha", 1, "huge", 1000)], PRICES))
except ValueError as error:
    print("ValueError:", error)
hours = by_hour(EVENTS)
print("hours:", len(hours), {hour: number for hour, number in hours.items() if number}, list(hours) == list(range(24)))
print("growth:", growth(100, 150), growth(200, 50), growth(0, 10), growth(3, 4))
`;

export const codingModule: ModuleDef = {
  slug: "coding-stage",
  title: L("The coding stage", "Етап кодування"),
  slides: [
    lecture("typical-tasks", L("Typical tasks and their signs", "Типові завдання та їхні ознаки")),
    pyPractice({
      slug: "highlight-sources",
      title: L("Practice: Highlight the sources", "Практика: Підсвітити джерела"),
      starter: py`${SPANS_HEAD}
def spans(text, quotes):
    # TODO
    return []

def merge(spans, gap=0):
    # TODO
    return []

def highlight(text, spans):
    # TODO
    return text

def coverage(text, spans):
    # TODO
    return 0.0

def best_window(spans, length, size):
    # TODO
    return 0

# ---- Checks: don't change the code below ----${SPANS_CHECKS}`,
      solution: py`${SPANS_HEAD}
def spans(text, quotes):
    found = set()
    for quote in quotes:
        if quote:
            # (?=...) doesn't move forward, so the overlapping ones are found too
            for match in re.finditer(f"(?=({re.escape(quote)}))", text, re.IGNORECASE):
                found.add(match.span(1))
    return sorted(found)

def merge(spans, gap=0):
    result = []
    for start, end in sorted(spans):
        if result and start - result[-1][1] <= gap:
            result[-1] = result[-1][0], max(result[-1][1], end)
        else:
            result.append((start, end))
    return result

def highlight(text, spans):
    # From the end, so that the insertions don't move the places which haven't been processed yet
    for start, end in reversed(merge(spans)):
        text = f"{text[:start]}**{text[start:end]}**{text[end:]}"
    return text

def coverage(text, spans):
    return round(sum(end - start for start, end in merge(spans)) / len(text), 2) if text else 0.0

def best_window(spans, length, size):
    covered = [0] * length
    for start, end in merge(spans):
        covered[start:end] = [1] * (end - start)
    current = best = sum(covered[:size])
    place = 0
    for start in range(1, length - size + 1):
        current += covered[start + size - 1] - covered[start - 1]
        if current > best:
            best, place = current, start
    return place

# ---- Checks: don't change the code below ----${SPANS_CHECKS}`,
      expectedOutput: "spans: [(1, 4), (3, 6), (7, 10), (11, 14), (13, 16)]\nmerge: [(1, 7), (8, 10), (15, 18)] [(1, 10), (15, 18)] [(1, 18)] []\nthe input is the same: [(8, 10), (1, 3), (2, 6), (6, 7), (15, 18), (3, 4)]\nYou can **return an order within an hour**. If **the order is late, we return the money**. **Drinks** aren't returned.\ncoverage: 0.7 0.0 0.0 0.75\nwindow: 43 'the order is late, we return the money. Drink'\nsmall ones: 12 20 0 0\na long document: 100902 | quickly: True\n",
    }),
    lecture("working-with-an-assistant", L("A stage with an AI assistant", "Етап із ШІ-асистентом")),
    pyPractice({
      slug: "review-the-assistant",
      title: L("Practice: Review the assistant's code", "Практика: Перевірити код асистента"),
      starter: py`${REVIEW_HEAD}
def sessions(events, gap):
    """Split the events of each user into sessions by pauses."""
    result, last = defaultdict(list), {}
    for event in events:
        if event.user in last and event.time - last[event.user] <= gap:
            result[event.user][-1].append(event.time)
        else:
            result[event.user].append([event.time])
        last[event.user] = event.time
    return dict(result)

def percentile(values, p):
    """The value below which there's the share p of all of them."""
    values.sort()
    return values[ceil(p * len(values)) - 1]

def top_users(events, k):
    """The users with the greatest number of tokens."""
    total = Counter()
    for event in events:
        total[event.user] += event.tokens
    return total.most_common(k)

def cost(events, prices):
    """How much all the events cost."""
    return sum(event.tokens * prices.get(event.model, 0) / 1000 for event in events)

def by_hour(events):
    """How many events there were in each hour of the day."""
    hours = {hour: 0 for hour in range(24)}
    for event in events:
        hour = event.time // 60
        hours[hour] = hours.get(hour, 0) + 1
    return hours

def growth(before, after):
    """By how many per cent the number has changed."""
    if before == 0:
        return None
    return round((after - before) / after * 100)

# ---- Checks: don't change the code below ----${REVIEW_CHECKS}`,
      solution: py`${REVIEW_HEAD}
def sessions(events, gap):
    """Split the events of each user into sessions by pauses."""
    result, last = defaultdict(list), {}
    for event in sorted(events, key=lambda event: event.time):          # they may come in any order
        if event.user in last and event.time - last[event.user] <= gap:
            result[event.user][-1].append(event.time)
        else:
            result[event.user].append([event.time])
        last[event.user] = event.time
    return dict(result)

def percentile(values, p):
    """The value below which there's the share p of all of them."""
    return sorted(values)[ceil(p * len(values)) - 1]                    # sort() changed the caller's list

def top_users(events, k):
    """The users with the greatest number of tokens."""
    total = Counter()
    for event in events:
        total[event.user] += event.tokens
    return sorted(total.items(), key=lambda pair: (-pair[1], pair[0]))[:k]   # most_common doesn't sort equal ones

def cost(events, prices):
    """How much all the events cost."""
    for event in events:
        if event.model not in prices:                                   # a zero would have hidden the error
            raise ValueError(f"unknown model: {event.model}")
    return sum(event.tokens * prices[event.model] / 1000 for event in events)

def by_hour(events):
    """How many events there were in each hour of the day."""
    hours = {hour: 0 for hour in range(24)}
    for event in events:
        hours[event.time // 60 % 24] += 1                               # the time may be longer than a day
    return hours

def growth(before, after):
    """By how many per cent the number has changed."""
    if before == 0:
        return None
    return round((after - before) / before * 100)                       # relative to what it was

# ---- Checks: don't change the code below ----${REVIEW_CHECKS}`,
      expectedOutput: "ivan: [[700], [1439]]\nolha: [[10, 40, 65, 95]]\ntaras: [[1500], [1531]]\npercentile: 3 5 7 95 | the list: [5, 1, 4, 2, 3]\ntop: [('olha', 1900), ('taras', 1900)] [('ada', 1900), ('olha', 1900), ('taras', 1900), ('ivan', 1000)]\ncost: 7.35\nValueError: unknown model: huge\nhours: 24 {0: 2, 1: 4, 11: 1, 23: 1} True\ngrowth: 50 -75 None 33\n",
    }),
    quiz("coding-quiz", L("Quiz: The coding stage", "Квіз: Етап кодування"), [
      q(
        "cod-topk",
        L("From ten million scores, the 5 best are needed. What's worth offering?", "Із десяти мільйонів оцінок потрібні 5 найкращих. Що запропонувати?"),
        [
          L("Sort everything and take the first five: O(n log n)", "Відсортувати все й узяти перші п'ять: O(n log n)"),
          L("Compare each score with all the others: O(n²)", "Порівняти кожну оцінку з усіма іншими: O(n²)"),
          L("Take five at random and check them several times", "Узяти п'ять навмання й перевірити їх кілька разів"),
          L("A heap of five elements: O(n log k)", "Купу з п'яти елементів: O(n log k)"),
        ],
        "d",
        L("There's no need to order what won't be taken. And only five elements are kept in memory.", "Немає потреби впорядковувати те, чого не візьмуть. І в пам'яті лише п'ять елементів."),
      ),
      q(
        "cod-overlap",
        L("Overlapping intervals have to be merged. What's the first step?", "Треба об'єднати проміжки, що перетинаються. Який перший крок?"),
        [
          L("Find the longest interval among all of them", "Знайти серед них усіх найдовший проміжок"),
          L("Sort them by the beginning", "Відсортувати їх за початком"),
          L("Compare each interval with each of the others", "Порівняти кожен проміжок із кожним іншим"),
          L("Remove the intervals with the same end", "Прибрати проміжки з однаковим кінцем"),
        ],
        "b",
        L("After the sorting, an interval can overlap only with the last merged one, so one pass is enough.", "Після сортування проміжок може перетинатися лише з останнім об'єднаним, тож досить одного проходу."),
      ),
      q(
        "cod-wer",
        L("What are the edit distance and dynamic programming useful for in an AI engineer's work?", "Для чого в роботі AI-інженера корисні відстань редагування й динамічне програмування?"),
        [
          L("To choose the size of a batch for training a network", "Щоб обрати розмір пакета для навчання мережі"),
          L("To store the embeddings of documents more compactly", "Щоб компактніше зберігати ембединги великої кількості документів"),
          L("To count the errors of speech recognition by words", "Щоб рахувати помилки розпізнавання мовлення за словами"),
          L("To limit the number of requests in one minute", "Щоб обмежити кількість запитів за одну хвилину"),
        ],
        "c",
        L("The word error rate is the edit distance between the lists of words divided by the length of the reference.", "Word error rate — це відстань редагування між списками слів, поділена на довжину еталона."),
      ),
      q(
        "cod-accept",
        L("At a stage where an assistant is allowed, it has written code that passes the example from the task. What's next?", "На етапі, де асистент дозволений, він написав код, що проходить приклад із завдання. Що далі?"),
        [
          L("Read it, test the edges, and explain it in your own words", "Прочитати, перевірити краї й пояснити своїми словами"),
          L("Hand it in, since the example is the criterion of success", "Здати, бо саме приклад і є критерієм успіху"),
          L("Ask the assistant whether it's sure, and hand it in", "Спитати асистента, чи він упевнений, і здати"),
          L("Rewrite everything by hand so that nobody would guess", "Переписати все вручну, щоб ніхто не здогадався про асистента"),
        ],
        "a",
        L("You're assessed on the check. The code belongs to the person who's accepted it.", "Оцінюють саме перевірку. Код належить тому, хто його прийняв."),
      ),
      q(
        "cod-silent",
        L("The code contains `prices.get(model, 0)`. Why is it dangerous in a report on spending?", "У коді є `prices.get(model, 0)`. Чим це небезпечно у звіті про витрати?"),
        [
          L("`get` works much more slowly than square brackets, and the report will be late", "`get` працює значно повільніше за квадратні дужки, і звіт запізниться"),
          L("A new model will be counted as free, and nobody will notice", "Нову модель порахують безкоштовною, і ніхто не помітить"),
          L("A zero can't be multiplied by the number of tokens", "Нуль не можна множити на кількість токенів"),
          L("The dictionary will change while it's being read", "Словник зміниться, поки його читають"),
        ],
        "b",
        L("A default is good when an absence is normal. Here it's an error, and it should be loud.", "Значення за замовчуванням добре, коли відсутність нормальна. Тут це помилка, і вона має бути гучною."),
      ),
      q(
        "cod-edges",
        L("Which cases should be checked for a function “the k best scores”? Choose all that apply.", "Які випадки перевірити для функції «k найкращих оцінок»? Виберіть усі правильні варіанти."),
        [
          L("There are fewer scores than k, or none at all", "Оцінок менше за k або немає зовсім"),
          L("The scores are written in a different font", "Оцінки записано іншим шрифтом"),
          L("Several scores are equal at the boundary of k", "Кілька оцінок рівні на межі k"),
          L("The function is called on a different day of the week", "Функцію викликають в інший день тижня"),
        ],
        ["a", "c"],
        L("And also whether the given list has changed. Three such tests take a minute.", "А ще чи не змінився переданий список. Три такі тести забирають хвилину."),
      ),
    ]),
  ],
};
