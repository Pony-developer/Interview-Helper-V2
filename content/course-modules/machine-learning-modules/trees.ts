import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const SPLIT_CHECKS = py`
print(gini([1, 1, 1, 1]), gini([0, 1]), gini(["a", "a", "b", "c"]))
print(best_cut([1, 2, 3, 10, 11, 12], [0, 0, 0, 1, 1, 1]))
cut, impurity = best_cut([5, 5, 5], [0, 1, 0])
print("nothing to cut:", cut, round(impurity, 3))

X, y = load_wine(return_X_y=True)
feature, cut, impurity = best_split(X, y)
print("first question: feature", feature, "<=", round(cut, 3), "| impurity", round(impurity, 3), "instead of", round(gini(y), 3))
stump = DecisionTreeClassifier(max_depth=1, random_state=0).fit(X, y)
print("as in scikit-learn:", feature == stump.tree_.feature[0], abs(cut - stump.tree_.threshold[0]) < 1e-3)

for depth in (0, 1, 3):
    tree = grow(X, y, depth)
    print(f"depth {depth}: accuracy {np.mean([ask(tree, row) == label for row, label in zip(X, y)]):.3f}")
print(grow(np.array([[1.0], [2.0]]), np.array([7, 7]), 5))
`;

const BOOST_CHECKS = py`
rng = np.random.default_rng(0)
X = rng.uniform(0, 6, (300, 2))
y = np.sin(X[:, 0]) * 3 + X[:, 1] + rng.normal(0, 0.3, 300)
X_train, y_train, X_test, y_test = X[:200], y[:200], X[200:], y[200:]

model = Boosting(n_trees=100, rate=0.1, depth=2).fit(X_train, y_train)
print("trees:", len(model.trees), "| base is the mean:", bool(np.isclose(model.base, y_train.mean())))
steps = list(model.staged_predict(X_test))
errors = [rmse(y_test, p) for p in [np.full(100, model.base)] + steps]
print("test error after 0, 10, 100 trees:", [round(errors[i], 2) for i in (0, 10, 100)])
print("the last step is the prediction:", np.allclose(steps[-1], model.predict(X_test)))

theirs = GradientBoostingRegressor(n_estimators=100, learning_rate=0.1, max_depth=2, criterion="squared_error").fit(X_train, y_train)
print("as in scikit-learn:", np.allclose(model.predict(X_test), theirs.predict(X_test)))

fast = Boosting(n_trees=300, rate=1.0, depth=4).fit(X_train, y_train)
print("a step of 1.0 has learned the noise:", rmse(y_train, fast.predict(X_train)) < 0.01, rmse(y_test, fast.predict(X_test)) > rmse(y_test, model.predict(X_test)))
print("early stopping:", best_number([5.0, 3.0, 2.0, 2.1, 1.9, 2.2, 2.3, 2.4, 1.0], patience=3), best_number([3.0, 2.0, 1.0], patience=2))
`;

export const treesModule: ModuleDef = {
  slug: "trees",
  title: L("Trees, forests and boosting", "Дерева, ліси та бустинг"),
  slides: [
    lecture("decision-trees", L("Decision trees", "Дерева рішень")),
    pyPractice({
      slug: "grow-a-tree",
      title: L("Practice: Grow a tree", "Практика: Виростіть дерево"),
      starter: py`import numpy as np
from sklearn.datasets import load_wine
from sklearn.tree import DecisionTreeClassifier

def gini(labels):
    """1 − Σ (share of the class)², an ordinary number."""
    # TODO
    return 0.0

def best_cut(values, labels):
    """(cut, impurity) for the question "value <= cut". Cuts are halfway between neighbouring different values;
    impurity = the mean gini of the two sides, weighted by their sizes. The smallest impurity wins (the smallest cut
    of equal ones). If all the values are equal: (None, gini of all the labels)."""
    # TODO
    return None, gini(labels)

def best_split(X, y):
    """(feature number, cut, impurity): the best cut over all the features (the first of equal ones)."""
    # TODO
    return 0, 0.0, 1.0

def grow(X, y, depth):
    """A leaf is the most frequent label (the smallest of equal ones). A node is (feature, cut, left, right),
    left is where value <= cut. A leaf is made if depth is 0, the labels are all the same or there's nothing to cut."""
    # TODO
    return 0

def ask(tree, row):
    """The answer of the tree for one row."""
    # TODO
    return tree

# ---- Checks: don't change the code below ----${SPLIT_CHECKS}`,
      solution: py`import numpy as np
from sklearn.datasets import load_wine
from sklearn.tree import DecisionTreeClassifier

def gini(labels):
    """1 − Σ (share of the class)², an ordinary number."""
    _, counts = np.unique(labels, return_counts=True)
    return float(1 - np.sum((counts / counts.sum()) ** 2))

def best_cut(values, labels):
    """(cut, impurity) for the question "value <= cut". Cuts are halfway between neighbouring different values;
    impurity = the mean gini of the two sides, weighted by their sizes. The smallest impurity wins (the smallest cut
    of equal ones). If all the values are equal: (None, gini of all the labels)."""
    values, labels = np.asarray(values), np.asarray(labels)
    unique = np.unique(values)
    best = None, gini(labels)
    for cut in (unique[:-1] + unique[1:]) / 2:
        left = values <= cut
        impurity = left.mean() * gini(labels[left]) + (1 - left.mean()) * gini(labels[~left])
        if best[0] is None or impurity < best[1] - 1e-12:
            best = float(cut), float(impurity)
    return best

def best_split(X, y):
    """(feature number, cut, impurity): the best cut over all the features (the first of equal ones)."""
    best = None
    for feature in range(X.shape[1]):
        cut, impurity = best_cut(X[:, feature], y)
        if cut is not None and (best is None or impurity < best[2] - 1e-12):
            best = feature, cut, impurity
    return best

def grow(X, y, depth):
    """A leaf is the most frequent label (the smallest of equal ones). A node is (feature, cut, left, right),
    left is where value <= cut. A leaf is made if depth is 0, the labels are all the same or there's nothing to cut."""
    labels, counts = np.unique(y, return_counts=True)
    split = best_split(X, y) if depth > 0 and len(labels) > 1 else None
    if split is None:
        return int(labels[counts.argmax()])
    feature, cut, _ = split
    left = X[:, feature] <= cut
    return feature, cut, grow(X[left], y[left], depth - 1), grow(X[~left], y[~left], depth - 1)

def ask(tree, row):
    """The answer of the tree for one row."""
    while isinstance(tree, tuple):
        feature, cut, left, right = tree
        tree = left if row[feature] <= cut else right
    return tree

# ---- Checks: don't change the code below ----${SPLIT_CHECKS}`,
      expectedOutput: "0.0 0.5 0.625\n(6.5, 0.0)\nnothing to cut: None 0.444\nfirst question: feature 12 <= 755.0 | impurity 0.407 instead of 0.658\nas in scikit-learn: True True\ndepth 0: accuracy 0.399\ndepth 1: accuracy 0.697\ndepth 3: accuracy 0.978\n7\n",
    }),
    lecture("ensembles", L("Random forests and gradient boosting", "Випадкові ліси та градієнтний бустинг")),
    pyPractice({
      slug: "boosting-by-hand",
      title: L("Practice: Write gradient boosting", "Практика: Напишіть градієнтний бустинг"),
      starter: py`import numpy as np
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.tree import DecisionTreeRegressor

def rmse(y, predicted):
    # TODO
    return 0.0

class Boosting:
    def __init__(self, n_trees, rate, depth):
        self.n_trees, self.rate, self.depth = n_trees, rate, depth

    def fit(self, X, y):
        """base is the mean of y. Then each tree, DecisionTreeRegressor(max_depth=depth, random_state=0),
        learns the errors that are left, and rate · its prediction is added to the answer."""
        # TODO
        self.base, self.trees = 0.0, []
        return self

    def staged_predict(self, X):
        """Yields the predictions after 1, 2, 3… trees."""
        # TODO
        for _ in range(self.n_trees):
            yield np.zeros(len(X))

    def predict(self, X):
        # TODO
        return np.zeros(len(X))

def best_number(errors, patience):
    """How many trees to keep. errors[i] is the validation error after i + 1 trees. Go in order and stop as soon as
    the best error hasn't improved for patience trees in a row; return the number of trees for the best one."""
    # TODO
    return len(errors)

# ---- Checks: don't change the code below ----${BOOST_CHECKS}`,
      solution: py`import numpy as np
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.tree import DecisionTreeRegressor

def rmse(y, predicted):
    return float(np.sqrt(np.mean((y - predicted) ** 2)))

class Boosting:
    def __init__(self, n_trees, rate, depth):
        self.n_trees, self.rate, self.depth = n_trees, rate, depth

    def fit(self, X, y):
        """base is the mean of y. Then each tree, DecisionTreeRegressor(max_depth=depth, random_state=0),
        learns the errors that are left, and rate · its prediction is added to the answer."""
        self.base, self.trees = y.mean(), []
        answer = np.full(len(y), self.base)
        for _ in range(self.n_trees):
            tree = DecisionTreeRegressor(max_depth=self.depth, random_state=0).fit(X, y - answer)
            answer = answer + self.rate * tree.predict(X)
            self.trees.append(tree)
        return self

    def staged_predict(self, X):
        """Yields the predictions after 1, 2, 3… trees."""
        answer = np.full(len(X), self.base)
        for tree in self.trees:
            answer = answer + self.rate * tree.predict(X)
            yield answer

    def predict(self, X):
        return self.base + self.rate * sum(tree.predict(X) for tree in self.trees)

def best_number(errors, patience):
    """How many trees to keep. errors[i] is the validation error after i + 1 trees. Go in order and stop as soon as
    the best error hasn't improved for patience trees in a row; return the number of trees for the best one."""
    best = 0
    for i, error in enumerate(errors):
        if error < errors[best]:
            best = i
        elif i - best >= patience:
            break
    return best + 1

# ---- Checks: don't change the code below ----${BOOST_CHECKS}`,
      expectedOutput: "trees: 100 | base is the mean: True\ntest error after 0, 10, 100 trees: [2.75, 1.32, 0.42]\nthe last step is the prediction: True\nas in scikit-learn: True\na step of 1.0 has learned the noise: True True\nearly stopping: 5 3\n",
    }),
    quiz("trees-quiz", L("Quiz: Trees and ensembles", "Квіз: Дерева та ансамблі"), [
      q(
        "deep-tree",
        L("A tree without a limit of depth has 100% accuracy in training. What does it mean?", "Дерево без обмеження глибини має 100% точності на навчанні. Що це означає?"),
        [
          L("The features describe the answer completely, without noise", "Ознаки повністю описують відповідь, без жодного шуму"),
          L("It has asked questions until each leaf was pure", "Воно ставило питання, доки кожен листок не став чистим"),
          L("There's a leak in the data", "У даних витік"),
          L("The features are independent", "Ознаки незалежні"),
        ],
        "b",
        L("It has remembered the examples together with the noise. The test will show how much is worth something", "Воно запам'ятало приклади разом із шумом. Чого це варте, покаже тест"),
      ),
      q(
        "forest-why",
        L("Why are the trees of a random forest trained on different rows and features?", "Навіщо дерева випадкового лісу навчають на різних рядках та ознаках?"),
        [
          L("So that they fit into memory", "Щоб вони вмістилися в пам'ять"),
          L("So that each tree is more accurate", "Щоб кожне дерево було точнішим"),
          L("So that they make different mistakes", "Щоб вони помилялися по-різному"),
          L("So that the features needn't be scaled", "Щоб не масштабувати ознаки"),
        ],
        "c",
        L("Averaging removes only independent mistakes. A hundred identical trees are one tree", "Усереднення прибирає лише незалежні помилки. Сто однакових дерев — це одне дерево"),
      ),
      q(
        "boost-diff",
        L("How does boosting differ from a random forest?", "Чим бустинг відрізняється від випадкового лісу?"),
        [
          L("Each new tree corrects the mistakes of the previous ones", "Кожне нове дерево виправляє помилки попередніх"),
          L("It has only one very deep tree", "Він має лише одне дуже глибоке дерево"),
          L("Its trees vote with equal weights, and they don't know about each other", "Його дерева голосують з однаковою вагою й не знають одне про одного"),
          L("It works only for regression", "Він працює лише для регресії"),
        ],
        "a",
        L("So its trees are shallow and go one after another, and too many of them lead to overfitting. In a forest more trees do no harm", "Тож його дерева мілкі й ідуть одне за одним, а завелика їх кількість веде до перенавчання. Лісу більше дерев не шкодить"),
      ),
      q(
        "extrapolation",
        L("A forest learned prices from 20 to 200 thousand. Can it answer 500?", "Ліс вивчив ціни від 20 до 200 тисяч. Чи може він відповісти 500?"),
        [
          L("Yes, if the area is larger than everything it has seen", "Так, якщо площа більша за все, що він бачив досі"),
          L("Yes, but with a warning", "Так, але з попередженням"),
          L("Only with many trees", "Лише якщо дерев багато"),
          L("No, its answers are means of the seen ones", "Ні, його відповіді — середні з бачених"),
        ],
        "d",
        L("So trees don't continue a trend. For growing series predict the change, or use a linear model", "Тож дерева не продовжують тренд. Для рядів, що зростають, передбачайте зміну або беріть лінійну модель"),
      ),
      q(
        "tabular",
        L("You have a table with 50 000 rows and 40 mixed columns. What do you try after a linear model?", "У вас таблиця на 50 000 рядків і 40 різнорідних стовпців. Що спробувати після лінійної моделі?"),
        [
          L("A transformer from scratch", "Трансформер із нуля"),
          L("Gradient boosting", "Градієнтний бустинг"),
          L("K nearest neighbours", "K найближчих сусідів"),
          L("A single deep tree", "Одне глибоке дерево"),
        ],
        "b",
        L("On ordinary tables it's still one of the strongest choices: it takes gaps, needs no scaling and trains in seconds", "На звичайних таблицях це досі один із найсильніших варіантів: приймає пропуски, не потребує масштабування й навчається за секунди"),
      ),
      q(
        "rate",
        L("You lowered the learning rate of boosting from 0.1 to 0.02. What else has to change?", "Ви знизили темп навчання бустингу з 0,1 до 0,02. Що ще треба змінити?"),
        [
          L("Take more trees", "Узяти більше дерев"),
          L("Take fewer trees", "Узяти менше дерев"),
          L("Scale the features", "Масштабувати ознаки"),
          L("Nothing", "Нічого"),
        ],
        "a",
        L("Each tree now corrects five times less. The number of trees is best left to early stopping", "Кожне дерево тепер виправляє вп'ятеро менше. Кількість дерев найкраще довірити ранній зупинці"),
      ),
    ]),
  ],
};
