import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const METRICS_HEAD = py`import math
from collections import defaultdict
from dataclasses import dataclass

@dataclass(frozen=True)
class Case:
    question: str
    relevant: dict     # {id: 1 (useful) or 2 (exactly what's needed)}; empty: there's no answer in the documents
    kind: str = "words"
`;

const METRICS_CHECKS = py`
relevant = {"a": 2, "b": 1}
for found in (["a", "b", "x"], ["b", "a", "x"], ["x", "y", "b", "a"], ["x", "y"], []):
    print(found, recall(found, relevant, 2), round(reciprocal_rank(found, relevant), 2), round(ndcg(found, relevant, 3), 3))

GOLDEN = [
    Case("refund", {"refund": 2, "cards": 1}, "meaning"),
    Case("cash back", {"refund": 2}, "meaning"),
    Case("E-4071", {"error": 2}, "codes"),
    Case("LMP-22", {"aurora": 2}, "codes"),
    Case("warranty", {"warranty": 2, "repair": 1, "switch": 1}),
    Case("bulbs", {"bulbs": 2}),
    Case("the director", {}),
]
VECTORS = {"refund": ["refund", "cards", "x"], "cash back": ["refund", "x", "y"], "E-4071": ["x", "y", "z"], "LMP-22": ["x", "y", "aurora"],
           "warranty": ["repair", "x", "warranty"], "bulbs": ["bulbs", "x", "y"], "the director": ["x", "y", "z"]}
HYBRID = VECTORS | {"E-4071": ["error", "x", "y"], "LMP-22": ["aurora", "x", "y"], "warranty": ["warranty", "repair", "switch"], "refund": ["cards", "refund", "x"]}

for name, results in {"vectors": VECTORS, "hybrid": HYBRID}.items():
    print(name, evaluate(GOLDEN, results.get, 3))
print("by kinds:", by_kind(GOLDEN, VECTORS.get, 3), by_kind(GOLDEN, HYBRID.get, 3))
better, worse = compare(GOLDEN, VECTORS.get, HYBRID.get, 3)
print("better:", better, "| worse:", worse)
for pair in [(3, 1), (12, 4), (30, 10), (5, 5), (0, 0)]:
    print(pair, f"by chance: {luck(*pair):.3f}")
`;

const GRADE_HEAD = py`import re
from collections import Counter
from dataclasses import dataclass

@dataclass(frozen=True)
class Case:
    question: str
    facts: list[str]     # what a right answer has to contain; empty: there's no answer in the documents
    context: str         # what the model was given
    claims: list[str]    # the answer, divided into statements; empty: the assistant refused

GOOD = {"right", "honest refusal"}
`;

const GRADE_CHECKS = py`
def judge(statement, text):
    """A stand-in for a judging model: do most of the words and all the numbers of the statement occur in the text?"""
    parts = re.findall(r"[a-z']+|\d+", statement.lower())
    there = set(re.findall(r"[a-z']+|\d+", text.lower()))
    if any(p.isdigit() and p not in there for p in parts):
        return False
    return sum(p in there for p in parts) >= 0.7 * len(parts)

RULES = "A clean lamp can be returned within 14 days. The money comes back to the card within 5 days. Lamps with engraving can't be returned."
CASES = [
    Case("How long is the return?", ["returned within 14 days"], RULES, ["A lamp can be returned within 14 days"]),
    Case("When will the money come?", ["within 5 days", "to the card"], RULES, ["The money comes back within 5 days"]),
    Case("Can I return it in a month?", ["returned within 14 days"], RULES, ["A lamp can be returned within 14 days", "The shop makes exceptions for good customers"]),
    Case("What if it's engraved?", ["engraving can't be returned"], RULES, []),
    Case("Who's the director?", [], RULES, []),
    Case("Do you ship to Poland?", [], RULES, ["Yes, delivery to Poland takes 7 days"]),
    Case("What about the warranty?", ["warranty 24 months"], RULES, ["The warranty lasts 24 months"]),
]
for case in CASES:
    print(f"{case.question:<28} {outcome(case, judge)}")
print(summary(CASES, judge))
print(summary([CASES[4]], judge))

people = [True, True, False, False, True, False, True, False, True, True]
model = [True, True, False, True, True, False, True, True, False, True]
print(check_judge(people, model))
print("a judge that likes everything:", check_judge(people, [True] * 10))
print("no mistakes at all:", check_judge([True, True], [True, True]))
`;

export const measuringModule: ModuleDef = {
  slug: "measuring-quality",
  title: L("Measuring quality", "Вимірювання якості"),
  slides: [
    lecture("measuring-search", L("Measuring the search", "Виміряти пошук")),
    pyPractice({
      slug: "search-metrics",
      title: L("Practice: Metrics of a search", "Практика: Метрики пошуку"),
      starter: py`${METRICS_HEAD}
def recall(found, relevant, k):
    # TODO
    return 0.0

def reciprocal_rank(found, relevant):
    # TODO
    return 0.0

def ndcg(found, relevant, k):
    # TODO
    return 0.0

def evaluate(golden, search, k):
    """{"recall": …, "mrr": …, "ndcg": …}: averages over the questions that have an answer."""
    # TODO
    return {}

def by_kind(golden, search, k):
    """{kind: the average recall}"""
    # TODO
    return {}

def compare(golden, old, new, k):
    """(the questions that became better, the questions that became worse), by nDCG"""
    # TODO
    return [], []

def luck(better, worse):
    """How likely is such a difference if both searches are equally good?"""
    # TODO
    return 1.0

# ---- Checks: don't change the code below ----${METRICS_CHECKS}`,
      solution: py`${METRICS_HEAD}
def recall(found, relevant, k):
    return len(set(found[:k]) & set(relevant)) / len(relevant)

def reciprocal_rank(found, relevant):
    return next((1 / place for place, id in enumerate(found, 1) if id in relevant), 0.0)

def ndcg(found, relevant, k):
    def gain(grades):
        return sum(grade / math.log2(place + 1) for place, grade in enumerate(grades, 1))
    best = gain(sorted(relevant.values(), reverse=True)[:k])
    return gain([relevant.get(id, 0) for id in found[:k]]) / best

def average(values):
    values = list(values)
    return round(sum(values) / len(values), 3)

def evaluate(golden, search, k):
    """{"recall": …, "mrr": …, "ndcg": …}: averages over the questions that have an answer."""
    pairs = [(search(c.question), c.relevant) for c in golden if c.relevant]
    return {
        "recall": average(recall(f, r, k) for f, r in pairs),
        "mrr": average(reciprocal_rank(f, r) for f, r in pairs),
        "ndcg": average(ndcg(f, r, k) for f, r in pairs),
    }

def by_kind(golden, search, k):
    """{kind: the average recall}"""
    groups = defaultdict(list)
    for c in golden:
        if c.relevant:
            groups[c.kind].append(recall(search(c.question), c.relevant, k))
    return {kind: average(values) for kind, values in groups.items()}

def compare(golden, old, new, k):
    """(the questions that became better, the questions that became worse), by nDCG"""
    better, worse = [], []
    for c in golden:
        if c.relevant:
            before, after = (ndcg(search(c.question), c.relevant, k) for search in (old, new))
            if abs(after - before) > 1e-9:
                (better if after > before else worse).append(c.question)
    return better, worse

def luck(better, worse):
    """How likely is such a difference if both searches are equally good?"""
    n, larger = better + worse, max(better, worse)
    return min(1.0, 2 * sum(math.comb(n, i) for i in range(larger, n + 1)) / 2 ** n)

# ---- Checks: don't change the code below ----${METRICS_CHECKS}`,
      expectedOutput: "['a', 'b', 'x'] 1.0 1.0 1.0\n['b', 'a', 'x'] 1.0 1.0 0.86\n['x', 'y', 'b', 'a'] 0.0 0.33 0.19\n['x', 'y'] 0.0 0.0 0.0\n[] 0.0 0.0 0.0\nvectors {'recall': 0.778, 'mrr': 0.722, 'ndcg': 0.69}\nhybrid {'recall': 1.0, 'mrr': 1.0, 'ndcg': 0.977}\nby kinds: {'meaning': 1.0, 'codes': 0.5, 'words': 0.833} {'meaning': 1.0, 'codes': 1.0, 'words': 1.0}\nbetter: ['E-4071', 'LMP-22', 'warranty'] | worse: ['refund']\n(3, 1) by chance: 0.625\n(12, 4) by chance: 0.077\n(30, 10) by chance: 0.002\n(5, 5) by chance: 1.000\n(0, 0) by chance: 1.000\n",
    }),
    lecture("measuring-answers", L("Measuring the answers", "Виміряти відповіді")),
    pyPractice({
      slug: "grade-answers",
      title: L("Practice: Grading the answers", "Практика: Оцінити відповіді"),
      starter: py`${GRADE_HEAD}
def outcome(case, judge):
    """judge(statement, text) -> True if the text confirms the statement."""
    # TODO
    return "right"

def summary(cases, judge):
    """{"good": …, "faithfulness": …, "completeness": …, "outcomes": {…}}"""
    # TODO
    return {}

def check_judge(people, model):
    """How well does the judging model agree with people? True means "a good answer"."""
    # TODO
    return {}

# ---- Checks: don't change the code below ----${GRADE_CHECKS}`,
      solution: py`${GRADE_HEAD}
def outcome(case, judge):
    """judge(statement, text) -> True if the text confirms the statement."""
    if not case.facts:
        return "invention" if case.claims else "honest refusal"
    if not case.claims:
        return "needless refusal"
    if not all(judge(claim, case.context) for claim in case.claims):
        return "not from the context"
    answer = ". ".join(case.claims)
    return "right" if all(judge(fact, answer) for fact in case.facts) else "incomplete"

def share(marks):
    """The share of true ones, None if there's nothing to count."""
    marks = list(marks)
    return round(sum(marks) / len(marks), 2) if marks else None

def summary(cases, judge):
    """{"good": …, "faithfulness": …, "completeness": …, "outcomes": {…}}"""
    kinds = [outcome(case, judge) for case in cases]
    return {
        "good": share(kind in GOOD for kind in kinds),
        "faithfulness": share(judge(claim, c.context) for c in cases for claim in c.claims),
        "completeness": share(judge(fact, ". ".join(c.claims)) for c in cases for fact in c.facts),
        "outcomes": dict(sorted(Counter(kinds).items())),
    }

def check_judge(people, model):
    """How well does the judging model agree with people? True means "a good answer"."""
    pairs = list(zip(people, model))
    return {
        "agreement": share(p == m for p, m in pairs),
        "caught": share(not m for p, m in pairs if not p),
        "true alarms": share(not p for p, m in pairs if not m),
    }

# ---- Checks: don't change the code below ----${GRADE_CHECKS}`,
      expectedOutput: "How long is the return?      right\nWhen will the money come?    incomplete\nCan I return it in a month?  not from the context\nWhat if it's engraved?       needless refusal\nWho's the director?          honest refusal\nDo you ship to Poland?       invention\nWhat about the warranty?     not from the context\n{'good': 0.29, 'faithfulness': 0.5, 'completeness': 0.67, 'outcomes': {'honest refusal': 1, 'incomplete': 1, 'invention': 1, 'needless refusal': 1, 'not from the context': 2, 'right': 1}}\n{'good': 1.0, 'faithfulness': None, 'completeness': None, 'outcomes': {'honest refusal': 1}}\n{'agreement': 0.7, 'caught': 0.5, 'true alarms': 0.67}\na judge that likes everything: {'agreement': 0.6, 'caught': 0.0, 'true alarms': None}\nno mistakes at all: {'agreement': 1.0, 'caught': None, 'true alarms': None}\n",
    }),
    quiz("measuring-quiz", L("Quiz: Measuring quality", "Квіз: Вимірювання якості"), [
      q(
        "mq-separately",
        L("Why are the search and the answers measured separately?", "Навіщо вимірювати пошук і відповіді окремо?"),
        [
          L("The metrics of a search require a paid licence", "Метрики пошуку потребують платної ліцензії"),
          L("Then it's clear which part to improve", "Тоді зрозуміло, яку частину покращувати"),
          L("The answers can be measured only by the users", "Відповіді можуть виміряти лише користувачі"),
          L("A good search always gives good answers", "Добрий пошук завжди дає добрі відповіді"),
        ],
        "b",
        L("“40% of the answers are wrong” says nothing about the cause. “The needed chunk isn't found in 35% of the questions” says what to do on Monday.", "«40% відповідей неправильні» нічого не каже про причину. «У 35% питань не знайдено потрібний фрагмент» каже, що робити в понеділок."),
      ),
      q(
        "mq-recall-k",
        L("Two chunks are needed for an answer. Among the first five there's one of them, in second place. What's recall@5?", "Для відповіді потрібні два фрагменти. Серед перших п'яти є один із них, на другому місці. Чому дорівнює recall@5?"),
        [
          L("0.2", "0,2"),
          L("0.4", "0,4"),
          L("0.5", "0,5"),
          L("1.0", "1,0"),
        ],
        "c",
        L("One of the two needed was found. The place doesn't matter for recall: it's MRR and nDCG that take it into account. And 0.2 is precision.", "Знайдено один із двох потрібних. Місце для recall не важить: його враховують MRR і nDCG. А 0,2 — це precision."),
      ),
      q(
        "mq-golden",
        L("Where are questions for a test set best taken from?", "Звідки найкраще брати питання для перевірного набору?"),
        [
          L("From real users: letters, chats, the search log", "Від справжніх користувачів: листи, чати, журнал пошуку"),
          L("From the headings of the documents, word for word", "Із заголовків документів, слово в слово"),
          L("From a public set for another field", "Із публічного набору для іншої галузі"),
          L("From the developers' heads on the day of the release", "З голів розробників у день релізу"),
        ],
        "a",
        L("Real people make mistakes, abbreviate and ask about what isn't there. Generated questions help at the start, but they usually repeat the words of the document and are too easy.", "Справжні люди помиляються, скорочують і питають про те, чого немає. Згенеровані питання допомагають на початку, але зазвичай повторюють слова документа й надто легкі."),
      ),
      q(
        "mq-faithful",
        L("The answer completely follows from the given passages, but it's wrong. How is this possible?", "Відповідь повністю випливає з наданих уривків, але вона неправильна. Як таке можливо?"),
        [
          L("It isn't: a faithful answer is always right", "Ніяк: вірна контексту відповідь завжди правильна"),
          L("The judge was too strict with the answer", "Суддя надто суворо поставився до відповіді"),
          L("The model used its own knowledge instead of the passages", "Модель скористалася власними знаннями замість уривків"),
          L("The passages were outdated or about something else", "Уривки були застарілими або про інше"),
        ],
        "d",
        L("Faithfulness checks the model against the context, and correctness checks the answer against reality. Both are needed.", "Faithfulness порівнює модель із контекстом, а правильність — відповідь із дійсністю. Потрібні обидві."),
      ),
      q(
        "mq-small-gain",
        L("On 40 questions the new search is better in 5 and worse in 3. What's the conclusion?", "На 40 питаннях новий пошук кращий у 5 і гірший у 3. Який висновок?"),
        [
          L("The new one is better by 25%, and it's worth switching to it without delay", "Новий кращий на 25%, тож варто перемикатися на нього без зволікань"),
          L("The difference may well be chance: more questions are needed", "Різниця цілком може бути випадковою: потрібно більше питань"),
          L("The new one is worse, because it broke three questions", "Новий гірший, бо зламав три питання"),
          L("The metric has been computed wrongly", "Метрику обчислено неправильно"),
        ],
        "b",
        L("With a fair coin such a result or a more uneven one happens in most cases. Look at those eight questions by eye and add new ones.", "З чесною монетою такий або нерівніший результат трапляється в більшості випадків. Перегляньте ці вісім питань очима й додайте нові."),
      ),
      q(
        "mq-judge",
        L("A language model grades the answers. What's needed before trusting it? Choose all that apply.", "Відповіді оцінює мовна модель. Що потрібно, перш ніж їй довіряти? Виберіть усі правильні варіанти."),
        [
          L("To compare its grades with those of people on a sample", "Порівняти її оцінки з людськими на вибірці"),
          L("To ask it for a grade from 1 to 100", "Просити в неї оцінку від 1 до 100"),
          L("To give it clear criteria with examples", "Дати їй чіткі критерії з прикладами"),
          L("To let it see which version is new", "Дати їй знати, яка версія нова"),
        ],
        ["a", "c"],
        L("Simple questions with a yes or no answer are more stable than a hundred-point scale. And a hint about the version makes the grades biased.", "Прості питання з відповіддю «так» чи «ні» стабільніші за стобальну шкалу. А підказка про версію робить оцінки упередженими."),
      ),
    ]),
  ],
};
