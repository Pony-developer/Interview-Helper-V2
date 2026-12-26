import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const METRIC_CHECKS = py`
y = [1, 0, 1, 1, 0, 0, 0, 1, 0, 0]
p = [1, 0, 0, 1, 1, 0, 0, 1, 0, 1]
print(confusion(y, p))
print(scores(y, p))
print("nothing found:", scores([1, 0, 0], [0, 0, 0]))
topics = ["pay", "pay", "login", "other", "pay", "login"]
guess = ["pay", "login", "login", "other", "pay", "pay"]
print("macro F1:", macro_f1(topics, guess), "as in scikit-learn:", macro_f1(topics, guess) == round(f1_score(topics, guess, average="macro"), 3))

chance = [0.9, 0.2, 0.4, 0.8, 0.4, 0.1, 0.3, 0.7, 0.05, 0.6]
print("AUC:", auc(y, chance), "as in scikit-learn:", auc(y, chance) == round(roc_auc_score(y, chance), 3))
print("order is all that matters:", auc(y, [c / 100 for c in chance]) == auc(y, chance))
print("all equal:", auc([0, 1, 1], [0.5, 0.5, 0.5]))
`;

const THRESHOLD_CHECKS = py`
rng = np.random.default_rng(4)
def sample(n):
    chance = 1 / (1 + np.exp(-rng.normal(-3.5, 2.2, n)))
    return (rng.random(n) < chance).astype(int), chance.round(3)
y_valid, p_valid = sample(5000)
y_test, p_test = sample(5000)

print(cost([1, 1, 0, 0], [0.9, 0.2, 0.6, 0.1], 0.5, miss=100, alarm=5))
best = best_threshold(y_valid, p_valid, miss=100, alarm=5)
print("threshold:", best, "| cost on the test:", cost(y_test, p_test, best, 100, 5), "instead of", cost(y_test, p_test, 0.5, 100, 5))
print("equal costs:", best_threshold(y_valid, p_valid, miss=1, alarm=1))
print("in theory:", round(5 / 105, 3), 0.5)

for need in (0.6, 0.9):
    t = threshold_for_recall(y_valid, p_valid, need)
    print(f"recall of at least {need}: threshold {t}, on the validation {recall_precision(y_valid, p_valid, t)}, on the test {recall_precision(y_test, p_test, t)}")
`;

export const classificationModule: ModuleDef = {
  slug: "classification",
  title: L("Classification: choosing an option", "Класифікація: обрати варіант"),
  slides: [
    lecture("logistic-regression", L("Logistic regression", "Логістична регресія")),
    pyPractice({
      slug: "count-mistakes",
      title: L("Practice: Count the mistakes", "Практика: Порахуйте помилки"),
      starter: py`import numpy as np
from sklearn.metrics import f1_score, roc_auc_score

def confusion(y, predicted):
    """{"tp": …, "fp": …, "fn": …, "tn": …} for classes 1 and 0."""
    # TODO
    return {}

def scores(y, predicted):
    """{"precision": …, "recall": …, "f1": …}, 3 digits. If you'd have to divide by zero, 0.0."""
    # TODO
    return {}

def macro_f1(y, predicted):
    """The mean of F1 over all the classes that occur in y or predicted, 3 digits."""
    # TODO
    return 0.0

def auc(y, chance):
    """The share of pairs (one of class 1, one of class 0) where class 1 has the larger chance;
    an equal chance counts as half. 3 digits."""
    # TODO
    return 0.0

# ---- Checks: don't change the code below ----${METRIC_CHECKS}`,
      solution: py`import numpy as np
from sklearn.metrics import f1_score, roc_auc_score

def confusion(y, predicted):
    """{"tp": …, "fp": …, "fn": …, "tn": …} for classes 1 and 0."""
    y, predicted = np.asarray(y) == 1, np.asarray(predicted) == 1
    pairs = {"tp": y & predicted, "fp": ~y & predicted, "fn": y & ~predicted, "tn": ~y & ~predicted}
    return {name: int(mask.sum()) for name, mask in pairs.items()}

def scores(y, predicted):
    """{"precision": …, "recall": …, "f1": …}, 3 digits. If you'd have to divide by zero, 0.0."""
    c = confusion(y, predicted)
    ratio = lambda a, b: a / b if b else 0.0
    precision, recall = ratio(c["tp"], c["tp"] + c["fp"]), ratio(c["tp"], c["tp"] + c["fn"])
    f1 = ratio(2 * precision * recall, precision + recall)
    return {"precision": round(precision, 3), "recall": round(recall, 3), "f1": round(f1, 3)}

def macro_f1(y, predicted):
    """The mean of F1 over all the classes that occur in y or predicted, 3 digits."""
    y, predicted = np.asarray(y), np.asarray(predicted)
    values = []
    for name in np.union1d(y, predicted):
        c = confusion((y == name).astype(int), (predicted == name).astype(int))
        values.append(2 * c["tp"] / (2 * c["tp"] + c["fp"] + c["fn"]))
    return round(float(np.mean(values)), 3)

def auc(y, chance):
    """The share of pairs (one of class 1, one of class 0) where class 1 has the larger chance;
    an equal chance counts as half. 3 digits."""
    y, chance = np.asarray(y), np.asarray(chance)
    ones, zeros = chance[y == 1][:, None], chance[y == 0][None, :]
    return round(float(np.mean((ones > zeros) + 0.5 * (ones == zeros))), 3)

# ---- Checks: don't change the code below ----${METRIC_CHECKS}`,
      expectedOutput: "{'tp': 3, 'fp': 2, 'fn': 1, 'tn': 4}\n{'precision': 0.6, 'recall': 0.75, 'f1': 0.667}\nnothing found: {'precision': 0.0, 'recall': 0.0, 'f1': 0.0}\nmacro F1: 0.722 as in scikit-learn: True\nAUC: 0.938 as in scikit-learn: True\norder is all that matters: True\nall equal: 0.5\n",
    }),
    lecture("classification-metrics", L("Which mistakes does the model make?", "Які помилки робить модель?")),
    pyPractice({
      slug: "choose-threshold",
      title: L("Practice: Choose a threshold", "Практика: Оберіть поріг"),
      starter: py`import numpy as np

def cost(y, p, threshold, miss, alarm):
    """The total cost: miss for each class 1 with p < threshold, alarm for each class 0 with p >= threshold."""
    # TODO
    return 0

def best_threshold(y, p, miss, alarm):
    """The cheapest of the thresholds 0.01, 0.02, …, 0.99 (the smallest, if there are several)."""
    # TODO
    return 0.5

def recall_precision(y, p, threshold):
    """(recall, precision), ordinary numbers, 2 digits. There's at least one positive prediction."""
    # TODO
    return 0.0, 0.0

def threshold_for_recall(y, p, need):
    """The largest of the thresholds 0.01, …, 0.99 with a recall of at least need (compare the exact recall)."""
    # TODO
    return 0.5

# ---- Checks: don't change the code below ----${THRESHOLD_CHECKS}`,
      solution: py`import numpy as np

THRESHOLDS = [i / 100 for i in range(1, 100)]

def cost(y, p, threshold, miss, alarm):
    """The total cost: miss for each class 1 with p < threshold, alarm for each class 0 with p >= threshold."""
    y, positive = np.asarray(y), np.asarray(p) >= threshold
    return int(miss * ((y == 1) & ~positive).sum() + alarm * ((y == 0) & positive).sum())

def best_threshold(y, p, miss, alarm):
    """The cheapest of the thresholds 0.01, 0.02, …, 0.99 (the smallest, if there are several)."""
    return min(THRESHOLDS, key=lambda t: cost(y, p, t, miss, alarm))

def recall_precision(y, p, threshold):
    """(recall, precision), ordinary numbers, 2 digits. There's at least one positive prediction."""
    y, positive = np.asarray(y) == 1, np.asarray(p) >= threshold
    found = (y & positive).sum()
    return round(float(found / y.sum()), 2), round(float(found / positive.sum()), 2)

def threshold_for_recall(y, p, need):
    """The largest of the thresholds 0.01, …, 0.99 with a recall of at least need (compare the exact recall)."""
    chances = np.asarray(p)[np.asarray(y) == 1]
    return max(t for t in THRESHOLDS if (chances >= t).mean() >= need)

# ---- Checks: don't change the code below ----${THRESHOLD_CHECKS}`,
      expectedOutput: "105\nthreshold: 0.03 | cost on the test: 12450 instead of 33860\nequal costs: 0.53\nin theory: 0.048 0.5\nrecall of at least 0.6: threshold 0.28, on the validation (0.61, 0.51), on the test (0.59, 0.5)\nrecall of at least 0.9: threshold 0.05, on the validation (0.91, 0.23), on the test (0.93, 0.24)\n",
    }),
    quiz("classification-quiz", L("Quiz: Classification", "Квіз: Класифікація"), [
      q(
        "precision-recall",
        L("A spam filter must almost never hide a good letter. What matters more?", "Фільтр спаму майже ніколи не має ховати добрий лист. Що важливіше?"),
        [L("Recall", "Recall"), L("Accuracy", "Accuracy"), L("The number of features", "Кількість ознак"), L("Precision", "Precision")],
        "d",
        L("Precision tells which share of what's marked as spam is really spam. We pay for it with recall: some spam will get through", "Precision каже, яка частка позначеного спамом справді спам. Платимо за це recall: частина спаму пройде"),
      ),
      q(
        "threshold-down",
        L("You lower the threshold from 0.5 to 0.2. What happens to recall and precision?", "Ви знижуєте поріг із 0,5 до 0,2. Що станеться з recall і precision?"),
        [
          L("Recall rises or stays, and precision usually falls", "Recall зростає або не змінюється, а precision зазвичай падає"),
          L("Both rise", "Обидва зростають"),
          L("Both fall", "Обидва падають"),
          L("Nothing, the model is the same", "Нічого, модель та сама"),
        ],
        "a",
        L("More examples are called positive: more real ones are found, and there are more false alarms", "Більше прикладів названо позитивними: знайдено більше справжніх, але й хибних тривог більше"),
      ),
      q(
        "auc-meaning",
        L("What does ROC AUC = 0.8 mean?", "Що означає ROC AUC = 0,8?"),
        [
          L("80% of the answers are right", "80% відповідей правильні"),
          L("A random positive gets a higher score than a random negative in 80% of cases", "Випадковий позитивний приклад у 80% випадків отримує вищу оцінку, ніж випадковий негативний"),
          L("The model finds 80% of positives if the threshold is chosen so that there are no false alarms", "Модель знаходить 80% позитивних, якщо обрати поріг, за якого немає жодної хибної тривоги"),
          L("The probabilities are exact to 80%", "Імовірності точні на 80%"),
        ],
        "b",
        L("It's about the order only. It says nothing about which threshold to take or whether the probabilities can be trusted", "Це лише про порядок. Про те, який поріг узяти й чи можна вірити ймовірностям, AUC не каже нічого"),
      ),
      q(
        "rare",
        L("Frauds are 0.1% of payments. Which metric shows the quality best?", "Шахрайств 0,1% платежів. Яка метрика найкраще покаже якість?"),
        [
          L("Accuracy", "Accuracy"),
          L("ROC AUC alone", "Лише ROC AUC"),
          L("Precision and recall, or the area under their curve", "Precision і recall або площа під їхньою кривою"),
          L("The training time", "Час навчання"),
        ],
        "c",
        L("With such an imbalance even 1% of false alarms is ten times more than the frauds themselves. ROC hides it", "За такого дисбалансу навіть 1% хибних тривог удесятеро більше за самі шахрайства. ROC це приховує"),
      ),
      q(
        "logit",
        L("What does logistic regression add up from the features?", "Що логістична регресія складає з ознак?"),
        [
          L("The probability itself", "Саму ймовірність"),
          L("The logarithm of the odds", "Логарифм шансів"),
          L("The number of the class", "Номер класу"),
          L("The distance to the nearest example", "Відстань до найближчого прикладу"),
        ],
        "b",
        L("The sigmoid turns the sum into a probability. So a weight of 0.7 multiplies the odds by e⁰·⁷ ≈ 2", "Сигмоїда перетворює суму на ймовірність. Тож вага 0,7 множить шанси на e⁰·⁷ ≈ 2"),
      ),
      q(
        "threshold-data",
        L("On which data is the threshold chosen?", "На яких даних обирають поріг?"),
        [
          L("On the validation part, separate from the test", "На валідаційній частині, окремій від тестової"),
          L("On the test part, since the final result is measured there", "На тестовій, бо саме там вимірюють кінцевий результат"),
          L("It's always 0.5", "Він завжди 0,5"),
          L("On the training part, there's more data", "На навчальній, там більше даних"),
        ],
        "a",
        L("A threshold is also learned from data. On the training part the probabilities are too confident, and the test must stay untouched", "Поріг теж вивчають із даних. На навчальній частині ймовірності надто впевнені, а тест має лишатися недоторканим"),
      ),
    ]),
  ],
};
