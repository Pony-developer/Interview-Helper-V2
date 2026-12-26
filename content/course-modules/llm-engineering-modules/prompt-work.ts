import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const CHAIN_HEAD = py`import json
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

class StepError(Exception):
    pass

@dataclass(frozen=True)
class Step:
    name: str
    prompt: Callable[[dict], str]                       # the state -> the text of the request
    parse: Callable[[str], Any] = str.strip             # the reply -> a value; may raise ValueError
    check: Callable[[Any, dict], str | None] = lambda value, state: None   # a problem in words, or None
    when: Callable[[dict], bool] = lambda state: True   # is the step needed at all?

def with_problem(prompt, reply, problem):
    return f"{prompt}\n\n<previous_answer>\n{reply}\n</previous_answer>\n<problem>\n{problem}\n</problem>\nFix the problem and answer again."
`;

const CHAIN_CHECKS = py`
class Script:
    def __init__(self, *replies):
        self.replies, self.prompts = list(replies), []
    def __call__(self, prompt):
        self.prompts.append(prompt)
        return self.replies.pop(0)

def known_order(facts, state):
    if not isinstance(facts, dict) or "order" not in facts:
        return "there's no key: order"
    if str(facts["order"]) not in state["letter"]:
        return f"the letter has no order {facts['order']}"

def short(text, state):
    if len(text.split()) > 12:
        return f"{len(text.split())} words, at most 12 are allowed"

steps = [
    Step("facts", lambda s: f"Facts from the letter as JSON: {s['letter']}", json.loads, known_order),
    Step("apology", lambda s: f"One sentence of apology about order {s['facts']['order']}", when=lambda s: s["facts"].get("angry", False)),
    Step("reply", lambda s: f"Reply. Facts: {s['facts']}. Begin with: {s['apology']}", check=short),
]
start = {"letter": "Order 1042 is late AGAIN!"}

model = Script('{"order": 1042, "angry": true}', " We're sorry about order 1042. ", "We're sorry. Order 1042 comes on Monday.")
state, trace = run(steps, start, model)
print(state["facts"], "|", state["apology"], "|", state["reply"])
print(trace)
print("the first state is untouched:", list(start))

model = Script("Here you are: {...}", '{"order": 1024}', '{"order": 1042}', "word " * 20, "Order 1042 comes on Monday.")
state, trace = run(steps, start, model, attempts=3)
for line in trace:
    print(line)
print("skipped:", state["apology"], "| reply:", state["reply"])
print(model.prompts[2])

model = Script('{"order": 7}', '{"order": 8}', "never asked")
try:
    run(steps, start, model)
except StepError as error:
    print("StepError:", error, "| replies left:", len(model.replies))
`;

const TEST_HEAD = py`import json
from collections.abc import Callable
from dataclasses import dataclass
from math import comb

@dataclass(frozen=True)
class Case:
    name: str
    text: str
    checks: list[Callable[[str], bool]]

@dataclass
class Report:
    old: float            # the mean share of passed runs
    new: float
    fixed: list[str]      # the cases that became better
    broken: list[str]     # the cases that became worse
    chance: float
    verdict: str
`;

const TEST_CHECKS = py`
print([equals("refund")(t) for t in ("refund", " Refund\n", "It's a refund")], [at_most(3)(t) for t in ("one two three", "a b c d")],
      [has_all("1042", "monday")(t) for t in ("Order 1042: Monday", "Order 1042")], [json_with("order")(t) for t in ('{"order": 1}', '{"id": 1}', "[1]", "order")])
print("chance:", [round(chance(*pair), 3) for pair in [(1, 0), (5, 0), (6, 1), (4, 3), (0, 0)]])

LETTERS = {"refund": ["Give me my money back", "I want a refund", "Return the money for the lamp"],
           "delivery": ["Where is my parcel", "When will the courier come", "The delivery is late"],
           "product": ["Is there a green lamp", "How bright is it", "Does the lamp turn"],
           "other": ["Thank you", "Hello", "Do you have a job for me"]}
cases = [Case(text, text, [equals(label), at_most(1)]) for label, texts in LETTERS.items() for text in texts]

def ask(prompt, text):
    """A made-up model: talkative without a rule, and it takes a rule about money too literally."""
    label = next(label for label, texts in LETTERS.items() if text in texts)
    if "money" in prompt and "money" not in text and label == "refund":
        label = "other"
    if "one word" in prompt:
        return label
    return label if len(text) % 5 == 0 else f"This letter is about {label}."

V1 = "Name the topic of the letter."
V2 = V1 + " Answer with one word."
V3 = V2 + " refund means that the customer mentions money."
scores = {name: grade(ask, prompt, cases) for name, prompt in [("v1", V1), ("v2", V2), ("v3", V3)]}
for old, new in [("v1", "v2"), ("v2", "v3"), ("v1", "v3"), ("v2", "v2")]:
    r = compare(scores[old], scores[new])
    print(f"{old} -> {new}: {r.old:.0%} -> {r.new:.0%}, fixed {len(r.fixed)}, broken {r.broken}, chance {r.chance:.3f}: {r.verdict}")

turns = iter(["yes", "no", "yes", "yes"])
print("a shaky answer:", grade(lambda prompt, text: next(turns), "?", [Case("shaky", "?", [equals("yes")])], runs=4))
few = compare({"a": 0.0, "b": 1.0, "c": 1.0}, {"a": 1.0, "b": 1.0, "c": 1.0})
print("one case fixed:", few.verdict)
try:
    compare({"a": 1.0}, {"b": 1.0})
except ValueError as error:
    print("ValueError:", error)
`;

export const promptWorkModule: ModuleDef = {
  slug: "steps-and-tests",
  title: L("Reasoning, steps and tests", "Міркування, кроки та тести"),
  slides: [
    lecture("reasoning-and-steps", L("Reasoning and dividing a task into steps", "Міркування та поділ задачі на кроки")),
    pyPractice({
      slug: "prompt-chain",
      title: L("Practice: A chain of steps", "Практика: Ланцюжок кроків"),
      starter: py`${CHAIN_HEAD}
def run(steps, state, model, attempts=2):
    """Go through the steps and return (the state with their values, the trace)."""
    # TODO
    state = {**state, "facts": {}, "apology": None, "reply": ""}
    model.prompts += ["", "", ""]
    return state, []

# ---- Checks: don't change the code below ----${CHAIN_CHECKS}`,
      solution: py`${CHAIN_HEAD}
def run(steps, state, model, attempts=2):
    """Go through the steps and return (the state with their values, the trace)."""
    state, trace = dict(state), []
    for step in steps:
        if not step.when(state):
            state[step.name] = None
            trace.append((step.name, 0, "skipped"))
            continue
        first = prompt = step.prompt(state)
        for attempt in range(1, attempts + 1):
            reply = model(prompt)
            try:
                value = step.parse(reply)
                problem = step.check(value, state)
            except ValueError as error:
                problem = f"can't read the answer: {error}"
            trace.append((step.name, attempt, problem or "ok"))
            if not problem:
                state[step.name] = value
                break
            prompt = with_problem(first, reply, problem)
        else:
            raise StepError(f"{step.name}: {problem}")
    return state, trace

# ---- Checks: don't change the code below ----${CHAIN_CHECKS}`,
      expectedOutput: "{'order': 1042, 'angry': True} | We're sorry about order 1042. | We're sorry. Order 1042 comes on Monday.\n[('facts', 1, 'ok'), ('apology', 1, 'ok'), ('reply', 1, 'ok')]\nthe first state is untouched: ['letter']\n('facts', 1, \"can't read the answer: Expecting value: line 1 column 1 (char 0)\")\n('facts', 2, 'the letter has no order 1024')\n('facts', 3, 'ok')\n('apology', 0, 'skipped')\n('reply', 1, '20 words, at most 12 are allowed')\n('reply', 2, 'ok')\nskipped: None | reply: Order 1042 comes on Monday.\nFacts from the letter as JSON: Order 1042 is late AGAIN!\n\n<previous_answer>\n{\"order\": 1024}\n</previous_answer>\n<problem>\nthe letter has no order 1024\n</problem>\nFix the problem and answer again.\nStepError: facts: the letter has no order 8 | replies left: 1\n",
    }),
    lecture("prompts-as-code", L("Prompts are code: versions and tests", "Промпти — це код: версії та тести")),
    pyPractice({
      slug: "test-a-prompt",
      title: L("Practice: Is the new prompt better?", "Практика: Чи новий промпт кращий?"),
      starter: py`${TEST_HEAD}
# Checks: each function returns a function that takes the text of an answer and returns True or False.
def equals(expected):
    # TODO
    return lambda text: True

def at_most(words):
    # TODO
    return lambda text: True

def has_all(*parts):
    # TODO
    return lambda text: True

def json_with(*keys):
    # TODO
    return lambda text: True

def grade(ask, prompt, cases, runs=1):
    """{the name of a case: the share of runs that passed all its checks}"""
    # TODO
    return {case.name: 0.0 for case in cases}

def chance(fixed, broken):
    """How likely such a difference is by pure luck: the two-sided sign test."""
    # TODO
    return 1.0

def compare(old, new, limit=0.1):
    # TODO
    return Report(0.0, 0.0, [], [], 1.0, "")

# ---- Checks: don't change the code below ----${TEST_CHECKS}`,
      solution: py`${TEST_HEAD}
# Checks: each function returns a function that takes the text of an answer and returns True or False.
def equals(expected):
    return lambda text: text.strip().lower() == expected.lower()

def at_most(words):
    return lambda text: len(text.split()) <= words

def has_all(*parts):
    return lambda text: all(part.lower() in text.lower() for part in parts)

def json_with(*keys):
    def check(text):
        try:
            data = json.loads(text)
        except ValueError:
            return False
        return isinstance(data, dict) and all(key in data for key in keys)
    return check

def grade(ask, prompt, cases, runs=1):
    """{the name of a case: the share of runs that passed all its checks}"""
    scores = {}
    for case in cases:
        answers = [ask(prompt, case.text) for _ in range(runs)]
        scores[case.name] = sum(all(check(a) for check in case.checks) for a in answers) / runs
    return scores

def chance(fixed, broken):
    """How likely such a difference is by pure luck: the two-sided sign test."""
    n = fixed + broken
    return min(1.0, 2 * sum(comb(n, k) for k in range(min(fixed, broken) + 1)) / 2**n)

def compare(old, new, limit=0.1):
    if old.keys() != new.keys():
        raise ValueError("the versions were tested on different cases")
    fixed = [name for name in old if new[name] > old[name]]
    broken = [name for name in old if new[name] < old[name]]
    mean = lambda scores: sum(scores.values()) / len(scores)
    p = chance(len(fixed), len(broken))
    if mean(new) <= mean(old):
        verdict = "keep the old one"
    elif p > limit:
        verdict = "not enough data"
    elif broken:
        verdict = "better, but look at the broken cases"
    else:
        verdict = "take the new one"
    return Report(mean(old), mean(new), fixed, broken, p, verdict)

# ---- Checks: don't change the code below ----${TEST_CHECKS}`,
      expectedOutput: "[True, True, False] [True, False] [True, False] [True, False, False, False]\nchance: [1.0, 0.062, 0.125, 1.0, 1.0]\nv1 -> v2: 25% -> 100%, fixed 9, broken [], chance 0.004: take the new one\nv2 -> v3: 100% -> 92%, fixed 0, broken ['I want a refund'], chance 1.000: keep the old one\nv1 -> v3: 25% -> 92%, fixed 9, broken ['I want a refund'], chance 0.021: better, but look at the broken cases\nv2 -> v2: 100% -> 100%, fixed 0, broken [], chance 1.000: keep the old one\na shaky answer: {'shaky': 0.75}\none case fixed: not enough data\nValueError: the versions were tested on different cases\n",
    }),
    quiz("steps-and-tests-quiz", L("Quiz: Reasoning, steps and tests", "Квіз: Міркування, кроки та тести"), [
      q(
        "steps-reasoning-order",
        L("You ask a model without built-in reasoning for JSON with two fields: the verdict and its explanation. In what order should they be?", "Ви просите в моделі без вбудованих міркувань JSON із двома полями: вердикт і його пояснення. У якому порядку їм бути?"),
        [
          L("The verdict first: this way the program finds it faster in the text", "Спершу вердикт: так програма швидше знайде його в тексті"),
          L("The explanation first: the verdict will then be based on it", "Спершу пояснення: тоді вердикт спиратиметься на нього"),
          L("The order doesn't matter, because the model plans the whole answer at once", "Порядок не важливий, бо модель планує всю відповідь одразу"),
          L("The fields should be asked for in two separate requests, always", "Ці поля завжди треба питати двома окремими запитами"),
        ],
        "b",
        L("Tokens are written from left to right. A verdict written first is a guess, and the explanation then only justifies it.", "Токени пишуться зліва направо. Вердикт, написаний першим, — це здогад, а пояснення потім лише його виправдовує."),
      ),
      q(
        "steps-chain-math",
        L("Each of ten steps works in 95% of cases, and errors aren't checked. How often is the whole chain right?", "Кожен із десяти кроків спрацьовує в 95% випадків, а помилки не перевіряються. Як часто правильний увесь ланцюжок?"),
        [
          L("In about 60% of cases", "Приблизно в 60% випадків"),
          L("In 95% of cases, like each step", "У 95% випадків, як і кожен крок"),
          L("In about 85% of cases", "Приблизно в 85% випадків"),
          L("In more than 99% of cases", "Понад 99% випадків"),
        ],
        "a",
        L("0.95¹⁰ ≈ 0.6, if the errors are independent. That's why a chain has as few steps as possible, with checks between them.", "0,95¹⁰ ≈ 0,6, якщо помилки незалежні. Тому в ланцюжку має бути якнайменше кроків, а між ними — перевірки."),
      ),
      q(
        "steps-when-split",
        L("When is it worth dividing a task into several requests?", "Коли варто ділити задачу на кілька запитів?"),
        [
          L("Whenever the prompt is longer than one screen", "Щоразу, коли промпт довший за один екран"),
          L("When you need the answer to appear as quickly as possible", "Коли відповідь має з'явитися якнайшвидше"),
          L("When the result of a step can be checked before the next one", "Коли результат кроку можна перевірити перед наступним"),
          L("When the model already does the whole task well in one request", "Коли модель і так добре розв'язує всю задачу одним запитом"),
        ],
        "c",
        L("The benefit of steps is that you can check, skip or repeat each of them. If one request does the job, a chain only adds time, cost and places to fail.", "Користь кроків у тому, що кожен можна перевірити, пропустити чи повторити. Якщо впорається один запит, ланцюжок лише додає часу, витрат і місць для збоїв."),
      ),
      q(
        "steps-same-tests",
        L("A team wrote its prompt while looking at 20 test letters, and now it passes all 20. What can be said about its quality?", "Команда писала промпт, дивлячись на 20 тестових листів, і тепер він проходить усі 20. Що можна сказати про його якість?"),
        [
          L("It's 100%, since not a single test letter has failed", "Вона становить 100%, адже не провалився жоден тестовий лист"),
          L("It's at least 95%, because 20 letters are a large enough sample", "Вона не менша за 95%, бо 20 листів — достатньо велика вибірка"),
          L("Nothing at all: prompts can't be measured, only discussed", "Нічого: промпти неможливо виміряти, їх можна лише обговорювати"),
          L("Little: it needs letters that weren't used while writing it", "Мало що: потрібні листи, яких не використовували під час написання"),
        ],
        "d",
        L("It's the same overfitting as in machine learning. Keep part of the examples apart and look at them only before release.", "Це те саме перенавчання, що й у машинному навчанні. Частину прикладів тримайте окремо й дивіться на них лише перед релізом."),
      ),
      q(
        "steps-small-difference",
        L("On 30 cases the new prompt fixed 2 and broke 1. What's the right conclusion?", "На 30 випадках новий промпт виправив 2 і зламав 1. Який висновок правильний?"),
        [
          L("The new prompt is better: two is more than one, so release it", "Новий промпт кращий: два більше за один, тож випускайте його"),
          L("The difference may be luck: more cases are needed", "Різниця може бути випадковою: потрібно більше випадків"),
          L("The new prompt is worse, because a good version never breaks anything", "Новий промпт гірший, адже хороша версія ніколи нічого не ламає"),
          L("The tests are wrong, since they show both kinds of change at the same time", "Тести неправильні, бо показують водночас обидва види змін"),
        ],
        "b",
        L("Three changed cases could easily have fallen the other way. Look at them by eye and add similar ones to the set.", "Три змінені випадки легко могли розкластися й навпаки. Перегляньте їх очима й додайте схожі до набору."),
      ),
      q(
        "steps-version",
        L("What should be stored together with each answer of the model in production? Choose all that apply.", "Що варто зберігати разом із кожною відповіддю моделі в продакшні? Виберіть усі правильні варіанти."),
        [
          L("The version of the prompt", "Версію промпта"),
          L("The user's password, to repeat the request on their behalf", "Пароль користувача, щоб повторити запит від його імені"),
          L("The exact name of the model", "Точну назву моделі"),
          L("The API key that was used for the request", "API-ключ, який використали для запиту"),
        ],
        ["a", "c"],
        L("Without them you can't tell after which change the answers got worse. Secrets have no place in logs.", "Без них не зрозуміти, після якої зміни відповіді погіршилися. Секретам у журналах не місце."),
      ),
    ]),
  ],
};
