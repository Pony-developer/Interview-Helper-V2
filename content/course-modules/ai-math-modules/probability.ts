import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const BAYES_CHECKS = py`
print("rare disease:", round(posterior(0.01, 0.95, 0.05), 3))
print("common one:", round(posterior(0.5, 0.95, 0.05), 3))
print("useless test:", round(posterior(0.3, 0.5, 0.5), 3))

print("two positives:", round(update(0.01, 0.95, 0.05, [True, True]), 3))
print("three positives:", round(update(0.01, 0.95, 0.05, [True, True, True]), 3))
print("positive, negative:", round(update(0.01, 0.95, 0.05, [True, False]), 3))
print("no results:", update(0.01, 0.95, 0.05, []))

for share in (0.02, 0.3):
    print(f"{share:.0%} of texts by AI:", flagged(10_000, share, 0.9, 0.05))
`;

const SPAM_CHECKS = py`
train = [
    ("win money now", "spam"),
    ("free money free prize", "spam"),
    ("win a free prize now", "spam"),
    ("meeting about the project", "ham"),
    ("lunch now", "ham"),
    ("project money report", "ham"),
    ("see you at the meeting", "ham"),
]
model = NaiveBayes()
model.fit(train)
print({label: round(p, 3) for label, p in model.priors.items()}, len(model.vocabulary))
print(round(model.word_probability("free", "spam"), 4), round(model.word_probability("free", "ham"), 4))

for text in ["free money", "project meeting now", "win the project", "unknown words only", "free prize " * 300]:
    probabilities = model.predict(text)
    best = max(probabilities, key=probabilities.get)
    print(text[:20].strip(), "->", best, {label: round(p, 3) for label, p in probabilities.items()})
`;

export const probabilityModule: ModuleDef = {
  slug: "probability",
  title: L("Probability and Bayes' theorem", "Імовірність і теорема Баєса"),
  slides: [
    lecture("probability-basics", L("Rules of probability", "Правила ймовірності")),
    lecture("bayes-theorem", L("Bayes' theorem: learning from evidence", "Теорема Баєса: вчитися з доказів")),
    pyPractice({
      slug: "bayes-update",
      title: L("Practice: What a positive test means", "Практика: Що означає позитивний тест"),
      starter: py`def posterior(prior, sensitivity, false_positive_rate):
    """P(ill | positive test)."""
    # TODO
    return sensitivity

def update(prior, sensitivity, false_positive_rate, results):
    """The probability of illness after several independent tests: True is positive, False negative."""
    # TODO
    return prior

def flagged(total, share, sensitivity, false_positive_rate):
    """Of \`total\` texts: (AI texts that were flagged, human texts that were flagged, precision in %)."""
    # TODO: all three are rounded to integers
    return 0, 0, 0

# ---- Checks: don't change the code below ----${BAYES_CHECKS}`,
      solution: py`def posterior(prior, sensitivity, false_positive_rate):
    """P(ill | positive test)."""
    ill = prior * sensitivity
    healthy = (1 - prior) * false_positive_rate
    return ill / (ill + healthy)

def update(prior, sensitivity, false_positive_rate, results):
    """The probability of illness after several independent tests: True is positive, False negative."""
    for positive in results:
        if positive:
            prior = posterior(prior, sensitivity, false_positive_rate)
        else:
            prior = posterior(prior, 1 - sensitivity, 1 - false_positive_rate)
    return prior

def flagged(total, share, sensitivity, false_positive_rate):
    """Of \`total\` texts: (AI texts that were flagged, human texts that were flagged, precision in %)."""
    right = total * share * sensitivity
    wrong = total * (1 - share) * false_positive_rate
    return round(right), round(wrong), round(100 * right / (right + wrong))

# ---- Checks: don't change the code below ----${BAYES_CHECKS}`,
      expectedOutput: "rare disease: 0.161\ncommon one: 0.95\nuseless test: 0.3\ntwo positives: 0.785\nthree positives: 0.986\npositive, negative: 0.01\nno results: 0.01\n2% of texts by AI: (180, 490, 27)\n30% of texts by AI: (2700, 350, 89)\n",
    }),
    pyPractice({
      slug: "spam-filter",
      title: L("Practice: A spam filter with Bayes", "Практика: Спам-фільтр на теоремі Баєса"),
      starter: py`import math
from collections import Counter

class NaiveBayes:
    def fit(self, examples):
        """examples: pairs (text, label)."""
        self.priors = {}                    # label -> the share of its texts
        self.words = {}                     # label -> Counter of words in all its texts
        self.vocabulary = set()             # all the words seen
        # TODO

    def word_probability(self, word, label):
        """(count of the word in the label + 1) / (all words of the label + size of the vocabulary)"""
        # TODO
        return 1

    def predict(self, text):
        """label -> probability. Skip words that aren't in the vocabulary."""
        # TODO: add logarithms, then turn them into probabilities with the sum of 1
        return {"ham": 0.5, "spam": 0.5}

# ---- Checks: don't change the code below ----${SPAM_CHECKS}`,
      solution: py`import math
from collections import Counter

class NaiveBayes:
    def fit(self, examples):
        """examples: pairs (text, label)."""
        labels = Counter(label for _, label in examples)
        self.priors = {label: count / len(examples) for label, count in labels.items()}
        self.words = {label: Counter() for label in labels}
        for text, label in examples:
            self.words[label].update(text.split())
        self.vocabulary = {word for counter in self.words.values() for word in counter}

    def word_probability(self, word, label):
        """(count of the word in the label + 1) / (all words of the label + size of the vocabulary)"""
        counter = self.words[label]
        return (counter[word] + 1) / (counter.total() + len(self.vocabulary))

    def predict(self, text):
        """label -> probability. Skip words that aren't in the vocabulary."""
        known = [word for word in text.split() if word in self.vocabulary]
        scores = {
            label: math.log(prior) + sum(math.log(self.word_probability(word, label)) for word in known)
            for label, prior in self.priors.items()
        }
        top = max(scores.values())
        weights = {label: math.exp(score - top) for label, score in scores.items()}
        total = sum(weights.values())
        return {label: weight / total for label, weight in weights.items()}

# ---- Checks: don't change the code below ----${SPAM_CHECKS}`,
      expectedOutput: "{'spam': 0.429, 'ham': 0.571} 15\n0.1481 0.0345\nfree money -> spam {'spam': 0.838, 'ham': 0.162}\nproject meeting now -> ham {'spam': 0.134, 'ham': 0.866}\nwin the project -> ham {'spam': 0.237, 'ham': 0.763}\nunknown words only -> ham {'spam': 0.429, 'ham': 0.571}\nfree prize free priz -> spam {'spam': 1.0, 'ham': 0.0}\n",
    }),
    quiz("probability-quiz", L("Quiz: Probability and Bayes' theorem", "Квіз: Імовірність і теорема Баєса"), [
      q(
        "at-least-one",
        L("Each step of an agent succeeds with probability 0.95, independently. How likely is it that all 10 steps succeed?", "Кожен крок агента вдається з імовірністю 0,95, незалежно від інших. Яка ймовірність, що вдадуться всі 10?"),
        [L("0.95", "0,95"), L("About 0.60", "Близько 0,60"), L("0.50", "0,50"), L("About 0.86", "Близько 0,86")],
        "b",
        L("0.95¹⁰ ≈ 0.599. Long chains of steps are fragile even when each step is good", "0,95¹⁰ ≈ 0,599. Довгі ланцюжки крихкі, навіть коли кожен крок добрий"),
      ),
      q(
        "inverse-condition",
        L("P(flagged | AI text) = 0.9. What does it say about P(AI text | flagged)?", "P(позначено | текст ШІ) = 0,9. Що це каже про P(текст ШІ | позначено)?"),
        [L("It's 0.9 too", "Теж 0,9"), L("It's 0.1", "Дорівнює 0,1"), L("Nothing by itself", "Саме по собі нічого"), L("It's at least 0.5", "Щонайменше 0,5")],
        "c",
        L("You also need the share of AI texts and the rate of false alarms. Confusing the two is the most common mistake with probabilities", "Потрібні ще частка текстів ШІ та частота хибних тривог. Плутати ці дві — найпоширеніша помилка з імовірностями"),
      ),
      q(
        "base-rate",
        L("Fraud is 1 payment in 1000. A detector catches 99% of it and wrongly flags 1% of honest payments. What are most of the alarms?", "Шахрайським є 1 платіж із 1000. Детектор ловить 99% із них і хибно позначає 1% чесних. Чим є більшість тривог?"),
        [L("Real fraud", "Справжнім шахрайством"), L("Honest payments", "Чесними платежами"), L("Half and half", "Порівну"), L("It can't be computed", "Обчислити неможливо")],
        "b",
        L("Of 100,000 payments: about 99 real alarms and 999 false ones. When the event is rare, even a good detector is mostly wrong when it rings", "Зі 100 000 платежів: близько 99 справжніх тривог і 999 хибних. Коли подія рідкісна, навіть добрий детектор, здіймаючи тривогу, здебільшого помиляється"),
      ),
      q(
        "independent",
        L("When does P(A and B) = P(A)·P(B) hold?", "Коли P(A і B) = P(A)·P(B)?"),
        [L("Always", "Завжди"), L("When A and B are independent", "Коли A і B незалежні"), L("When A and B can't happen together", "Коли A і B не можуть статися разом"), L("When P(A) = P(B)", "Коли P(A) = P(B)")],
        "b",
        L("In general it's P(A)·P(B|A). Events that exclude each other are strongly dependent: if one happened, the other didn't", "У загальному випадку це P(A)·P(B|A). Несумісні події сильно залежні: якщо сталася одна, іншої не було"),
      ),
      q(
        "language-model",
        L("What does a language model estimate at each step?", "Що мовна модель оцінює на кожному кроці?"),
        [
          L("P(next token | all the previous ones)", "P(наступний токен | усі попередні)"),
          L("P(the text is true)", "P(текст правдивий)"),
          L("P(previous tokens | next one)", "P(попередні токени | наступний)"),
          L("P(next token) alone", "P(наступний токен) саму по собі"),
        ],
        "a",
        L("The probability of a whole text is the product of these. A high probability means a likely text, not a true one", "Ймовірність цілого тексту — добуток таких. Висока ймовірність означає правдоподібний текст, а не правдивий"),
      ),
      q(
        "smoothing",
        L("Why does Naive Bayes add 1 to every word count?", "Навіщо наївний баєсів класифікатор додає 1 до кожного лічильника слів?"),
        [
          L("To make the numbers whole", "Щоб числа були цілими"),
          L("So that one unseen word doesn't make the product zero", "Щоб одне небачене слово не обнулило добуток"),
          L("To favour long texts", "Щоб надати перевагу довгим текстам"),
          L("To count the empty word", "Щоб урахувати порожнє слово"),
        ],
        "b",
        L("Without it, a word that never occurred in spam would make spam impossible, whatever the other words say", "Без цього слово, яке ніколи не траплялося в спамі, зробило б спам неможливим, хай що кажуть інші слова"),
      ),
    ]),
  ],
};
