import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const SERVICE_CHECKS = py`
rng = np.random.default_rng(0)
table = pd.DataFrame({"age": rng.integers(18, 80, 400), "orders": rng.poisson(4, 400), "plan": rng.choice(["free", "pro"], 400)})
left = (table["orders"] + 3 * (table["plan"] == "pro") + rng.normal(0, 1, 400) < 5).astype(int)
prepare = ColumnTransformer([("numbers", StandardScaler(), ["age", "orders"]), ("plan", OneHotEncoder(handle_unknown="ignore"), ["plan"])])
model = make_pipeline(prepare, LogisticRegression()).fit(table, left)

print(problems({"age": 30, "orders": 2, "plan": "pro"}))
print(problems({"age": 300, "plan": 7}))
print(problems({"age": "30", "orders": True, "plan": "pro"}))
print(problems({"age": float("nan"), "orders": -1, "plan": ""}))

package = save(model, "2026-05-01")
print("bytes:", isinstance(package, bytes), "| fields:", sorted(joblib.load(io.BytesIO(package))))
service = Service(package, limit=0.5)
row = {"age": 30, "orders": 1, "plan": "free"}
good = service.answer(row)
print({name: good.get(name) for name in ("ok", "decision", "version")}, 0.5 < good.get("chance", 0) <= 1)
print(service.answer({"age": 30}))
mixed = {"plan": "free", "comment": "hello", "orders": 1, "age": 30}
print("the order and extra fields don't matter:", service.answer(mixed) == good)
print("a new plan isn't an error:", service.answer({"age": 30, "orders": 9, "plan": "team"})["ok"])

rows = table.head(5).to_dict("records")
print("batch as one by one:", service.answer_many(rows + [{"age": 5}]) == [service.answer(r) for r in rows + [{"age": 5}]])
print("counters:", service.counters)

old = joblib.load(io.BytesIO(package)) | {"sklearn": "0.1"}
buffer = io.BytesIO()
joblib.dump(old, buffer)
try:
    Service(buffer.getvalue(), 0.5)
    print("loaded a model from another version of the library")
except ValueError as error:
    print("ValueError:", error)
`;

const GATE_CHECKS = py`
y = np.array([1, 1, 1, 0, 0, 0, 1, 0])
old = np.array([1, 0, 1, 0, 1, 0, 0, 0])
new = np.array([1, 1, 1, 0, 0, 1, 0, 0])
print("fixed and broken:", changes(y, old, new))

rng = np.random.default_rng(0)
n = 2000
y = rng.integers(0, 2, n)
language = rng.choice(["en", "uk"], n, p=[0.8, 0.2])
wrong = lambda share: np.where(rng.random(n) < share, 1 - y, y)
old = wrong(0.20)
better = np.where(rng.random(n) < 0.5, y, old)                              # corrects a half of the mistakes
def slightly(fixes, breaks):                                                # changes a few answers in both directions
    rows = np.r_[rng.choice(np.flatnonzero(old != y), fixes, replace=False), rng.choice(np.flatnonzero(old == y), breaks, replace=False)]
    model = old.copy()
    model[rows] = 1 - model[rows]
    return model
same, small_gain = slightly(20, 18), slightly(70, 30)
only_english = np.where((language == "uk") & (rng.random(n) < 0.3), 1 - y, better)

low, high = interval(y, old, better, times=1000, seed=0)
print("better: the interval is above zero:", 0.05 < low < high < 0.15)
low, high = interval(y, old, same, times=1000, seed=0)
print("almost the same: zero is inside:", low < 0 < high)
proven = lambda rows: interval(y[:rows], old[:rows], small_gain[:rows], times=1000, seed=0)[0] > 0
print("a small gain is proven on 2000 rows:", proven(2000), "| on 150 rows:", proven(150))

for name, model in {"better": better, "same": same, "only_english": only_english}.items():
    print(name, gate(y, old, model, language))

usual = rng.normal(100, 15, 5000)
print("drift, the same data:", drift(usual, rng.normal(100, 15, 5000), 10) < 0.02)
print("drift, shifted data:", drift(usual, rng.normal(115, 15, 5000), 10) > 0.25)
print("values outside the old range are counted:", drift(np.arange(100.0), np.full(50, 1000.0), 4) > 1)
`;

export const productionModule: ModuleDef = {
  slug: "production",
  title: L("From a notebook to a service", "Від блокнота до сервісу"),
  slides: [
    lecture("from-model-to-service", L("A model as part of a program", "Модель як частина програми")),
    pyPractice({
      slug: "model-service",
      title: L("Practice: Wrap a model in a service", "Практика: Загорніть модель у сервіс"),
      starter: py`import io
import math
import joblib
import numpy as np
import pandas as pd
import sklearn
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

NUMBERS = {"age": (18, 120), "orders": (0, 10_000)}     # allowed ranges, both ends included
TEXTS = ["plan"]

def problems(row):
    """A list of "name: missing" / "name: not a number" / "name: out of range" / "name: not a text"."""
    # TODO
    return []

def save(model, version):
    """Bytes made by joblib from {"model", "version", "sklearn": the version of scikit-learn}."""
    buffer = io.BytesIO()
    joblib.dump({}, buffer)      # TODO: what goes into the package?
    return buffer.getvalue()

class Service:
    def __init__(self, package, limit):
        """Loads the package. ValueError("trained with scikit-learn X") if the version of the library is another one."""
        self.limit = limit
        self.counters = {"ok": 0, "rejected": 0}
        # TODO

    def answer_many(self, rows):
        """For a good row {"ok": True, "chance": 3 digits, "decision": "call" or "skip", "version"},
        for a bad one {"ok": False, "errors": [...]}. The model is called once for all the good rows."""
        # TODO
        return [{"ok": False, "errors": []} for _ in rows]

    def answer(self, row):
        return self.answer_many([row])[0]

# ---- Checks: don't change the code below ----${SERVICE_CHECKS}`,
      solution: py`import io
import math
import joblib
import numpy as np
import pandas as pd
import sklearn
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

NUMBERS = {"age": (18, 120), "orders": (0, 10_000)}     # allowed ranges, both ends included
TEXTS = ["plan"]

def problems(row):
    """A list of "name: missing" / "name: not a number" / "name: out of range" / "name: not a text"."""
    found = []
    for name, (low, high) in NUMBERS.items():
        value = row.get(name)
        if value is None:
            found.append(f"{name}: missing")
        elif isinstance(value, bool) or not isinstance(value, (int, float)) or math.isnan(value):
            found.append(f"{name}: not a number")
        elif not low <= value <= high:
            found.append(f"{name}: out of range")
    for name in TEXTS:
        value = row.get(name)
        if value is None:
            found.append(f"{name}: missing")
        elif not isinstance(value, str) or not value.strip():
            found.append(f"{name}: not a text")
    return found

def save(model, version):
    """Bytes made by joblib from {"model", "version", "sklearn": the version of scikit-learn}."""
    buffer = io.BytesIO()
    joblib.dump({"model": model, "version": version, "sklearn": sklearn.__version__}, buffer)
    return buffer.getvalue()

class Service:
    def __init__(self, package, limit):
        """Loads the package. ValueError("trained with scikit-learn X") if the version of the library is another one."""
        self.limit = limit
        self.counters = {"ok": 0, "rejected": 0}
        content = joblib.load(io.BytesIO(package))
        if content["sklearn"] != sklearn.__version__:
            raise ValueError(f"trained with scikit-learn {content['sklearn']}")
        self.model, self.version = content["model"], content["version"]

    def answer_many(self, rows):
        """For a good row {"ok": True, "chance": 3 digits, "decision": "call" or "skip", "version"},
        for a bad one {"ok": False, "errors": [...]}. The model is called once for all the good rows."""
        errors = [problems(row) for row in rows]
        good = [row for row, found in zip(rows, errors) if not found]
        columns = list(NUMBERS) + TEXTS
        chances = iter(self.model.predict_proba(pd.DataFrame(good)[columns])[:, 1].tolist() if good else [])
        answers = []
        for found in errors:
            self.counters["rejected" if found else "ok"] += 1
            if found:
                answers.append({"ok": False, "errors": found})
                continue
            chance = next(chances)
            decision = "call" if chance >= self.limit else "skip"
            answers.append({"ok": True, "chance": round(chance, 3), "decision": decision, "version": self.version})
        return answers

    def answer(self, row):
        return self.answer_many([row])[0]

# ---- Checks: don't change the code below ----${SERVICE_CHECKS}`,
      expectedOutput: "[]\n['age: out of range', 'orders: missing', 'plan: not a text']\n['age: not a number', 'orders: not a number']\n['age: not a number', 'orders: out of range', 'plan: not a text']\nbytes: True | fields: ['model', 'sklearn', 'version']\n{'ok': True, 'decision': 'call', 'version': '2026-05-01'} True\n{'ok': False, 'errors': ['orders: missing', 'plan: missing']}\nthe order and extra fields don't matter: True\na new plan isn't an error: True\nbatch as one by one: True\ncounters: {'ok': 13, 'rejected': 3}\nValueError: trained with scikit-learn 0.1\n",
    }),
    lecture("monitoring-models", L("Life after the launch", "Життя після запуску")),
    pyPractice({
      slug: "release-gate",
      title: L("Practice: May the new model be released?", "Практика: Чи можна випускати нову модель?"),
      starter: py`import numpy as np

def changes(y, old, new):
    """(fixed, broken): how many answers only the new model has right, and how many only the old one."""
    # TODO
    return 0, 0

def interval(y, old, new, times, seed):
    """The 95% bootstrap interval for accuracy(new) − accuracy(old). One generator np.random.default_rng(seed);
    each time draw len(y) row numbers with repetitions, the same for both models. Quantiles 0.025 and 0.975."""
    # TODO
    return 0.0, 0.0

def gate(y, old, new, groups):
    """A list of reasons against the release (empty means "release"):
    "no proof that it's better" if the lower end of interval(times=1000, seed=0) isn't above 0;
    "worse for NAME" for each group (in alphabetical order) where the accuracy fell by more than 0.03."""
    # TODO
    return []

def drift(usual, now, parts):
    """The population stability index: Σ (b − a) · ln(b / a), where a and b are the shares of usual and now in the
    intervals. The borders are the quantiles of usual; the first and the last intervals are open.
    Replace shares below 0.0001 by 0.0001."""
    # TODO
    return 0.0

# ---- Checks: don't change the code below ----${GATE_CHECKS}`,
      solution: py`import numpy as np

def changes(y, old, new):
    """(fixed, broken): how many answers only the new model has right, and how many only the old one."""
    was, now = old == y, new == y
    return int((now & ~was).sum()), int((was & ~now).sum())

def interval(y, old, new, times, seed):
    """The 95% bootstrap interval for accuracy(new) − accuracy(old). One generator np.random.default_rng(seed);
    each time draw len(y) row numbers with repetitions, the same for both models. Quantiles 0.025 and 0.975."""
    rng = np.random.default_rng(seed)
    gain = (new == y).astype(float) - (old == y)
    means = [gain[rng.integers(0, len(y), len(y))].mean() for _ in range(times)]
    low, high = np.quantile(means, [0.025, 0.975])
    return float(low), float(high)

def gate(y, old, new, groups):
    """A list of reasons against the release (empty means "release"):
    "no proof that it's better" if the lower end of interval(times=1000, seed=0) isn't above 0;
    "worse for NAME" for each group (in alphabetical order) where the accuracy fell by more than 0.03."""
    reasons = []
    if interval(y, old, new, times=1000, seed=0)[0] <= 0:
        reasons.append("no proof that it's better")
    for name in np.unique(groups):
        rows = groups == name
        if (old == y)[rows].mean() - (new == y)[rows].mean() > 0.03:
            reasons.append(f"worse for {name}")
    return reasons

def drift(usual, now, parts):
    """The population stability index: Σ (b − a) · ln(b / a), where a and b are the shares of usual and now in the
    intervals. The borders are the quantiles of usual; the first and the last intervals are open.
    Replace shares below 0.0001 by 0.0001."""
    borders = np.quantile(usual, np.linspace(0, 1, parts + 1)[1:-1])
    shares = lambda values: np.maximum(np.bincount(np.searchsorted(borders, values), minlength=parts) / len(values), 0.0001)
    a, b = shares(usual), shares(now)
    return float(np.sum((b - a) * np.log(b / a)))

# ---- Checks: don't change the code below ----${GATE_CHECKS}`,
      expectedOutput: "fixed and broken: (2, 1)\nbetter: the interval is above zero: True\nalmost the same: zero is inside: True\na small gain is proven on 2000 rows: True | on 150 rows: False\nbetter []\nsame [\"no proof that it's better\"]\nonly_english ['worse for uk']\ndrift, the same data: True\ndrift, shifted data: True\nvalues outside the old range are counted: True\n",
    }),
    quiz("production-quiz", L("Quiz: Models at work", "Квіз: Моделі в роботі"), [
      q(
        "what-save",
        L("What do you save after training?", "Що зберігати після навчання?"),
        [
          L("Only the weights, the preparation can be written again", "Лише ваги моделі, бо підготовку можна написати ще раз"),
          L("The notebook", "Блокнот"),
          L("The whole pipeline, with versions and metrics", "Увесь конвеєр разом із версіями й метриками"),
          L("The training data in memory", "Навчальні дані в пам'яті"),
        ],
        "c",
        L("Without the preparation the weights are useless, and without versions the model can't be reproduced or safely loaded", "Без підготовки ваги нічого не варті, а без версій модель не відтворити й не завантажити безпечно"),
      ),
      q(
        "pickle",
        L("Someone sent you a `model.joblib` file from the internet. What's the danger?", "Вам надіслали з інтернету файл `model.joblib`. У чому небезпека?"),
        [
          L("Loading it can run any code", "Під час завантаження може виконатися будь-який код"),
          L("The model may be less accurate", "Модель може бути менш точною"),
          L("The file may be too large", "Файл може бути завеликим"),
          L("There's none, it only has numbers", "Жодної, там лише числа"),
        ],
        "a",
        L("joblib is pickle inside. Load only what you made yourself or got from a source you trust", "Усередині joblib — pickle. Завантажуйте лише те, що створили самі або взяли з джерела, якому довіряєте"),
      ),
      q(
        "skew",
        L("The test had 0.92, at work it's 0.7 from the very first day. What do you check first?", "На тесті було 0,92, а в роботі з першого ж дня 0,7. Що перевірити насамперед?"),
        [
          L("Whether the behaviour of the users has changed since training", "Чи не змінилася поведінка користувачів після того, як модель навчили"),
          L("Whether features are counted in the service as in training", "Чи рахує сервіс ознаки так само, як під час навчання"),
          L("Whether there are enough trees", "Чи досить дерев"),
          L("Whether the server is fast enough", "Чи досить швидкий сервер"),
        ],
        "b",
        L("Different units, another time zone, a gap instead of a zero. And a leak in training looks the same way. Drift comes gradually", "Інші одиниці, інший часовий пояс, пропуск замість нуля. Так само виглядає й витік у навчанні. А дрейф приходить поступово"),
      ),
      q(
        "labels-late",
        L("Whether a loan is repaid is known only in a year. What do you watch now?", "Чи повернуть кредит, стане відомо лише за рік. За чим стежити зараз?"),
        [
          L("Nothing, we have to wait", "Ні за чим, треба чекати"),
          L("Only the speed of answers", "Лише за швидкістю відповідей"),
          L("The accuracy on the old test, repeated every week", "За точністю на старому тесті, яку рахують щотижня"),
          L("The distributions of features and of answers", "За розподілами ознак і відповідей"),
        ],
        "d",
        L("If the inputs or the share of refusals have changed, that's a reason to look right away. Early signs also help, such as the first missed payment", "Якщо змінилися вхідні дані чи частка відмов, це привід подивитися одразу. Допомагають і ранні ознаки, як-от перший прострочений платіж"),
      ),
      q(
        "shadow",
        L("What does a new model do in shadow mode?", "Що робить нова модель у тіньовому режимі?"),
        [
          L("It answers real requests, but the answers are only recorded", "Відповідає на справжні запити, але відповіді лише записують"),
          L("It answers half of the users, and the old one answers the others", "Відповідає половині користувачів, а всім іншим відповідає стара"),
          L("It works at night", "Працює вночі"),
          L("It learns on the answers of the old one", "Учиться на відповідях старої"),
        ],
        "a",
        L("Real data, real load and no risk. But how people react to the answers will be shown only by an A/B test", "Справжні дані, справжнє навантаження й жодного ризику. Але як люди реагують на відповіді, покаже лише A/B-тест"),
      ),
      q(
        "retrain",
        L("A model is retrained automatically each night. What must stand before its release?", "Модель автоматично навчають щоночі. Що має стояти перед її випуском?"),
        [
          L("Nothing, fresh data is always better", "Нічого, свіжі дані завжди кращі"),
          L("A growth in the number of trees", "Збільшення кількості дерев"),
          L("A check against the current one, and a way back", "Порівняння з поточною та шлях назад"),
          L("Deleting the old model", "Видалення старої моделі"),
        ],
        "c",
        L("One night broken data will come, and a model trained on it must not reach users", "Якоїсь ночі надійдуть зіпсовані дані, і модель, навчена на них, не має дістатися користувачів"),
      ),
    ]),
  ],
};
