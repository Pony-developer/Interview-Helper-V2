import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const INTERVAL_CHECKS = py`
for n in (100, 1000, 10_000):
    low, high = normal_interval(0.85, n)
    print(n, "questions:", round(low, 3), "-", round(high, 3))
print("questions for +-3 points:", needed(0.85, 0.03))
print("questions for +-1 point:", needed(0.85, 0.01))
print("we know nothing about the share:", needed(0.5, 0.03))

rng = np.random.default_rng(5)
answers = np.array([1] * 170 + [0] * 30)
low, high = bootstrap_interval(answers, np.mean, rng)
exact = normal_interval(0.85, 200)
print("bootstrap agrees with the formula:", bool(abs(low - exact[0]) < 0.01 and abs(high - exact[1]) < 0.01))

seconds = np.random.default_rng(6).exponential(2.0, size=400)
low, high = bootstrap_interval(seconds, np.median, rng)
print("median:", round(float(np.median(seconds)), 2), "| inside:", bool(low < np.median(seconds) < high))
print("true median is caught:", bool(low < 2 * np.log(2) < high))
narrow = bootstrap_interval(seconds, np.median, rng, level=0.5)
print("a lower level is narrower:", bool(narrow[1] - narrow[0] < high - low))
`;

const AB_CHECKS = py`
# 400 questions: 1 is a right answer. Both models answered the same questions.
a = np.array([1] * 320 + [0] * 80)
b = a.copy()
b[:8] = 0            # B lost 8 of them...
b[320:342] = 1       # ...and won 22
print("A:", a.mean(), "B:", round(b.mean(), 3))

rng = np.random.default_rng(0)
unpaired = permutation_test(a, b, rng)
paired = paired_test(a, b, rng)
print("unpaired is about 0.23:", abs(unpaired - 0.23) < 0.03, "| significant:", unpaired < 0.05)
print("paired is about 0.017:", abs(paired - 0.017) < 0.008, "| significant:", paired < 0.05)

same = permutation_test(a, a.copy(), rng)
print("the same model:", same)
print("a huge difference:", permutation_test(np.zeros(50), np.ones(50), rng) < 0.001)

p_values = [0.001, 0.012, 0.03, 0.04, 0.2]
print("each alone:", [p < 0.05 for p in p_values])
print("bonferroni:", bonferroni(p_values, 0.05))
`;

export const statisticsModule: ModuleDef = {
  slug: "statistics",
  title: L("Statistics: is it really better?", "Статистика: чи справді краще?"),
  slides: [
    lecture("estimates", L("Estimates and confidence intervals", "Оцінки та довірчі інтервали")),
    pyPractice({
      slug: "confidence-interval",
      title: L("Practice: How sure is this accuracy?", "Практика: Наскільки певна ця точність?"),
      starter: py`import math
import numpy as np

def normal_interval(share, n, z=1.96):
    """share ± z · √(share·(1 − share)/n)"""
    # TODO
    return 0.0, 1.0

def needed(share, margin, z=1.96):
    """How many examples make the interval no wider than ± margin. An integer, rounded up."""
    # TODO
    return 0

def bootstrap_interval(values, statistic, rng, repeats=2000, level=0.95):
    """The middle \`level\` of the statistic on samples drawn from values with replacement."""
    # TODO
    return 0.0, 1.0

# ---- Checks: don't change the code below ----${INTERVAL_CHECKS}`,
      solution: py`import math
import numpy as np

def normal_interval(share, n, z=1.96):
    """share ± z · √(share·(1 − share)/n)"""
    margin = z * math.sqrt(share * (1 - share) / n)
    return share - margin, share + margin

def needed(share, margin, z=1.96):
    """How many examples make the interval no wider than ± margin. An integer, rounded up."""
    return math.ceil(z ** 2 * share * (1 - share) / margin ** 2)

def bootstrap_interval(values, statistic, rng, repeats=2000, level=0.95):
    """The middle \`level\` of the statistic on samples drawn from values with replacement."""
    results = [statistic(rng.choice(values, size=len(values))) for _ in range(repeats)]
    tail = 100 * (1 - level) / 2
    low, high = np.percentile(results, [tail, 100 - tail])
    return low, high

# ---- Checks: don't change the code below ----${INTERVAL_CHECKS}`,
      expectedOutput: "100 questions: 0.78 - 0.92\n1000 questions: 0.828 - 0.872\n10000 questions: 0.843 - 0.857\nquestions for +-3 points: 545\nquestions for +-1 point: 4899\nwe know nothing about the share: 1068\nbootstrap agrees with the formula: True\nmedian: 1.36 | inside: True\ntrue median is caught: True\na lower level is narrower: True\n",
    }),
    lecture("hypothesis-tests", L("Hypothesis tests and A/B comparisons", "Перевірка гіпотез та A/B-порівняння")),
    pyPractice({
      slug: "ab-test",
      title: L("Practice: Compare two models", "Практика: Порівняйте дві моделі"),
      starter: py`import numpy as np

def permutation_test(a, b, rng, repeats=5000):
    """p-value for "a and b have the same mean": mix the values and split them again."""
    # TODO
    return 1.0

def paired_test(a, b, rng, repeats=5000):
    """The same for pairs: a[i] and b[i] belong to one question, so flip the signs of b[i] − a[i]."""
    # TODO
    return 1.0

def bonferroni(p_values, alpha):
    """For several tests at once: a result is significant if p < alpha / (number of tests)."""
    # TODO
    return []

# ---- Checks: don't change the code below ----${AB_CHECKS}`,
      solution: py`import numpy as np

def p_value(simulated, observed):
    """The share of results at least as extreme as the observed one, which counts as one of them."""
    return (np.sum(np.abs(simulated) >= abs(observed) - 1e-12) + 1) / (len(simulated) + 1)

def permutation_test(a, b, rng, repeats=5000):
    """p-value for "a and b have the same mean": mix the values and split them again."""
    everything = np.concatenate([a, b])
    simulated = []
    for _ in range(repeats):
        mixed = rng.permutation(everything)
        simulated.append(mixed[len(a):].mean() - mixed[:len(a)].mean())
    return p_value(np.array(simulated), b.mean() - a.mean())

def paired_test(a, b, rng, repeats=5000):
    """The same for pairs: a[i] and b[i] belong to one question, so flip the signs of b[i] − a[i]."""
    difference = b - a
    signs = rng.choice([-1, 1], size=(repeats, len(difference)))
    return p_value((signs * difference).mean(axis=1), difference.mean())

def bonferroni(p_values, alpha):
    """For several tests at once: a result is significant if p < alpha / (number of tests)."""
    return [p < alpha / len(p_values) for p in p_values]

# ---- Checks: don't change the code below ----${AB_CHECKS}`,
      expectedOutput: "A: 0.8 B: 0.835\nunpaired is about 0.23: True | significant: False\npaired is about 0.017: True | significant: True\nthe same model: 1.0\na huge difference: True\neach alone: [True, True, True, True, False]\nbonferroni: [True, False, False, False, False]\n",
    }),
    quiz("statistics-quiz", L("Quiz: Statistics", "Квіз: Статистика"), [
      q(
        "four-times",
        L("How many more test questions do you need to halve the width of a confidence interval?", "У скільки разів більше тестових питань потрібно, щоб довірчий інтервал став удвічі вужчим?"),
        [L("2 times", "У 2"), L("4 times", "У 4"), L("8 times", "У 8"), L("√2 times", "У √2")],
        "b",
        L("The width falls as 1/√n, so half the width costs four times the data", "Ширина спадає як 1/√n, тож удвічі вужчий інтервал коштує вчетверо більше даних"),
      ),
      q(
        "p-value",
        L("What does p = 0.03 mean?", "Що означає p = 0,03?"),
        [
          L("With no real difference, such a large one would appear in 3% of experiments", "Якби різниці не було, настільки велика траплялася б у 3% експериментів"),
          L("The new version is worse with a probability of 3%", "Нова версія гірша з імовірністю 3%"),
          L("The new version is better by exactly 3%, which is a small but real effect", "Нова версія краща рівно на 3%, і це невеликий, але справжній ефект"),
          L("The probability that there's no difference at all is 3%, so there is one with 97%", "Імовірність, що різниці немає зовсім, становить 3%, тож вона є з імовірністю 97%"),
        ],
        "a",
        L("It's P(data | no difference), not P(no difference | data). Turning it around needs a prior, as in Bayes' theorem", "Це P(дані | різниці немає), а не P(різниці немає | дані). Щоб перевернути, потрібна апріорна ймовірність, як у теоремі Баєса"),
      ),
      q(
        "bias",
        L("The test set has only easy questions. What will help to learn the real accuracy?", "У тестовому наборі лише легкі питання. Що допоможе дізнатися справжню точність?"),
        [
          L("Ten times more easy questions", "Удесятеро більше легких питань"),
          L("A bootstrap", "Бутстреп"),
          L("Questions like the ones users ask", "Питання, схожі на запити користувачів"),
          L("A wider confidence interval", "Ширший довірчий інтервал"),
        ],
        "c",
        L("More data reduces noise, but not bias. An interval describes only the kind of data it was computed on", "Більше даних зменшує шум, але не зсув. Інтервал описує лише той різновид даних, на якому його обчислено"),
      ),
      q(
        "multiple",
        L("You tried 20 prompts with no real effect and test each at the 0.05 level. How likely is at least one \"significant\" result?", "Ви спробували 20 промптів без жодного справжнього ефекту й перевіряєте кожен на рівні 0,05. Яка ймовірність хоча б одного «значущого» результату?"),
        [L("5%", "5%"), L("20%", "20%"), L("About 64%", "Близько 64%"), L("100%", "100%")],
        "c",
        L("1 − 0.95²⁰ ≈ 0.64, for independent tests. Lower the threshold, or check the winner on fresh data", "1 − 0,95²⁰ ≈ 0,64 для незалежних тестів. Знизьте поріг або перевірте переможця на свіжих даних"),
      ),
      q(
        "paired",
        L("Two models answered the same 400 questions. Why compare them question by question?", "Дві моделі відповіли на ті самі 400 питань. Навіщо порівнювати їх питання за питанням?"),
        [
          L("The averages will be different then", "Тоді середні будуть іншими"),
          L("It removes the noise of hard and easy questions", "Це прибирає шум від складних і легких питань"),
          L("It's required for more than 100 questions", "Це обов'язково, коли питань понад 100"),
          L("The p-value is then always below 0.05", "Тоді p-значення завжди менше за 0,05"),
        ],
        "b",
        L("Most questions give the same result for both. Only those where the models differ say which is better", "Більшість питань дає однаковий результат для обох. Про те, хто кращий, кажуть лише ті, де моделі розійшлися"),
      ),
      q(
        "not-significant",
        L("The test gave p = 0.4. What can you say?", "Тест дав p = 0,4. Що можна сказати?"),
        [
          L("The models are equally good", "Моделі однаково добрі"),
          L("The old one is better", "Стара краща"),
          L("There's an error in the test", "У тесті помилка"),
          L("The data doesn't show a difference", "Дані не показують різниці"),
        ],
        "d",
        L("Absence of evidence isn't evidence of absence. Perhaps there were too few questions to see it: look at the interval", "Відсутність доказів — не доказ відсутності. Можливо, питань було замало, щоб її побачити: погляньте на інтервал"),
      ),
    ]),
  ],
};
