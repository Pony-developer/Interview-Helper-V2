import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const CLASSICS_HEAD = py`import time
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import log_loss as true_log_loss, roc_auc_score
from sklearn.neighbors import KNeighborsClassifier
`;

const CLASSICS_CHECKS = py`
def attempt(function, *args):
    try:
        return function(*args)
    except Exception as error:
        return f"{type(error).__name__}"

points, classes = np.array([[0, 0], [1, 0], [0, 1], [5, 5], [6, 5]]), np.array([0, 1, 1, 2, 2])
print("knn:", attempt(knn, points, classes, np.array([[0.1, 0], [5, 6], [0, 0]]), 1), attempt(knn, points, classes, np.array([[0, 0], [3, 3]]), 4))
rng = np.random.default_rng(1)
x = rng.normal(size=(600, 3)) * [1, 2, 0.5]
y = (x @ [1.5, -0.8, 0.3] + 0.4 + rng.logistic(size=600) > 0).astype(int)
mine = attempt(knn, x[:500], y[:500], x[500:], 7)
print("like scikit-learn:", np.array_equal(mine, KNeighborsClassifier(7).fit(x[:500], y[:500]).predict(x[500:])))

print("auc:", *[attempt(roc_auc, np.array(a), np.array(b)) for a, b in (([0, 1, 0, 1], [1, 2, 3, 4]), ([0, 0, 1], [1, 1, 1]), ([1, 0], [0.1, 0.9]), ([1, 1], [1, 2]))])
many_y, many = rng.integers(0, 2, 200_000), rng.integers(0, 50, 200_000)
begun = time.time()
mine = attempt(roc_auc, many_y, many + 3 * many_y)
print("many, with equal ones:", mine is not None and not isinstance(mine, str) and abs(mine - roc_auc_score(many_y, many + 3 * many_y)) < 1e-9, "| quickly:", time.time() - begun < 5)

print("loss:", attempt(lambda: round(float(log_loss(np.array([1, 0, 1]), np.array([2.0, -1.0, 0.0]))), 4)), attempt(lambda: float(log_loss(np.array([1, 0]), np.array([1000.0, -1000.0])))), attempt(lambda: float(log_loss(np.array([0, 1]), np.array([1000.0, -1000.0])))))

for l2 in (0.0, 0.1):
    w, b = fit_logistic(x, y, l2)
    theirs = LogisticRegression(C=1 / (l2 * len(y)) if l2 else 1e9, tol=1e-8).fit(x, y)
    close = np.allclose(w, theirs.coef_[0], atol=0.01) and np.isclose(b, theirs.intercept_[0], atol=0.01)
    print(f"l2 = {l2}:", np.round(w, 2), round(float(b), 2), "| like scikit-learn:", bool(close))
`;

const DIAGNOSE_HEAD = py`import numpy as np
from sklearn.datasets import make_classification
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
`;

const DIAGNOSE_CHECKS = py`
print(diagnose(0.99, 0.80, 0.5), diagnose(0.70, 0.69, 0.5), diagnose(0.92, 0.90, 0.5), diagnose(0.91, 0.90, 0.89))
print(diagnose(1.0, 0.999, 0.6, production=0.62), diagnose(0.92, 0.90, 0.5, production=0.88), diagnose(0.80, 0.60, 0.59))
print(more_data_helps([(100, 1.0, 0.7), (200, 1.0, 0.75)]), more_data_helps([(100, 1.0, 0.75), (200, 1.0, 0.755)]))

x, y = make_classification(6000, 12, n_informative=6, n_redundant=0, n_clusters_per_class=3, class_sep=1.1, flip_y=0.02, random_state=4)
rng = np.random.default_rng(0)
answer = (y + rng.normal(0, 0.05, len(y))).reshape(-1, 1)       # a feature that appears only after the decision
real = np.concatenate([x[4000:], rng.normal(0, 0.05, (2000, 1))], axis=1)      # there's no answer in real work yet
moved = x[4000:] + np.where(np.arange(12) < 6, 1.0, 0.0)                       # the scale of a half of the features has changed
SIZES = [250, 1000, 3000]
CASES = {
    "a tree": (lambda: DecisionTreeClassifier(random_state=0), x, x[4000:]),
    "a stump": (lambda: DecisionTreeClassifier(max_depth=1), x, x[4000:]),
    "a line": (lambda: LogisticRegression(), x, x[4000:]),
    "a tree of depth 7": (lambda: DecisionTreeClassifier(max_depth=7, random_state=0), x, x[4000:]),
    "a forest": (lambda: RandomForestClassifier(60, min_samples_leaf=8, random_state=0), x, moved),
    "with the answer": (lambda: LogisticRegression(), np.concatenate([x, answer], axis=1), real),
}
for name, (make, features, production) in CASES.items():
    curve = learning_curve(make, features, y, features[3000:4000], y[3000:4000], SIZES)
    if not curve:
        print(f"{name}: there's no curve")
        continue
    _, train, validation = curve[-1]
    baseline = DummyClassifier().fit(x[:3000], y[:3000]).score(x[3000:4000], y[3000:4000])
    real_score = make().fit(features[:3000], y[:3000]).score(production, y[4000:])
    problems = diagnose(train, validation, baseline, real_score)
    print(f"{name}: validation {[point[2] for point in curve]}, train {train}, production {real_score:.3f}")
    print("   ", problems, "->", advice(problems, curve))
`;

export const mlQuestionsModule: ModuleDef = {
  slug: "ml-questions",
  title: L("Machine learning questions", "Питання про машинне навчання"),
  slides: [
    lecture("ml-answers", L("What's asked about machine learning", "Що питають про машинне навчання")),
    pyPractice({
      slug: "diagnose-a-model",
      title: L("Practice: Diagnose a model", "Практика: Діагноз для моделі"),
      starter: py`${DIAGNOSE_HEAD}
def learning_curve(make, x, y, x_val, y_val, sizes):
    # TODO
    return []

def more_data_helps(curve):
    # TODO
    return False

def diagnose(train, validation, baseline, production=None, target=0.85, gap=0.05):
    # TODO
    return ["fine"]

def advice(problems, curve):
    # TODO
    return []

# ---- Checks: don't change the code below ----${DIAGNOSE_CHECKS}`,
      solution: py`${DIAGNOSE_HEAD}
def learning_curve(make, x, y, x_val, y_val, sizes):
    curve = []
    for size in sizes:
        model = make().fit(x[:size], y[:size])
        curve.append((size, round(model.score(x[:size], y[:size]), 3), round(model.score(x_val, y_val), 3)))
    return curve

def more_data_helps(curve):
    return curve[-1][2] - curve[-2][2] >= 0.01

def diagnose(train, validation, baseline, production=None, target=0.85, gap=0.05):
    problems = []
    if validation >= 0.995:
        problems.append("leak?")
    if validation < baseline + 0.02:
        problems.append("no better than the baseline")
    if train - validation > gap:
        problems.append("overfitting")
    if train < target:
        problems.append("underfitting")
    if production is not None and validation - production > gap:
        problems.append("works worse in production")
    return problems or ["fine"]

def advice(problems, curve):
    actions = {
        "leak?": "check the features and the split",
        "no better than the baseline": "start from the data, not from the model",
        "overfitting": "collect more data" if more_data_helps(curve) else "simplify the model",
        "underfitting": "a stronger model or better features",
        "works worse in production": "compare the features with the training ones",
        "fine": "release to a small share",
    }
    return list(dict.fromkeys(actions[problem] for problem in problems))

# ---- Checks: don't change the code below ----${DIAGNOSE_CHECKS}`,
      expectedOutput: "['overfitting'] ['underfitting'] ['fine'] ['no better than the baseline']\n['leak?', 'works worse in production'] ['fine'] ['no better than the baseline', 'overfitting', 'underfitting']\nTrue False\na tree: validation [0.781, 0.801, 0.839], train 1.0, production 0.864\n    ['overfitting'] -> ['collect more data']\na stump: validation [0.694, 0.663, 0.658], train 0.682, production 0.686\n    ['underfitting'] -> ['a stronger model or better features']\na line: validation [0.724, 0.717, 0.739], train 0.726, production 0.719\n    ['underfitting'] -> ['a stronger model or better features']\na tree of depth 7: validation [0.771, 0.811, 0.837], train 0.91, production 0.847\n    ['overfitting'] -> ['collect more data']\na forest: validation [0.79, 0.879, 0.906], train 0.962, production 0.811\n    ['overfitting', 'works worse in production'] -> ['collect more data', 'compare the features with the training ones']\nwith the answer: validation [1.0, 1.0, 1.0], train 1.0, production 0.517\n    ['leak?', 'works worse in production'] -> ['check the features and the split', 'compare the features with the training ones']\n",
    }),
    lecture("from-scratch", L("Tasks from scratch and the choice of a model", "Завдання з нуля та вибір моделі")),
    pyPractice({
      slug: "classics-by-heart",
      title: L("Practice: The classics by heart", "Практика: Класика з пам'яті"),
      starter: py`${CLASSICS_HEAD}
def knn(train_x, train_y, x, k):
    # TODO: (rows of x, rows of train_x) distances without loops
    return np.zeros(len(x), dtype=int)

def roc_auc(y, scores):
    # TODO
    return 0.5

def log_loss(y, logits):
    # TODO: this one breaks on large logits
    p = 1 / (1 + np.exp(-logits))
    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))

def fit_logistic(x, y, l2, rate=0.5, steps=3000):
    # TODO
    return np.zeros(x.shape[1]), 0.0

# ---- Checks: don't change the code below ----${CLASSICS_CHECKS}`,
      solution: py`${CLASSICS_HEAD}
def knn(train_x, train_y, x, k):
    distances = ((x[:, None] - train_x[None]) ** 2).sum(-1)                  # (n, 1, d) - (1, m, d) -> (n, m)
    nearest = np.argsort(distances, axis=1, kind="stable")[:, :k]            # (n, k); the root doesn't change the order
    votes = np.eye(train_y.max() + 1, dtype=int)[train_y[nearest]].sum(1)    # (n, k, classes) -> (n, classes)
    return votes.argmax(1)                                                   # the first of the greatest is the smaller class

def roc_auc(y, scores):
    y = np.asarray(y)
    positive, negative = int((y == 1).sum()), int((y == 0).sum())    # int of Python: the product mustn't overflow
    if not positive or not negative:
        return None
    _, group, counts = np.unique(scores, return_inverse=True, return_counts=True)
    ranks = (np.cumsum(counts) - (counts - 1) / 2)[group]                    # equal ones get the average rank
    return float((ranks[y == 1].sum() - positive * (positive + 1) / 2) / (positive * negative))

def log_loss(y, logits):
    return np.mean(np.logaddexp(0, logits) - y * logits)

def fit_logistic(x, y, l2, rate=0.5, steps=3000):
    w, b = np.zeros(x.shape[1]), 0.0
    for _ in range(steps):
        error = 1 / (1 + np.exp(-(x @ w + b))) - y
        w = w - rate * (x.T @ error / len(y) + l2 * w)
        b = b - rate * error.mean()
    return w, b

# ---- Checks: don't change the code below ----${CLASSICS_CHECKS}`,
      expectedOutput: "knn: [0 2 0] [1 1]\nlike scikit-learn: True\nauc: 0.75 0.5 0.0 None\nmany, with equal ones: True | quickly: True\nloss: 0.3778 0.0 1000.0\nl2 = 0.0: [ 1.5  -0.77  0.28] 0.34 | like scikit-learn: True\nl2 = 0.1: [ 0.75 -0.51  0.09] 0.26 | like scikit-learn: True\n",
    }),
    quiz("ml-questions-quiz", L("Quiz: Machine learning questions", "Квіз: Питання про машинне навчання"), [
      q(
        "mlq-curve",
        L("The accuracy is 0.72 on the training data and 0.71 on validation, and 0.9 is needed. What helps the most?", "Точність 0,72 на навчальних даних і 0,71 на валідації, а треба 0,9. Що допоможе найбільше?"),
        [
          L("Twice as many examples of the same kind", "Удвічі більше прикладів такого самого виду"),
          L("Better features or a stronger model", "Кращі ознаки або сильніша модель"),
          L("Stronger regularization of all the weights", "Сильніша регуляризація всіх ваг моделі"),
          L("Stopping the training several epochs earlier", "Зупинка навчання на кілька епох раніше"),
        ],
        "b",
        L("This is underfitting: the model can't cope even with what it's seen. The other three fight against overfitting.", "Це недонавчання: модель не дає ради навіть тому, що бачила. Решта три засоби борються з перенавчанням."),
      ),
      q(
        "mlq-fraud",
        L("Fraud makes up 0.5% of payments. A model with an accuracy of 99.5% is offered. What do you say?", "Шахрайство становить 0,5% платежів. Пропонують модель із точністю 99,5%. Що скажете?"),
        [
          L("It's excellent: only one mistake in two hundred payments", "Чудово: лише одна помилка на двісті платежів"),
          L("It's overtrained, since real models can't be so accurate", "Вона точно перенавчена, бо справжні моделі ніколи не бувають такі точні"),
          L("The data has to be made larger, and then we'll see again", "Треба збільшити дані, а тоді подивимося ще раз"),
          L("“No fraud” gives the same, so show precision and recall", "Стільки ж дасть «шахрайства немає», тож покажіть precision і recall"),
        ],
        "d",
        L("With unequal classes first compare with the simplest baseline, and then look at the rare class separately.", "За нерівних класів спершу порівняйте з найпростішим базовим рішенням, а потім дивіться на рідкісний клас окремо."),
      ),
      q(
        "mlq-people",
        L("There are ten visits of each patient in the data. The rows were split at random, and the model is excellent, but it's bad for new patients. Why?", "У даних по десять візитів кожного пацієнта. Рядки поділили випадково, і модель чудова, але для нових пацієнтів погана. Чому?"),
        [
          L("The same people got into both parts", "Ті самі люди потрапили в обидві частини"),
          L("Ten visits are too few for a stable average", "Десять візитів замало для сталого середнього"),
          L("A random split always makes the classes unequal", "Випадковий поділ завжди робить класи нерівними"),
          L("New patients fill in the form more slowly", "Нові пацієнти повільніше заповнюють форму"),
        ],
        "a",
        L("The model recognized people and not diseases. Such data is split by patients.", "Модель упізнавала людей, а не хвороби. Такі дані ділять за пацієнтами."),
      ),
      q(
        "mlq-auc",
        L("The ROC AUC is equal to 0.8. How would you explain it in simple words?", "ROC AUC дорівнює 0,8. Як пояснити це простими словами?"),
        [
          L("The model gives the right answer in 80% of all cases", "Модель дає правильну відповідь у 80% усіх випадків"),
          L("80% of the positive examples have been found by it", "Вона знайшла 80% усіх позитивних прикладів"),
          L("A random positive one gets a higher score than a random negative one in 80% of cases", "Випадковий позитивний дістає вищу оцінку за випадковий негативний у 80% випадків"),
          L("With a threshold of 0.8 the model completely stops making mistakes on the whole of the test data", "З порогом оцінки 0,8 модель зовсім перестає помилятися на всіх наявних тестових даних"),
        ],
        "c",
        L("AUC is about the order and doesn't depend on the threshold, so it isn't a share of right answers.", "AUC говорить про порядок і не залежить від порога, тож це не частка правильних відповідей."),
      ),
      q(
        "mlq-shape",
        L("`error = predictions - y`, where the shapes are `(200, 1)` and `(200,)`. What will come out?", "`error = predictions - y`, де форми `(200, 1)` і `(200,)`. Що вийде?"),
        [
          L("An array of 200 differences, as expected", "Масив із 200 різниць, як і чекали"),
          L("An exception because of different shapes", "Виняток через те, що форми різні"),
          L("One number, the sum of all the errors", "Одне число, тобто сума всіх 200 помилок"),
          L("A table of 200 by 200 without an error", "Таблиця 200 на 200 без жодної помилки"),
        ],
        "d",
        L("NumPy stretches both arrays. The average of such a table looks like a number, but it's a wrong one.", "NumPy розтягує обидва масиви. Середнє такої таблиці схоже на число, але хибне."),
      ),
      q(
        "mlq-production",
        L("The model has become worse in production than in the tests. Which reasons are plausible? Choose all that apply.", "У продакшені модель стала гіршою, ніж у тестах. Які причини правдоподібні? Виберіть усі правильні варіанти."),
        [
          L("A feature is calculated in the service in a different way", "Ознаку в сервісі обчислюють інакше"),
          L("The model was stored in a file and lost its accuracy there", "Модель зберегли у файл, і там вона втратила точність"),
          L("There was a leak in the test data", "У тестових даних був витік"),
          L("The model has got tired of a large number of requests", "Модель утомилася від великої кількості запитів"),
        ],
        ["a", "c"],
        L("Also add a change of the data with time, and a metric that doesn't match the goal.", "Додайте також зміну даних із часом і метрику, яка не відповідає меті."),
      ),
    ]),
  ],
};
