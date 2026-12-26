import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const SLICES_HEAD = py`from math import sqrt
`;

const SLICES_CHECKS = py`
def case(id, topic, lang, passed):
    return {"id": id, "topic": topic, "lang": lang, "passed": [mark == "+" for mark in passed]}

RESULTS = (
    [case(f"o{i}", "order", "uk" if i % 3 else "en", "+++") for i in range(56)]
    + [case(f"o{i}", "order", "uk", "-+-") for i in range(56, 60)]
    + [case(f"d{i}", "address", "uk", "++-" if i % 4 == 0 else "+++") for i in range(9)] + [case("d9", "address", "en", "---")]
    + [case("l0", "allergies", "uk", "+++")] + [case(f"l{i}", "allergies", "en", "--+") for i in range(1, 12)]
    + [case("p0", "payment", "en", "+-+-")]
)
print("more than half:", [score(case("x", "t", "uk", marks)) for marks in ("+++", "++-", "+--", "+-", "-")])
print("intervals:", [tuple(round(end, 2) for end in wilson(*pair)) for pair in ((9, 10), (90, 100), (0, 5), (5, 5), (0, 0))])
print("verdicts:", verdict(9, 10, 0.8), verdict(95, 100, 0.8), verdict(1, 12, 0.8), verdict(0, 0, 0.8))
print(slices(RESULTS, "topic"))
for label in ("topic", "lang"):
    print(f"--- by {label}, the target is 85%")
    print(*report(RESULTS, label, 0.85), sep="\n")
good = sum(map(score, RESULTS))
print(f"--- on average: {good}/{len(RESULTS)} = {good / len(RESULTS):.0%}")

def rounded(pair):
    return tuple(None if x is None else round(x, 3) for x in pair)
print("what clients see:", rounded(real_quality(RESULTS, {"order": 9000, "address": 700, "allergies": 200, "payment": 100})))
print("a new topic:", rounded(real_quality(RESULTS, {"order": 6000, "allergies": 1000, "promo codes": 3000})))
print("nothing in common:", rounded(real_quality(RESULTS, {"weather": 10})))
print("shaky:", shaky(RESULTS)[:6], len(shaky(RESULTS)))
`;

const JUDGE_CHECKS = py`
def marks(both_good, missed, false_alarm, both_bad):
    return [("good", "good")] * both_good + [("bad", "good")] * missed + [("good", "bad")] * false_alarm + [("bad", "bad")] * both_bad

JUDGES = {
    "attentive": marks(80, 2, 5, 13),
    "always says good": marks(90, 10, 0, 0),
    "picky": marks(50, 0, 40, 10),
    "tosses a coin": marks(45, 5, 45, 5),
}
for name, pairs in JUDGES.items():
    check = check_judge(pairs)
    print(f"{name:<17} {check} {'usable' if usable(check) else 'not usable'}")
print("only good ones:", check_judge([("good", "good")] * 5), usable(check_judge([("good", "good")] * 5)))

print("--- the real share of bad ones")
def shown(value):
    return None if value is None else round(value, 3)
for observed, caught, false_alarms in ((0.18, 0.87, 0.06), (0.05, 0.87, 0.06), (0.95, 0.87, 0.06), (0.3, 0.5, 0.0), (0.5, 0.5, 0.5)):
    print(f"the judge says {observed:.0%}, in reality:", shown(true_bad_share(observed, caught, false_alarms)))

print("--- duels")
def honest(first, second):
    return "first" if len(set(first.split())) >= len(set(second.split())) else "second"
def lazy(first, second):
    return "first"
def fair_but_first(first, second):
    return "second" if len(second) > len(first) + 10 else "first"
PAIRS = [("The courier will come at 18:40", "Soon"), ("Wait", "Your order is being cooked, about 20 minutes"), ("Refund in 3 days", "Refund in 5 days"), ("Yes, without nuts", "Call the restaurant about nuts")]
for judge in (honest, lazy, fair_but_first):
    print(f"{judge.__name__:<15}", [duel(judge, a, b) for a, b in PAIRS], tournament(judge, PAIRS))
`;

export const evalsModule: ModuleDef = {
  slug: "evaluation-in-production",
  title: L("From a demo to production", "Від демо до продакшну"),
  slides: [
    lecture("from-demo-to-production", L("What separates a demo from production", "Що відділяє демо від продакшну")),
    lecture("graders-and-judges", L("How far to trust an evaluation", "Наскільки вірити оцінці")),
    pyPractice({
      slug: "report-by-slices",
      title: L("Practice: A report by slices", "Практика: Звіт за зрізами"),
      starter: py`${SLICES_HEAD}
def score(result):
    # TODO
    return all(result["passed"])

def wilson(good, n, z=1.96):
    """The interval as a pair."""
    # TODO
    return 0.0, 1.0

def slices(results, label):
    """{the value of the label: (good, n)}"""
    # TODO
    return {}

def verdict(good, n, target):
    # TODO
    return "unclear"

def report(results, label, target):
    # TODO
    return []

def real_quality(results, traffic):
    """(the quality for clients, the share of requests that the set doesn't cover)"""
    # TODO
    return None, 1.0

def shaky(results):
    # TODO
    return []

# ---- Checks: don't change the code below ----${SLICES_CHECKS}`,
      solution: py`${SLICES_HEAD}
def score(result):
    return sum(result["passed"]) * 2 > len(result["passed"])

def wilson(good, n, z=1.96):
    """The interval as a pair."""
    if n == 0:
        return 0.0, 1.0
    p, square = good / n, z * z
    middle, half = p + square / (2 * n), z * sqrt(p * (1 - p) / n + square / (4 * n * n))
    return max(0.0, (middle - half) / (1 + square / n)), min(1.0, (middle + half) / (1 + square / n))

def slices(results, label):
    """{the value of the label: (good, n)}"""
    counts = {}
    for result in results:
        good, n = counts.get(result[label], (0, 0))
        counts[result[label]] = good + score(result), n + 1
    return dict(sorted(counts.items()))

def verdict(good, n, target):
    low, high = wilson(good, n)
    return "ok" if low >= target else "bad" if high < target else "unclear"

def report(results, label, target):
    lines = []
    for name, (good, n) in sorted(slices(results, label).items(), key=lambda item: (item[1][0] / item[1][1], item[0])):
        low, high = wilson(good, n)
        lines.append(f"{name}: {good}/{n} = {good / n:.0%}, from {low:.0%} to {high:.0%}: {verdict(good, n, target)}")
    return lines

def real_quality(results, traffic):
    """(the quality for clients, the share of requests that the set doesn't cover)"""
    counts = slices(results, "topic")
    covered = sum(n for topic, n in traffic.items() if topic in counts)
    missing = 1 - covered / sum(traffic.values())
    if not covered:
        return None, missing
    return sum(n * counts[topic][0] / counts[topic][1] for topic, n in traffic.items() if topic in counts) / covered, missing

def shaky(results):
    return [result["id"] for result in results if len(set(result["passed"])) > 1]

# ---- Checks: don't change the code below ----${SLICES_CHECKS}`,
      expectedOutput: "more than half: [True, True, False, False, False]\nintervals: [(0.6, 0.98), (0.83, 0.94), (0.0, 0.43), (0.57, 1.0), (0.0, 1.0)]\nverdicts: unclear ok bad unclear\n{'address': (9, 10), 'allergies': (1, 12), 'order': (56, 60), 'payment': (0, 1)}\n--- by topic, the target is 85%\npayment: 0/1 = 0%, from 0% to 79%: bad\nallergies: 1/12 = 8%, from 1% to 35%: bad\naddress: 9/10 = 90%, from 60% to 98%: unclear\norder: 56/60 = 93%, from 84% to 97%: unclear\n--- by lang, the target is 85%\nen: 19/32 = 59%, from 42% to 74%: bad\nuk: 47/51 = 92%, from 81% to 97%: unclear\n--- on average: 66/83 = 80%\nwhat clients see: (0.905, 0.0)\na new topic: (0.812, 0.3)\nnothing in common: (None, 1.0)\nshaky: ['o56', 'o57', 'o58', 'o59', 'd0', 'd4'] 19\n",
    }),
    pyPractice({
      slug: "judge-the-judge",
      title: L("Practice: Check the judge", "Практика: Перевірте суддю"),
      starter: py`def check_judge(marks):
    """marks: [(person, judge), ...], each "good" or "bad"."""
    # TODO: agreement, caught, false_alarms, kappa
    return {"agreement": None, "caught": None, "false_alarms": None, "kappa": None}

def usable(check):
    # TODO
    return False

def true_bad_share(observed, caught, false_alarms):
    # TODO
    return observed

def duel(judge, a, b):
    """ "a", "b" or "tie" """
    # TODO: ask twice
    return "a" if judge(a, b) == "first" else "b"

def tournament(judge, pairs):
    # TODO
    return {"a": 0, "b": 0, "tie": 0, "first": 0.0}

# ---- Checks: don't change the code below ----${JUDGE_CHECKS}`,
      solution: py`def check_judge(marks):
    """marks: [(person, judge), ...], each "good" or "bad"."""
    n = len(marks)
    agreement = sum(person == judge for person, judge in marks) / n
    for_bad = [judge == "bad" for person, judge in marks if person == "bad"]
    for_good = [judge == "bad" for person, judge in marks if person == "good"]
    person_good, judge_good = len(for_good) / n, sum(judge == "good" for _, judge in marks) / n
    chance = person_good * judge_good + (1 - person_good) * (1 - judge_good)
    return {
        "agreement": round(agreement, 2),
        "caught": round(sum(for_bad) / len(for_bad), 2) if for_bad else None,
        "false_alarms": round(sum(for_good) / len(for_good), 2) if for_good else None,
        "kappa": round((agreement - chance) / (1 - chance), 2) if chance < 1 else 0.0,
    }

def usable(check):
    if check["caught"] is None or check["false_alarms"] is None:
        return False
    return check["caught"] >= 0.7 and check["false_alarms"] <= 0.2

def true_bad_share(observed, caught, false_alarms):
    if caught <= false_alarms:
        return None
    return min(1.0, max(0.0, (observed - false_alarms) / (caught - false_alarms)))

def duel(judge, a, b):
    """ "a", "b" or "tie" """
    one = "a" if judge(a, b) == "first" else "b"
    two = "b" if judge(b, a) == "first" else "a"
    return one if one == two else "tie"

def tournament(judge, pairs):
    first = 0
    def counted(x, y):
        nonlocal first
        answer = judge(x, y)
        first += answer == "first"
        return answer
    results = [duel(counted, a, b) for a, b in pairs]
    return {**{name: results.count(name) for name in ("a", "b", "tie")}, "first": round(first / (2 * len(pairs)), 2)}

# ---- Checks: don't change the code below ----${JUDGE_CHECKS}`,
      expectedOutput: "attentive         {'agreement': 0.93, 'caught': 0.87, 'false_alarms': 0.06, 'kappa': 0.75} usable\nalways says good  {'agreement': 0.9, 'caught': 0.0, 'false_alarms': 0.0, 'kappa': 0.0} not usable\npicky             {'agreement': 0.6, 'caught': 1.0, 'false_alarms': 0.44, 'kappa': 0.2} not usable\ntosses a coin     {'agreement': 0.5, 'caught': 0.5, 'false_alarms': 0.5, 'kappa': 0.0} not usable\nonly good ones: {'agreement': 1.0, 'caught': None, 'false_alarms': 0.0, 'kappa': 0.0} False\n--- the real share of bad ones\nthe judge says 18%, in reality: 0.148\nthe judge says 5%, in reality: 0.0\nthe judge says 95%, in reality: 1.0\nthe judge says 30%, in reality: 0.6\nthe judge says 50%, in reality: None\n--- duels\nhonest          ['a', 'b', 'tie', 'b'] {'a': 1, 'b': 2, 'tie': 1, 'first': 0.62}\nlazy            ['tie', 'tie', 'tie', 'tie'] {'a': 0, 'b': 0, 'tie': 4, 'first': 1.0}\nfair_but_first  ['a', 'b', 'tie', 'b'] {'a': 1, 'b': 2, 'tie': 1, 'first': 0.62}\n",
    }),
    quiz("evals-quiz", L("Quiz: From a demo to production", "Квіз: Від демо до продакшну"), [
      q(
        "evl-silent",
        L("Why is an ordinary alert “there are errors in the log” not enough for a system with a model?", "Чому для системи з моделлю замало звичайного сповіщення «у журналі є помилки»?"),
        [
          L("Models write their errors to a separate log of the provider", "Моделі пишуть помилки в окремий журнал провайдера"),
          L("A wrong answer arrives with the code 200, just as a right one does", "Хибна відповідь приходить із кодом 200, як і правильна"),
          L("Such systems have so many errors that the alert never stops", "У таких системах стільки помилок, що сповіщення не вмовкає"),
          L("Language models are forbidden to report errors to the outside", "Мовним моделям заборонено повідомляти назовні про помилки"),
        ],
        "b",
        L("That's why quality itself has to be measured: by a sample of answers, by a judge, by the behaviour of clients.", "Тому вимірювати треба саму якість: вибіркою відповідей, суддею, поведінкою клієнтів."),
      ),
      q(
        "evl-budget",
        L("The error budget for the month was spent by the 12th. What does the team do according to the agreement?", "Бюджет помилок на місяць витрачено до 12 числа. Що за домовленістю робить команда?"),
        [
          L("Raises the promise to 99.9%, so that everybody tries harder", "Підвищує обіцянку до 99,9%, щоб усі старалися більше"),
          L("Turns the monitoring off until the first of next month", "Вимикає моніторинг до першого числа наступного місяця"),
          L("Carries on releasing features, since the month will end anyway", "Далі випускає функції, бо місяць однаково закінчиться"),
          L("Puts off risky releases and works on reliability", "Відкладає ризиковані релізи й працює над надійністю"),
        ],
        "d",
        L("The budget turns the dispute “features or stability” into a rule that's been agreed on in advance.", "Бюджет перетворює суперечку «функції чи стабільність» на заздалегідь узгоджене правило."),
      ),
      q(
        "evl-slices",
        L("Quality is 94% on average. What should be checked before being glad?", "Якість у середньому 94%. Що перевірити, перш ніж радіти?"),
        [
          L("The results for each topic, language and important group", "Результати за кожною темою, мовою й важливою групою"),
          L("Whether the number is divisible by the number of launches", "Чи ділиться число на кількість запусків"),
          L("Whether competitors have published a number that's higher", "Чи не опублікували конкуренти більшого числа"),
          L("Nothing: more than 90% is considered good in the industry", "Нічого: понад 90% у галузі вважають добрим результатом"),
        ],
        "a",
        L("A small group with 40% almost doesn't change the average, and it may be the very one where an error is dangerous.", "Мала група із 40% майже не змінює середнього, а помилка може бути небезпечною саме в ній."),
      ),
      q(
        "evl-interval",
        L("The set has 40 cases. The old version passed 34 of them, the new one 36. What can be said?", "У наборі 40 випадків. Стара версія пройшла 34, нова 36. Що можна сказати?"),
        [
          L("The new one is better by exactly 5 percentage points", "Нова краща рівно на 5 відсоткових пунктів"),
          L("The new one is worse, since the set has become outdated", "Нова гірша, бо набір застарів"),
          L("The difference is within chance: look at the cases or collect more", "Різниця в межах випадковості: дивіться на випадки або зберіть більше"),
          L("Such a small set can't be used for anything, whatever the difference is", "Такий малий набір ні на що не придатний, хоч би якою була різниця між ними"),
        ],
        "c",
        L("With 40 cases the intervals are wide and overlap. But a small set does catch large breakages.", "Із 40 випадками інтервали широкі й перетинаються. Зате великі поломки малий набір ловить."),
      ),
      q(
        "evl-judge",
        L("95% of the answers are good, and the judge agrees with people in 95% of cases. Is that a good judge?", "95% відповідей добрі, і суддя згоден із людьми в 95% випадків. Чи це добрий суддя?"),
        [
          L("Yes: people themselves agree with each other less often", "Так: самі люди згодні між собою рідше"),
          L("No: a judge must agree with people in all cases", "Ні: суддя має погоджуватися з людьми завжди"),
          L("Yes, provided that it's the same model that wrote the answers", "Так, за умови що судить та сама модель, яка й писала ці відповіді"),
          L("Unknown: one that always says “good” would get as much", "Невідомо: стільки ж набрав би той, хто завжди каже «добре»"),
        ],
        "d",
        L("Look at what share of the bad ones was caught, and how many good ones were called bad.", "Дивіться, яку частку поганих упіймано і скільки добрих названо поганими."),
      ),
      q(
        "evl-online",
        L("What does evaluation on real requests give that a set of cases doesn't? Choose all that apply.", "Що дає оцінювання на справжніх запитах, чого не дає набір випадків? Виберіть усі правильні варіанти."),
        [
          L("Topics and wordings that nobody had foreseen", "Теми й формулювання, яких ніхто не передбачив"),
          L("A guarantee that a bad version won't reach clients", "Гарантію, що погана версія не дійде до клієнтів"),
          L("A result that's repeated exactly at each launch", "Результат, який точно повторюється за кожного запуску"),
          L("A signal that the quality has changed without any release", "Сигнал, що якість змінилася без жодного релізу"),
        ],
        ["a", "d"],
        L("Protection before the release and repeatability are the strengths of the set. The two complement each other.", "Захист до релізу й повторюваність — сильні сторони набору. Вони доповнюють одне одного."),
      ),
    ]),
  ],
};
