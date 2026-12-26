import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const PROJECT_CHECKS = py`
rng = np.random.default_rng(0)
n = 4000
raw = pd.DataFrame({
    "customer": np.arange(n),
    "month": rng.integers(1, 11, n),
    "plan": rng.choice(["free", "Pro", " pro", "team"], n, p=[0.5, 0.2, 0.15, 0.15]),
    "visits": rng.poisson(8, n).astype(float),
    "days_silent": rng.exponential(12, n).round(),
    "tickets": rng.poisson(0.7, n),
})
z = -2.6 + 0.07 * raw["days_silent"] + 0.6 * raw["tickets"] - 0.12 * (raw["visits"] - 8) + 0.6 * (raw["plan"] == "free")
raw["left"] = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int)
raw["cancel_reason"] = np.where(raw["left"] == 1, "too expensive", None)
raw.loc[rng.random(n) < 0.05, "visits"] = np.nan
raw = pd.concat([raw, raw.sample(100, random_state=0)]).sample(frac=1, random_state=1)

table = prepare(raw)
print("rows:", len(table), "| columns:", table.columns.tolist(), "| plans:", sorted(table["plan"].unique()))
train, valid, test = split(table)
print("months:", [(int(part["month"].min()), int(part["month"].max())) for part in (train, valid, test)], "| all rows:", len(train) + len(valid) + len(test) == len(table))

scores = {name: average_precision_score(valid["left"], chances(model, valid)) for name, model in fit_all(train).items()}
print("models:", list(scores), "| both beat the baseline by far:", min(scores["logistic"], scores["boosting"]) > scores["baseline"] + 0.15)
print("simple first:", choose({"a": 0.30, "b": 0.595, "c": 0.60}, 0.01), choose({"a": 0.30, "b": 0.50, "c": 0.60}, 0.01))

print("profit:", profit(np.array([1, 0, 1, 0]), np.array([0.9, 0.8, 0.1, 0.2]), 0.5))
chosen = choose(scores, 0.01)
result = project(raw)
print("chosen:", result["model"] == chosen, "| limit near 20 / 100:", 0.1 <= result["limit"] <= 0.35)
print("on new months better than calling everyone or no one:", result["profit"] > max(result["call everyone"], 0))
print("an honest score:", 0.35 < result["pr_auc"] < 0.75)
`;

export const finalModule: ModuleDef = {
  slug: "final",
  title: L("Putting it together", "Збираємо все разом"),
  slides: [
    lecture("ml-and-llm", L("Classic models next to language models", "Класичні моделі поруч із мовними")),
    lecture("ml-interview", L("Machine learning at an interview", "Машинне навчання на співбесіді")),
    pyPractice({
      slug: "churn-project",
      title: L("Practice: A project from table to profit", "Практика: Проєкт від таблиці до прибутку"),
      starter: py`import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

NUMBERS, CATEGORIES = ["visits", "days_silent", "tickets"], ["plan"]
SAVED, CALL = 100, 20                   # a call to a customer who was leaving brings 100, every call costs 20
LIMITS = [i / 20 for i in range(1, 20)] # 0.05, 0.10 … 0.95

def prepare(raw):
    """One row per customer, plans in small letters without spaces around, only month, NUMBERS, CATEGORIES and left,
    sorted by customer, index from 0."""
    # TODO
    return raw

def split(table):
    """(train, valid, test): the last two months are the test, the two before them the validation."""
    # TODO
    return table, table, table

def fit_all(train):
    """{"baseline": DummyClassifier(), "logistic": …, "boosting": …}, all trained on NUMBERS + CATEGORIES.
    Every one is a pipeline that starts with the preparation of the columns."""
    # TODO
    return {"baseline": None, "logistic": None, "boosting": None}

def chances(model, table):
    # TODO
    return np.zeros(len(table))

def choose(scores, tolerance):
    """The first model whose score isn't lower than the best one minus the tolerance."""
    # TODO
    return list(scores)[-1]

def profit(y, chance, limit):
    """We call everyone with chance >= limit. An ordinary int."""
    # TODO
    return 0

def project(raw):
    """Prepare, split, train, choose the model by average precision on the validation (tolerance 0.01), then the limit
    from LIMITS with the largest profit there (the smallest of equal ones). Then once the test:
    {"model", "limit", "pr_auc", "profit", "call everyone"}."""
    # TODO
    return {"model": "", "limit": 0.0, "pr_auc": 0.0, "profit": 0, "call everyone": 0}

# ---- Checks: don't change the code below ----${PROJECT_CHECKS}`,
      solution: py`import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

NUMBERS, CATEGORIES = ["visits", "days_silent", "tickets"], ["plan"]
SAVED, CALL = 100, 20                   # a call to a customer who was leaving brings 100, every call costs 20
LIMITS = [i / 20 for i in range(1, 20)] # 0.05, 0.10 … 0.95

def prepare(raw):
    """One row per customer, plans in small letters without spaces around, only month, NUMBERS, CATEGORIES and left,
    sorted by customer, index from 0."""
    table = raw.drop_duplicates("customer").sort_values("customer", ignore_index=True)
    table["plan"] = table["plan"].str.strip().str.lower()
    return table[["month"] + NUMBERS + CATEGORIES + ["left"]]

def split(table):
    """(train, valid, test): the last two months are the test, the two before them the validation."""
    age = table["month"].max() - table["month"]
    return table[age >= 4], table[(age >= 2) & (age < 4)], table[age < 2]

def fit_all(train):
    """{"baseline": DummyClassifier(), "logistic": …, "boosting": …}, all trained on NUMBERS + CATEGORIES.
    Every one is a pipeline that starts with the preparation of the columns."""
    models = {
        "baseline": DummyClassifier(),
        "logistic": LogisticRegression(),
        "boosting": HistGradientBoostingClassifier(learning_rate=0.05, max_iter=100, random_state=0),
    }
    fitted = {}
    for name, model in models.items():
        prepare_columns = ColumnTransformer([
            ("numbers", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), NUMBERS),
            ("categories", OneHotEncoder(handle_unknown="ignore", sparse_output=False), CATEGORIES),
        ])
        fitted[name] = make_pipeline(prepare_columns, model).fit(train[NUMBERS + CATEGORIES], train["left"])
    return fitted

def chances(model, table):
    return model.predict_proba(table[NUMBERS + CATEGORIES])[:, 1]

def choose(scores, tolerance):
    """The first model whose score isn't lower than the best one minus the tolerance."""
    return next(name for name, score in scores.items() if score >= max(scores.values()) - tolerance)

def profit(y, chance, limit):
    """We call everyone with chance >= limit. An ordinary int."""
    called = np.asarray(chance) >= limit
    return int(SAVED * np.asarray(y)[called].sum() - CALL * called.sum())

def project(raw):
    """Prepare, split, train, choose the model by average precision on the validation (tolerance 0.01), then the limit
    from LIMITS with the largest profit there (the smallest of equal ones). Then once the test:
    {"model", "limit", "pr_auc", "profit", "call everyone"}."""
    train, valid, test = split(prepare(raw))
    models = fit_all(train)
    name = choose({n: average_precision_score(valid["left"], chances(m, valid)) for n, m in models.items()}, 0.01)
    on_valid, on_test = chances(models[name], valid), chances(models[name], test)
    limit = max(LIMITS, key=lambda value: profit(valid["left"], on_valid, value))
    return {
        "model": name,
        "limit": limit,
        "pr_auc": float(average_precision_score(test["left"], on_test)),
        "profit": profit(test["left"], on_test, limit),
        "call everyone": profit(test["left"], np.ones(len(test)), 0),
    }

# ---- Checks: don't change the code below ----${PROJECT_CHECKS}`,
      expectedOutput: "rows: 4000 | columns: ['month', 'visits', 'days_silent', 'tickets', 'plan', 'left'] | plans: ['free', 'pro', 'team']\nmonths: [(1, 6), (7, 8), (9, 10)] | all rows: True\nmodels: ['baseline', 'logistic', 'boosting'] | both beat the baseline by far: True\nsimple first: b c\nprofit: 60\nchosen: True | limit near 20 / 100: True\non new months better than calling everyone or no one: True\nan honest score: True\n",
    }),
    quiz("final-quiz", L("Quiz: The whole course", "Квіз: Увесь курс"), [
      q(
        "first-step",
        L("You're asked to \"add AI\" to support. What do you begin with?", "Вас просять «додати ШІ» в підтримку. З чого почати?"),
        [
          L("Choose a model", "Обрати модель"),
          L("Ask what decision it will change and how we'll measure it", "Спитати, яке рішення це змінить і як ми виміряємо"),
          L("Collect as much data from all the systems as possible", "Зібрати якнайбільше даних з усіх систем компанії"),
          L("Rent a server with a graphics card", "Орендувати сервер із відеокартою"),
        ],
        "b",
        L("After that come the baseline and the data. Half of such requests are solved by a rule or a form", "Далі йдуть базове рішення й дані. Половину таких запитів розв'язує правило або форма"),
      ),
      q(
        "imbalance",
        L("There's 1% of fraud. The model's accuracy is 99%. What do you say?", "Шахрайства 1%. Точність (accuracy) моделі 99%. Що скажете?"),
        [
          L("An excellent model", "Чудова модель"),
          L("The model is overfitted", "Модель перенавчена"),
          L("There's a leak", "Є витік"),
          L("It means nothing: \"never\" would give the same", "Це нічого не означає: «ніколи» дало б те саме"),
        ],
        "d",
        L("Look at precision and recall for the fraud, at PR-AUC and at the money", "Дивіться на precision і recall для шахрайства, на PR-AUC і на гроші"),
      ),
      q(
        "order",
        L("What's the right order?", "Який порядок правильний?"),
        [
          L("Split, then fit the preparation on the training part", "Поділити, потім навчити підготовку на навчальній частині"),
          L("Scale everything, then split", "Усе масштабувати, потім поділити"),
          L("Choose the features on all the data, then split", "Обрати ознаки за всіма даними, потім поділити"),
          L("Split, then fit the preparation on each part separately", "Поділити, потім навчити підготовку на кожній частині окремо"),
        ],
        "a",
        L("The test is transformed with the numbers learned in training, as it will be with a new row at work", "Тест перетворюють числами, вивченими на навчанні, як це буде з новим рядком у роботі"),
      ),
      q(
        "gap",
        L("Training 0.99, validation 0.78. What may help? (choose all)", "Навчання 0,99, валідація 0,78. Що може допомогти? (оберіть усі)"),
        [
          L("Stronger regularization", "Сильніша регуляризація"),
          L("A deeper tree", "Глибше дерево"),
          L("More training data", "Більше навчальних даних"),
          L("Training for longer", "Довше навчання"),
        ],
        ["a", "c"],
        L("It's overfitting: limit the freedom or give more examples. The other two only increase the gap", "Це перенавчання: обмежте свободу або дайте більше прикладів. Решта лише збільшить розрив"),
      ),
      q(
        "threshold",
        L("A missed fraud costs 900, a needless check 100. Which threshold for an honest probability?", "Пропущене шахрайство коштує 900, зайва перевірка — 100. Який поріг для чесної ймовірності?"),
        [L("0.5", "0,5"), L("0.9", "0,9"), L("0.1", "0,1"), L("0.01", "0,01")],
        "c",
        L("100 / (100 + 900). When a miss is expensive, one checks even at a small chance", "100 / (100 + 900). Коли пропуск дорогий, перевіряють навіть за малої ймовірності"),
      ),
      q(
        "forecast",
        L("Sales are forecast for next month. How do you check the model?", "Прогнозуємо продажі на наступний місяць. Як перевірити модель?"),
        [
          L("With shuffled 5-fold cross-validation", "Перемішаною крос-валідацією з 5 частин"),
          L("Train on the past, check on later months", "Навчати на минулому, перевіряти на пізніших місяцях"),
          L("On the same months as the training", "На тих самих місяцях, що й навчання"),
          L("Ask a language model", "Спитати мовну модель"),
        ],
        "b",
        L("Otherwise the model peeps into the future. And compare it with \"the same as a year ago\"", "Інакше модель підглядає в майбутнє. І порівняйте з «так само, як рік тому»"),
      ),
      q(
        "letters",
        L("Two million letters a day have to be sorted into 8 topics, and there are 5000 labelled ones. What do you try first?", "Два мільйони листів на день треба розкласти за 8 темами, розмічених є 5000. Що спробувати першим?"),
        [
          L("A large language model for each letter", "Велику мовну модель для кожного листа"),
          L("Training one's own language model", "Навчити власну мовну модель"),
          L("K-means with k = 8", "K-means із k = 8"),
          L("TF-IDF or embeddings with logistic regression", "TF-IDF чи ембединги з логістичною регресією"),
        ],
        "d",
        L("It's cheap, fast and has honest probabilities, so the unsure letters can go to a language model or a person", "Це дешево, швидко й дає чесні ймовірності, тож непевні листи можна віддати мовній моделі чи людині"),
      ),
      q(
        "importance-cause",
        L("The feature \"called support\" has the largest importance in a churn model. Should the support line be closed?", "Ознака «дзвонив у підтримку» найважливіша в моделі відтоку. Чи закривати лінію підтримки?"),
        [
          L("Yes, calls make people leave", "Так, дзвінки змушують людей іти"),
          L("Yes, if the model is accurate", "Так, якщо модель точна"),
          L("No: importance isn't a cause", "Ні: важливість — не причина"),
          L("No, one should first add more trees", "Ні, спершу слід додати дерев"),
        ],
        "c",
        L("People call because they have a problem, and leave because of it too. Causes are found by an experiment", "Люди дзвонять через проблему, і йдуть теж через неї. Причини знаходять експериментом"),
      ),
      q(
        "linear-first",
        L("Boosting gives 0.871, logistic regression 0.869, the spread between folds is 0.01. What do you release?", "Бустинг дає 0,871, логістична регресія — 0,869, розкид між частинами — 0,01. Що випускати?"),
        [
          L("The logistic regression", "Логістичну регресію"),
          L("Boosting, it's more accurate", "Бустинг, він точніший"),
          L("Both and average them", "Обидві й усереднити"),
          L("Neither, more tuning is needed", "Жодної, треба ще налаштовувати"),
        ],
        "a",
        L("The difference is within the noise, and the simple model is easier to explain, support and repair", "Різниця в межах шуму, а просту модель легше пояснити, підтримувати й лагодити"),
      ),
      q(
        "silent",
        L("Three months after the launch there isn't a single error in the logs. Is the model working well?", "За три місяці після запуску в журналах жодної помилки. Чи добре працює модель?"),
        [
          L("Yes, otherwise there'd be errors", "Так, інакше були б помилки"),
          L("Unknown until we compare its answers with real ones", "Невідомо, доки не порівняти її відповіді зі справжніми"),
          L("No, after three months any model has to be trained again", "Ні, за три місяці будь-яку модель треба навчати наново"),
          L("Yes, if the server is fast", "Так, якщо сервер швидкий"),
        ],
        "b",
        L("Models get worse silently. Watch the inputs, the answers and the quality on fresh labels", "Моделі гіршають мовчки. Стежте за вхідними даними, відповідями та якістю на свіжих мітках"),
      ),
    ]),
  ],
};
