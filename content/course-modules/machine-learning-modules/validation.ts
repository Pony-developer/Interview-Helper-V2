import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const FOLD_CHECKS = py`
print([part.tolist() for part in folds(10, 3, seed=None)])
parts = folds(103, 5, seed=1)
print("sizes:", [len(part) for part in parts], "| each row once:", sorted(np.concatenate(parts).tolist()) == list(range(103)))
print("another order:", parts[0].tolist() != folds(103, 5, seed=2)[0].tolist(), "| the same seed:", parts[0].tolist() == folds(103, 5, seed=1)[0].tolist())

people = np.array(["anna"] * 5 + ["ivan"] * 3 + ["olha"] * 2 + ["petro"] * 2 + ["maks"] * 4)
grouped = group_folds(people, 3)
print("groups:", [sorted(set(people[part].tolist())) for part in grouped], "rows:", [len(part) for part in grouped])

X, y = load_wine(return_X_y=True)
order = np.random.default_rng(0).permutation(len(y))
X, y = X[order], y[order]
model = make_pipeline(StandardScaler(), LogisticRegression())
mine = cross_validate(model, X, y, folds(len(y), 5, seed=None))
print("scores:", mine, "| mean:", round(sum(mine) / 5, 3))
theirs = cross_val_score(model, X, y, cv=KFold(5)).round(3).tolist()
print("as in scikit-learn:", mine == theirs)
print("the given model stays untrained:", not hasattr(model[-1], "coef_"))
`;

const LEAK_CHECKS = py`
rng = np.random.default_rng(0)
noise, coin = rng.normal(size=(80, 2000)), np.repeat([0, 1], 40)
print("noise, features chosen on all the data:", dishonest_score(noise, coin, 20) > 0.8)
print("noise, features chosen inside each fold:", 0.3 < honest_score(noise, coin, 20) < 0.7)

n = 500
left = rng.integers(0, 2, n)
table = pd.DataFrame({
    "orders": rng.poisson(5, n) - left,
    "days_silent": rng.normal(20, 8, n) + 6 * left,
    "farewell_letters": left * rng.integers(1, 3, n),
    "refund_id": np.where(left == 1, rng.integers(500, 900, n), 0) * -1,
    "age": rng.integers(18, 80, n),
})
print("suspicious:", suspicious(table, left, 0.95))

train = pd.DataFrame({"email": ["a@x.com", "b@x.com", "c@x.com", "d@x.com"], "text": ["Hi", "Broken!", "Pay", "Where?"]})
test = pd.DataFrame({"email": ["e@x.com", "B@x.com ", "f@x.com"], "text": ["broken!", "New", " Hi"]})
print("shared emails:", shared(train, test, "email"), "| shared texts:", shared(train, test, "text"))
`;

export const validationModule: ModuleDef = {
  slug: "validation",
  title: L("Honest validation", "Чесна перевірка"),
  slides: [
    lecture("cross-validation", L("Splits and cross-validation", "Поділи та крос-валідація")),
    pyPractice({
      slug: "write-cross-validation",
      title: L("Practice: Write cross-validation", "Практика: Напишіть крос-валідацію"),
      starter: py`import numpy as np
from sklearn.base import clone
from sklearn.datasets import load_wine
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

def folds(n, k, seed):
    """k arrays with the numbers of rows 0…n−1, each row in one of them. The sizes differ by at most one,
    the larger ones come first. With a seed the rows are shuffled first, with None they go in order."""
    # TODO
    return [np.arange(n)] * k

def group_folds(groups, k):
    """k arrays of row numbers; all the rows of a group are in one array. Take the groups from the largest to the
    smallest (equal ones by name) and put each into the array that has the fewest rows (the first of equal ones)."""
    # TODO
    return [np.arange(len(groups))] * k

def cross_validate(model, X, y, parts):
    """The accuracy on each part of a fresh copy of the model, trained on all the others: a list, 3 digits."""
    # TODO
    return [0.0] * len(parts)

# ---- Checks: don't change the code below ----${FOLD_CHECKS}`,
      solution: py`import numpy as np
from sklearn.base import clone
from sklearn.datasets import load_wine
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

def folds(n, k, seed):
    """k arrays with the numbers of rows 0…n−1, each row in one of them. The sizes differ by at most one,
    the larger ones come first. With a seed the rows are shuffled first, with None they go in order."""
    rows = np.arange(n) if seed is None else np.random.default_rng(seed).permutation(n)
    return np.array_split(rows, k)

def group_folds(groups, k):
    """k arrays of row numbers; all the rows of a group are in one array. Take the groups from the largest to the
    smallest (equal ones by name) and put each into the array that has the fewest rows (the first of equal ones)."""
    names, counts = np.unique(groups, return_counts=True)
    parts, sizes = [[] for _ in range(k)], [0] * k
    for name, count in sorted(zip(names.tolist(), counts.tolist()), key=lambda pair: (-pair[1], pair[0])):
        smallest = sizes.index(min(sizes))
        parts[smallest].append(name)
        sizes[smallest] += count
    return [np.flatnonzero(np.isin(groups, chosen)) for chosen in parts]

def cross_validate(model, X, y, parts):
    """The accuracy on each part of a fresh copy of the model, trained on all the others: a list, 3 digits."""
    scores = []
    for i, test in enumerate(parts):
        train = np.concatenate([part for j, part in enumerate(parts) if j != i])
        fresh = clone(model).fit(X[train], y[train])
        scores.append(round(float((fresh.predict(X[test]) == y[test]).mean()), 3))
    return scores

# ---- Checks: don't change the code below ----${FOLD_CHECKS}`,
      expectedOutput: "[[0, 1, 2, 3], [4, 5, 6], [7, 8, 9]]\nsizes: [21, 21, 21, 20, 20] | each row once: True\nanother order: True | the same seed: True\ngroups: [['anna'], ['maks', 'petro'], ['ivan', 'olha']] rows: [5, 6, 5]\nscores: [0.972, 0.972, 0.972, 1.0, 0.914] | mean: 0.966\nas in scikit-learn: True\nthe given model stays untrained: True\n",
    }),
    lecture("leaks-and-curves", L("Data leaks and learning curves", "Витоки даних і криві навчання")),
    pyPractice({
      slug: "catch-the-leak",
      title: L("Practice: Catch the leaks", "Практика: Спіймайте витоки"),
      starter: py`import numpy as np
import pandas as pd
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

def dishonest_score(X, y, k):
    """Choose the k best features on ALL the data, then the mean accuracy of 5-fold cross-validation on them."""
    # TODO
    return 0.0

def honest_score(X, y, k):
    """The same, but the features are chosen anew inside each fold: put SelectKBest into a pipeline."""
    # TODO
    return 0.0

def suspicious(table, y, limit):
    """The names of columns that alone separate the classes with AUC >= limit (or <= 1 − limit), in the order of the table."""
    # TODO
    return []

def shared(train, test, column):
    """How many rows of test have a value that occurs in train, regardless of case and spaces around."""
    # TODO
    return 0

# ---- Checks: don't change the code below ----${LEAK_CHECKS}`,
      solution: py`import numpy as np
import pandas as pd
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

def dishonest_score(X, y, k):
    """Choose the k best features on ALL the data, then the mean accuracy of 5-fold cross-validation on them."""
    chosen = SelectKBest(f_classif, k=k).fit_transform(X, y)
    return float(cross_val_score(LogisticRegression(), chosen, y, cv=5).mean())

def honest_score(X, y, k):
    """The same, but the features are chosen anew inside each fold: put SelectKBest into a pipeline."""
    model = make_pipeline(SelectKBest(f_classif, k=k), LogisticRegression())
    return float(cross_val_score(model, X, y, cv=5).mean())

def suspicious(table, y, limit):
    """The names of columns that alone separate the classes with AUC >= limit (or <= 1 − limit), in the order of the table."""
    found = []
    for name in table.columns:
        score = roc_auc_score(y, table[name])
        if max(score, 1 - score) >= limit:
            found.append(name)
    return found

def shared(train, test, column):
    """How many rows of test have a value that occurs in train, regardless of case and spaces around."""
    clean = lambda values: values.str.strip().str.lower()
    return int(clean(test[column]).isin(clean(train[column])).sum())

# ---- Checks: don't change the code below ----${LEAK_CHECKS}`,
      expectedOutput: "noise, features chosen on all the data: True\nnoise, features chosen inside each fold: True\nsuspicious: ['farewell_letters', 'refund_id']\nshared emails: 1 | shared texts: 2\n",
    }),
    quiz("validation-quiz", L("Quiz: Honest validation", "Квіз: Чесна перевірка"), [
      q(
        "why-cv",
        L("Why use cross-validation and not a single split?", "Навіщо крос-валідація, а не один поділ?"),
        [
          L("The final model gets better, since it's trained five times", "Остаточна модель стає кращою, бо її навчають п'ять разів"),
          L("It's faster", "Вона швидша"),
          L("Then no test set is needed at all", "Тоді тестовий набір узагалі не потрібен"),
          L("The estimate depends less on the luck of one split", "Оцінка менше залежить від удачі одного поділу"),
        ],
        "d",
        L("Each row is once in the validation part, and the spread of the scores shows how much to trust the mean. The price is k trainings", "Кожен рядок один раз потрапляє у валідаційну частину, а розкид оцінок показує, наскільки вірити середньому. Ціна — k навчань"),
      ),
      q(
        "groups",
        L("You have 10 photos of each of 500 plants. How do you split them?", "У вас по 10 фотографій кожної з 500 рослин. Як їх поділити?"),
        [
          L("At random by photos", "Випадково за фотографіями"),
          L("By plants: all 10 photos in one part", "За рослинами: усі 10 фото в одній частині"),
          L("By the date of the file", "За датою файлу"),
          L("9 photos of each plant to training, 1 to the test", "9 фото кожної рослини в навчання, 1 у тест"),
        ],
        "b",
        L("Otherwise the model recognizes the pot in the photo and not the kind of plant. In scikit-learn it's `GroupKFold`", "Інакше модель упізнаватиме горщик на фото, а не вид рослини. У scikit-learn це `GroupKFold`"),
      ),
      q(
        "scaler",
        L("`StandardScaler().fit(X)` is called before the split into training and test. What's wrong?", "`StandardScaler().fit(X)` викликано до поділу на навчальну й тестову частини. Що не так?"),
        [
          L("The mean and deviation already contain the test", "Середнє й відхилення вже містять тест"),
          L("The scaler works only after training", "Масштабування працює лише після навчання"),
          L("Nothing, scaling doesn't look at y", "Нічого, масштабування не дивиться на y"),
          L("The test must not be scaled at all", "Тест узагалі не можна масштабувати"),
        ],
        "a",
        L("The harm here is usually small, but with choosing features or target encoding the same mistake gives a fantastic score. A pipeline solves it for good", "Тут шкода зазвичай мала, але з добором ознак чи target encoding та сама помилка дає фантастичну оцінку. Назавжди це вирішує конвеєр"),
      ),
      q(
        "learning-curve",
        L("With more data the training and validation errors have met, and both are large. What do you do?", "Зі збільшенням даних помилки на навчанні й валідації зійшлися, і обидві великі. Що робити?"),
        [
          L("Collect ten times more data", "Зібрати вдесятеро більше даних"),
          L("Increase regularization so that the gap gets smaller", "Посилити регуляризацію, щоб розрив між ними зменшився"),
          L("Take a more flexible model or better features", "Узяти гнучкішу модель або кращі ознаки"),
          L("Remove a half of the features", "Прибрати половину ознак"),
        ],
        "c",
        L("It's underfitting: more of the same data won't help. If there were a gap between the curves, then data would help", "Це недонавчання: більше таких самих даних не допоможе. Якби між кривими був розрив, дані допомогли б"),
      ),
      q(
        "test-many",
        L("A team tried 200 models on the test set and took the best one, 91%. What will it be in reality?", "Команда спробувала 200 моделей на тестовому наборі й узяла найкращу, 91%. Що буде насправді?"),
        [
          L("Exactly 91%, because the test wasn't used in training", "Рівно 91%, бо тест не брав участі в навчанні"),
          L("Probably lower: the test has turned into validation", "Ймовірно, менше: тест перетворився на валідацію"),
          L("Higher, since there'll be more data", "Більше, бо даних побільшає"),
          L("91% divided by 200", "91%, поділене на 200"),
        ],
        "b",
        L("The best of 200 was partly just lucky. Choose on validation or cross-validation, and open the test once", "Найкращій із 200 частково просто пощастило. Обирайте на валідації або крос-валідації, а тест відкривайте раз"),
      ),
      q(
        "too-good",
        L("The first version of a model has an AUC of 0.998. What do you do?", "Перша версія моделі має AUC 0,998. Що робити?"),
        [
          L("Look for a leak", "Шукати витік"),
          L("Launch it at once", "Одразу запускати"),
          L("Add more features to get 0.999", "Додати ознак, щоб отримати 0,999"),
          L("Try a neural network", "Спробувати нейронну мережу"),
        ],
        "a",
        L("Real tasks are rarely that easy. See which feature gives such power, and ask when its value becomes known", "Справжні задачі рідко такі легкі. Подивіться, яка ознака дає таку силу, і спитайте, коли її значення стає відомим"),
      ),
    ]),
  ],
};
