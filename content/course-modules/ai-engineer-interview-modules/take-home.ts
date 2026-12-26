import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const REPORT_HEAD = py`import json
from collections import defaultdict
from math import comb
`;

const REPORT_CHECKS = py`
def attempt(function, *args):
    try:
        return function(*args)
    except Exception as error:
        return f"{type(error).__name__}: {error}"

BROKEN = """{"id": 1, "category": "price", "a": true, "b": true}

{"id": 2, "category": "price", "a": true
[1, 2]
{"id": 3, "a": true, "b": true}
{"id": 4, "category": "price", "a": 1, "b": true}
{"id": 1, "category": "menu", "a": true, "b": true}
{"id": 5, "category": "menu", "a": false, "b": null}
{"id": 6, "category": "menu", "a": false, "b": true}""".splitlines()
cases, problems = attempt(load, BROKEN) if isinstance(attempt(load, BROKEN), tuple) else ([], [attempt(load, BROKEN)])
print("cases:", [case["id"] for case in cases])
print(*problems, sep="\n")

def make(groups):
    """(category, both are right, only a, only b, neither of them)"""
    lines = []
    for category, both, only_a, only_b, neither in groups:
        for a, b, count in ((True, True, both), (True, False, only_a), (False, True, only_b), (False, False, neither)):
            lines += [json.dumps({"id": len(lines) + i, "category": category, "a": a, "b": b}) for i in range(count)]
    return lines

SMALL = make([("menu", 9, 0, 1, 1), ("price", 8, 0, 0, 1)])
LARGE = make([("price", 60, 4, 21, 5), ("menu", 40, 2, 9, 4), ("allergens", 5, 4, 0, 1), ("rare", 1, 1, 0, 0)])
WORSE = make([("menu", 30, 14, 2, 4)])
for name, lines in (("small", SMALL), ("large", LARGE), ("worse", WORSE), ("the same", make([("menu", 5, 0, 0, 1)]))):
    cases = attempt(load, lines)[0]
    print(f"{name}: {attempt(sign_test, cases)} -> {attempt(conclusion, cases)}")
print(attempt(report, LARGE + BROKEN[2:4]))
print(attempt(report, SMALL))
`;

const README_HEAD = py`import re

REQUIRED = {
    "what it is": ["what", "about", "overview"], "how to run it": ["run", "start", "install"], "how it works": ["works", "architecture", "design"],
    "results": ["result", "evaluation", "quality"], "decisions": ["decision", "trade-off", "why"], "what's next": ["next", "future", "limitation"],
}
CASES = re.compile(r"\d+ (?:\w+ )?(?:cases|questions|examples|documents)|\d+ of \d+", re.IGNORECASE)
UNFINISHED = ["TODO", "FIXME", "lorem ipsum", "coming soon"]
BOASTING = ["perfect", "state-of-the-art", "revolutionary", "best"]
KEY = re.compile(r"\b(?:sk|key|ghp)[-_][A-Za-z0-9]{16,}\b")
FENCE = "\x60" * 3                       # three backticks
`;

const README_CHECKS = py`
GOOD = f"""# Menu assistant
Badge

## What it is
Answers questions about a menu of 300 dishes and shows where the answer came from.

## How to run it
{FENCE}
# install the packages
pip install -r requirements.txt
python -m assistant
{FENCE}

## How it works
A question -> a search by words and by meaning -> five dishes -> a model -> a check of references.

## Results
| version | right |
|---|---|
| search by words | 31 of 50 |
| both | 42 of 50 |

## Decisions and trade-offs
No vector database: 300 dishes fit into memory. The best of three prompts was chosen on 50 cases.

## What I'd do next
Ukrainian questions: 5 of 8 mistakes are there.
"""
SECRET = "key_" + "Ab3" * 8              # invented, not a real one
BAD = f"""# My revolutionary project
## About
The best assistant in the world. It uses LangChain.
## Installation
Install everything and run it with {SECRET}, then again with {SECRET}.

## Results
It works perfectly, todo: measure it. Imperfect answers are rare.
## Future
"""
parts = sections(GOOD)
print("sections:", list(parts))
print("commands:", parts.get("how to run it", "").splitlines()[1:3], "| before the first heading:", sections("a\n# B\nc\n\n"))
print("find:", find(parts, ["evaluation", "result"]) is not None, find(parts, ["license"]))
for name, text in {
    "good": GOOD, "bad": BAD, "no cases": GOOD.replace("31 of 50", "62%").replace("42 of 50", "84%"),
    "no numbers": re.sub(r"\d+ of 50", "good", GOOD), "long": GOOD + "word " * 600 + f"\n{FENCE}\n" + "code " * 500 + f"\n{FENCE}\n", "empty": "",
}.items():
    remarks = review(text)
    print(f"{name}: {verdict(remarks)}")
    for remark in remarks:
        print("   -", remark)
print("the key isn't shown:", SECRET not in " ".join(review(BAD)) and bool(review(BAD)))
`;

export const takeHomeModule: ModuleDef = {
  slug: "take-home-and-stories",
  title: L("Take-home tasks and your story", "Домашні завдання та ваша історія"),
  slides: [
    lecture("take-home", L("A take-home task", "Домашнє завдання")),
    pyPractice({
      slug: "take-home-report",
      title: L("Practice: An honest report", "Практика: Чесний звіт"),
      starter: py`${REPORT_HEAD}
def load(lines):
    # TODO
    return [], []

def score(cases):
    # TODO
    return {}

def sign_test(cases):
    # TODO
    return 0, 0, 1.0

def conclusion(cases):
    # TODO
    return "B is better"

def report(lines):
    # TODO
    return "# Comparison of A and B"

# ---- Checks: don't change the code below ----${REPORT_CHECKS}`,
      solution: py`${REPORT_HEAD}
FIELDS = ("id", "category", "a", "b")

def problem(line, seen):
    """What's wrong with the line, or None, and the case itself."""
    try:
        case = json.loads(line)
    except json.JSONDecodeError:
        return "not JSON", None
    if not isinstance(case, dict):
        return "not an object", None
    for field in FIELDS:
        if field not in case:
            return f"no {field}", None
    for field in ("a", "b"):
        if not isinstance(case[field], bool):
            return f"{field} isn't true or false", None
    if case["id"] in seen:
        return f"repeated id {case['id']}", None
    return None, case

def load(lines):
    cases, problems, seen = [], [], set()
    for number, line in enumerate(lines, 1):
        if not line.strip():
            continue
        reason, case = problem(line, seen)
        if reason:
            problems.append(f"line {number}: {reason}")
        else:
            seen.add(case["id"])
            cases.append(case)
    return cases, problems

def score(cases):
    groups = defaultdict(list)
    for case in cases:
        groups[case["category"]].append(case)
    named = [*sorted(groups.items()), ("total", cases)]
    return {
        name: {"n": len(group)} | {version: round(sum(case[version] for case in group) / len(group), 2) for version in "ab"}
        for name, group in named if group
    }

def sign_test(cases):
    better = sum(case["b"] and not case["a"] for case in cases)
    worse = sum(case["a"] and not case["b"] for case in cases)
    n = better + worse
    p = 2 * sum(comb(n, i) for i in range(min(better, worse) + 1)) / 2**n
    return better, worse, round(min(1.0, p), 3)

def conclusion(cases):
    better, worse, p = sign_test(cases)
    text = "not enough evidence" if p >= 0.05 else "B is better" if better > worse else "A is better"
    if text == "A is better":
        return text
    fell = [name for name, row in score(cases).items() if name != "total" and row["n"] >= 5 and row["a"] - row["b"] >= 0.2 - 1e-9]
    return text + (f", but B is worse in: {', '.join(fell)}" if fell else "")

def report(lines):
    cases, problems = load(lines)
    better, worse, p = sign_test(cases)
    rows = [f"| {name} | {row['n']} | {row['a']:.0%} | {row['b']:.0%} |" for name, row in score(cases).items()]
    text = ["# Comparison of A and B", "", "| category | cases | A | B |", "|---|---|---|---|", *rows, ""]
    text += [f"Corrected by B: {better}, spoiled by B: {worse} (p = {p}).", "", f"**Conclusion:** {conclusion(cases)}."]
    if problems:
        text += ["", f"Skipped lines: {len(problems)}", *[f"- {item}" for item in problems]]
    return "\n".join(text)

# ---- Checks: don't change the code below ----${REPORT_CHECKS}`,
      expectedOutput: "cases: [1, 6]\nline 3: not JSON\nline 4: not an object\nline 5: no category\nline 6: a isn't true or false\nline 7: repeated id 1\nline 8: b isn't true or false\nsmall: (1, 0, 1.0) -> not enough evidence\nlarge: (30, 11, 0.004) -> B is better, but B is worse in: allergens\nworse: (2, 14, 0.004) -> A is better\nthe same: (0, 0, 1.0) -> not enough evidence\n# Comparison of A and B\n\n| category | cases | A | B |\n|---|---|---|---|\n| allergens | 10 | 90% | 50% |\n| menu | 55 | 76% | 89% |\n| price | 90 | 71% | 90% |\n| rare | 2 | 100% | 50% |\n| total | 157 | 75% | 87% |\n\nCorrected by B: 30, spoiled by B: 11 (p = 0.004).\n\n**Conclusion:** B is better, but B is worse in: allergens.\n\nSkipped lines: 2\n- line 158: not JSON\n- line 159: not an object\n# Comparison of A and B\n\n| category | cases | A | B |\n|---|---|---|---|\n| menu | 11 | 82% | 91% |\n| price | 9 | 89% | 89% |\n| total | 20 | 85% | 90% |\n\nCorrected by B: 1, spoiled by B: 0 (p = 1.0).\n\n**Conclusion:** not enough evidence.\n",
    }),
    lecture("your-stories", L("Your stories and portfolio", "Ваші історії та портфоліо")),
    pyPractice({
      slug: "check-a-readme",
      title: L("Practice: Check a README", "Практика: Перевірити README"),
      starter: py`${README_HEAD}
def sections(text):
    # TODO
    return {}

def find(parts, names):
    # TODO
    return None

def review(text):
    # TODO
    return []

def verdict(remarks):
    # TODO
    return "send it"

# ---- Checks: don't change the code below ----${README_CHECKS}`,
      solution: py`${README_HEAD}
def sections(text):
    parts, current, code = {}, None, False
    for line in text.splitlines():
        if line.startswith(FENCE):
            code = not code
        heading = re.match(r"#+ (.*)", line)
        if heading and not code:
            current = heading[1].strip().lower()
            parts[current] = []
        elif current is not None:
            parts[current].append(line)
    return {name: "\n".join(lines).strip() for name, lines in parts.items()}

def find(parts, names):
    return next((body for heading, body in parts.items() if any(name in heading for name in names)), None)

def has_word(word, text):
    return re.search(rf"(?<!\w){re.escape(word)}(?!\w)", text, re.IGNORECASE) is not None

def review(text):
    parts = sections(text)
    found = {key: find(parts, names) for key, names in REQUIRED.items()}
    remarks = [f"no section: {key}" for key, body in found.items() if not body]
    if found["how to run it"] and FENCE not in found["how to run it"]:
        remarks.append("how to run it: no commands to copy")
    if found["results"]:
        if not re.search(r"\d", found["results"]):
            remarks.append("results: no numbers")
        elif not CASES.search(found["results"]):
            remarks.append("results: on how many cases?")
    remarks += [f"unfinished: {word}" for word in UNFINISHED if has_word(word, text)]
    without_numbers = "\n".join(line for line in text.splitlines() if not re.search(r"\d", line))
    remarks += [f"boasting: {word}" for word in BOASTING if has_word(word, without_numbers)]
    remarks += [f"a secret! {key[:4]}…" for key in dict.fromkeys(KEY.findall(text))]
    prose = re.sub(rf"^{FENCE}.*?^{FENCE}", "", text, flags=re.DOTALL | re.MULTILINE)
    if len(prose.split()) > 600:
        remarks.append(f"too long: {len(prose.split())} words")
    return remarks

def verdict(remarks):
    if any(remark.startswith("a secret!") for remark in remarks):
        return "don't send it"
    return f"correct first: {len(remarks)}" if remarks else "send it"

# ---- Checks: don't change the code below ----${README_CHECKS}`,
      expectedOutput: "sections: ['menu assistant', 'what it is', 'how to run it', 'how it works', 'results', 'decisions and trade-offs', \"what i'd do next\"]\ncommands: ['# install the packages', 'pip install -r requirements.txt'] | before the first heading: {'b': 'c'}\nfind: True None\ngood: send it\nbad: don't send it\n   - no section: how it works\n   - no section: decisions\n   - no section: what's next\n   - how to run it: no commands to copy\n   - results: no numbers\n   - unfinished: TODO\n   - boasting: revolutionary\n   - boasting: best\n   - a secret! key_…\nno cases: correct first: 1\n   - results: on how many cases?\nno numbers: correct first: 1\n   - results: no numbers\nlong: correct first: 1\n   - too long: 712 words\nempty: correct first: 6\n   - no section: what it is\n   - no section: how to run it\n   - no section: how it works\n   - no section: results\n   - no section: decisions\n   - no section: what's next\nthe key isn't shown: True\n",
    }),
    quiz("take-home-quiz", L("Quiz: Take-home tasks and your story", "Квіз: Домашні завдання та ваша історія"), [
      q(
        "thm-time",
        L("The task is designed for four hours. What's the best way to spend the last half an hour?", "Завдання розраховане на чотири години. На що найкраще витратити останні пів години?"),
        [
          L("On one more feature which isn't in the task", "На ще одну можливість, якої немає в завданні"),
          L("On a more beautiful interface with animations", "На гарніший інтерфейс з анімаціями"),
          L("On replacing the model with the newest one", "На заміну моделі найновішою"),
          L("On the README and a run from scratch", "На README і запуск з нуля"),
        ],
        "d",
        L("If it doesn't start in the reviewer's hands, nobody will see the rest.", "Якщо в рецензента не запуститься, решти ніхто не побачить."),
      ),
      q(
        "thm-small",
        L("After a change there are 19 right answers of 20 instead of 17. How should it be written in the report?", "Після зміни правильних відповідей 19 із 20 замість 17. Як написати це у звіті?"),
        [
          L("“The accuracy has grown by a whole 10 percentage points”", "«Точність нашого асистента зросла на цілих 10 відсоткових пунктів»"),
          L("“17 → 19 of 20; with so few cases it may be chance”", "«17 → 19 із 20; за такої кількості це може бути випадок»"),
          L("“The number of mistakes has been cut almost threefold”", "«Кількість помилок зменшено майже втричі»"),
          L("“The assistant now answers practically without mistakes”", "«Тепер асистент відповідає практично без помилок»"),
        ],
        "b",
        L("All four are about the same numbers, but only one is honest. Reviewers know how to count.", "Усі чотири про ті самі числа, але чесне лише одне. Рецензенти вміють рахувати."),
      ),
      q(
        "thm-key",
        L("You've noticed that you committed an API key to a public repository an hour ago. What should you do first?", "Ви помітили, що годину тому закомітили ключ API у публічний репозиторій. Що зробити передусім?"),
        [
          L("Revoke the key and issue a new one", "Відкликати ключ і випустити новий"),
          L("Delete the line and make another commit", "Видалити рядок і зробити ще один коміт"),
          L("Rename the repository so that it can't be found", "Перейменувати репозиторій, щоб його не знайшли"),
          L("Ask the reviewers in the README not to use it", "Попросити рецензентів у README ним не користуватися"),
        ],
        "a",
        L("It has remained in the history, and bots find such keys in minutes. Consider it stolen.", "В історії він лишився, а боти знаходять такі ключі за хвилини. Вважайте його вкраденим."),
      ),
      q(
        "thm-story",
        L("Which ending of a story about a project is the strongest?", "Яке закінчення історії про проєкт найсильніше?"),
        [
          L("“We used the most modern technologies of that time”", "«Ми використали найсучасніші на той час технології»"),
          L("“In the end everything worked, and everyone was satisfied”", "«Зрештою все запрацювало, і всі були задоволені»"),
          L("“Found answers grew from 58% to 84%; now I'd start with ratings”", "«Знайдених відповідей стало 84% замість 58%; тепер почну з оцінок»"),
          L("“It was difficult, but in the end our team was the best in the whole company”", "«Було складно, але зрештою наша команда виявилася найкращою в усій компанії»"),
        ],
        "c",
        L("A result with a number and a conclusion for the future. The rest could be said about any project.", "Результат із числом і висновок на майбутнє. Решту можна сказати про будь-який проєкт."),
      ),
      q(
        "thm-failure",
        L("“Tell us about your mistake.” Which answer is the best?", "«Розкажіть про свою помилку». Яка відповідь найкраща?"),
        [
          L("“I'm too demanding of myself, and it gets in my way”", "«У мене надто високі вимоги до себе, і це заважає»"),
          L("A real one: what happened, how you noticed, what's changed", "Справжня: що сталося, як ви помітили, що змінилося"),
          L("“The mistake was my colleague's, but I had to correct it”", "«Помилився колега, а виправляти довелося мені»"),
          L("“I can't remember any, as I always check everything twice”", "«Не пригадаю жодної, бо завжди все перевіряю двічі»"),
        ],
        "b",
        L("They're checking whether you can be trusted with a system that will certainly make mistakes.", "Перевіряють, чи можна довірити вам систему, яка неодмінно помилятиметься."),
      ),
      q(
        "thm-questions",
        L("What's worth asking the company at the end of the interview? Choose all that apply.", "Що варто спитати в компанії наприкінці співбесіди? Виберіть усі правильні варіанти."),
        [
          L("“How do you check that the model works well?”", "«Як ви перевіряєте, що модель працює добре?»"),
          L("“What does your company do? I haven't had time to look”", "«Чим займається ваша компанія? Не було часу глянути»"),
          L("“Nothing, everything's clear to me”", "«Нічого, мені все зрозуміло»"),
          L("“What's expected of this role in the first months?”", "«Чого чекають від цієї ролі в перші місяці?»"),
        ],
        ["a", "d"],
        L("You're choosing too. These answers show how the work is really organized.", "Ви теж обираєте. Ці відповіді показують, як насправді влаштована робота."),
      ),
    ]),
  ],
};
