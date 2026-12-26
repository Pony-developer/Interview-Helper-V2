import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const SEARCH_CHECKS = py`
print(grid({"depth": [2, 4], "rate": [0.1, 0.3]}))
rng = np.random.default_rng(0)
drawn = [sample_log(rng, 0.001, 1000) for _ in range(4000)]
print("within the limits:", min(drawn) >= 0.001 and max(drawn) <= 1000)
print("each order of magnitude gets its share:", all(abs(np.mean([10.0**e <= v < 10.0 ** (e + 1) for v in drawn]) - 1 / 6) < 0.03 for e in range(-3, 3)))

X, y = load_breast_cancer(return_X_y=True)
X, y = X[:300, :10], y[:300]
model = make_pipeline(StandardScaler(), LogisticRegression())
table = search(model, grid({"logisticregression__C": [0.001, 0.01, 0.1, 1, 10]}), X, y)
for row in table:
    print(row["settings"], f"{row['mean']:.3f} ± {row['error']:.3f}")
theirs = GridSearchCV(model, {"logisticregression__C": [0.001, 0.01, 0.1, 1, 10]}, cv=5).fit(X, y)
print("as in scikit-learn:", best(table)["settings"] == theirs.best_params_, np.isclose(best(table)["mean"], theirs.best_score_))
print("the simplest of the equally good:", simplest(table)["settings"])
print("the model wasn't changed:", model.get_params()["logisticregression__C"])
`;

const EXPLAIN_CHECKS = py`
rng = np.random.default_rng(0)
n = 1200
table = pd.DataFrame({"silent": rng.uniform(0, 60, n), "tickets": rng.integers(0, 6, n), "shoe": rng.normal(41, 2, n), "city": rng.choice(["Kyiv", "Lviv", "Odesa"], n, p=[0.6, 0.3, 0.1])})
z = -3 + 0.09 * table["silent"] + 0.5 * table["tickets"]
z = z.where(table["city"] != "Odesa", 3 - z)                      # in Odesa everything is the other way round
y = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int)
columns = ["silent", "tickets", "shoe"]
model = make_pipeline(StandardScaler(), LogisticRegression()).fit(table.loc[:799, columns], y[:800])
test, y_test = table.loc[800:], y[800:]

drops = importance(model, test[columns], y_test, repeats=20, seed=0)
print("order:", list(drops), "| useless:", abs(drops["shoe"]) < 0.01, "| silence matters most:", drops["silent"] > 0.1)
print("the table is untouched:", test["silent"].iloc[0] == table["silent"].iloc[800])

chance = model.predict_proba(test[columns])[:, 1]
print(by_group(test["city"], y_test, chance >= 0.5).to_string())
print("weak places:", weak_places(by_group(test["city"], y_test, chance >= 0.5), 0.1))

honest = rng.random(20000)
truth = (rng.random(20000) < honest).astype(int)
print(calibration(truth, honest, 4).to_string())
print("honest:", calibration_error(truth, honest, 10) < 0.02, "| too confident:", calibration_error(truth, np.where(honest > 0.5, 0.99, 0.01), 10) > 0.2)
`;

export const tuningModule: ModuleDef = {
  slug: "tuning",
  title: L("Tuning and understanding models", "Налаштувати й зрозуміти модель"),
  slides: [
    lecture("tuning-models", L("Hyperparameters: how to search", "Гіперпараметри: як шукати")),
    pyPractice({
      slug: "search-settings",
      title: L("Practice: Write a search for settings", "Практика: Напишіть пошук налаштувань"),
      starter: py`import itertools
import numpy as np
from sklearn.base import clone
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GridSearchCV, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

def grid(options):
    """All the combinations: {"a": [1, 2], "b": [3]} -> [{"a": 1, "b": 3}, {"a": 2, "b": 3}]. The last name changes fastest."""
    # TODO
    return [{}]

def sample_log(rng, low, high):
    """A random number whose logarithm is uniform between the logarithms of low and high."""
    # TODO
    return low

def search(model, variants, X, y):
    """For each variant {"settings", "mean", "error"}: the mean of cross_val_score with cv=5 and the standard error
    of the mean (np.std with ddof=1, divided by √5). The given model isn't changed."""
    # TODO
    return [{"settings": settings, "mean": 0.0, "error": 0.0} for settings in variants]

def best(table):
    """The row with the largest mean (the first of equal ones)."""
    # TODO
    return table[0]

def simplest(table):
    """The first row whose mean isn't lower than the best mean minus the error of the best row.
    The variants go from simple to complex."""
    # TODO
    return table[0]

# ---- Checks: don't change the code below ----${SEARCH_CHECKS}`,
      solution: py`import itertools
import numpy as np
from sklearn.base import clone
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GridSearchCV, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

def grid(options):
    """All the combinations: {"a": [1, 2], "b": [3]} -> [{"a": 1, "b": 3}, {"a": 2, "b": 3}]. The last name changes fastest."""
    return [dict(zip(options, values)) for values in itertools.product(*options.values())]

def sample_log(rng, low, high):
    """A random number whose logarithm is uniform between the logarithms of low and high."""
    return float(np.clip(np.exp(rng.uniform(np.log(low), np.log(high))), low, high))

def search(model, variants, X, y):
    """For each variant {"settings", "mean", "error"}: the mean of cross_val_score with cv=5 and the standard error
    of the mean (np.std with ddof=1, divided by √5). The given model isn't changed."""
    table = []
    for settings in variants:
        scores = cross_val_score(clone(model).set_params(**settings), X, y, cv=5)
        table.append({"settings": settings, "mean": float(scores.mean()), "error": float(scores.std(ddof=1) / np.sqrt(5))})
    return table

def best(table):
    """The row with the largest mean (the first of equal ones)."""
    return max(table, key=lambda row: row["mean"])

def simplest(table):
    """The first row whose mean isn't lower than the best mean minus the error of the best row.
    The variants go from simple to complex."""
    top = best(table)
    return next(row for row in table if row["mean"] >= top["mean"] - top["error"])

# ---- Checks: don't change the code below ----${SEARCH_CHECKS}`,
      expectedOutput: "[{'depth': 2, 'rate': 0.1}, {'depth': 2, 'rate': 0.3}, {'depth': 4, 'rate': 0.1}, {'depth': 4, 'rate': 0.3}]\nwithin the limits: True\neach order of magnitude gets its share: True\n{'logisticregression__C': 0.001} 0.883 ± 0.026\n{'logisticregression__C': 0.01} 0.913 ± 0.016\n{'logisticregression__C': 0.1} 0.923 ± 0.011\n{'logisticregression__C': 1} 0.923 ± 0.010\n{'logisticregression__C': 10} 0.917 ± 0.005\nas in scikit-learn: True True\nthe simplest of the equally good: {'logisticregression__C': 0.01}\nthe model wasn't changed: 1.0\n",
    }),
    lecture("understanding-models", L("Why the model answers this way", "Чому модель відповідає саме так")),
    pyPractice({
      slug: "explain-mistakes",
      title: L("Practice: Find where the model is weak", "Практика: Знайдіть слабкі місця моделі"),
      starter: py`import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

def importance(model, X, y, repeats, seed):
    """{column: by how much model.score(X, y) falls on average when this column is shuffled}, the largest first.
    Shuffle each column repeats times with one generator np.random.default_rng(seed)."""
    # TODO
    return {name: 0.0 for name in X.columns}

def by_group(groups, y, answers):
    """A table with the groups in the index (in alphabetical order): rows, accuracy (2 digits)."""
    # TODO
    return pd.DataFrame({"rows": [], "accuracy": []})

def weak_places(table, gap):
    """The groups whose accuracy is lower than the accuracy over all the rows by more than gap."""
    # TODO
    return []

def calibration(y, chance, parts):
    """For equal intervals of chance from 0 to 1 a table with rows, promised (the mean chance) and
    happened (the share of class 1), 2 digits, numbered from 0. Skip empty intervals; chance 1.0 is in the last one."""
    # TODO
    return pd.DataFrame()

def calibration_error(y, chance, parts):
    """The mean of |promised − happened| (not rounded), weighted by the number of rows."""
    # TODO
    return 0.0

# ---- Checks: don't change the code below ----${EXPLAIN_CHECKS}`,
      solution: py`import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

def importance(model, X, y, repeats, seed):
    """{column: by how much model.score(X, y) falls on average when this column is shuffled}, the largest first.
    Shuffle each column repeats times with one generator np.random.default_rng(seed)."""
    rng, base = np.random.default_rng(seed), model.score(X, y)
    drops = {}
    for name in X.columns:
        scores = [model.score(X.assign(**{name: rng.permutation(X[name].to_numpy())}), y) for _ in range(repeats)]
        drops[name] = float(base - np.mean(scores))
    return dict(sorted(drops.items(), key=lambda pair: -pair[1]))

def by_group(groups, y, answers):
    """A table with the groups in the index (in alphabetical order): rows, accuracy (2 digits)."""
    right = pd.Series(np.asarray(y) == np.asarray(answers), index=groups.index)
    return right.groupby(groups).agg(rows="size", accuracy="mean").round(2)

def weak_places(table, gap):
    """The groups whose accuracy is lower than the accuracy over all the rows by more than gap."""
    overall = (table["accuracy"] * table["rows"]).sum() / table["rows"].sum()
    return table.index[table["accuracy"] < overall - gap].tolist()

def bins(y, chance, parts):
    number = np.minimum((np.asarray(chance) * parts).astype(int), parts - 1)
    table = pd.DataFrame({"number": number, "chance": chance, "y": y})
    return table.groupby("number").agg(rows=("y", "size"), promised=("chance", "mean"), happened=("y", "mean"))

def calibration(y, chance, parts):
    """For equal intervals of chance from 0 to 1 a table with rows, promised (the mean chance) and
    happened (the share of class 1), 2 digits, numbered from 0. Skip empty intervals; chance 1.0 is in the last one."""
    return bins(y, chance, parts).round(2).reset_index(drop=True)

def calibration_error(y, chance, parts):
    """The mean of |promised − happened| (not rounded), weighted by the number of rows."""
    table = bins(y, chance, parts)
    return float(((table["promised"] - table["happened"]).abs() * table["rows"]).sum() / table["rows"].sum())

# ---- Checks: don't change the code below ----${EXPLAIN_CHECKS}`,
      expectedOutput: "order: ['silent', 'tickets', 'shoe'] | useless: True | silence matters most: True\nthe table is untouched: True\n       rows  accuracy\ncity                 \nKyiv    240      0.80\nLviv    125      0.76\nOdesa    35      0.54\nweak places: ['Odesa']\n   rows  promised  happened\n0  4869      0.12      0.13\n1  5104      0.38      0.37\n2  5040      0.63      0.64\n3  4987      0.87      0.87\nhonest: True | too confident: True\n",
    }),
    quiz("tuning-quiz", L("Quiz: Tuning and understanding", "Квіз: Налаштування й розуміння"), [
      q(
        "hyper",
        L("Which of these is a hyperparameter?", "Що з цього — гіперпараметр?"),
        [
          L("A weight of a linear regression", "Вага лінійної регресії"),
          L("The maximum depth of a tree", "Найбільша глибина дерева"),
          L("The threshold of a question inside a tree", "Поріг питання всередині дерева"),
          L("The mean remembered by StandardScaler", "Середнє, яке запам'ятав StandardScaler"),
        ],
        "b",
        L("You set it before the training. The others are found by `fit` from the data", "Його задаєте ви до навчання. Решту знаходить `fit` із даних"),
      ),
      q(
        "random",
        L("Why is random search often better than a grid with the same number of trials?", "Чому за однакової кількості спроб випадковий пошук часто кращий за сітку?"),
        [
          L("It tries more different values of each important parameter", "Він пробує більше різних значень кожного важливого параметра"),
          L("It needs no cross-validation, because the trials are independent", "Він не потребує крос-валідації, бо спроби незалежні одна від одної"),
          L("It always finds the best values", "Він завжди знаходить найкращі значення"),
          L("It trains the model faster", "Він швидше навчає модель"),
        ],
        "a",
        L("With 25 trials a 5 × 5 grid tries only 5 values of the parameter that matters, and random search 25", "За 25 спроб сітка 5 × 5 перевірить лише 5 значень важливого параметра, а випадковий пошук — 25"),
      ),
      q(
        "log-scale",
        L("In what steps do you try the regularization strength?", "Якими кроками перебирати силу регуляризації?"),
        [
          L("1, 2, 3, 4, 5", "1, 2, 3, 4, 5"),
          L("0.98, 0.99, 1.0, 1.01", "0,98, 0,99, 1,0, 1,01"),
          L("0, 25, 50, 75, 100", "0, 25, 50, 75, 100"),
          L("0.001, 0.01, 0.1, 1, 10, 100", "0,001, 0,01, 0,1, 1, 10, 100"),
        ],
        "d",
        L("What matters is the order of magnitude: between 0.01 and 0.1 the difference is as large as between 10 and 100", "Важливий порядок величини: між 0,01 та 0,1 різниця така сама, як між 10 і 100"),
      ),
      q(
        "best-score",
        L("After trying 500 settings the best score on cross-validation is 0.91. What will it be on the test?", "Після 500 спроб найкраща оцінка на крос-валідації — 0,91. Що буде на тесті?"),
        [
          L("Exactly 0.91", "Рівно 0,91"),
          L("Certainly higher, the model will get all the data", "Точно більше, модель отримає всі дані"),
          L("Most likely a little lower", "Найімовірніше, трохи менше"),
          L("About 0.5", "Близько 0,5"),
        ],
        "c",
        L("The maximum of 500 noisy measurements is partly luck. So a separate test is needed even with cross-validation", "Максимум із 500 вимірювань із шумом — це частково удача. Тож окремий тест потрібен навіть із крос-валідацією"),
      ),
      q(
        "permutation",
        L("Two nearly identical features have a permutation importance of about zero. Does it mean both can be removed?", "Дві майже однакові ознаки мають нульову важливість за перестановкою. Чи можна прибрати обидві?"),
        [
          L("Yes, zero means that the model doesn't use either", "Так, нуль означає, що модель не використовує жодної"),
          L("No: when one is shuffled, the other replaces it", "Ні: коли перемішано одну, її замінює інша"),
          L("Yes, if there are many trees", "Так, якщо дерев багато"),
          L("No, importances are always wrong", "Ні, важливості завжди хибні"),
        ],
        "b",
        L("Remove one and measure again. Or shuffle related features together", "Приберіть одну й виміряйте знову. Або перемішуйте пов'язані ознаки разом"),
      ),
      q(
        "calibrated",
        L("Of 1000 payments with a predicted chance of 0.8 only 400 were frauds. What's wrong?", "Із 1000 платежів із передбаченою ймовірністю 0,8 шахрайськими були лише 400. Що не так?"),
        [
          L("The order of examples is wrong", "Порядок прикладів неправильний"),
          L("The accuracy is 40%", "Точність 40%"),
          L("Nothing, 0.8 isn't a promise", "Нічого, 0,8 — це не обіцянка"),
          L("The probabilities aren't calibrated", "Імовірності не відкалібровані"),
        ],
        "d",
        L("They may still sort payments well, but costs can't be calculated from them. `CalibratedClassifierCV` or a new threshold helps", "Вони можуть добре сортувати платежі, але рахувати за ними гроші не можна. Допоможе `CalibratedClassifierCV` або новий поріг"),
      ),
    ]),
  ],
};
