import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const TABLE_CHECKS = py`
events = pd.DataFrame({
    "customer": ["anna", "anna", "anna", "ivan", "ivan", "olha", "olha", "petro"],
    "day": pd.to_datetime(["2026-01-05", "2026-02-20", "2026-03-10", "2026-02-01", "2026-04-15",
                           "2026-01-10", "2026-01-20", "2026-03-20"]),
    "amount": [100, 50, 70, 200, 30, 20, 40, 90],
})
march = pd.Timestamp("2026-03-01")
print(features(events, march).to_string())
print(target(events, march, 30))
table = training_table(events, ["2026-02-01", "2026-03-01"], 30)
print(table.to_string())

later = events.copy()
later.loc[later["day"] >= march, "amount"] = 10**6
print("the future isn't in the features:", features(later, march).equals(features(events, march)))
`;

const BASELINE_CHECKS = py`
data = load_breast_cancer(as_frame=True)
X, y = data.data, data.target
X_train, X_test, y_train, y_test = split(X, y)
print(X_train.shape, X_test.shape)
print("share of class 1:", round(float(y_train.mean()), 3), round(float(y_test.mean()), 3))

print("majority:", round(majority_score(y_train, y_test), 3))
cut, score = one_rule(X_train["worst radius"], y_train, X_test["worst radius"], y_test)
print("one rule: class 1 if the radius is below", round(cut, 2), "->", round(score, 3))
model = train(X_train, y_train)
print("model:", round(model.score(X_test, y_test), 3), "| depth", model.get_depth())
print("majority on other data:", majority_score(pd.Series([3, 3, 1]), pd.Series([1, 1, 3, 1])))
`;

export const framingModule: ModuleDef = {
  slug: "framing",
  title: L("What machine learning can do", "Що вміє машинне навчання"),
  slides: [
    lecture("what-is-ml", L("Programs that learn from examples", "Програми, що вчаться на прикладах")),
    pyPractice({
      slug: "beat-the-baseline",
      title: L("Practice: Beat the baseline", "Практика: Перевершіть базове рішення"),
      starter: py`import numpy as np
import pandas as pd
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

def split(X, y):
    """X_train, X_test, y_train, y_test: a quarter for the test, equal shares of the classes, random_state=0."""
    # TODO
    return X, X, y, y

def majority_score(y_train, y_test):
    """The accuracy on the test of the answer that is the most frequent in the training data."""
    # TODO
    return 0.0

def one_rule(train_values, y_train, test_values, y_test):
    """(cut, accuracy on the test) for the rule "class 1 if the value < cut".
    cut is one of the training values, the one with the best training accuracy (the smallest, if there are several)."""
    # TODO
    return 0.0, 0.0

def train(X_train, y_train):
    """A trained decision tree with a depth of at most 3 and random_state=0."""
    # TODO
    return DecisionTreeClassifier().fit(X_train.head(2), y_train.head(2))

# ---- Checks: don't change the code below ----${BASELINE_CHECKS}`,
      solution: py`import numpy as np
import pandas as pd
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

def split(X, y):
    """X_train, X_test, y_train, y_test: a quarter for the test, equal shares of the classes, random_state=0."""
    return train_test_split(X, y, test_size=0.25, stratify=y, random_state=0)

def majority_score(y_train, y_test):
    """The accuracy on the test of the answer that is the most frequent in the training data."""
    answer = y_train.mode()[0]
    return float((y_test == answer).mean())

def one_rule(train_values, y_train, test_values, y_test):
    """(cut, accuracy on the test) for the rule "class 1 if the value < cut".
    cut is one of the training values, the one with the best training accuracy (the smallest, if there are several)."""
    cuts = np.sort(train_values.unique())
    scores = [((train_values < cut) == (y_train == 1)).mean() for cut in cuts]
    cut = float(cuts[int(np.argmax(scores))])
    return cut, float(((test_values < cut) == (y_test == 1)).mean())

def train(X_train, y_train):
    """A trained decision tree with a depth of at most 3 and random_state=0."""
    return DecisionTreeClassifier(max_depth=3, random_state=0).fit(X_train, y_train)

# ---- Checks: don't change the code below ----${BASELINE_CHECKS}`,
      expectedOutput: "(426, 30) (143, 30)\nshare of class 1: 0.627 0.629\nmajority: 0.629\none rule: class 1 if the radius is below 16.84 -> 0.902\nmodel: 0.916 | depth 3\nmajority on other data: 0.25\n",
    }),
    lecture("framing-a-task", L("From a wish to a task", "Від побажання до задачі")),
    pyPractice({
      slug: "training-table",
      title: L("Practice: Build a table for training", "Практика: Складіть таблицю для навчання"),
      starter: py`import pandas as pd

def features(events, moment):
    """What is known at the moment (only events with day < moment). The index is the customer:
    orders (how many), total (sum of amounts), days_since (whole days from the last order to the moment)."""
    # TODO
    return pd.DataFrame()

def target(events, moment, days):
    """A sorted list of customers with an order from the moment on, but before moment + days."""
    # TODO
    return []

def training_table(events, moments, days):
    """For each moment the customers known by then: moment, customer, orders, total, days_since, buys (0 or 1)."""
    # TODO
    return pd.DataFrame()

# ---- Checks: don't change the code below ----${TABLE_CHECKS}`,
      solution: py`import pandas as pd

def features(events, moment):
    """What is known at the moment (only events with day < moment). The index is the customer:
    orders (how many), total (sum of amounts), days_since (whole days from the last order to the moment)."""
    past = events[events["day"] < moment]
    table = past.groupby("customer").agg(orders=("amount", "size"), total=("amount", "sum"), last=("day", "max"))
    table["days_since"] = (moment - table["last"]).dt.days
    return table.drop(columns="last")

def target(events, moment, days):
    """A sorted list of customers with an order from the moment on, but before moment + days."""
    future = events[(events["day"] >= moment) & (events["day"] < moment + pd.Timedelta(days=days))]
    return sorted(future["customer"].unique())

def training_table(events, moments, days):
    """For each moment the customers known by then: moment, customer, orders, total, days_since, buys (0 or 1)."""
    parts = []
    for moment in map(pd.Timestamp, moments):
        part = features(events, moment).reset_index()
        part.insert(0, "moment", moment)
        part["buys"] = part["customer"].isin(target(events, moment, days)).astype("int64")
        parts.append(part)
    return pd.concat(parts, ignore_index=True)

# ---- Checks: don't change the code below ----${TABLE_CHECKS}`,
      expectedOutput: "          orders  total  days_since\ncustomer                           \nanna           2    150           9\nivan           1    200          28\nolha           2     60          40\n['anna', 'petro']\n      moment customer  orders  total  days_since  buys\n0 2026-02-01     anna       1    100          27     1\n1 2026-02-01     olha       2     60          12     0\n2 2026-03-01     anna       2    150           9     1\n3 2026-03-01     ivan       1    200          28     0\n4 2026-03-01     olha       2     60          40     0\nthe future isn't in the features: True\n",
    }),
    quiz("framing-quiz", L("Quiz: Framing a task", "Квіз: Постановка задачі"), [
      q(
        "kind",
        L("You need to predict how many minutes a delivery will take. Which kind of task is it?", "Треба передбачити, скільки хвилин триватиме доставка. Який це тип задачі?"),
        [L("Classification", "Класифікація"), L("Regression", "Регресія"), L("Clustering", "Кластеризація"), L("Reinforcement learning", "Навчання з підкріпленням")],
        "b",
        L("The target is a number. If you only needed \"late or not\", it would be classification", "Цільова змінна — число. Якби треба було лише «запізниться чи ні», це була б класифікація"),
      ),
      q(
        "rules",
        L("For which task is machine learning a bad choice?", "Для якої задачі машинне навчання — поганий вибір?"),
        [
          L("Recognizing handwritten digits", "Розпізнати рукописні цифри"),
          L("Finding similar photos", "Знайти схожі фотографії"),
          L("Computing the tax by the rates in the law", "Обчислити податок за ставками із закону"),
          L("Predicting the demand for bread", "Передбачити попит на хліб"),
        ],
        "c",
        L("The rule is known and must be followed exactly. A model would only add errors to it", "Правило відоме й має виконуватися точно. Модель лише додала б помилок"),
      ),
      q(
        "future-feature",
        L("You predict at the moment of the order whether it will be returned. Which feature isn't allowed?", "У момент замовлення ви передбачаєте, чи його повернуть. Яка ознака заборонена?"),
        [
          L("The number of messages to support about this order", "Кількість звернень до підтримки щодо цього замовлення"),
          L("How many goods the customer returned over the last year before this order", "Скільки товарів клієнт повернув за останній рік до цього замовлення"),
          L("The category of the goods", "Категорія товару"),
          L("The hour of the order", "Година замовлення"),
        ],
        "a",
        L("The messages come later than the order. In the history they're there, and at the moment of prediction there are none", "Звернення з'являються пізніше за замовлення. В історії вони є, а в момент передбачення їх іще немає"),
      ),
      q(
        "accuracy-99",
        L("A model finds fraud with an accuracy of 99%. Frauds are 1% of payments. Is it good?", "Модель шукає шахрайство з точністю (accuracy) 99%. Шахрайських платежів 1%. Це добре?"),
        [
          L("Yes, that's almost perfect", "Так, це майже ідеально"),
          L("Yes, if there was a separate test set", "Так, якщо був окремий тестовий набір"),
          L("No, 99.9% is needed", "Ні, потрібно 99,9%"),
          L("It's unclear: \"never fraud\" gives the same", "Незрозуміло: «ніколи не шахрайство» дає стільки ж"),
        ],
        "d",
        L("Always compare with a baseline. For rare classes look at precision and recall and not at accuracy", "Завжди порівнюйте з базовим рішенням. Для рідкісних класів дивіться на precision і recall, а не на accuracy"),
      ),
      q(
        "test-purpose",
        L("Why is a part of the data hidden from the model?", "Навіщо частину даних ховають від моделі?"),
        [
          L("To give the model more examples from which it can learn", "Щоб дати моделі більше прикладів, на яких вона може вчитися"),
          L("To see how it works on data it hasn't seen", "Щоб побачити, як вона працює на небачених даних"),
          L("Because models can't take all the data", "Бо моделі не вміщують усіх даних"),
          L("To have a spare copy", "Щоб мати запасну копію"),
        ],
        "b",
        L("A model may simply remember its examples. Only new data shows whether it has learned the regularity", "Модель може просто запам'ятати свої приклади. Чи вивчила вона закономірність, покажуть лише нові дані"),
      ),
      q(
        "first-step",
        L("What do you build first?", "Що будують першим?"),
        [
          L("The most accurate model possible, so as to know the ceiling", "Найточніша можлива модель, щоб одразу знати стелю якості"),
          L("A neural network", "Нейронну мережу"),
          L("A simple baseline and an honest way to measure", "Просте базове рішення й чесний спосіб вимірювання"),
          L("A cluster of servers for training", "Кластер серверів для навчання"),
        ],
        "c",
        L("After that every improvement is visible, and sometimes it turns out that the baseline is enough", "Після цього видно кожне покращення, а інколи виявляється, що базового рішення досить"),
      ),
    ]),
  ],
};
